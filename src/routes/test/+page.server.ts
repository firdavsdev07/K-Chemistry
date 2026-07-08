import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.supabase) {
		return { idols: [] };
	}

	const { data: idols } = await locals.supabase
		.from('idols')
		.select('*')
		.order('is_featured', { ascending: false })
		.order('name', { ascending: true });

	return { idols: idols ?? [] };
};
