import { env } from '$env/dynamic/private';
import { getSupabaseAdmin } from './supabase';
import { cached, CACHE_5MIN } from './cache';

export interface PricingTier {
	id: string;
	name: string;
	price: number;
	credits: number;
	badge?: string;
}

/**
 * Zaxira tariflar — app_config'da `pricing_tiers` bo'lmasa ishlatiladi.
 * Admin panel (admin/+page.server.ts) va /pricing sahifasidagi ro'yxat bilan
 * bir xil bo'lishi kerak.
 */
export const DEFAULT_TIERS: PricingTier[] = [
	{ id: 'cosmic', name: 'Cosmic Pass', price: 3.99, credits: 250, badge: 'Popular' },
	{ id: 'supernova', name: 'Pro Fan Pass', price: 7.99, credits: 750, badge: 'Best Value' },
	{ id: 'galaxy', name: 'VIP Galaxy Pass', price: 14.99, credits: 2000, badge: 'VIP' }
];

/**
 * Admin panelning eski versiyasi kreditni "rasm soni" sifatida saqlagan
 * (25/75/200), yangisi esa haqiqiy kredit sifatida (250/750/2000, 10 kredit =
 * 1 rasm). /pricing sahifasi ham xuddi shu normalizatsiyani qiladi — bu yerda
 * takrorlanadi, chunki webhook narxni o'sha jadvaldan o'qiydi va eski qiymat
 * qolib ketgan bo'lsa mijozga 10 barobar kam kredit yozib qo'yardi.
 */
function normalizeCredits(credits: number): number {
	if (credits === 25) return 250;
	if (credits === 75) return 750;
	if (credits === 200) return 2000;
	return credits;
}

export async function loadTiers(): Promise<PricingTier[]> {
	try {
		const db = getSupabaseAdmin();
		const rows = await cached('app-config', CACHE_5MIN, async () => {
			const { data } = await db.from('app_config').select('key, value');
			return data ?? [];
		});

		const raw = rows.find((r) => r.key === 'pricing_tiers')?.value as PricingTier[] | undefined;
		if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_TIERS;

		return raw.map((t) => ({ ...t, credits: normalizeCredits(Number(t.credits) || 0) }));
	} catch (e) {
		console.error('[tiers] app_config o‘qib bo‘lmadi, zaxira tariflar ishlatiladi:', e);
		return DEFAULT_TIERS;
	}
}

export async function getTier(tierId: string): Promise<PricingTier | null> {
	const tiers = await loadTiers();
	return tiers.find((t) => t.id === tierId) ?? null;
}

/**
 * Tarif uchun Lemon Squeezy variant ID. Zaxira mantiq ataylab yo'q: sozlanmagan
 * tarif null qaytaradi va checkout ochilmaydi, chunki umumiy VARIANT_ID ga
 * tushish qimmat tarifni arzon narxda sotib yuborardi (tier_id custom_data'da
 * ketgani uchun kredit to'liq yozilardi).
 */
export function variantIdFor(tierId: string): string | null {
	const perTier: Record<string, string | undefined> = {
		cosmic: env.LEMON_SQUEEZY_VARIANT_COSMIC,
		supernova: env.LEMON_SQUEEZY_VARIANT_SUPERNOVA,
		galaxy: env.LEMON_SQUEEZY_VARIANT_GALAXY
	};

	const specific = perTier[tierId];
	if (specific && !specific.startsWith('your_')) return specific;

	return null;
}
