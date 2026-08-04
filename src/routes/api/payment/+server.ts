import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { verifyWebhookSignature, type LSWebhookEvent } from '$lib/server/lemonsqueezy';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { getTier } from '$lib/server/tiers';
import { alertError, sendTelegram } from '$lib/server/telegram';

type Db = ReturnType<typeof getSupabaseAdmin>;

/** Yangilanish kechiksa premium uzilib qolmasin uchun zaxira kunlar. */
const GRACE_DAYS = 3;

/** Hozirdan bir oy + zaxira. Hodisa aniq sanani bermaganda ishlatiladi. */
function nextCycleEnd(): string {
	const d = new Date();
	d.setMonth(d.getMonth() + 1);
	d.setDate(d.getDate() + GRACE_DAYS);
	return d.toISOString();
}

/** LS bergan sanaga zaxira kunlarni qo'shadi. */
function withGrace(iso: string): string {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return nextCycleEnd();
	d.setDate(d.getDate() + GRACE_DAYS);
	return d.toISOString();
}

/** To'lovni saqlaydi; `lemon_squeezy_id` unique bo'lgani uchun takroriy webhook ikki marta hisoblanmaydi. */
async function recordPayment(
	db: Db,
	event: LSWebhookEvent,
	userId: string
): Promise<{ alreadyProcessed: boolean }> {
	const { data: existing } = await db
		.from('payments')
		.select('id, status')
		.eq('lemon_squeezy_id', event.data.id)
		.maybeSingle();

	const status = event.data.attributes.status;
	const alreadyProcessed = existing?.status === 'paid' && status === 'paid';

	await db.from('payments').upsert(
		{
			user_id: userId,
			lemon_squeezy_id: event.data.id,
			order_id: String(event.data.attributes.order_number ?? event.data.id),
			status,
			amount: event.data.attributes.total / 100,
			currency: event.data.attributes.currency
		},
		{ onConflict: 'lemon_squeezy_id' }
	);

	return { alreadyProcessed };
}

/** Obuna to'lovi: kredit QO'SHILMAYDI, tarif miqdoriga tenglashtiriladi — u oylik ruxsat, jamg'arma emas. */
async function handleSubscriptionPayment(db: Db, event: LSWebhookEvent, userId: string) {
	if (event.data.attributes.status !== 'paid') return;

	const { alreadyProcessed } = await recordPayment(db, event, userId);
	if (alreadyProcessed) {
		console.log(`[payment] ${event.data.id} allaqachon qayta ishlangan — o'tkazib yuborildi`);
		return;
	}

	const tierId = event.meta.custom_data?.tier_id ?? 'cosmic';
	const tier = await getTier(tierId);

	if (!tier) {
		// Mijoz pul to'lagan — premiumni beramiz, kredit miqdori qo'lda aniqlanadi.
		await alertError('payment', new Error(`Noma'lum tarif: ${tierId}`), {
			userId,
			lsId: event.data.id
		});
		await db
			.from('profiles')
			.update({ is_premium: true, premium_until: nextCycleEnd() })
			.eq('id', userId);
		return;
	}

	// Hisob-fakturada `renews_at` yo'q — aniq sana subscription_created/updated da yangilanadi.
	const { data: newBalance, error: rpcErr } = await db.rpc('reset_ai_credits', {
		p_user_id: userId,
		p_amount: tier.credits,
		p_tier: tier.id,
		p_premium_until: nextCycleEnd()
	});

	if (rpcErr) {
		await alertError('payment', rpcErr, { userId, tierId, lsId: event.data.id });
		throw rpcErr;
	}

	await sendTelegram(
		`💳 Obuna to'lovi\nTarif: ${tier.name} ($${tier.price}/oy)\nKredit yangilandi: ${newBalance ?? tier.credits}\nUser: ${userId}`
	);
}

/** Free tarifga tushirish. Kredit ham nolga tushadi — u davrga bog'langan ruxsat edi. */
async function downgradeToFree(db: Db, userId: string) {
	await db
		.from('profiles')
		.update({ is_premium: false, premium_until: null, plan_tier: 'free', ai_credits: 0 })
		.eq('id', userId);
}

