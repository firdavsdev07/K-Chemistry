import type { LayoutServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';
import { getSupabaseAdmin } from '$lib/server/supabase';

export const load: LayoutServerLoad = async ({ locals, depends }) => {
	depends('supabase:auth');
	const { session, user } = locals;

	let isPremium = false;
	if (user && locals.supabase) {
		const { data: profile, error: profileError } = await locals.supabase
			.from('profiles')
			.select('is_premium, premium_until')
			.eq('id', user.id)
			.single();

		// Profile missing means trigger failed on signup — create it now
		if (profileError?.code === 'PGRST116') {
			await getSupabaseAdmin()
				.from('profiles')
				.upsert(
					{
						id: user.id,
						name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? ''
					},
					{ onConflict: 'id', ignoreDuplicates: true }
				);
		}

		isPremium = checkIsPremium(profile);
	}

	return { session, user, isPremium };
};
