import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { checkIsPremium } from '$lib/server/premium';
import { generateDuoCardBuffer } from '$lib/server/duo-card';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.session) throw error(401, 'Sign in to download your card');
	const userId = locals.session.user.id;

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}
	const { testId, style } = body as { testId: string; style?: 'seal' | 'photocard' | 'poster' | 'polaroid' };
	if (!testId) throw error(400, 'Missing testId');

	const db = getSupabaseAdmin();

	// Run profile + test queries in parallel — they are independent
	const [profileRes, testRes] = await Promise.all([
		db
			.from('profiles')
			.select('is_premium, premium_until, photo_url, name')
			.eq('id', userId)
			.single(),
		db
			.from('tests')
			.select('user_name, score, idol_id, result_data, user_id')
			.eq('id', testId)
			.single()
	]);

	const { data: profile } = profileRes;
	if (!checkIsPremium(profile)) throw error(403, 'Premium required to download the Duo Card');

	const { data: test, error: testError } = testRes;
	if (testError || !test) throw error(404, 'Test not found');
	if (test.user_id !== null && test.user_id !== userId) {
		throw error(403, 'This test does not belong to you');
	}

	const { data: idol, error: idolError } = await db
		.from('idols')
		.select('name, group_name, color, color_rgb')
		.eq('id', test.idol_id)
		.single();
	if (idolError || !idol) throw error(404, 'Idol not found');

	const stageName =
		idol.group_name && idol.name.startsWith(idol.group_name)
			? idol.name.slice(idol.group_name.length).trim().split('(')[0].trim()
			: idol.name;

	let userPhoto: Buffer | undefined;
	if (profile?.photo_url) {
		const { data: blob } = await db.storage.from('user-photos').download(profile.photo_url);
		if (blob) userPhoto = Buffer.from(await blob.arrayBuffer());
	}

	const resultData = test.result_data as { freeInsights?: string[] } | null;
	const insight = resultData?.freeInsights?.[0] ?? '';

	const png = await generateDuoCardBuffer({
		userName: test.user_name ?? profile?.name ?? 'Fan',
		stageName,
		idolGroup: idol.group_name ?? '',
		score: test.score ?? 0,
		insight,
		color: idol.color,
		colorRgb: idol.color_rgb,
		userPhoto,
		style
	});

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			'Content-Disposition': `attachment; filename="k-chemistry-duo-card.png"`,
			'Cache-Control': 'private, max-age=3600'
		}
	});
};
