import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import sharp from 'sharp';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { checkIsPremium } from '$lib/server/premium';
import { getIdolRefDataUri, getUserPhotoDataUri } from '$lib/server/idol-refs';
import { hasReplicateKey, fetchWithRetry } from '$lib/server/replicate';
import { stylizePhoto, applyColorGrade, type ColorGrade } from '$lib/server/card-stylize';

export const config = { maxDuration: 90 };

// Duo karta: foydalanuvchi yuzi + idol yuzi — IKKALASI ham referens-fotodan olinadi,
// to'g'ridan-to'g'ri Replicate (face-to-many/InstantID) orqali. Gemini butunlay olib
// tashlandi (2026-07-08: kvota $0 edi, hech qachon ishlamasdi — har chaqiriqda
// behuda tarmoq vaqti yerdi). Ikkala stilizatsiya PARALLEL yuboriladi — Replicate'ning
// standart limiti (600 so'rov/daqiqa) buni bemalol ko'taradi, faqat hisob balansi
// $5 dan past bo'lganda kuchli throttling (6/daqiqa) qo'llanadi.
// Maqsad: romantik "sevgi" kartasi EMAS, ikkalasi baravar kulib turgan, quvnoq
// fan-uchrashuv lahzasi.
//
// Har bir uslub 4 ta aniq jihat bo'yicha alohida ishlab chiqilgan (2026-07-08,
// control_depth_strength=0.35 topilgach — endi prompt haqiqatan ham eshitiladi):
// (1) badiiy dizayn yo'nalishi, (2) kiyim, (3) tashqi ko'rinish (soch, aksessuar —
// ifoda/poza ATAYLAB shu yerda YO'Q, quyida POSE_FAN/POSE_IDOL orqali beriladi),
// (4) turgan joyi/fon. Bularsiz uslublar bir-biriga o'xshab qolgan edi (avvalgi
// muammo). `grade` — FINAL birlashtirilgan rasmga qo'llanadigan rang-tus filtri,
// AI promptga rioya qilishidan qat'i nazar vizual farqni kafolatlaydi.
const DUO_STYLES: Record<string, { prompt: string; grade: ColorGrade }> = {
	fantasy: {
		prompt:
			// Disney/Pixar tomon aniq yo'naltirilgan (2026-07-08, foydalanuvchi so'rovi
			// bilan). Kiyim "gown" (ayolcha libos)dan "tunic and cloak"ga o'zgartirildi —
			// bu ikkala jinsga ham mos, avval erkak fotosida g'alati chiqishi mumkin edi.
			'Disney/Pixar-style animated movie illustration, soft painterly 3D-cartoon rendering, whimsical storybook fairy-tale scene; ' +
			'wearing an elegant flowing fantasy tunic and cloak with leaf and vine embroidery and delicate gold trim; ' +
			'a flower crown with tiny glowing blossoms woven into the hair, soft luminous skin; ' +
			'standing in an ancient glowing forest clearing with giant softly-lit mushrooms, drifting fireflies, and a crystal pond reflecting starlight',
		grade: { saturation: 1.15, brightness: 1.05 }
	},
	anime: {
		prompt:
			// "Trendy... fashion" kabi so'zlar zamonaviy fotoga o'xshab qolishga olib
			// kelgan edi — endi "2D anime screenshot" bilan boshlanadi (kuchliroq og'irlik
			// uchun eng boshiga qo'yildi) va kiyim ham aniq "anime-style" deb belgilandi.
			// "small star-shaped face stickers" OLIB TASHLANDI (2026-07-08) — jonli
			// sinovda model buni yuzga chiroyli stiker emas, balki g'alati pushti
			// dog'/belgi sifatida chizib qo'yishi aniqlandi ("yulduzlarni yuzida dog'
			// bor" degan shikoyat aynan shundan edi).
			'2D Japanese anime screenshot style, bold clean linework, flat cel-shaded coloring, exaggerated large sparkling anime eyes, clear flawless skin; ' +
			'wearing an anime-style idol stage outfit — a cropped jacket with a bold graphic emblem over a fitted top, layered chain accessories; ' +
			'vivid pink-to-cyan gradient anime hair; ' +
			'standing on a rooftop at golden sunset with a neon Tokyo skyline, cherry blossom petals drifting past, dynamic manga speed-line energy in the background',
		grade: { saturation: 1.35 }
	},
	cyberpunk: {
		prompt:
			// Avvalgi versiya "hira" (xira/qorong'i, tungi yomg'ir) edi — foydalanuvchiga
			// yoqmadi. Endi yorqin, quvnoq, "multfilm" kayfiyatiga o'zgartirildi.
			'bright playful futuristic cartoon style, glossy candy-colored cel-shading; ' +
			'wearing a cute pastel-tech jacket with soft glowing trim and fun holographic sticker patches; ' +
			'bubblegum-pink and sky-blue glowing hair streaks, a cute round holographic visor pushed up on the head; ' +
			'standing in a colorful futuristic city plaza at golden dusk with soft glowing pastel neon signs and floating light orbs',
		grade: { tint: { r: 180, g: 210, b: 255 }, saturation: 1.25, brightness: 1.1 }
	},
	retro: {
		prompt:
			// "Bold psychedelic-pattern" haddan tashqari nomunosib/bachkana chiqishiga
			// sabab bo'lgan bo'lishi mumkin — nafisroq, ozroq naqshli variantga
			// almashtirildi.
			'vintage 1970s hand-painted concert-poster illustration with halftone print texture and warm nostalgic linework; ' +
			'wearing a stylish 1970s-inspired outfit with a wide collar and a subtle retro pattern, a tasteful scarf or medallion necklace accent; ' +
			'voluminous bouffant hairstyle, round vintage sunglasses pushed up; ' +
			'standing on a retro concert stage bathed in warm spotlight beams with disco-ball sparkle',
		grade: { sepia: true }
	}
};

