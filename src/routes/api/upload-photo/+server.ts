import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import sharp from 'sharp';
import { getSupabaseAdmin } from '$lib/server/supabase';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const BUCKET = 'user-photos';

export const POST: RequestHandler = async ({ request, locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	const uploadType = new URL(request.url).searchParams.get('type') || 'photo';
	const path = uploadType === 'custom_target' ? `${user.id}/custom_target.webp` : `${user.id}/photo.webp`;

	const form = await request.formData().catch(() => null);
	const file = form?.get('photo');
	if (!(file instanceof File)) throw error(400, 'Missing photo file');
	if (file.size > MAX_BYTES) throw error(400, 'Photo must be under 5MB');
	if (!ALLOWED_TYPES.includes(file.type)) throw error(400, 'Photo must be JPEG, PNG, or WebP');

	const bytes = new Uint8Array(await file.arrayBuffer());
	const resized = await sharp(bytes)
		.rotate()
		.resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
		.webp({ quality: 80 })
		.toBuffer();

	const admin = getSupabaseAdmin();

	const { error: uploadError } = await admin.storage
		.from(BUCKET)
		.upload(path, resized, { contentType: 'image/webp', upsert: true });
	if (uploadError) throw error(500, 'Failed to upload photo');

	if (uploadType === 'photo') {
		const { error: dbError } = await admin
			.from('profiles')
			.update({ photo_url: path })
			.eq('id', user.id);
		if (dbError) throw error(500, 'Failed to save photo reference');
	}

	const { data: signed } = await admin.storage
		.from(BUCKET)
		.createSignedUrl(path, 60 * 60);

	return json({ photoUrl: signed?.signedUrl ?? null });
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	const uploadType = new URL(request.url).searchParams.get('type') || 'photo';
	const path = uploadType === 'custom_target' ? `${user.id}/custom_target.webp` : `${user.id}/photo.webp`;

	const admin = getSupabaseAdmin();
	await admin.storage.from(BUCKET).remove([path]);

	if (uploadType === 'photo') {
		const { error: dbError } = await admin
			.from('profiles')
			.update({ photo_url: null })
			.eq('id', user.id);
		if (dbError) throw error(500, 'Failed to clear photo reference');
	}

	return json({ ok: true });
};
