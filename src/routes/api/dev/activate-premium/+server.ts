import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { LEMON_SQUEEZY_API_KEY } from '$env/static/private';

export const POST: RequestHandler = async ({ locals }) => {
	// Faqat test rejimda ishlaydi
	if (LEMON_SQUEEZY_API_KEY) throw error(404, 'Not found');

	const session = locals.session;
	if (!session) throw error(401, 'Unauthorized');

	const admin = getSupabaseAdmin();
	const premiumUntil = new Date();
	premiumUntil.setMonth(premiumUntil.getMonth() + 1);

	const { error: dbError } = await admin
		.from('profiles')
		.update({
			is_premium: true,
			premium_until: premiumUntil.toISOString()
		})
		.eq('id', session.user.id);

	if (dbError) throw error(500, dbError.message);

	return json({ success: true });
};
