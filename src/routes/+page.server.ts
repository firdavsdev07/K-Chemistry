import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.supabase) {
		return { featuredIdols: [] };
	}

	const { data: featuredIdols } = await locals.supabase
		.from('idols')
		.select('id, name, group_name, color, color_rgb, image_url, mbti, is_featured, gender')
		.eq('is_featured', true)
		.order('created_at', { ascending: false })
		.limit(12);

	return {
		featuredIdols: featuredIdols ?? []
	};
};
