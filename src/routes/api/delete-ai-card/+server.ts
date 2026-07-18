import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';

export const DELETE: RequestHandler = async ({ request, locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	let body: { fileName?: string };
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const { fileName } = body;
	if (!fileName) throw error(400, 'Missing fileName');

	// Restrict path strictly to the authenticated user's directory to ensure security
	const targetFile = fileName.split('/').pop() ?? '';
	const path = `ai-cards/${user.id}/${targetFile}`;

	const admin = getSupabaseAdmin();
	const { error: removeError } = await admin.storage
		.from('user-photos')
		.remove([path]);

	if (removeError) {
		console.error('[delete-ai-card] Storage removal error:', removeError);
		throw error(500, 'Failed to delete card from storage');
	}

	return json({ success: true });
};
