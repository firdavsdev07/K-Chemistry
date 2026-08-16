import { env } from '$env/dynamic/private';

export function hasReplicateKey(): boolean {
	return Boolean(env.REPLICATE_API_TOKEN || env.REPLICATE_API_KEY);
}

/** fetch — tarmoq uzilishlarida (ETIMEDOUT va h.k.) bir necha marta qayta uriniladi */
export async function fetchWithRetry(
	url: string,
	opts?: RequestInit,
	tries = 3,
	delayMs = 4000
): Promise<Response> {
	let lastError: unknown;
	for (let i = 0; i < tries; i++) {
		try {
			return await fetch(url, opts);
		} catch (e) {
			lastError = e;
			if (i < tries - 1) await new Promise((r) => setTimeout(r, delayMs));
		}
	}
	throw lastError;
}

// MUHIM: bu yerda ataylab hech qanday global navbat/sun'iy kechikish YO'Q.
// Avval (bitta foydalanuvchi, $6 balans bilan sinovda) shunday navbat qo'yilgan
// edi — lekin u BUTUN process uchun umumiy edi: balans sog'lom bo'lganda ham
// har bir chaqiruvni ~1.5s'ga cheklab, o'zi bottleneck'ga aylanardi (100
// foydalanuvchi × 10 chaqiruv = 1000 so'rov, hammasi bitta navbatda — soatlab
// kutish). Buning o'rniga faqat REAKTIV yondashuv: so'rovlar erkin (parallel)
// ketadi, faqat 429 kelganda O'SHA CHAQIRUV serverning o'zi bergan `retry_after`
// vaqtiga qarab kutib qayta uradi. Balans sog'lom bo'lsa (>$5, ayniqsa >$20) —
// Replicate'ning haqiqiy limiti 600 so'rov/daqiqa, hech qanday sun'iy cheklov
// kerak emas, 100+ bir vaqtdagi foydalanuvchini bemalol ko'taradi. Balans past
// bo'lsa — har chaqiruv mustaqil ravishda "6/daqiqa" chegarasiga moslashib,
// asta-sekin (lekin muvaffaqiyatli) o'tadi, umumiy tizimni to'xtatib qo'ymaydi.
//
// BYUDJET (P2-1): avval bu yerda 8 martagacha retry bor edi (~68s), undan keyin
// YANA 90s polling deadline — jami vaqt funksiyaning maxDuration'idan oson
// oshib ketardi va foydalanuvchi 502/timeout olardi. Endi retry ham, polling
// ham BITTA umumiy `deadline` ichida ishlaydi: qancha vaqt qolganini bilmasdan
// kutmaymiz.
async function createPrediction(
	key: string,
	version: string,
	input: Record<string, unknown>,
	deadline: number
): Promise<Response | null> {
	for (let attempt = 0; Date.now() < deadline; attempt++) {
		const res = await fetchWithRetry('https://api.replicate.com/v1/predictions', {
			method: 'POST',
			headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({ version, input })
		});
		if (res.status !== 429) return res;

		const body: { retry_after?: number } = await res.json().catch(() => ({}));
		const waitMs = Math.max(1000, Math.ceil((body.retry_after ?? 8) * 1000)) + 500;

		// Kutish byudjetdan oshsa — umuman kutmaymiz, darhol taslim bo'lamiz,
		// caller esa mockup/xatoga o'tadi (foydalanuvchi kutib qolmaydi).
		if (Date.now() + waitMs >= deadline) {
			console.warn('[replicate] 429 — byudjet tugadi, qayta urinilmaydi');
			return null;
		}

		console.warn(
			`[replicate] 429 (throttled), retry_after=${body.retry_after ?? '?'}s — ${waitMs}ms kutib qayta urinilmoqda (${attempt + 1})`
		);
		await new Promise((r) => setTimeout(r, waitMs));
	}
	return null;
}

/**
 * Replicate prediction yaratadi va tugaguncha poll qiladi.
 * Natija URL (output birinchi elementi) yoki null — caller fallback'ga o'tadi.
 */
export async function runReplicate(
	version: string,
	input: Record<string, unknown>,
	maxWaitMs = 45_000
): Promise<string | null> {
	const key = env.REPLICATE_API_TOKEN || env.REPLICATE_API_KEY;
	if (!key) return null;

	// Bitta umumiy muddat: 429-retry ham, natijani kutish ham shu ichida.
	const deadline = Date.now() + maxWaitMs;

	try {
		const res = await createPrediction(key, version, input, deadline);
		if (!res || !res.ok) {
			const errText = res ? (await res.text()).slice(0, 300) : 'Connection / authorization failed';
			console.error(
				'[replicate] create failed:',
				res?.status,
				errText
			);
			throw new Error(`Replicate API error: ${res?.status || 'unknown'}. ${errText}`);
		}

		let prediction = await res.json();

		while (
			prediction.status !== 'succeeded' &&
			prediction.status !== 'failed' &&
			prediction.status !== 'canceled' &&
			Date.now() < deadline
		) {
			await new Promise((r) => setTimeout(r, 1000));
			try {
				const check = await fetch(prediction.urls.get, {
					headers: { Authorization: `Bearer ${key}` }
				});
				if (check.ok) prediction = await check.json();
			} catch {
				// poll paytidagi tarmoq uzilishi — keyingi iteratsiyada qayta uriniladi
			}
		}

		if (prediction.status !== 'succeeded') {
			console.error('[replicate] prediction ended as:', prediction.status, prediction.error ?? '');
			throw new Error(prediction.error || `Prediction ended as ${prediction.status}`);
		}
		const output = prediction.output;
		return (Array.isArray(output) ? output[0] : output) ?? null;
	} catch (e) {
		console.error('[replicate] request failed:', e);
		throw e;
	}
}

// fofr/face-to-many — InstantID asosida, yuz o'xshashligini saqlab, rasmni
// chizilgan/cartoon uslubga o'tkazadi (style: "3D" | "Toy" | "Emoji" | ...)
export const FACE_STYLIZE_VERSION =
	'a07f252abbbd832009640b27f063ea52d87d7a23a185ca165bec23b5adc8deaf';
