import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createCheckout } from '$lib/server/lemonsqueezy';
import { LEMON_SQUEEZY_API_KEY } from '$env/static/private';

export const POST: RequestHandler = async ({ request, locals }) => {
	const session = locals.session;
	if (!session) throw error(401, 'Unauthorized');

	const { email } = session.user;
	if (!email) throw error(400, 'No email on account');

	// Read tierId from request URL query param
	const url = new URL(request.url);
	const tierId = url.searchParams.get('tierId') || 'cosmic';

	// Test mode: LS sozlanmagan bo'lsa fake checkout'ga yo'naltir
	const isLsConfigured = LEMON_SQUEEZY_API_KEY && !LEMON_SQUEEZY_API_KEY.startsWith('your_');
	if (!isLsConfigured) {
		return json({ url: `/test-checkout?tierId=${tierId}` });
	}

	const checkoutUrl = await createCheckout(session.user.id, email);
	return json({ url: checkoutUrl });
};
