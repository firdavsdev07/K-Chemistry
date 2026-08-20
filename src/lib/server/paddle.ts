import { env } from '$env/dynamic/private';
import { PUBLIC_APP_URL } from '$env/static/public';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { paddlePriceIdFor } from './tiers';

/**
 * PADDLE_ENV=live => api.paddle.com, aks holda (yoki sozlanmagan bo'lsa)
 * sandbox-api.paddle.com — noto'g'ri sozlash haqiqiy kartaga urinishga emas,
 * xavfsiz tomonga (sandbox) og'ishi kerak.
 */
function paddleApiBase(): string {
	return env.PADDLE_ENV === 'live' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com';
}

function paddleHeaders(): Record<string, string> {
	return {
		Authorization: `Bearer ${env.PADDLE_API_KEY}`,
		'Content-Type': 'application/json'
	};
}

/** Paddle haqiqiy kalitlar bilan sozlanganmi (placeholder emasmi). */
export function isPaddleConfigured(): boolean {
	const key = env.PADDLE_API_KEY;
	return Boolean(key && !key.startsWith('your_'));
}

/**
 * Emailga mos Paddle mijozini topadi yoki yaratadi — checkout'da email
 * oldindan to'ldirilishi uchun. Ixtiyoriy: muvaffaqiyatsiz bo'lsa checkout
 * baribir customer_id'siz davom etadi (Paddle emailni checkout'da so'raydi).
 */
async function findOrCreatePaddleCustomer(email: string): Promise<string | null> {
	try {
		const searchRes = await fetch(
			`${paddleApiBase()}/customers?email=${encodeURIComponent(email)}&per_page=1`,
			{ headers: paddleHeaders() }
		);
		if (searchRes.ok) {
			const searchData = await searchRes.json();
			const existing = searchData?.data?.[0]?.id as string | undefined;
			if (existing) return existing;
		}

		const createRes = await fetch(`${paddleApiBase()}/customers`, {
			method: 'POST',
			headers: paddleHeaders(),
			body: JSON.stringify({ email })
		});
		if (!createRes.ok) return null;
		const createData = await createRes.json();
		return (createData?.data?.id as string | undefined) ?? null;
	} catch {
		return null;
	}
}

/**
 * Paddle transaction yaratadi va hosted checkout URL qaytaradi.
 *
 * `tierId` MAJBURIY va ikki joyga boradi:
 *   1) recurring price ID tanlashga — mijoz aynan tanlagan tarifga pul to'laydi;
 *   2) `custom_data` ichiga — webhook keyin qaysi tarif sotilganini shu yerdan
 *      o'qiydi va kerakli kreditni yozadi.
 *
 * `checkout.url` — Paddle.js payment-link sahifasi (`PUBLIC_APP_URL`/pay).
 * Paddle mijozni shu manzilga `?_ptxn=<transaction_id>` bilan qaytaradi;
 * o'sha sahifa Paddle.js'ni ishga tushirib overlay checkout'ni ochadi, u esa
 * muvaffaqiyatdan keyin `/dashboard?checkout=success`ga yo'naltiradi.
 */
export async function createCheckout(
	userId: string,
	userEmail: string,
	tierId: string
): Promise<string> {
	const priceId = paddlePriceIdFor(tierId);
	if (!priceId) {
		throw new Error(`Paddle price ID topilmadi (tier: ${tierId})`);
	}

	const customerId = await findOrCreatePaddleCustomer(userEmail);

	const body: Record<string, unknown> = {
		items: [{ price_id: priceId, quantity: 1 }],
		custom_data: { user_id: userId, tier_id: tierId },
		collection_mode: 'automatic',
		checkout: { url: `${PUBLIC_APP_URL}/pay` }
	};
	if (customerId) body.customer_id = customerId;

	const res = await fetch(`${paddleApiBase()}/transactions`, {
		method: 'POST',
		headers: paddleHeaders(),
		body: JSON.stringify(body)
	});

	if (!res.ok) {
		const err = await res.text();
		throw new Error(`Paddle checkout failed: ${err}`);
	}

	const data = await res.json();
	const checkoutUrl = data?.data?.checkout?.url as string | undefined;
	if (!checkoutUrl) {
		throw new Error('Paddle javobida transaction.checkout.url topilmadi');
	}
	return checkoutUrl;
}

// ─── Webhook imzosi ─────────────────────────────────────────────────────────
// Paddle-Signature sarlavhasi: "ts=1671552777;h1=eb4d0dbd9d...".
// Imzolangan payload = `${ts}:${xom_request_body}`, HMAC-SHA256 webhook
// maxfiy kaliti bilan. Bu funksiyalar $env'ga bog'liq emas — birlik testlarda
// to'g'ridan-to'g'ri chaqiriladi.

export function parsePaddleSignatureHeader(header: string): { ts: string; h1: string } | null {
	const parts: Record<string, string> = {};
	for (const kv of header.split(';')) {
		const eq = kv.indexOf('=');
		if (eq === -1) continue;
		parts[kv.slice(0, eq).trim()] = kv.slice(eq + 1).trim();
	}
	if (!parts.ts || !parts.h1) return null;
	return { ts: parts.ts, h1: parts.h1 };
}

export interface VerifyPaddleSignatureOptions {
	/** Replay hujumiga qarshi ruxsat etilgan eskirish (soniyada). Default 5 soniya. */
	toleranceSeconds?: number;
	/** Testlar uchun — "hozir" ni sun'iy belgilash imkonini beradi (ms). */
	now?: number;
}

