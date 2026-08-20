import { env as publicEnv } from '$env/dynamic/public';
import { env as privateEnv } from '$env/dynamic/private';
import type { PageServerLoad } from './$types';

/**
 * Paddle.js faqat PUBLIC client token'ni ko'radi — API key va webhook secret
 * bu yerga hech qachon uzatilmaydi. PADDLE_ENV private bo'lsa ham qiymati
 * sirli emas (faqat "sandbox"/"live"), shuning uchun UI'ga chiqarish xavfsiz.
 */
export const load: PageServerLoad = async () => {
	const clientToken = publicEnv.PUBLIC_PADDLE_CLIENT_TOKEN ?? '';
	const environment = privateEnv.PADDLE_ENV === 'live' ? 'live' : 'sandbox';

	return {
		clientToken,
		environment
	};
};
