import type { LayoutServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { loadTiers } from '$lib/server/tiers';

export const load: LayoutServerLoad = async ({ locals, depends }) => {
	depends('supabase:auth');
	const { session, user } = locals;

	let isPremium = false;
	// Sidebar nishoni uchun kerak — usiz har qanday premium foydalanuvchiga
	// eng arzon tarif nomi ("Cosmic Member") ko'rsatilardi.
	let planTier = 'free';

	if (user && locals.supabase) {
		const { data: profile, error: profileError } = await locals.supabase
			.from('profiles')
			.select('is_premium, premium_until, plan_tier')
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
		planTier = profile?.plan_tier ?? 'free';
	}

	// Tariflar layout darajasida — Sidebar'dagi PricingModal ularni qattiq
	// kodlangan qiymatlar o'rniga shu yerdan oladi. Avval modal "$3.99" ni
	// o'zida yozib qo'ygandi: admin panelda narx o'zgartirilsa ham modal eski
	// narxni ko'rsatib turardi. `loadTiers()` keshlangan (5 daq).
	const tiers = await loadTiers();

	return { session, user, isPremium, planTier, tiers };
};