// Duo kartada ikkalasi BIR XIL ifodada turib "ko'zguga o'xshab" qolmasligi uchun —
// fan va idolga ATAYLAB har xil ifoda beriladi, barcha uslublarda bir xil
// qo'llanadi. MUHIM CHEKLOV (haqiqiy Replicate sinovi bilan aniqlandi): InstantID
// yuzni "landmark" orqali saqlaganligi uchun kameradan YON tomonga qarash yoki
// "qo'llari qovushtirilgan" kabi to'liq poza o'zgarishini deyarli inkor qiladi —
// natija baribir old tomonga qarab turadi. Shuning uchun POSE_IDOL to'liq poza
// EMAS, faqat IFODA/kayfiyat orqali farqlantiradi (bu ishlashi tasdiqlangan).
const POSE_FAN =
	'head tilted slightly back, laughing heartily with genuine bright joy, warm open candid expression';
const POSE_IDOL =
	'calm confident close-lipped smile, chin slightly tilted down, cool composed expression, effortlessly confident "main character" energy';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.session) throw error(401, 'Sign in required');
	const userId = locals.session.user.id;

	let body: { stageName?: string; idolName?: string; idolGroup?: string; artStyle?: string };
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}
	const { stageName, idolName, idolGroup, artStyle } = body;
	if (!stageName) throw error(400, 'Missing stageName');

	const db = getSupabaseAdmin();
	const { data: profile } = await db
		.from('profiles')
		.select('is_premium, premium_until, photo_url')
		.eq('id', userId)
		.single();
	if (!checkIsPremium(profile)) throw error(403, 'Premium required');
	if (!profile?.photo_url) throw error(400, 'Upload your photo first');

	const fullIdolName = idolName ?? `${idolGroup ?? ''} ${stageName}`;
	const [userPhoto, idolRef] = await Promise.all([
		getUserPhotoDataUri(profile.photo_url),
		getIdolRefDataUri(fullIdolName)
	]);
	if (!userPhoto) throw error(400, 'Upload your photo first');
	if (!hasReplicateKey() || !idolRef) {
		return json({ success: false, error: 'Generation unavailable' }, { status: 502 });
	}

	const styleDef = DUO_STYLES[artStyle ?? ''] ?? DUO_STYLES.fantasy;

	try {
		const [leftStylized, rightStylized] = await Promise.all([
			stylizePhoto(userPhoto, `${styleDef.prompt}, ${POSE_FAN}`),
			stylizePhoto(idolRef, `${styleDef.prompt}, ${POSE_IDOL}`)
		]);
		if (!leftStylized || !rightStylized) throw new Error('stylize failed');

		const [leftBuf, rightBuf] = await Promise.all([
			fetchWithRetry(leftStylized).then((r) => r.arrayBuffer()),
			fetchWithRetry(rightStylized).then((r) => r.arrayBuffer())
		]);

		const W = 640;
		const H = 854;
		const half = Math.floor(W / 2);
		const [leftR, rightR] = await Promise.all([
			sharp(Buffer.from(leftBuf)).resize(half, H, { fit: 'cover' }).toBuffer(),
			sharp(Buffer.from(rightBuf)).resize(W - half, H, { fit: 'cover' }).toBuffer()
		]);

		const composite = sharp({ create: { width: W, height: H, channels: 3, background: '#000' } }).composite([
			{ input: leftR, left: 0, top: 0 },
			{ input: rightR, left: half, top: 0 }
		]);
		// Rang-tus filtri ikkala yarimga BITTADA (alohida emas) qo'llanadi — shunda
		// fan va idol bir xil "yorug'lik/kayfiyat"da ko'rinadi, ikki mustaqil foto
		// yelimlangandek emas.
		const final = await applyColorGrade(composite, styleDef.grade)
			.jpeg({ quality: 90 })
			.toBuffer();

		return json({
			success: true,
			url: `data:image/jpeg;base64,${final.toString('base64')}`,
			mode: 'replicate'
		});
	} catch (e) {
		console.error('[generate-ai-card] duo pipeline failed:', e);
		return json({ success: false, error: 'Generation failed' }, { status: 502 });
	}
};
