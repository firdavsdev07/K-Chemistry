import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';

const SIGNED_URL_TTL = 60 * 60; // 1 soat
const SHOWCASE_LIMIT = 60;

export const load: PageServerLoad = async ({ locals }) => {
	const { session, user } = locals;
	if (!session || !user) throw redirect(303, '/?login=true');

	if (!locals.supabase) {
		return { aiCards: [], showcase: [], sharedPaths: [] };
	}

	// DIQQAT: bu yerda ataylab service-role client.
	// AI kartalar `ai-cards/{user_id}/...` yo'lida yotadi, 004 dagi storage
	// policy'lari esa `{user_id}/...` uchun yozilgan — ya'ni foldername[1]
	// 'ai-cards' bo'lib chiqadi va RLS client bu fayllarni ko'rmaydi.
	// (014 migration mos policy'larni qo'shadi, lekin bu yerda baribir signed
	// URL kerak va chegara kodda qattiq yozilgan: faqat o'z papkasi.)
	const adminDb = getSupabaseAdmin();

	// ─── Foydalanuvchining o'z kartalari ────────────────────────────────────
	let aiCards: { url: string; created_at: string; name: string }[] = [];
	const { data: files } = await adminDb.storage.from('user-photos').list(`ai-cards/${user.id}`);

	if (files && files.length > 0) {
		const validFiles = files
			.filter((f) => f.name.endsWith('.jpg') || f.name.endsWith('.png') || f.name.endsWith('.webp'))
			.sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());

		if (validFiles.length > 0) {
			const paths = validFiles.map((file) => `ai-cards/${user.id}/${file.name}`);
			const { data: signedData } = await adminDb.storage
				.from('user-photos')
				.createSignedUrls(paths, SIGNED_URL_TTL);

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

	// ─── Ommaviy feed (P2-9) ────────────────────────────────────────────────
	// Faqat foydalanuvchilar O'ZLARI ulashgan kartalar. Bucket maxfiy bo'lgani
	// uchun har yuklashda qisqa muddatli signed URL generatsiya qilinadi.
	const { data: showcaseRows } = await adminDb
		.from('showcase_cards')
		.select('card_path, display_name, idol_name, score, created_at, user_id')
		.order('created_at', { ascending: false })
		.limit(SHOWCASE_LIMIT);

	let showcase: {
		url: string;
		displayName: string;
		idolName: string | null;
		score: number | null;
		created_at: string;
		isMine: boolean;
	}[] = [];

	if (showcaseRows && showcaseRows.length > 0) {
		const { data: signed } = await adminDb.storage
			.from('user-photos')
			.createSignedUrls(
				showcaseRows.map((r) => r.card_path),
				SIGNED_URL_TTL
			);

		showcase = showcaseRows
			.map((row, i) => ({
				url: signed?.[i]?.signedUrl ?? '',
				displayName: row.display_name || 'Anonymous',
				idolName: row.idol_name,
				score: row.score,
				created_at: row.created_at,
				isMine: row.user_id === user.id
			}))
			.filter((c) => c.url);
	}

	// Qaysi kartalarim allaqachon ulashilgan — UI tugmani to'g'ri ko'rsatishi uchun
	const sharedPaths = (showcaseRows ?? [])
		.filter((r) => r.user_id === user.id)
		.map((r) => r.card_path.split('/').pop() ?? '');

	return { aiCards, showcase, sharedPaths };
};
