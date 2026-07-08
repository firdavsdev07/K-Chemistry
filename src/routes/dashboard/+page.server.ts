import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';

export const load: PageServerLoad = async ({ locals }) => {
	const { session, user } = locals;
	if (!session || !user) throw redirect(303, '/auth/login?next=/dashboard');

	if (!locals.supabase) {
		return { profile: null, tests: [], photoSignedUrl: null };
	}

	const { data: profile } = await locals.supabase
		.from('profiles')
		.select('*')
		.eq('id', user.id)
		.single();

	let photoSignedUrl: string | null = null;
	if (profile?.photo_url) {
		const { data: signed } = await locals.supabase.storage
			.from('user-photos')
			.createSignedUrl(profile.photo_url, 60 * 60);
		photoSignedUrl = signed?.signedUrl ?? null;
	}

	const { data: tests } = await locals.supabase
		.from('tests')
		.select('*, idols(name, group_name, color, color_rgb)')
		.eq('user_id', user.id)
		.order('created_at', { ascending: false })
		.limit(10);

	type TestRow = {
		id: string;
		score: number | null;
		created_at: string;
		idols: { name: string; group_name: string | null; color: string; color_rgb: string } | null;
	};

	return {
		profile: profile ? { ...profile, is_premium: checkIsPremium(profile) } : null,
		tests: (tests ?? []) as unknown as TestRow[],
		photoSignedUrl
	};
};
