import type { CompatibilityResult } from './types';

/**
 * Groq javobini tekshirib, kutilgan shaklga keltiradi.
 *
 * NEGA (TODO_BUGS_LIST → RUNTIME CRASH): avval `groqJSON()` natijasi
 * to'g'ridan-to'g'ri `CompatibilityResult` deb qabul qilinardi. LLM biror
 * kalitni tashlab ketsa yoki `score` ni string qaytarsa — server keyinroq,
 * masalan result sahifasini render qilishda yiqilardi, foydalanuvchi esa
 * o'z natijasini butunlay yo'qotardi (test qayta topshirilishi kerak bo'lardi).
 *
 * Bu yerda ataylab THROW QILMAYMIZ: yetishmagan matn o'rniga neytral zaxira
 * qo'yiladi. Bitta bo'sh maydon butun o'qishni yo'qotishdan yaxshiroq.
 * Zod qo'shilmadi — bitta shakl uchun yangi dependency ortiqcha.
 */

const PREMIUM_KEYS = [
	'howIdolSeesYou',
	'dangerousSide',
	'bestMatchInGroup',
	'idolMessage',
	'twinFlameKarma',
	'loveLanguage',
	'destinyProphecy'
] as const;

const FALLBACK_TEXT = 'The stars are still aligning on this one — check back soon.';

function asText(value: unknown, fallback = FALLBACK_TEXT): string {
	if (typeof value === 'string' && value.trim().length > 0) return value.trim();
	return fallback;
}

function clampScore(value: unknown): number {
	const n = Number(value);
	if (!Number.isFinite(n)) return 72; // neytral-ijobiy zaxira
	return Math.min(98, Math.max(45, Math.round(n)));
}

export function validateCompatibilityResult(raw: unknown): CompatibilityResult {
	const obj = (raw ?? {}) as Record<string, unknown>;

	const rawInsights = Array.isArray(obj.freeInsights) ? obj.freeInsights : [];
	const freeInsights = rawInsights
		.filter((i) => typeof i === 'string' && i.trim().length > 0)
		.map((i) => (i as string).trim())
		.slice(0, 3);

	// Uchtaga yetkazamiz — UI aynan uchta kartani kutadi.
	while (freeInsights.length < 3) {
		freeInsights.push(FALLBACK_TEXT);
	}

	const rawPremium = (obj.premiumData ?? {}) as Record<string, unknown>;
	const premiumData = {} as CompatibilityResult['premiumData'];
	for (const key of PREMIUM_KEYS) {
		premiumData[key] = asText(rawPremium[key]);
	}

	return {
		score: clampScore(obj.score),
		freeInsights,
		premiumData
	};
}

/** Javobda hech bo'lmasa asosiy maydonlar bormi — log/alert uchun. */
export function isDegradedResult(result: CompatibilityResult): boolean {
	return (
		result.freeInsights.some((i) => i === FALLBACK_TEXT) ||
		Object.values(result.premiumData).some((v) => v === FALLBACK_TEXT)
	);
}
