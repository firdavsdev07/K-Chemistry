import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { dev } from '$app/environment';

export const POST: RequestHandler = async ({ request, locals }) => {
	// FAQAT lokal dev serverida. Avval bu gate payment-provider kaliti hali
	// placeholder'mi degan tekshiruvga tayanardi — provider sozlanmagan holda prodga
	// chiqilsa endpoint ochiq qolib, istalgan foydalanuvchi o'ziga bepul premium
	// + kredit yozib olardi. `dev` build vaqtida false bo'ladi, chetlab bo'lmaydi.
	if (!dev) throw error(404, 'Not found');

	const session = locals.session;
	if (!session) throw error(401, 'Unauthorized');

	const tierId = new URL(request.url).searchParams.get('tierId') || 'cosmic';

	const admin = getSupabaseAdmin();
	const premiumUntil = new Date();
	premiumUntil.setFullYear(premiumUntil.getFullYear() + 50);

	const tierCredits: Record<string, number> = {
		test: 10,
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
