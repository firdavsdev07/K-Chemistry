import { env as publicEnv } from '$env/dynamic/public';
import type { PageServerLoad } from './$types';

/**
 * Paddle.js faqat PUBLIC client token'ni ko'radi — API key va webhook secret
 * bu yerga hech qachon uzatilmaydi. Faqat live — sandbox olib tashlandi.
 */
export const load: PageServerLoad = async () => {
	const clientToken = publicEnv.PUBLIC_PADDLE_CLIENT_TOKEN ?? '';

	return {
		clientToken
	};
};
