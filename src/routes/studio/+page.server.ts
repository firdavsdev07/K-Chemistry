import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { checkIsPremium } from '$lib/server/premium';
import { getSupabaseAdmin } from '$lib/server/supabase';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { session, user } = locals;
	if (!session || !user) throw redirect(303, '/?login=true');

	if (!locals.supabase) {
		return { profile: null, tests: [], photoSignedUrl: null, aiCards: [], selectedTestId: null };
	}

	const { data: profile } = await locals.supabase
		.from('profiles')
		.select('*')
		.eq('id', user.id)
		.single();

	const isPremium = profile ? checkIsPremium(profile) : false;

	// Query param to auto-select a test
	const selectedTestId = url.searchParams.get('testId');

	if (!isPremium) {
		return {
			profile: profile ? { ...profile, is_premium: false } : null,
			tests: [],
			photoSignedUrl: null,
			aiCards: [],
			selectedTestId
		};
	}

	let photoSignedUrl: string | null = null;
	if (profile?.photo_url) {
		const { data: signed } = await locals.supabase.storage
			.from('user-photos')
			.createSignedUrl(profile.photo_url, 60 * 60);
		photoSignedUrl = signed?.signedUrl ?? null;
	}

	// Fetch all tests for the dropdown selection
	const { data: tests } = await locals.supabase
		.from('tests')
		.select('*, idols(id, name, group_name, color, color_rgb)')
		.eq('user_id', user.id)
		.order('created_at', { ascending: false });

	type TestRow = {
		id: string;
		score: number | null;
		created_at: string;
		idols: { id: string; name: string; group_name: string | null; color: string; color_rgb: string } | null;
	};

	// Fetch all K-Pop idols for direct selection
	const { data: idols } = await locals.supabase
		.from('idols')
		.select('id, name, group_name, color, color_rgb')
		.order('name', { ascending: true });

	return {
		profile: profile ? { ...profile, is_premium: true } : null,
		tests: (tests ?? []) as unknown as TestRow[],
		photoSignedUrl,
		selectedTestId,
		idols: idols ?? []
	};
};
