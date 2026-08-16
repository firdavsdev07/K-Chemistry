/**
 * Tarif nishoni matni (Sidebar va Dashboard uchun umumiy).
 *
 * NEGA alohida fayl: avval ikkala joyda ham matn qotib yozilgan edi
 * (`{isPremium ? 'Cosmic Member' : 'Free Plan'}`) — ya'ni Pro Fan yoki VIP
 * Galaxy sotib olgan foydalanuvchiga ham "Cosmic Member" ko'rinardi. Eng qimmat
 * tarifni sotib olgan odam eng arzon tarif nomini ko'rishi — to'g'ridan-to'g'ri
 * mahsulot xatosi, shuning uchun matn `plan_tier` dan hisoblanadi.
 *
 * NEGA nom ro'yxatdan olinadi: tarif nomlari admin panelda o'zgartiriladi
 * (`app_config.pricing_tiers`), demak bu yerda ham qotib yozilmasligi kerak.
 * Ro'yxat yetib kelmasa quyidagi zaxira nomlar ishlatiladi.
 */

export interface PlanTierInfo {
	id: string;
	name: string;
}

/** `tiers` yetib kelmagan holat uchun — DEFAULT_TIERS (server/tiers.ts) bilan mos. */
const FALLBACK_NAMES: Record<string, string> = {
	cosmic: 'Cosmic',
	supernova: 'Pro Fan',
	galaxy: 'VIP Galaxy'
};

/**
 * Premium foydalanuvchi uchun nishon matni, masalan "VIP Galaxy Member".
 *
 * `plan_tier` = "free" bo'lsa-yu, foydalanuvchi baribir premium bo'lsa
 * (masalan qo'lda aktivatsiya) — neytral "Premium Member" qaytadi.
 */
export function planLabel(
	planTier: string | null | undefined,
	tiers?: PlanTierInfo[] | null
): string {
	const id = (planTier ?? '').trim();
	if (!id || id === 'free') return 'Premium Member';

	const fromConfig = tiers?.find((t) => t.id === id)?.name;
	const raw = fromConfig ?? FALLBACK_NAMES[id] ?? id;

	// "Cosmic Pass" → "Cosmic": nishonda "Pass Member" g'aliz eshitiladi.
	const base = raw.replace(/\s*pass\s*$/i, '').trim() || id;
	const pretty = base.charAt(0).toUpperCase() + base.slice(1);

	return `${pretty} Member`;
}
