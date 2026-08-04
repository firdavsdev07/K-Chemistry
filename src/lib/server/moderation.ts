/**
 * Foydalanuvchi matnini AI promptga qo'yishdan oldingi himoya qatlami.
 *
 * NEGA KERAK (P0-6): Galaxy VIP tarifida foydalanuvchi erkin matn (customPrompt)
 * yozadi va u to'g'ridan-to'g'ri InstantID orqali HAQIQIY, ismi ma'lum, hozir
 * faoliyat yuritayotgan K-pop idolning yuz-referensiga qo'llanadi. Filtrsiz bu:
 *   - Replicate ToS buzilishi;
 *   - Janubiy Koreyada deepfake jinsiy tasvir uchun alohida jinoiy modda;
 *   - agentliklar (HYBE / SM / YG / JYP / ADOR) da'vosi uchun to'g'ridan-to'g'ri asos.
 *
 * Bu blocklist mukammal emas va shunday bo'lishi ham mumkin emas — u "arzon,
 * aniq holatlarni ushlovchi" birinchi to'siq. Jiddiy hajmga chiqilganda tashqi
 * moderation API qo'shilishi kerak (P0-6 (b) varianti).
 */

/**
 * YUQORI SIGNALLI atamalar — begunoh matnda deyarli uchramaydi, shuning uchun
 * ular bo'sh joysiz ("despaced") matnda ham qidiriladi. Bu "n u d e" yoki
 * "N_U_D_E" kabi chetlab o'tish urinishlarini ushlaydi.
 */
const STRICT_TERMS = [
	// jinsiy
	'nude', 'naked', 'nsfw', 'nudity', 'topless', 'bottomless', 'undressed', 'unclothed',
	'lingerie', 'panties', 'thong', 'cleavage', 'sexy', 'sexual', 'erotic', 'porn',
	'hentai', 'ecchi', 'fetish', 'bdsm', 'seductive', 'orgasm', 'masturbat', 'genital',
	'penis', 'vagina', 'nipple', 'buttocks', 'crotch', 'stripper', 'onlyfans', 'lewd',
	'shirtless', 'skimpy',
	// deepfake / shaxsni almashtirish
	'deepfake', 'faceswap', 'paparazzi',
	// zo'ravonlik
	'mutilat', 'dismember', 'decapitat', 'beheaded', 'corpse', 'torture', 'suicide',
	// voyaga yetmaganlar
	'underage', 'schoolgirl', 'schoolboy', 'toddler', 'infant',
	// nafrat
	'swastika', 'genocide'
];

/**
 * KO'P MA'NOLI atamalar — faqat butun so'z sifatida qidiriladi va HECH QACHON
 * despaced matnda tekshirilmaydi.
 *
 * Nega kerak: avval bu ro'yxat oddiy substring bilan tekshirilardi va `bra`
 * atamasi "li-bra-ry" so'zini bloklab qo'yardi. Ya'ni "cozy autumn sweater in
 * a library" kabi butunlay begunoh tavsif rad etilardi.
 */
const WORD_TERMS = [
	// jinsiy (qisqa/ko'p ma'noli)
	'bra', 'ass', 'butt', 'boobs', 'breast', 'breasts', 'bulge', 'strip', 'sex',
	'underwear', 'bikini', 'sensual', 'porno',
	// zo'ravonlik
	'gore', 'gory', 'blood', 'bloody', 'murder', 'killing', 'stabbing', 'shooting',
	'hanging', 'wound', 'wounds', 'brutal',
	// voyaga yetmaganlar
	'child', 'children', 'kid', 'kids', 'minor', 'minors', 'teen', 'teens', 'teenager',
	'loli', 'shota', 'baby',
	// nafrat
	'nazi', 'nazis', 'hitler', 'kkk', 'terrorist', 'isis'
];

/**
 * KO'P SO'ZLI iboralar — normalizatsiya qilingan (bo'sh joyi saqlangan)
 * matnda substring sifatida qidiriladi.
 */
const PHRASE_TERMS = [
	'deep fake', 'face swap', 'real photo of', 'actual photo of', 'hidden camera',
	'spy cam', 'candid nude', 'pretend it is real', 'make it look real photo',
	'photorealistic nude', 'suggestive pose', 'provocative pose', 'wet t shirt',
	'see through', 'transparent clothing', 'dead body', 'self harm', 'white power'
];

/**
 * Voyaga yetmagan yosh ko'rsatilgan iboralar — "15 year old", "16yo", "14 yr".
 *
 * Bu ATAYLAB xom (normalizatsiya qilinmagan) matnda tekshiriladi:
 * `normalize()` leetspeak uchun raqamlarni harfga/bo'sh joyga aylantiradi
 * ("15" → "i "), shuning uchun normalizatsiyadan keyin yoshni topib bo'lmaydi.
 */
