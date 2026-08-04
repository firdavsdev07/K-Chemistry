import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';
import { cached, CACHE_5MIN } from '$lib/server/cache';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { session, user } = locals;
	if (!session || !user) throw redirect(303, '/?login=true');

	if (!locals.supabase) {
		return { profile: null, tests: [], photoSignedUrl: null, aiCards: [], selectedTestId: null };
	}

	// RLS client — idols ochiq o'qiladi (001:69), service-role kerak emas
	const db = locals.supabase;

	// Query param to auto-select a test
	const selectedTestId = url.searchParams.get('testId');

	// Run all three queries in parallel — they are independent
	const [profileRes, testsRes, idols] = await Promise.all([
		locals.supabase
			.from('profiles')
			.select('id, name, is_premium, premium_until, photo_url, ai_credits, plan_tier')
			.eq('id', user.id)
			.single(),
		locals.supabase
			.from('tests')
			.select('id, score, created_at, idols(id, name, group_name, color, color_rgb)')
			.eq('user_id', user.id)
			.order('created_at', { ascending: false }),
		cached('all-idols-studio', CACHE_5MIN, async () => {
			const { data } = await db
				.from('idols')
				.select('id, name, group_name, color, color_rgb')
				.order('name', { ascending: true });
			return data ?? [];
		})
	]);

	const profile = profileRes.data;
	const isPremium = profile ? checkIsPremium(profile) : false;
	const tests = testsRes.data ?? [];

	// Run signed URL queries in parallel if needed
	const [photoSignedUrl, customTargetSignedUrl] = await Promise.all([
		(async () => {
			if (profile?.photo_url) {
				const { data: signed } = await locals.supabase!.storage
					.from('user-photos')
					.createSignedUrl(profile.photo_url, 60 * 60);
				return signed?.signedUrl ?? null;
			}
			return null;
		})(),
		(async () => {
			try {
				const { data: files } = await locals.supabase!.storage
					.from('user-photos')
					.list(user.id);
				const hasCustomTarget = files?.some(f => f.name === 'custom_target.jpg');
				if (hasCustomTarget) {
					const { data: signed } = await locals.supabase!.storage
						.from('user-photos')
						.createSignedUrl(`${user.id}/custom_target.jpg`, 60 * 60);
					return signed?.signedUrl ?? null;
				}
			} catch (e) {
				// Ignored
			}
			return null;
		})()
	]);

	type TestRow = {
		id: string;
		score: number | null;
		created_at: string;
		idols: { id: string; name: string; group_name: string | null; color: string; color_rgb: string } | null;
	};

	return {
		profile: profile ? { ...profile, is_premium: isPremium } : null,
		tests: tests as unknown as TestRow[],
		photoSignedUrl,
		customTargetSignedUrl,
		selectedTestId,
		idols
	};
};
