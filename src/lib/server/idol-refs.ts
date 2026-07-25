import sharp from 'sharp';
import { getSupabaseAdmin } from '$lib/server/supabase';

// 'idol-refs' bucket'ida har bir seed idol uchun Wikipedia'dan olingan portret
// yotadi (<slug>.jpg) — AI generatsiyada yuz-referens sifatida ishlatiladi.
const BUCKET = 'idol-refs';

// Replicate data-URI input limit is ~256KB. Pre-resizing to this dimension
// keeps the base64 payload well under the limit while preserving face detail.
const REF_MAX_DIM = 512;

export function idolSlug(name: string): string {
	return name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');
}

/**
 * Idol referens portretini data: URI sifatida qaytaradi, topilmasa null.
 * Pre-resized to REF_MAX_DIM to minimize payload size for Replicate API.
 */
export async function getIdolRefDataUri(idolName: string): Promise<string | null> {
	const db = getSupabaseAdmin();
	const { data: blob } = await db.storage.from(BUCKET).download(`${idolSlug(idolName)}.jpg`);
	if (!blob) return null;
	const jpg = await sharp(Buffer.from(await blob.arrayBuffer()))
		.resize(REF_MAX_DIM, REF_MAX_DIM, { fit: 'inside', withoutEnlargement: true })
		.jpeg({ quality: 80, mozjpeg: true })
		.toBuffer();
	return `data:image/jpeg;base64,${jpg.toString('base64')}`;
}

/** Foydalanuvchi fotosini (user-photos bucket) data: URI qilib beradi */
export async function getUserPhotoDataUri(photoPath: string): Promise<string | null> {
	const db = getSupabaseAdmin();
	const { data: blob } = await db.storage.from('user-photos').download(photoPath);
	if (!blob) return null;
	const jpg = await sharp(Buffer.from(await blob.arrayBuffer()))
		.resize(REF_MAX_DIM, REF_MAX_DIM, { fit: 'inside', withoutEnlargement: true })
		.jpeg({ quality: 80, mozjpeg: true })
		.toBuffer();
	return `data:image/jpeg;base64,${jpg.toString('base64')}`;
}

// ─── Card Layout Dimensions ────────────────────────────────────────────────
// Used by generate-ai-card to pre-resize images to EXACTLY the final layout
// dimensions before compositing, saving memory and serverless bandwidth.
export const CARD_WIDTH = 640;
export const CARD_HEIGHT = 854;
export const CARD_HALF_WIDTH = Math.floor(CARD_WIDTH / 2);