export const POST: RequestHandler = async ({ request }) => {
	const signature = request.headers.get('x-signature') ?? '';
	const payload = await request.text();

	if (!verifyWebhookSignature(payload, signature)) {
		throw error(401, 'Invalid webhook signature');
	}

	let event: LSWebhookEvent;
	try {
		event = JSON.parse(payload);
	} catch {
		throw error(400, 'Invalid JSON payload');
	}

	const eventName = event.meta.event_name;
	const userId = event.meta.custom_data?.user_id;

	// custom_data'siz hodisani bog'lay olmaymiz — 200 qaytaramiz, lekin ogohlantiramiz.
	if (!userId) {
		if (eventName.startsWith('order_') || eventName.startsWith('subscription_')) {
			await alertError('payment', new Error('custom_data.user_id yo‘q'), {
				eventName,
				lsId: event.data.id
			});
		}
		return json({ ok: true });
	}

	const db = getSupabaseAdmin();

	try {
		switch (eventName) {
			// Ataylab e'tiborsiz: obunada LS bitta to'lov uchun ham order_created,
			// ham subscription_payment_success yuboradi (id'lari har xil) — ikkalasi
			// kredit yozsa mijoz birinchi oyda ikki barobar kredit olardi.
			case 'order_created':
				console.log(`[payment] order_created o'tkazib yuborildi (obuna oqimi): ${event.data.id}`);
				break;

			case 'subscription_created': {
				// Kredit bu yerda yozilmaydi — faqat aniq yangilanish sanasi belgilanadi.
				const renews = event.data.attributes.renews_at ?? event.data.attributes.ends_at;
				await db
					.from('profiles')
					.update({
						is_premium: true,
						premium_until: renews ? withGrace(renews) : nextCycleEnd()
					})
					.eq('id', userId);
				break;
			}

			case 'subscription_payment_success':
				await handleSubscriptionPayment(db, event, userId);
				break;

			case 'subscription_updated': {
				const endsAt = event.data.attributes.ends_at ?? event.data.attributes.renews_at;
				if (endsAt) {
					await db.from('profiles').update({ premium_until: withGrace(endsAt) }).eq('id', userId);
				}
				break;
			}

			case 'subscription_cancelled': {
				// "Keyingi davrda yangilanmaydi" degani — to'langan oy oxirigacha premium qoladi.
				const endsAt = event.data.attributes.ends_at;
				await db
					.from('profiles')
					.update({ premium_until: endsAt ? withGrace(endsAt) : nextCycleEnd() })
					.eq('id', userId);
				await sendTelegram(`🚪 Obuna bekor qilindi\nUser: ${userId}\nAmal qiladi: ${endsAt ?? '?'}`);
				break;
			}

			case 'subscription_expired':
				await downgradeToFree(db, userId);
				break;

			case 'order_refunded':
			case 'subscription_payment_refunded': {
				await db.from('payments').upsert(
					{
						user_id: userId,
						lemon_squeezy_id: event.data.id,
						order_id: String(event.data.attributes.order_number ?? event.data.id),
						status: 'refunded',
						amount: event.data.attributes.total / 100,
						currency: event.data.attributes.currency
					},
					{ onConflict: 'lemon_squeezy_id' }
				);

				// Kredit ham qaytarib olinadi, aks holda "sotib ol → refund so'ra → kredit qolsin" yo'li ochiq qolardi.
				await downgradeToFree(db, userId);

				await sendTelegram(
					`↩️ Refund qilindi\nUser: ${userId}\nLS ID: ${event.data.id}\nHisob free tarifga tushirildi, kredit nolga tushdi.`
				);
				break;
			}

			case 'subscription_payment_failed':
				// Premium darhol o'chirilmaydi: LS qayta urinadi, yakuniy holat subscription_expired da keladi.
				await db.from('payments').upsert(
					{
						user_id: userId,
						lemon_squeezy_id: event.data.id,
						order_id: String(event.data.attributes.order_number ?? event.data.id),
						status: 'failed',
						amount: event.data.attributes.total / 100,
						currency: event.data.attributes.currency
					},
					{ onConflict: 'lemon_squeezy_id' }
				);
				await sendTelegram(`⚠️ To'lov muvaffaqiyatsiz\nUser: ${userId}\nLS ID: ${event.data.id}`);
				break;

			default:
				break;
		}
	} catch (e) {
		await alertError('payment-webhook', e, { eventName, userId, lsId: event.data.id });
		// 500 => LS qayta yuboradi; idempotentlik recordPayment() da.
		throw error(500, 'Webhook processing failed');
	}

	return json({ ok: true });
};
