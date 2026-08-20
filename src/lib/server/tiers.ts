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
 * Paddle sandbox/live integratsiyasini sinash uchun ochiq tarif. Odatda
 * DEFAULT_TIERS/pricing_tiers'da yo'q. UI ham, checkout endpoint ham faqat
 * PADDLE_TEST_TIER_ENABLED='true' bo'lsa uni tan oladi — aks holda yashirin
 * tier ID orqali $1 premium olish yo'li ochiq qolmasligi kerak.
 */
export const TEST_TIER: PricingTier = { id: 'test', name: 'Payment Test', price: 1, credits: 10 };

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
	let tiers: PricingTier[];
	try {
		const db = getSupabaseAdmin();
		const rows = await cached('app-config', CACHE_5MIN, async () => {
			const { data } = await db.from('app_config').select('key, value');
			return data ?? [];
		});

		const raw = rows.find((r) => r.key === 'pricing_tiers')?.value as PricingTier[] | undefined;
		tiers =
			!Array.isArray(raw) || raw.length === 0
				? DEFAULT_TIERS
				: raw.map((t) => ({ ...t, credits: normalizeCredits(Number(t.credits) || 0) }));
	} catch (e) {
		console.error('[tiers] app_config o‘qib bo‘lmadi, zaxira tariflar ishlatiladi:', e);
		tiers = DEFAULT_TIERS;
	}

	// PADDLE_TEST_TIER_ENABLED aniq 'true' bo'lsagina Test tarifi ro'yxatga
	// qo'shiladi — sandboxda checkout'ni /pricing orqali sinash, live'da esa
	// faqat vaqtinchalik yoqilganda ko'rsatish uchun. Agar tarif app_config
	// ichida allaqachon bo'lsa (masalan admin qo'lda qo'shsa) qayta qo'shilmaydi.
	if (env.PADDLE_TEST_TIER_ENABLED === 'true' && !tiers.some((t) => t.id === TEST_TIER.id)) {
		return [...tiers, TEST_TIER];
	}

	return tiers;
}

export async function getTier(tierId: string): Promise<PricingTier | null> {
	if (tierId === TEST_TIER.id) {
		return env.PADDLE_TEST_TIER_ENABLED === 'true' ? TEST_TIER : null;
	}
	const tiers = await loadTiers();
	return tiers.find((t) => t.id === tierId) ?? null;
}

/**
 * Tarif uchun Paddle recurring price ID (`pri_...`). Zaxira mantiq ataylab
 * yo'q: sozlanmagan tarif null qaytaradi va checkout ochilmaydi, chunki umumiy
 * PRICE_ID'ga tushish qimmat tarifni arzon narxda sotib yuborardi (tier_id
 * custom_data'da ketgani uchun kredit to'liq yozilardi).
 */
export function paddlePriceIdFor(tierId: string): string | null {
	const perTier: Record<string, string | undefined> = {
		cosmic: env.PADDLE_PRICE_COSMIC,
		supernova: env.PADDLE_PRICE_SUPERNOVA,
		galaxy: env.PADDLE_PRICE_GALAXY,
		test: env.PADDLE_PRICE_TEST
	};

	const specific = perTier[tierId];
	if (specific && !specific.startsWith('your_')) return specific;

	return null;
}
