import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { env } from '$env/dynamic/private';

/**
 * Admin sessiya tokeni.
 *
 * AVVALGI HOLAT (P1-3): cookie qiymati DOIM bir xil statik satr edi —
 *     cookies.set('admin_session', 'authenticated', ...)
 *     const isAuthenticated = session === 'authenticated'
 * Entropiya yo'q, rotatsiya yo'q, muddat yo'q. Bu qiymatni bilgan (yoki
 * shunchaki taxmin qilgan — u kodda ochiq yozilgan) har kim brauzer
 * DevTools'idan cookie qo'yib, to'liq admin bo'lardi: barcha foydalanuvchilar
 * ro'yxati, cheksiz kredit sovg'a qilish, narxlarni o'zgartirish.
 *
 * HOZIR: HMAC-SHA256 bilan imzolangan, muddati bor va har login'da yangi
 * tasodifiy qiymat oladigan token. Server-side session jadvali qo'shilmadi —
 * bitta admin foydalanuvchi uchun imzolangan token yetarli va u qo'shimcha
 * DB so'rovi talab qilmaydi.
 */

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 soat

function secret(): string {
	// Alohida maxfiy kalit tavsiya etiladi (openssl rand -hex 32).
	// Bo'lmasa parolning o'ziga tayanamiz — kuchsizroq, lekin statik satrdan
	// ancha yaxshi va mavjud o'rnatishlarni buzmaydi.
	const s = env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD;
	if (!s) throw new Error('ADMIN_SESSION_SECRET yoki ADMIN_PASSWORD sozlanmagan');
	return s;
}

function sign(payload: string): string {
	return createHmac('sha256', secret()).update(payload).digest('hex');
}

/** Yangi imzolangan token. Har login'da boshqacha bo'ladi. */
export function createAdminToken(): string {
	const expiresAt = Date.now() + TOKEN_TTL_MS;
	const nonce = randomBytes(16).toString('hex');
	const payload = `${expiresAt}.${nonce}`;
	return `${payload}.${sign(payload)}`;
}

/** Token haqiqiy va muddati o'tmaganmi. */
export function verifyAdminToken(token: string | undefined): boolean {
	if (!token) return false;

	const parts = token.split('.');
	if (parts.length !== 3) return false;

	const [expiresAtRaw, nonce, signature] = parts;
	const payload = `${expiresAtRaw}.${nonce}`;

	let expected: string;
	try {
		expected = sign(payload);
	} catch {
		return false;
	}

	// Uzunliklar teng bo'lmasa timingSafeEqual xato beradi — avval tekshiramiz.
	if (signature.length !== expected.length) return false;
	if (!timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))) {
		return false;
	}

	const expiresAt = Number(expiresAtRaw);
	if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

	return true;
}

export const ADMIN_COOKIE = 'admin_session';
export const ADMIN_COOKIE_OPTIONS = {
	path: '/admin',
	httpOnly: true,
	sameSite: 'strict',
	secure: true,
	maxAge: TOKEN_TTL_MS / 1000
} as const;
