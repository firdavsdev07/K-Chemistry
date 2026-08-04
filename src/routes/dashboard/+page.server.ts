import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';
import { cached, CACHE_5MIN } from '$lib/server/cache';

export const load: PageServerLoad = async ({ locals }) => {
	const { session, user } = locals;
	if (!session || !user) throw redirect(303, '/?login=true');

	if (!locals.supabase) {
		return { profile: null, tests: [], photoSignedUrl: null, idols: [] };
	}

	// RLS client — idols ochiq o'qiladi (001:69), service-role kerak emas
	const db = locals.supabase;

	// Run all three queries in parallel — they are independent
	const [profileRes, testsRes, idols] = await Promise.all([
		locals.supabase
			.from('profiles')
			.select('id, name, mbti, zodiac, birth_date, is_premium, premium_until, photo_url, ai_credits, plan_tier')
			.eq('id', user.id)
			.single(),
		locals.supabase
			.from('tests')
			.select('*, idols(name, group_name, color, color_rgb)')
			.eq('user_id', user.id)
			.order('created_at', { ascending: false })
			.limit(10),
		cached('all-idols-dashboard', CACHE_5MIN, async () => {
			const { data } = await db
				.from('idols')
				.select('id, name, group_name, color, color_rgb, image_url')
				.order('is_featured', { ascending: false })
				.order('name', { ascending: true });
			return data ?? [];
		})
	]);

	const profile = profileRes.data;
	const tests = testsRes.data ?? [];

	let photoSignedUrl: string | null = null;
	if (profile?.photo_url) {
		const { data: signed } = await locals.supabase.storage
			.from('user-photos')
			.createSignedUrl(profile.photo_url, 60 * 60);
		photoSignedUrl = signed?.signedUrl ?? null;
	}

	type TestRow = {
		id: string;
		score: number | null;
		created_at: string;
		idols: { name: string; group_name: string | null; color: string; color_rgb: string } | null;
	};

	return {
		profile: profile ? { ...profile, is_premium: checkIsPremium(profile) } : null,
		tests: tests as unknown as TestRow[],
		photoSignedUrl,
		idols
	};
};
