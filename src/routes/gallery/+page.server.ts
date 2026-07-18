import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';

export const load: PageServerLoad = async ({ locals }) => {
	const { session, user } = locals;
	if (!session || !user) throw redirect(303, '/?login=true');

	if (!locals.supabase) {
		return { aiCards: [] };
	}

	// Fetch generated AI Cards from Supabase storage
	let aiCards: { url: string; created_at: string; name: string }[] = [];
	const adminDb = getSupabaseAdmin();
	const { data: files } = await adminDb.storage.from('user-photos').list(`ai-cards/${user.id}`);
	
	if (files && files.length > 0) {
		const validFiles = files
			.filter(f => f.name.endsWith('.jpg') || f.name.endsWith('.png') || f.name.endsWith('.webp'))
			.sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());

		if (validFiles.length > 0) {
			const paths = validFiles.map(file => `ai-cards/${user.id}/${file.name}`);
			const { data: signedData } = await adminDb.storage
				.from('user-photos')
				.createSignedUrls(paths, 60 * 60);

			if (signedData) {
				signedData.forEach((item, index) => {
					if (item.signedUrl) {
						aiCards.push({
							url: item.signedUrl,
							created_at: validFiles[index].created_at || '',
							name: validFiles[index].name
						});
					}
				});
			}
		}
	}

	return {
		aiCards
	};
};
