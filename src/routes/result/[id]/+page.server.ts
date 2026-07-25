import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';

export const load: PageServerLoad = async ({ params, locals }) => {
	const { id } = params;

	if (!locals.supabase) {
		throw error(503, 'Database not configured');
	}

	// Run test + profile queries in parallel — they are independent
	const [testRes, profileRes] = await Promise.all([
		locals.supabase
			.from('tests')
			.select('id, score, user_name, idol_id, result_data')
			.eq('id', id)
			.single(),
		locals.user
			? locals.supabase
					.from('profiles')
					.select('is_premium, premium_until, photo_url')
					.eq('id', locals.user.id)
					.single()
			: Promise.resolve({ data: null, error: null })
	]);

	const { data: test, error: testError } = testRes;
	if (testError || !test) {
		throw error(404, 'Result not found');
	}

	// Idol query depends on test.idol_id — must be sequential
	const { data: idol, error: idolError } = await locals.supabase
		.from('idols')
		.select('id, name, group_name, color, color_rgb, youtube_mv_id')
		.eq('id', test.idol_id)
		.single();

	if (idolError || !idol) {
		throw error(404, 'Result not found');
	}

	const profile = profileRes.data;
	const isPremium = checkIsPremium(profile);

	let photoSignedUrl: string | null = null;
	if (isPremium && profile?.photo_url) {
		const { data: signed } = await locals.supabase.storage
			.from('user-photos')
			.createSignedUrl(profile.photo_url, 60 * 60);
		photoSignedUrl = signed?.signedUrl ?? null;
	}

	const resultData = test.result_data as {
		freeInsights?: string[];
		premiumData?: {
			howIdolSeesYou: string;
			dangerousSide: string;
			bestMatchInGroup: string;
			idolMessage: string;
			twinFlameKarma: string;
			loveLanguage: string;
			destinyProphecy: string;
		};
	} | null;

	const rawPremium = resultData?.premiumData;
	let premiumTeaser = null;
	if (!isPremium && rawPremium) {
		premiumTeaser = {
			howIdolSeesYou: rawPremium.howIdolSeesYou ? rawPremium.howIdolSeesYou.split(' ').slice(0, 5).join(' ') + '... [LOCKED]' : '',
			dangerousSide: rawPremium.dangerousSide ? rawPremium.dangerousSide.split(' ').slice(0, 4).join(' ') + '... [LOCKED]' : '',
			bestMatchInGroup: rawPremium.bestMatchInGroup ? rawPremium.bestMatchInGroup.split(' ').slice(0, 3).join(' ') + '... [LOCKED]' : '',
			idolMessage: rawPremium.idolMessage ? rawPremium.idolMessage.split(' ').slice(0, 6).join(' ') + '... [LOCKED]' : '',
			twinFlameKarma: rawPremium.twinFlameKarma ? rawPremium.twinFlameKarma.split(' ').slice(0, 5).join(' ') + '... [LOCKED]' : '',
			loveLanguage: rawPremium.loveLanguage ? rawPremium.loveLanguage.split(' ').slice(0, 4).join(' ') + '... [LOCKED]' : '',
			destinyProphecy: rawPremium.destinyProphecy ? rawPremium.destinyProphecy.split(' ').slice(0, 5).join(' ') + '... [LOCKED]' : ''
		};
	}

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
			premiumData: isPremium ? (rawPremium ?? null) : null,
			premiumTeaser
		},
		isPremium,
		photoSignedUrl
	};
};
