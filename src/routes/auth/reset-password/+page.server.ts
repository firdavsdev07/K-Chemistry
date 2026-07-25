import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.supabase) {
			return fail(500, { error: 'Supabase client is not available.' });
		}

		const data = await request.formData();
		const password = data.get('password') as string;

		if (!password) {
			return fail(400, { error: 'Password is required' });
		}

		const { error } = await locals.supabase.auth.updateUser({
			password: password
		});

		if (error) {
			return fail(400, { error: error.message });
		}

		return { success: true };
	}
};
