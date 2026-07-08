import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';

export const load: PageServerLoad = async ({ params, locals }) => {
	const { id } = params;

	if (!locals.supabase) {
		throw error(503, 'Database not configured');
	}

	const { data: test, error: testError } = await locals.supabase
		.from('tests')
		.select('id, score, user_name, idol_id, result_data')
		.eq('id', id)
		.single();

	if (testError || !test) {
		throw error(404, 'Result not found');
	}

	const { data: idol, error: idolError } = await locals.supabase
		.from('idols')
		.select('id, name, group_name, color, color_rgb, youtube_mv_id')
		.eq('id', test.idol_id)
		.single();

	if (idolError || !idol) {
		throw error(404, 'Result not found');
	}

	let isPremium = false;
	let photoSignedUrl: string | null = null;

	if (locals.user) {
		const { data: profile } = await locals.supabase
			.from('profiles')
			.select('is_premium, premium_until, photo_url')
			.eq('id', locals.user.id)
			.single();

		isPremium = checkIsPremium(profile);

		if (isPremium && profile?.photo_url) {
			const { data: signed } = await locals.supabase.storage
				.from('user-photos')
				.createSignedUrl(profile.photo_url, 60 * 60);
			photoSignedUrl = signed?.signedUrl ?? null;
		}
	}

	const resultData = test.result_data as {
		freeInsights?: string[];
		premiumData?: {
			howIdolSeesYou: string;
			dangerousSide: string;
			bestMatchInGroup: string;
			idolMessage: string;
		};
	} | null;

	return {
		test: {
			id: test.id,
			score: test.score ?? 0,
			userName: test.user_name ?? 'Fan',
			idol: {
				id: idol.id,
				name: idol.name,
				group_name: idol.group_name ?? '',
				color: idol.color,
				color_rgb: idol.color_rgb,
				youtube_mv_id: idol.youtube_mv_id
			},
			freeInsights: resultData?.freeInsights ?? [],
			premiumData: isPremium ? (resultData?.premiumData ?? null) : null
		},
		isPremium,
		photoSignedUrl
	};
};
