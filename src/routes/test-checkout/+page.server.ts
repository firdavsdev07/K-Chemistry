import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { LEMON_SQUEEZY_API_KEY } from '$env/static/private';

export const load: PageServerLoad = async () => {
	// Haqiqiy LS sozlangan bo'lsa bu sahifaga kirish mumkin emas
	const isLsConfigured = LEMON_SQUEEZY_API_KEY && !LEMON_SQUEEZY_API_KEY.startsWith('your_');
	if (isLsConfigured) throw redirect(302, '/');
};
