/**
 * Burj va Sharq (xitoy) yil hayvonini SERVERDA hisoblaydi.
 *
 * NEGA: avval bu ish butunlay LLM'ga topshirilgan edi ("use this full date to
 * calculate their exact zodiac sign and Chinese zodiac animal year dynamically").
 * LLM chegara sanalarda (masalan 21-22 dekabr) muntazam adashadi va foydalanuvchi
 * o'z burjini biladi — noto'g'ri burj butun o'qishga bo'lgan ishonchni buzadi.
 * Bu determinal hisob, LLM'ga topshirish uchun sabab yo'q.
 */

export type ZodiacSign =
	| 'Capricorn' | 'Aquarius' | 'Pisces' | 'Aries' | 'Taurus' | 'Gemini'
	| 'Cancer' | 'Leo' | 'Virgo' | 'Libra' | 'Scorpio' | 'Sagittarius';

/** [oy (1-12), shu oyda burj boshlanadigan kun, burj nomi] */
const CUSPS: Array<[number, number, ZodiacSign]> = [
	[1, 20, 'Aquarius'],
	[2, 19, 'Pisces'],
	[3, 21, 'Aries'],
	[4, 20, 'Taurus'],
	[5, 21, 'Gemini'],
	[6, 21, 'Cancer'],
	[7, 23, 'Leo'],
	[8, 23, 'Virgo'],
	[9, 23, 'Libra'],
	[10, 23, 'Scorpio'],
	[11, 22, 'Sagittarius'],
	[12, 22, 'Capricorn']
];

export function getZodiacSign(month: number, day: number): ZodiacSign | null {
	if (!Number.isInteger(month) || !Number.isInteger(day)) return null;
	if (month < 1 || month > 12 || day < 1 || day > 31) return null;

	const cusp = CUSPS[month - 1];
	// Oy boshidagi kunlar hali OLDINGI burjga tegishli.
	if (day >= cusp[1]) return cusp[2];
	return CUSPS[(month + 10) % 12][2];
}

const CHINESE_ANIMALS = [
	'Monkey', 'Rooster', 'Dog', 'Pig', 'Rat', 'Ox',
	'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat'
] as const;

/**
 * Sharq yil hayvoni. DIQQAT: bu Grigoriy yiliga qarab hisoblanadi — haqiqiy
 * xitoy yangi yili yanvar oxiri / fevral boshida boshlanadi, shuning uchun
 * yanvar–fevralda tug'ilganlar uchun bir yil xato bo'lishi mumkin. Bu
 * "ko'ngilochar" kontekst uchun yetarli aniqlik; to'liq aniqlik kerak bo'lsa
 * oy taqvimi jadvali kerak bo'ladi.
 */
export function getChineseZodiac(year: number): string | null {
	if (!Number.isInteger(year) || year < 1900 || year > 2200) return null;
	return CHINESE_ANIMALS[year % 12];
}

export interface AstroInfo {
	zodiac: ZodiacSign | null;
	chineseZodiac: string | null;
}

/** Yil/oy/kunni (string yoki number) qabul qiladi — forma qiymatlari string keladi. */
export function computeAstro(
	year: string | number,
	month: string | number,
	day: string | number
): AstroInfo {
	const y = Number(year);
	const m = Number(month);
	const d = Number(day);

	return {
		zodiac: getZodiacSign(m, d),
		chineseZodiac: getChineseZodiac(y)
	};
}
