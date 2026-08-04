import type { PageServerLoad } from './$types';
import { cached, CACHE_5MIN } from '$lib/server/cache';

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
	if (!locals.supabase) {
		return { featuredIdols: [], config: null };
	}

	// Cache idol list and config in-memory — they change rarely.
	// RLS client — idols va app_config uchun ochiq o'qish policy'lari bor
	// (001:69, 006:10), shuning uchun service-role kerak emas.
	const db = locals.supabase;

	const [featuredIdols, configRows] = await Promise.all([
		cached('featured-idols', CACHE_5MIN, async () => {
			const { data } = await db
				.from('idols')
				.select('id, name, group_name, color, color_rgb, image_url, mbti, is_featured, gender')
				.eq('is_featured', true)
				.order('created_at', { ascending: false })
				.limit(12);
			return data ?? [];
		}),
		cached('app-config', CACHE_5MIN, async () => {
			const { data } = await db.from('app_config').select('key, value');
			return data ?? [];
		})
	]);

	const config: Record<string, any> = {};
	for (const row of configRows) {
		config[row.key] = row.value;
	}

	// Set HTTP cache headers for CDN/browser edge caching
	setHeaders({
		'Cache-Control': 'private, no-cache'
	});

	// Dynamic fallback pricing tiers with the new credit framing (250, 750, 2000 credits)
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
		featuredIdols,
		config: {
			pricing_tiers: pricingTiers,
			active_discount: activeDiscount
		}
	};
};

