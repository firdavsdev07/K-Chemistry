import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	verifyWebhookSignature,
	extractUserId,
	extractTierId,
	amountFromMinorUnits,
	premiumUntilFromSubscription,
	fallbackCycleEnd,
	type PaddleWebhookEvent
} from '$lib/server/paddle';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { getTier } from '$lib/server/tiers';
import { alertError, sendTelegram } from '$lib/server/telegram';

type Db = ReturnType<typeof getSupabaseAdmin>;

/**
 * Yagona kredit fulfillment nuqtasi. Idempotentlik va poyga (race) himoyasi
 * ilova kodida emas — `fulfill_paddle_transaction` RPC ichida, unique index'ga
 * tayangan holda hal qilinadi (qarang: 018_paddle_billing.sql). Bu yerda faqat
 * "applied" natijasiga qarab log/alert yuboriladi.
 */
async function handleTransactionCompleted(db: Db, event: PaddleWebhookEvent) {
	const transactionId = event.data.id;
	const userId = extractUserId(event);
	const tierId = extractTierId(event);

	if (!userId || !tierId) {
		await alertError(
			'payment-webhook',
			new Error("transaction.completed: custom_data.user_id yoki tier_id yo'q"),
			{ transactionId }
		);
		return;
	}

	const tier = await getTier(tierId);
	if (!tier) {
		await alertError('payment-webhook', new Error(`Noma'lum tarif: ${tierId}`), {
			userId,
			tierId,
			transactionId
		});
		return;
	}

	const totals = event.data.details?.totals;
	const amount = amountFromMinorUnits(totals?.grand_total ?? totals?.total);
	const currency = event.data.currency_code ?? 'USD';

	// Aniq davr sanasi hali kelmagan bo'lishi mumkin (subscription.created
	// bilan bir vaqtda yoki keyinroq keladi) — vaqtincha bir oy + zaxira,
	// subscription hodisasi kelganda premium_until aniq sanaga yangilanadi.
	const premiumUntil = fallbackCycleEnd();

	const { data: applied, error: rpcErr } = await db.rpc('fulfill_paddle_transaction', {
		p_user_id: userId,
		p_transaction_id: transactionId,
		p_subscription_id: event.data.subscription_id ?? null,
		p_amount: amount,
		p_currency: currency,
		p_tier: tier.id,
		p_credits: tier.credits,
		p_premium_until: premiumUntil
	});

	if (rpcErr) {
		await alertError('payment-webhook', rpcErr, { userId, tierId, transactionId });
		throw rpcErr;
	}

	if (!applied) {
		console.log(`[payment] ${transactionId} allaqachon fulfil qilingan — o'tkazib yuborildi`);
		return;
	}

	await sendTelegram(
		`💳 To'lov qabul qilindi\nTarif: ${tier.name} ($${tier.price})\nKredit: ${tier.credits}\nUser: ${userId}`
	);
}

/**
 * subscription.created/activated/updated/canceled — faqat `premium_until`ni
 * joriy to'langan davrga moslaydi, kredit YOZMAYDI (kredit yagona manbasi —
 * transaction.completed). `canceled`da ham xuddi shu mantiq ishlaydi: Paddle
 * `current_billing_period.ends_at`ni bekor qilingandan keyin ham to'langan
 * davr oxirigacha beradi, shuning uchun mijoz shu vaqtgacha premium bo'lib
 * qoladi — darhol is_premium=false qilinmaydi.
 */
async function handleSubscriptionUpdate(db: Db, event: PaddleWebhookEvent) {
	const userId = extractUserId(event);
	if (!userId) {
		await alertError(
			'payment-webhook',
			new Error(`${event.event_type}: custom_data.user_id yo'q`),
			{ subscriptionId: event.data.id }
		);
		return;
	}

	const premiumUntil = premiumUntilFromSubscription(event);

	const { error: dbErr } = await db
		.from('profiles')
		.update({ is_premium: true, premium_until: premiumUntil })
		.eq('id', userId);

	if (dbErr) throw dbErr;

	if (event.event_type === 'subscription.canceled') {
		await sendTelegram(
			`🚪 Obuna bekor qilindi\nUser: ${userId}\nAmal qiladi: ${premiumUntil}`
		);
	}
}

/**
 * subscription.past_due — Paddle avtomatik qayta urinadi (dunning). Premium
 * darhol o'chirilmaydi (mijoz hali qutulish imkoniga ega bo'lishi kerak) va
 * yangi kredit ham berilmaydi — faqat kuzatuv uchun qayd/ogohlantirish.
 * Yakuniy holat keyingi subscription.canceled yoki subscription.updated'da keladi.
 */
async function handlePastDue(event: PaddleWebhookEvent) {
	const userId = extractUserId(event);
	await alertError('payment-webhook', new Error('subscription.past_due'), {
		subscriptionId: event.data.id,
		userId: userId ?? '(custom_data yoq)'
	});
}

export const POST: RequestHandler = async ({ request }) => {
	// Imzoni xom (raw) matnga qarshi tekshiramiz — JSON.parse imzo tekshiruvidan
	// KEYIN, chunki qayta serializatsiya qilingan JSON xom baytlarga bayt-baytiga
	// teng bo'lishi kafolatlanmagan (masalan kalit tartibi, bo'sh joylar).
	const rawBody = await request.text();
	const signature = request.headers.get('paddle-signature') ?? '';

	if (!verifyWebhookSignature(rawBody, signature)) {
		throw error(401, 'Invalid webhook signature');
	}

	let event: PaddleWebhookEvent;
	try {
		event = JSON.parse(rawBody);
	} catch {
		throw error(400, 'Invalid JSON payload');
	}

	const db = getSupabaseAdmin();

	try {
		switch (event.event_type) {
			case 'transaction.completed':
				await handleTransactionCompleted(db, event);
				break;

			case 'subscription.created':
			case 'subscription.activated':
			case 'subscription.updated':
			case 'subscription.canceled':
				await handleSubscriptionUpdate(db, event);
				break;

			case 'subscription.past_due':
				await handlePastDue(event);
				break;

			default:
				break;
		}
	} catch (e) {
		await alertError('payment-webhook', e, {
			eventType: event.event_type,
			eventId: event.event_id
		});
		// 500 => Paddle qayta yuboradi; idempotentlik fulfill_paddle_transaction RPC'da.
		throw error(500, 'Webhook processing failed');
	}

	return json({ ok: true });
};
