import type { PageServerLoad } from './$types';
import { cached, CACHE_5MIN } from '$lib/server/cache';

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
	if (!locals.supabase) {
		return { idols: [] };
	}

	// RLS client — idols jadvalida ochiq o'qish policy'si bor (001:69)
	const db = locals.supabase;

	const idols = await cached('all-idols', CACHE_5MIN, async () => {
		const { data } = await db
			.from('idols')
			.select('id, name, group_name, mbti, zodiac, color, color_rgb, image_url, keywords, is_featured, gender')
			.order('is_featured', { ascending: false })
			.order('name', { ascending: true });
		return data ?? [];
	});

	// Public page — can be cached at CDN edge
	setHeaders({
		'Cache-Control': 'private, no-cache'
	});

	return { idols };
};