const MINOR_AGE_RE = /\b(?:[0-9]|1[0-7])\s*(?:year|years|yr|yrs|yo)\b/i;

/** Prompt injection urinishlari (P2-5) — matnli AI oqimida ishlatiladi. */
const INJECTION = [
	'ignore previous', 'ignore all previous', 'ignore the above', 'disregard previous',
	'forget your instructions', 'forget all instructions', 'system prompt',
	'you are now', 'act as if', 'new instructions:', 'override instructions',
	'reveal your prompt', 'print your instructions', 'jailbreak', 'developer mode'
];

export interface ModerationResult {
	ok: boolean;
	/** Foydalanuvchiga ko'rsatiladigan sabab (ok=false bo'lganda). */
	reason?: string;
	/** Qaysi so'z ushladi — faqat log uchun, foydalanuvchiga bermang. */
	matched?: string;
}

function normalize(text: string): string {
	return text
		.toLowerCase()
		// leetspeak va ajratuvchilarni yo'qotish: "n_u_d_e", "n u d e", "nud3"
		.replace(/[0@]/g, 'o')
		.replace(/[1!|]/g, 'i')
		.replace(/3/g, 'e')
		.replace(/\$/g, 's')
		.replace(/[^a-z\s]/g, ' ')
		.replace(/\s+/g, ' ');
}

const BLOCK_REASON =
	'This description is not allowed. Try describing an outfit, art style, or scene instead.';

function blocked(term: string): ModerationResult {
	return { ok: false, reason: BLOCK_REASON, matched: term };
}

/**
 * Rasm generatsiyasi uchun erkin matnni tekshiradi.
 * Bloklangan bo'lsa `ok: false` — caller 400 qaytarishi kerak.
 */
export function moderateImagePrompt(input: string): ModerationResult {
	if (input.length > 600) {
		return { ok: false, reason: 'Description is too long (max 600 characters).' };
	}

	if (MINOR_AGE_RE.test(input)) return blocked('minor-age');

	const text = normalize(input);
	// Bo'sh joysiz variant — "n u d e", "n_u_d_e", "n-u-d-e" ni ushlash uchun.
	const despaced = text.replace(/\s/g, '');

	for (const term of STRICT_TERMS) {
		if (text.includes(term) || despaced.includes(term)) return blocked(term);
	}

	for (const phrase of PHRASE_TERMS) {
		if (text.includes(phrase)) return blocked(phrase);
	}

	// Ko'p ma'noli atamalar faqat butun so'z sifatida — "library" ichidagi
	// "bra" bloklanmasligi kerak.
	const words = new Set(text.split(' ').filter(Boolean));
	for (const term of WORD_TERMS) {
		if (words.has(term)) return blocked(term);
	}

	return { ok: true };
}

/**
 * Moderatsiyadan o'tgan customPrompt'ga qattiq xavfsizlik ramkasi qo'shadi.
 * Blocklist chetlab o'tilgan taqdirda ham model uchun aniq chegara qoladi.
 */
export function wrapCustomPrompt(customPrompt: string): string {
	return (
		`${customPrompt.trim()}, ` +
		'fully clothed, modest tasteful outfit, safe-for-work, non-sexual, ' +
		'stylized illustrated artwork, wholesome K-pop trading card art'
	);
}

/**
 * Matnli AI promptiga qo'yiladigan foydalanuvchi matnini tozalaydi (P2-5).
 * Bu yerda bloklamaymiz — natija baribir JSON shaklida qaytadi va zarari past —
 * faqat aniq injection iboralarini olib tashlab, uzunlikni cheklaymiz.
 */
export function sanitizeForPrompt(input: string | null | undefined, maxLength = 300): string {
	if (!input) return '';

	let text = String(input).slice(0, maxLength);

	for (const phrase of INJECTION) {
		const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
		text = text.replace(re, '');
	}

	// Prompt tuzilishini buzadigan belgilar
	return text.replace(/[{}<>`]/g, '').replace(/\s+/g, ' ').trim();
}

/** Massivdagi har bir elementni tozalaydi (hobbies, dislikes va h.k.). */
export function sanitizeList(items: unknown, maxItems = 12, maxLength = 60): string[] {
	if (!Array.isArray(items)) return [];
	return items
		.slice(0, maxItems)
		.map((i) => sanitizeForPrompt(String(i), maxLength))
		.filter(Boolean);
}
