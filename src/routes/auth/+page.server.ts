import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const session = locals.session;
	if (session) {
		const next = url.searchParams.get('next') || '/dashboard';
		throw redirect(302, next);
	}
};
