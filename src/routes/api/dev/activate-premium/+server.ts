import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { LEMON_SQUEEZY_API_KEY } from '$env/static/private';

export const POST: RequestHandler = async ({ request, locals }) => {
	// Faqat test rejimda ishlaydi
	const isLsConfigured = LEMON_SQUEEZY_API_KEY && !LEMON_SQUEEZY_API_KEY.startsWith('your_');
	if (isLsConfigured) throw error(404, 'Not found');

	const session = locals.session;
	if (!session) throw error(401, 'Unauthorized');

	const tierId = new URL(request.url).searchParams.get('tierId') || 'cosmic';

	const admin = getSupabaseAdmin();
	const premiumUntil = new Date();
	premiumUntil.setFullYear(premiumUntil.getFullYear() + 50);

	const tierCredits: Record<string, number> = {
		cosmic: 250,
		supernova: 750,
		galaxy: 2000
	};
	const credits = tierCredits[tierId] || 250;

	const { error: dbError } = await admin
		.from('profiles')
		.update({
			is_premium: true,
			premium_until: premiumUntil.toISOString(),
			plan_tier: tierId,
			ai_credits: credits
		})
		.eq('id', session.user.id);

	if (dbError) throw error(500, dbError.message);

	return json({ success: true });
};
