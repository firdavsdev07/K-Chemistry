import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { dev } from '$app/environment';
import { createCheckout, isLemonSqueezyConfigured } from '$lib/server/lemonsqueezy';
import { getTier } from '$lib/server/tiers';
import { alertError } from '$lib/server/telegram';

export const POST: RequestHandler = async ({ request, locals }) => {
	const session = locals.session;
	if (!session) throw error(401, 'Unauthorized');

	const { email } = session.user;
	if (!email) throw error(400, 'No email on account');

	const url = new URL(request.url);
	const tierId = url.searchParams.get('tierId') || 'cosmic';

	// Noma'lum tarif bilan checkout ochilmasin — aks holda mijoz pul to'laydi,
	// webhook esa qaysi kreditni yozishni bilmay qoladi.
	const tier = await getTier(tierId);
	if (!tier) throw error(400, `Unknown tier: ${tierId}`);

	// LS sozlanmagan bo'lsa faqat LOKAL dev'da soxta checkout'ga yo'naltiramiz.
	// Prodda sozlanmagan bo'lsa — bu konfiguratsiya xatosi, jimgina "bepul
	// premium" berish yo'li ochilib qolmasligi kerak.
	if (!isLemonSqueezyConfigured()) {
		if (dev) return json({ url: `/test-checkout?tierId=${tierId}` });
		await alertError('checkout', new Error('LEMON_SQUEEZY_API_KEY sozlanmagan'), { tierId });
		throw error(503, 'Payments are temporarily unavailable');
	}

	try {
		const checkoutUrl = await createCheckout(session.user.id, email, tierId);
		return json({ url: checkoutUrl });
	} catch (e) {
		await alertError('checkout', e, { userId: session.user.id, tierId });
		throw error(502, 'Could not start checkout. Please try again.');
	}
};
