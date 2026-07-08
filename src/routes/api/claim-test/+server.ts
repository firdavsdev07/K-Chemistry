import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';

export const POST: RequestHandler = async ({ request, locals }) => {
	const session = locals.session;
	if (!session) throw error(401, 'Unauthorized');

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const { testId } = body as { testId: string };
	if (!testId) throw error(400, 'Missing testId');

	const db = getSupabaseAdmin();

	// Faqat user_id=null bo'lgan public testlarni bog'lash mumkin
	const { error: updateError } = await db
		.from('tests')
		.update({ user_id: session.user.id })
		.eq('id', testId)
		.is('user_id', null);

	if (updateError) throw error(500, 'Failed to claim test');

	return json({ ok: true });
};