export function verifyPaddleSignature(
	rawBody: string,
	signatureHeader: string,
	secret: string,
	options: VerifyPaddleSignatureOptions = {}
): boolean {
	const { toleranceSeconds = 5, now = Date.now() } = options;
	if (!secret || !signatureHeader) return false;

	const parsed = parsePaddleSignatureHeader(signatureHeader);
	if (!parsed) return false;

	const tsSeconds = Number(parsed.ts);
	if (!Number.isFinite(tsSeconds)) return false;

	const ageSeconds = Math.abs(now / 1000 - tsSeconds);
	if (ageSeconds > toleranceSeconds) return false;

	const expected = createHmac('sha256', secret).update(`${parsed.ts}:${rawBody}`).digest('hex');

	let expectedBuf: Buffer;
	let actualBuf: Buffer;
	try {
		expectedBuf = Buffer.from(expected, 'hex');
		actualBuf = Buffer.from(parsed.h1, 'hex');
	} catch {
		return false;
	}
	if (expectedBuf.length !== actualBuf.length) return false;

	try {
		return timingSafeEqual(expectedBuf, actualBuf);
	} catch {
		return false;
	}
}

/** $env'dan PADDLE_WEBHOOK_SECRET'ni o'qib pure verifyPaddleSignature()'ni chaqiradi. */
export function verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
	const secret = env.PADDLE_WEBHOOK_SECRET;
	if (!secret) return false;
	return verifyPaddleSignature(rawBody, signatureHeader, secret);
}

// ─── Hodisa turlari va sof (pure) yordamchi funksiyalar ────────────────────
// Bu tiplar va funksiyalar $env/fetch'ga bog'liq emas — /api/payment shu
// yerdan import qiladi, birlik testlar esa to'g'ridan-to'g'ri sinaydi.

export interface PaddleWebhookEvent {
	event_id: string;
	event_type: string;
	occurred_at: string;
	data: {
		id: string;
		status?: string;
		customer_id?: string | null;
		subscription_id?: string | null;
		custom_data?: { user_id?: string; tier_id?: string } | null;
		currency_code?: string;
		/** Transaction hodisalarida — pul miqdori kichik birlikda (masalan sentda), string. */
		details?: { totals?: { total?: string; grand_total?: string } };
		/** Subscription hodisalarida — joriy to'langan davr. */
		current_billing_period?: { starts_at?: string; ends_at?: string } | null;
		next_billed_at?: string | null;
		canceled_at?: string | null;
	};
}

/** custom_data faqat transaction/subscription hodisalarida bo'ladi — bo'lmasa bog'lay olmaymiz. */
export function extractUserId(event: PaddleWebhookEvent): string | undefined {
	return event.data.custom_data?.user_id;
}

export function extractTierId(event: PaddleWebhookEvent): string | undefined {
	return event.data.custom_data?.tier_id;
}

/** Paddle kichik birlikda ("999") string qaytaradi — asosiy valyuta birligiga o'giradi. */
export function amountFromMinorUnits(minorUnits: string | undefined): number {
	const n = Number(minorUnits ?? 0);
	return Number.isFinite(n) ? n / 100 : 0;
}

/**
 * `transaction.paid` VA `transaction.completed` ikkalasi ham "to'landi" degani —
 * lekin faqat `completed` fulfillment nuqtasi (Paddle rasmiy hujjati). Agar
 * ikkalasida ham kredit yozilsa, mijoz bir marta to'lab ikki barobar kredit
 * olardi. Shu sabab boshqa hodisalar (masalan transaction.paid) e'tiborsiz
 * qoldiriladi.
 */
export function isFulfillmentEvent(eventType: string): boolean {
	return eventType === 'transaction.completed';
}

/**
 * `payments.paddle_transaction_id` unique bo'lgani uchun bitta transaction
 * ikki marta kredit yozib qo'ymasligi kerak — bu funksiya webhook route'dagi
 * "avval ham 'completed' holatida yozilganmi" tekshiruvini pure holda ifodalaydi.
 */
export function isDuplicateFulfillment(
	existingStatus: string | null | undefined,
	newStatus: string
): boolean {
	return existingStatus === 'completed' && newStatus === 'completed';
}

/** Yangilanish kechiksa premium uzilib qolmasin uchun zaxira kunlar. */
export const GRACE_DAYS = 3;

/** ISO sanaga zaxira kunlarni qo'shadi; sana yaroqsiz bo'lsa null qaytaradi. */
export function withGraceDays(iso: string | null | undefined, graceDays = GRACE_DAYS): string | null {
	if (!iso) return null;
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return null;
	d.setDate(d.getDate() + graceDays);
	return d.toISOString();
}

/** Hozirdan bir oy + zaxira. Hodisa aniq sanani bermaganda ishlatiladi. */
export function fallbackCycleEnd(graceDays = GRACE_DAYS, from = new Date()): string {
	const d = new Date(from);
	d.setMonth(d.getMonth() + 1);
	d.setDate(d.getDate() + graceDays);
	return d.toISOString();
}

/**
 * Subscription hodisasidan premium qачон tugashini aniqlaydi:
 * joriy davr oxiri (`current_billing_period.ends_at`) > `next_billed_at` >
 * zaxira sifatida bir oy keyin. Har biriga GRACE_DAYS qo'shiladi — yangilanish
 * webhook'i biroz kechiksa ham foydalanuvchi premiumdan uzilib qolmasin.
 */
export function premiumUntilFromSubscription(event: PaddleWebhookEvent): string {
	const endsAt = event.data.current_billing_period?.ends_at ?? event.data.next_billed_at;
	return withGraceDays(endsAt) ?? fallbackCycleEnd();
}
