import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { verifyWebhookSignature, type LSWebhookEvent } from '$lib/server/lemonsqueezy';
import { getSupabaseAdmin } from '$lib/server/supabase';

export const POST: RequestHandler = async ({ request }) => {
	const signature = request.headers.get('x-signature') ?? '';
	const payload = await request.text();

	if (!verifyWebhookSignature(payload, signature)) {
		throw error(401, 'Invalid webhook signature');
	}

	const event: LSWebhookEvent = JSON.parse(payload);
	const eventName = event.meta.event_name;
	const db = getSupabaseAdmin();

	if (eventName === 'order_created' || eventName === 'subscription_created') {
		const userId = event.meta.custom_data?.user_id;
		if (!userId) return json({ ok: true });

		await db.from('payments').upsert({
			user_id: userId,
			lemon_squeezy_id: event.data.id,
			status: event.data.attributes.status,
			amount: event.data.attributes.total / 100,
			currency: event.data.attributes.currency
		});

		if (event.data.attributes.status === 'paid') {
			const premiumUntil = new Date();
			premiumUntil.setMonth(premiumUntil.getMonth() + 1);

			await db
				.from('profiles')
				.update({
					is_premium: true,
					premium_until: premiumUntil.toISOString()
				})
				.eq('id', userId);
		}
	}

	if (eventName === 'subscription_cancelled' || eventName === 'subscription_expired') {
		const userId = event.meta.custom_data?.user_id;
		if (userId) {
			await db
				.from('profiles')
				.update({ is_premium: false, premium_until: null })
				.eq('id', userId);
		}
	}

	return json({ ok: true });
};
