import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';

export const load: PageServerLoad = async ({ locals }) => {
	const { user } = locals;
	let isPremium = false;
	
	if (user && locals.supabase) {
		const { data: profile } = await locals.supabase
			.from('profiles')
			.select('is_premium, premium_until')
			.eq('id', user.id)
			.single();
		isPremium = checkIsPremium(profile);
	}

	return { isPremium };
};
