import type { Sharp } from 'sharp';
import { runReplicate, FACE_STYLIZE_VERSION } from './replicate';

// face-to-many'ga beriladigan asosiy prompt — real fotoni to'g'ridan-to'g'ri
// quvnoq, chizilgan/cartoon uslubga o'tkazadi (yuz o'xshashligi InstantID orqali
// saqlanadi). Parametrlar (denoising/instant_id/prompt_strength) haqiqiy Replicate
// chaqiruvlari bilan qo'lda sinab tanlandi — style enum ("3D"/"Toy"/"Clay") yolg'iz
// o'zi deyarli ta'sir qilmaydi, InstantID yuzni hali ham fotorealistik tortadi;
// denoising_strength'ni 0.85 ga, instant_id_strength'ni 0.7 ga tushirib,
// prompt_strength'ni 6 ga oshirgach sochi/kiyimi/aksessuarlarida aniq
// cel-shaded/bold-outline uslub chiqadi, yuz esa hamon tanilarli qoladi.
// Diqqat: ifoda/poza SHART emas shu yerda belgilanmasin — Duo kartada ikkala
// odam (fan/idol) endi ATAYLAB har xil poza/ifoda oladi (biri kulayotgan, biri
// "sigma" qarash) — caller (generate-ai-card) buni styleDesc orqali beradi.
const CARTOON_BASE = 'cartoon illustration, cel-shaded, bold outlines, illustrated K-pop trading card art';
// "blemishes/spots/marks on face/skin" 2026-07-08 qo'shildi — Anime uslubidagi
// "star-shaped face stickers" so'zi yuzda g'alati pushti dog' chizilishiga sabab
// bo'lgani aniqlangach (o'sha so'z olib tashlandi), boshqa uslublarda ham
// ehtiyot chorasi sifatida yuzda kutilmagan belgi chiqmasligi uchun qo'shildi.
const CARTOON_NEGATIVE_PROMPT =
	'photorealistic, realistic skin texture, photo, sad, angry, serious expression, dark, gloomy, scary, blurry, extra limbs, extra people, ' +
	'blemishes, spots on skin, marks on face, stickers on face, moles, acne, dirt on face';

/**
 * Real fotoni (data: URI yoki https URL) quvnoq/chizilgan uslubga o'tkazadi.
 * `styleDesc` — kiyim/soch/badiiy yo'nalishni ham o'z ichiga olgan TO'LIQ uslub
 * tavsifi bo'lishi kerak, faqat fon emas — aks holda barcha uslublar bir xil
 * "generic cartoon" ko'rinishga tushib qoladi (avval shunday muammo bo'lgan edi).
 */
export function stylizePhoto(image: string, styleDesc: string): Promise<string | null> {
	return runReplicate(FACE_STYLIZE_VERSION, {
		image,
		style: 'Toy',
		prompt: `${CARTOON_BASE}, ${styleDesc}`,
		negative_prompt: CARTOON_NEGATIVE_PROMPT,
		denoising_strength: 0.85,
		instant_id_strength: 0.7,
		prompt_strength: 6,
		// Bu parametr topilmaguncha kiyim/soch/poza deyarli o'zgarmasdi — depth
		// controlnet original fotoning siluetini juda qattiq saqlar edi (default 0.8).
		// 0.35'ga tushirilgach haqiqiy Replicate chaqiruvi bilan tasdiqlandi: soch,
		// kiyim, fon endi promptga mos ravishda TO'LIQ o'zgaradi, yuz esa hamon
		// tanilarli qoladi (instant_id_strength buni alohida ta'minlaydi).
		control_depth_strength: 0.35
	});
}

export interface ColorGrade {
	/** Retro uchun — qora-oq + iliq sepia tint (grayscale bilan birga ishlatilmaydi, .tint() o'zi grayscale qiladi) */
	sepia?: boolean;
	grayscale?: boolean;
	tint?: { r: number; g: number; b: number };
	saturation?: number;
	brightness?: number;
}

/**
 * Kartaning umumiy uslubiga mos rang-tus filtrini FINAL birlashtirilgan rasmga
 * (ikkala yarimga bittada, alohida-alohida emas) qo'llaydi — shunda fan va idol
 * bitta xil "yorug'lik/kayfiyat"da ko'rinadi ("ikki fotoni yelimlab qo'yish" emas,
 * "bitta sahna" taassuroti beradi). AI promptga qanchalik rioya qilishidan qat'i
 * nazar uslublar orasidagi vizual farqni kafolatlaydi.
 */
export function applyColorGrade(image: Sharp, grade: ColorGrade): Sharp {
	let img = image;
	if (grade.saturation !== undefined || grade.brightness !== undefined) {
		img = img.modulate({ saturation: grade.saturation ?? 1, brightness: grade.brightness ?? 1 });
	}
	if (grade.sepia) {
		img = img.tint({ r: 214, g: 179, b: 130 });
	} else if (grade.grayscale) {
		img = img.grayscale();
	} else if (grade.tint) {
		img = img.tint(grade.tint);
	}
	return img;
}
