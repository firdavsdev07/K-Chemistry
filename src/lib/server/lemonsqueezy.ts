import { env } from '$env/dynamic/private';
import { PUBLIC_APP_URL } from '$env/static/public';
import { createHmac, timingSafeEqual } from 'crypto';
import { variantIdFor } from './tiers';

const LS_API_BASE = 'https://api.lemonsqueezy.com/v1';

function lsHeaders(): Record<string, string> {
	return {
		Authorization: `Bearer ${env.LEMON_SQUEEZY_API_KEY}`,
		Accept: 'application/vnd.api+json',
		'Content-Type': 'application/vnd.api+json'
	};
}

/** LS haqiqiy kalitlar bilan sozlanganmi (placeholder emasmi). */
export function isLemonSqueezyConfigured(): boolean {
	const key = env.LEMON_SQUEEZY_API_KEY;
	return Boolean(key && !key.startsWith('your_'));
}

/**
 * Checkout yaratadi.
 *
 * `tierId` MAJBURIY va ikki joyga boradi:
 *   1) variant ID tanlashga — mijoz aynan tanlagan tarifga pul to'laydi;
 *   2) `checkout_data.custom` ichiga — webhook keyin qaysi tarif sotilganini
 *      shu yerdan o'qiydi va kerakli kreditni yozadi.
 * Avval tierId umuman uzatilmasdi: barcha tariflar bitta variantga ketardi
 * va webhook kredit yozmasdi.
 */
export async function createCheckout(
	userId: string,
	userEmail: string,
	tierId: string
): Promise<string> {
	const variantId = variantIdFor(tierId);
	if (!variantId) {
		throw new Error(`Lemon Squeezy variant ID topilmadi (tier: ${tierId})`);
	}

	const storeId = env.LEMON_SQUEEZY_STORE_ID;
	if (!storeId || storeId.startsWith('your_')) {
		throw new Error('LEMON_SQUEEZY_STORE_ID sozlanmagan');
	}

	const body = {
		data: {
			type: 'checkouts',
			attributes: {
				checkout_data: {
					email: userEmail,
					custom: { user_id: userId, tier_id: tierId }
				},
				product_options: {
					// `?checkout=success` => dashboard webhook kelguncha "faollashtirilmoqda" holatini ko'rsatadi.
					redirect_url: `${PUBLIC_APP_URL}/dashboard?checkout=success`
				}
			},
			relationships: {
				store: {
					data: { type: 'stores', id: storeId }
				},
				variant: {
					data: { type: 'variants', id: variantId }
				}
			}
		}
	};

	const res = await fetch(`${LS_API_BASE}/checkouts`, {
		method: 'POST',
		headers: lsHeaders(),
		body: JSON.stringify(body)
	});

	if (!res.ok) {
		const err = await res.text();
		throw new Error(`Lemon Squeezy checkout failed: ${err}`);
	}

	const data = await res.json();
	return data.data.attributes.url as string;
}

export function verifyWebhookSignature(payload: string, signature: string): boolean {
	const secret = env.LEMON_SQUEEZY_WEBHOOK_SECRET;
	if (!secret) return false;

	const hmac = createHmac('sha256', secret);
	hmac.update(payload);
	const digest = hmac.digest('hex');

	try {
		return timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(signature, 'hex'));
	} catch {
		return false;
	}
}

export interface LSWebhookEvent {
	meta: {
		event_name: string;
		/** checkout_data.custom — createCheckout() yuborgan qiymatlar */
		custom_data?: { user_id?: string; tier_id?: string };
	};
	data: {
		id: string;
		attributes: {
			status: string;
			total: number;
			currency: string;
			order_number?: number;
			/** Obuna uchun — joriy to'langan davr qachon tugaydi */
			ends_at?: string | null;
			renews_at?: string | null;
			refunded?: boolean;
			refunded_at?: string | null;
			/** order_created hodisasida tarif variantini aniqlash uchun zaxira */
			first_order_item?: { variant_id?: number | string };
		};
	};
}
