import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSupabaseAdmin } from '$lib/server/supabase';
import { enforceRateLimit, rateLimitKey, LIMITS } from '$lib/server/rate-limit';
import { sanitizeForPrompt } from '$lib/server/moderation';

/**
 * Kartani ommaviy galereyaga qo'shish / olib tashlash.
 *
 * Bu ochiq rozilik (opt-in): kartada foydalanuvchining stylize qilingan yuzi
 * bor, shuning uchun hech narsa avtomatik ommaviy bo'lmaydi va istalgan vaqtda
 * qaytarib olinadi.
 */

/** `ai-cards/{userId}/{fayl}` — fayl nomi papkadan chiqib keta olmasligi kerak. */
function buildCardPath(userId: string, fileName: string): string | null {
	// Path traversal va ichma-ich papkalarni bloklaymiz.
	if (!fileName || fileName.includes('/') || fileName.includes('\\') || fileName.includes('..')) {
		return null;
	}
	if (!/^[A-Za-z0-9._-]+\.(webp|png|jpg|jpeg)$/i.test(fileName)) return null;
	return `ai-cards/${userId}/${fileName}`;
}

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	if (!locals.session) throw error(401, 'Sign in required');
	const userId = locals.session.user.id;

	await enforceRateLimit(rateLimitKey('showcase', userId, getClientAddress()), LIMITS.showcase);

	let body: { fileName?: string; displayName?: string; idolName?: string; score?: number | null };
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const cardPath = buildCardPath(userId, body.fileName ?? '');
	if (!cardPath) throw error(400, 'Invalid card');

	const db = getSupabaseAdmin();

	// Karta haqiqatan shu foydalanuvchiniki ekanini storage'dan tasdiqlaymiz —
	// mijozdan kelgan nomga ishonmaymiz.
	const { data: files } = await db.storage.from('user-photos').list(`ai-cards/${userId}`);
	const exists = files?.some((f) => f.name === body.fileName);
	if (!exists) throw error(404, 'Card not found');

	const { error: insertErr } = await db.from('showcase_cards').upsert(
		{
			user_id: userId,
			card_path: cardPath,
			// Ism ixtiyoriy va tozalanadi; bo'sh bo'lsa feed'da "Anonymous"
			display_name: sanitizeForPrompt(body.displayName, 40) || null,
			idol_name: sanitizeForPrompt(body.idolName, 60) || null,
			score:
				typeof body.score === 'number' && body.score >= 0 && body.score <= 100
					? Math.round(body.score)
					: null
		},
		{ onConflict: 'card_path' }
	);

	if (insertErr) {
		console.error('[showcase] qo‘shib bo‘lmadi:', insertErr);
		throw error(500, 'Could not share this card');
	}

	return json({ success: true });
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
	if (!locals.session) throw error(401, 'Sign in required');
	const userId = locals.session.user.id;

	let body: { fileName?: string };
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const cardPath = buildCardPath(userId, body.fileName ?? '');
	if (!cardPath) throw error(400, 'Invalid card');

	const db = getSupabaseAdmin();
	// `user_id` sharti MAJBURIY — card_path o'zi ham userId'ni o'z ichiga oladi,
	// lekin ikkinchi tekshiruv boshqa birovning yozuvini o'chirishni imkonsiz qiladi.
	const { error: delErr } = await db
		.from('showcase_cards')
		.delete()
		.eq('card_path', cardPath)
		.eq('user_id', userId);

	if (delErr) throw error(500, 'Could not remove this card');

	return json({ success: true });
};
