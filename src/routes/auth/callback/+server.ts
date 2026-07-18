import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, locals }) => {
	const code = url.searchParams.get('code');
	const next = url.searchParams.get('next') ?? '/';

	if (code && locals.supabase) {
		const { error } = await locals.supabase.auth.exchangeCodeForSession(code);
		if (error) {
			const params = new URLSearchParams({ error: error.message, login: 'true' });
			const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/';
			const redirectUrl = `${safeNext}${safeNext.includes('?') ? '&' : '?'}${params.toString()}`;
			throw redirect(303, redirectUrl);
		}
	}

	// Prevent open redirect: only allow relative paths
	const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/';
	throw redirect(303, safeNext);
};
