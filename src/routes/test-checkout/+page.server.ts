import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { dev } from '$app/environment';

export const load: PageServerLoad = async () => {
	// Soxta checkout sahifasi faqat lokal dev serverida ochiladi.
	// (Avval provider kaliti hali placeholder'mi tekshiruvi bor edi — provider sozlanmagan
	// holda prodga chiqilsa bu sahifa ochiq qolar edi.)
	if (!dev) throw redirect(302, '/');
};
