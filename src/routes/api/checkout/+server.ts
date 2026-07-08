import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createCheckout } from '$lib/server/lemonsqueezy';
import { LEMON_SQUEEZY_API_KEY } from '$env/static/private';

export const POST: RequestHandler = async ({ locals }) => {
	const session = locals.session;
	if (!session) throw error(401, 'Unauthorized');

	const { email } = session.user;
	if (!email) throw error(400, 'No email on account');

	// Test mode: LS sozlanmagan bo'lsa fake checkout'ga yo'naltir
	if (!LEMON_SQUEEZY_API_KEY) {
		return json({ url: '/test-checkout' });
	}

	const checkoutUrl = await createCheckout(session.user.id, email);
	return json({ url: checkoutUrl });
};
