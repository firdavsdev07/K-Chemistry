import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, locals }) => {
	const code = url.searchParams.get('code');
	const next = url.searchParams.get('next') ?? '/';

	if (code && locals.supabase) {
		const { error } = await locals.supabase.auth.exchangeCodeForSession(code);
		if (error) {
			const params = new URLSearchParams({ error: error.message });
			if (next !== '/') params.set('next', next);
			throw redirect(303, `/auth/login?${params}`);
		}
	}

	// Prevent open redirect: only allow relative paths
	const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/';
	throw redirect(303, safeNext);
};
