import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';
import { cached, CACHE_5MIN } from '$lib/server/cache';

export const load: PageServerLoad = async ({ parent, locals }) => {
	const parentData = await parent();
	const isPremium = parentData.isPremium ?? false;

	// RLS client — app_config uchun ochiq o'qish policy'si bor (006:10)
	const db = locals.supabase;

	// Cache config — shared with homepage cache key
	const configRows = db
		? await cached('app-config', CACHE_5MIN, async () => {
				const { data } = await db.from('app_config').select('key, value');
				return data ?? [];
			})
		: [];

	const config: Record<string, any> = {};
	for (const row of configRows) {
		config[row.key] = row.value;
	}

	const rawPricing = config.pricing_tiers ?? [
		{ id: 'cosmic', name: 'Cosmic Pass', price: 3.99, credits: 250, badge: 'Popular' },
		{ id: 'supernova', name: 'Pro Fan Pass', price: 7.99, credits: 750, badge: 'Best Value' },
		{ id: 'galaxy', name: 'VIP Galaxy Pass', price: 14.99, credits: 2000, badge: 'VIP' }
	];

	const pricingTiers = rawPricing.map((t: any) => {
		let credits = t.credits;
		if (credits === 25) credits = 250;
		if (credits === 75) credits = 750;
		if (credits === 200) credits = 2000;
		return { ...t, credits };
	});

	const activeDiscount = config.active_discount ?? {
		cosmic: { code: 'COSMIC20', percentage: 20, expires_at: '', enabled: false },
		supernova: { code: 'SUPER30', percentage: 30, expires_at: '', enabled: false },
		galaxy: { code: 'GALAXY50', percentage: 50, expires_at: '', enabled: false }
	};

	return {
		isPremium,
		config: {
			pricing_tiers: pricingTiers,
			active_discount: activeDiscount
		}
	};
};

