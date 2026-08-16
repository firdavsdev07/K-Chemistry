import type { CompatibilityResult } from './types';

/**
 * AI javobini tekshirib, kutilgan shaklga keltiradi.
 *
 * NEGA (TODO_BUGS_LIST → RUNTIME CRASH): avval `aiJSON()` natijasi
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

/**
 * Premium maydonlar UI'da BIR XIL O'LCHAMDAGI kolleksion kartalarda ko'rsatiladi
 * (FlipCard, qat'iy 3:4). Promptda har bir maydondan "aynan 4 gap" so'raladi,
 * lekin LLM gap va so'z sanashda ishonchsiz: bittasiga 3, boshqasiga 8 gap
 * yozib qo'yadi. Natijada bir kartada matn yarim bo'sh, boshqasida sig'may
 * skroll bo'lib qoladi — 7 ta karta yonma-yon turgani uchun bu darrov ko'rinadi.
 *
 * Shuning uchun chegara SERVERDA kafolatlanadi: ortiqcha gaplar tashlanadi.
 * Kesish faqat GAP CHEGARASIDA bo'ladi — jumla o'rtasidan kesilsa matn uzilib
 * qolgandek ko'rinardi.
 */
const MAX_SENTENCES = 3;
const MAX_WORDS = 42;

function clampToCard(text: string): string {
	// Gaplarga ajratamiz (nuqta/undov/so'roqdan keyingi bo'shliq bo'yicha).
	const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g);

	let out = sentences
		? sentences.slice(0, MAX_SENTENCES).join('').trim()
		: text.trim();

	// Model juda uzun gaplar yozgan bo'lsa — so'z bo'yicha ikkinchi chegara.
	const words = out.split(/\s+/);
	if (words.length > MAX_WORDS) {
		const cut = words.slice(0, MAX_WORDS).join(' ');
		const lastEnd = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
		out = lastEnd > cut.length * 0.5 ? cut.slice(0, lastEnd + 1) : cut.replace(/[,;:\s]+$/, '') + '…';
	}

	return out;
}

function asText(value: unknown, fallback = FALLBACK_TEXT): string {
	if (typeof value === 'string' && value.trim().length > 0) return clampToCard(value.trim());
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

/** Nechta maydon zaxira matn bilan to'ldirilgan — qayta urinishlarni solishtirish uchun. */
export function countFallbacks(result: CompatibilityResult): number {
	return (
		result.freeInsights.filter((i) => i === FALLBACK_TEXT).length +
		Object.values(result.premiumData).filter((v) => v === FALLBACK_TEXT).length
	);
}

/** Javobda hech bo'lmasa asosiy maydonlar bormi — log/alert uchun. */
export function isDegradedResult(result: CompatibilityResult): boolean {
	return countFallbacks(result) > 0;
}
