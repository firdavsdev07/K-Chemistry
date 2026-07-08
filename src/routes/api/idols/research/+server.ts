import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { researchIdol } from '$lib/server/ai/pipeline';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { checkRateLimit } from '$lib/server/rate-limit';

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	const user = locals.user;
	// Separate key namespace from /api/ai — compound web-search calls are slower/pricier,
	// worth limiting independently even though it reuses the same anon/user thresholds.
	const key = user ? `research:user:${user.id}` : `research:ip:${getClientAddress()}`;
	const { allowed, retryAfterMs } = checkRateLimit(key, !!user);
	if (!allowed) {
		const minutes = Math.ceil(retryAfterMs / 60000);
		throw error(429, `Too many requests. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON body');
	}

	const { name } = body as { name?: string };
	const query = name?.trim();
	if (!query || query.length < 2) throw error(400, 'Missing or too short name');

	const db = getSupabaseAdmin();

	// Someone may have just researched the same name — check before spending an API call.
	const { data: existing } = await db
		.from('idols')
		.select('*')
		.ilike('name', `%${query}%`)
		.limit(1)
		.maybeSingle();
	if (existing) return json({ idol: existing });

	const researched = await researchIdol(query);
	if (!researched) throw error(404, `"${query}" wasn't found as a K-pop idol`);

	const { data: inserted, error: insertError } = await db
		.from('idols')
		.insert({
			name: researched.name,
			group_name: researched.group_name || null,
			mbti: researched.mbti,
			zodiac: researched.zodiac,
			gender: researched.gender,
			color: researched.color,
			color_rgb: researched.color_rgb,
			keywords: researched.keywords,
			is_featured: false
		})
		.select('*')
		.single();

	if (insertError || !inserted) throw error(500, 'Failed to save researched idol');

	return json({ idol: inserted });
};
