import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { generateCardSVG } from '$lib/utils/card-generator';
import { checkIsPremium } from '$lib/server/premium';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.session) throw error(401, 'Sign in to download your card');
	const userId = locals.session.user.id;

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const { testId, platform } = body as { testId: string; platform: 'instagram' | 'tiktok' };

	if (!testId) throw error(400, 'Missing testId');

	const db = getSupabaseAdmin();

	// Run profile + test queries in parallel — they are independent
	const [profileRes, testRes] = await Promise.all([
		db
			.from('profiles')
			.select('is_premium, premium_until')
			.eq('id', userId)
			.single(),
		db
			.from('tests')
			.select('user_name, score, idol_id, result_data, user_id')
			.eq('id', testId)
			.single()
	]);

	const { data: profile } = profileRes;
	if (!checkIsPremium(profile)) throw error(403, 'Premium required to download cards');

	// Faqat o'zining yoki anonim (user_id=null) testlarini yuklab olish mumkin
	const { data: test, error: testError } = testRes;
	if (testError || !test) throw error(404, 'Test not found');

	if (test.user_id !== null && test.user_id !== userId) {
		throw error(403, 'This test does not belong to you');
	}

	const { data: idol, error: idolError } = await db
		.from('idols')
		.select('name, group_name, color')
		.eq('id', test.idol_id)
		.single();

	if (idolError || !idol) throw error(404, 'Test not found');

	const resultData = test.result_data as { freeInsights?: string[] } | null;
	const insight = resultData?.freeInsights?.[0] ?? '';

	const svg = generateCardSVG({
		userName: test.user_name ?? 'Fan',
		idolName: idol.name,
		idolGroup: idol.group_name ?? '',
		score: test.score ?? 0,
		insight,
		color: idol.color,
		platform: platform ?? 'instagram'
	});

	return new Response(svg, {
		headers: {
			'Content-Type': 'image/svg+xml',
			'Cache-Control': 'private, max-age=3600'
		}
	});
};
