import type { PageServerLoad } from './$types';
import { cached, CACHE_5MIN } from '$lib/server/cache';
import { loadTiers } from '$lib/server/tiers';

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

	const activeDiscount = config.active_discount ?? {
		cosmic: { code: 'COSMIC20', percentage: 20, expires_at: '', enabled: false },
		supernova: { code: 'SUPER30', percentage: 30, expires_at: '', enabled: false },
		galaxy: { code: 'GALAXY50', percentage: 50, expires_at: '', enabled: false }
	};

	// pricing_tiers/normalizatsiya loadTiers()'da bir joyda — admin panel bilan
	// bir xil manba. PADDLE_TEST_TIER_ENABLED='true' bo'lsa shu yerda Test
	// tarifi ham qo'shilib keladi, aks holda ro'yxat o'zgarmaydi.
	const pricingTiers = await loadTiers();

	return {
		isPremium,
		config: {
			pricing_tiers: pricingTiers,
			active_discount: activeDiscount
		}
	};
};

