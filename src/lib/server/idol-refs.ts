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
export async function getIdolRefDataUri(idolName: string, gender?: string): Promise<string | null> {
	const db = getSupabaseAdmin();
	const slug = idolSlug(idolName);
	
	// Try downloading webp version first, fall back to jpg
	let { data: blob } = await db.storage.from(BUCKET).download(`${slug}.webp`);
	if (!blob) {
		const { data: jpgBlob } = await db.storage.from(BUCKET).download(`${slug}.jpg`);
		blob = jpgBlob;
	}
	
	// If specific photo not found, try fallback placeholder (webp then jpg)
	if (!blob) {
		const fallbackFile = gender === 'female' ? 'generic-female.webp' : 'generic-male.webp';
		const { data: fallbackBlob } = await db.storage.from(BUCKET).download(fallbackFile);
		blob = fallbackBlob;
	}
	if (!blob) {
		const fallbackFileJpg = gender === 'female' ? 'generic-female.jpg' : 'generic-male.jpg';
		const { data: fallbackBlobJpg } = await db.storage.from(BUCKET).download(fallbackFileJpg);
		blob = fallbackBlobJpg;
	}
	
	if (!blob) return null;
	const webp = await sharp(Buffer.from(await blob.arrayBuffer()))
		.resize(REF_MAX_DIM, REF_MAX_DIM, { fit: 'inside', withoutEnlargement: true })
		.webp({ quality: 80 })
		.toBuffer();
	return `data:image/webp;base64,${webp.toString('base64')}`;
}

/** Foydalanuvchi fotosini (user-photos bucket) data: URI qilib beradi */
export async function getUserPhotoDataUri(photoPath: string): Promise<string | null> {
	const db = getSupabaseAdmin();
	const { data: blob } = await db.storage.from('user-photos').download(photoPath);
	if (!blob) return null;
	const webp = await sharp(Buffer.from(await blob.arrayBuffer()))
		.resize(REF_MAX_DIM, REF_MAX_DIM, { fit: 'inside', withoutEnlargement: true })
		.webp({ quality: 80 })
		.toBuffer();
	return `data:image/webp;base64,${webp.toString('base64')}`;
}

// ─── Card Layout Dimensions ────────────────────────────────────────────────
// Used by generate-ai-card to pre-resize images to EXACTLY the final layout
// dimensions before compositing, saving memory and serverless bandwidth.
export const CARD_WIDTH = 640;
export const CARD_HEIGHT = 854;
export const CARD_HALF_WIDTH = Math.floor(CARD_WIDTH / 2);

