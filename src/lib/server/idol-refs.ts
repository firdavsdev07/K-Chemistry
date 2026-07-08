import sharp from 'sharp';
import { getSupabaseAdmin } from '$lib/server/supabase';

// 'idol-refs' bucket'ida har bir seed idol uchun Wikipedia'dan olingan portret
// yotadi (<slug>.jpg) — AI generatsiyada yuz-referens sifatida ishlatiladi.
const BUCKET = 'idol-refs';

export function idolSlug(name: string): string {
	return name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');
}

/**
 * Idol referens portretini data: URI sifatida qaytaradi, topilmasa null.
 * 512px gacha kichraytiriladi — Replicate data-URI input limiti 256KB.
 */
export async function getIdolRefDataUri(idolName: string): Promise<string | null> {
	const db = getSupabaseAdmin();
	const { data: blob } = await db.storage.from(BUCKET).download(`${idolSlug(idolName)}.jpg`);
	if (!blob) return null;
	const jpg = await sharp(Buffer.from(await blob.arrayBuffer()))
		.resize(512, 512, { fit: 'inside', withoutEnlargement: true })
		.jpeg({ quality: 80 })
		.toBuffer();
	return `data:image/jpeg;base64,${jpg.toString('base64')}`;
}

/** Foydalanuvchi fotosini (user-photos bucket) data: URI qilib beradi */
export async function getUserPhotoDataUri(photoPath: string): Promise<string | null> {
	const db = getSupabaseAdmin();
	const { data: blob } = await db.storage.from('user-photos').download(photoPath);
	if (!blob) return null;
	const jpg = await sharp(Buffer.from(await blob.arrayBuffer()))
		.resize(512, 512, { fit: 'inside', withoutEnlargement: true })
		.jpeg({ quality: 80 })
		.toBuffer();
	return `data:image/jpeg;base64,${jpg.toString('base64')}`;
}
