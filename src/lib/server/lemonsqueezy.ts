import { LEMON_SQUEEZY_API_KEY, LEMON_SQUEEZY_WEBHOOK_SECRET, LEMON_SQUEEZY_STORE_ID, LEMON_SQUEEZY_VARIANT_ID } from '$env/static/private';
import { PUBLIC_APP_URL } from '$env/static/public';
import { createHmac, timingSafeEqual } from 'crypto';

const LS_API_BASE = 'https://api.lemonsqueezy.com/v1';

function lsHeaders(): Record<string, string> {
	return {
		Authorization: `Bearer ${LEMON_SQUEEZY_API_KEY}`,
		Accept: 'application/vnd.api+json',
		'Content-Type': 'application/vnd.api+json'
	};
}

export async function createCheckout(userId: string, userEmail: string): Promise<string> {
	const body = {
		data: {
			type: 'checkouts',
			attributes: {
				checkout_data: {
					email: userEmail,
					custom: { user_id: userId }
				},
				product_options: {
					redirect_url: `${PUBLIC_APP_URL}/dashboard`
				}
			},
			relationships: {
				store: {
					data: { type: 'stores', id: LEMON_SQUEEZY_STORE_ID }
				},
				variant: {
					data: { type: 'variants', id: LEMON_SQUEEZY_VARIANT_ID }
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
	const hmac = createHmac('sha256', LEMON_SQUEEZY_WEBHOOK_SECRET);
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
		custom_data?: { user_id?: string };
	};
	data: {
		id: string;
		attributes: {
			status: string;
			total: number;
			currency: string;
			order_number: number;
		};
	};
}
