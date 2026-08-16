import { error } from '@sveltejs/kit';
import { getSupabaseAdmin } from './supabase';

/**
 * Rate limit.
 *
 * AVVALGI HOLAT (P1-2): hisoblagich in-memory `Map` edi. Vercel'da har
 * invocation / cold-start alohida jarayon bo'lgani uchun e'lon qilingan
 * "anon 5/soat, user 15/soat" amalda CHEKSIZ edi — parallel invocation'larning
 * har biri o'z bo'sh Map'i bilan ishlardi.
 *
 * HOZIR: hisoblagich Postgres'da (010_rate_limits.sql), `check_rate_limit`
 * atomik funksiyasi orqali. Jarayonlar o'rtasida umumiy.
 *
 * In-memory qism faqat ZAXIRA sifatida qoldi: DB javob bermasa ham endpoint
 * butunlay himoyasiz qolmasin. Bu zaxira serverless'da kuchsiz (yuqoridagi
 * sabab bilan), lekin hech narsadan yaxshiroq va DB uzilishida ilovani
 * to'xtatib qo'ymaydi.
 */

const HOUR_SECONDS = 60 * 60;

export const LIMITS = {
	/** Bepul test topshirish — /api/ai */
	aiAnon: { limit: 5, windowSeconds: HOUR_SECONDS },
	aiUser: { limit: 15, windowSeconds: HOUR_SECONDS },
	/** AI karta — kredit asosiy to'siq, bu faqat qo'shimcha suiste'mol himoyasi */
	aiCard: { limit: 30, windowSeconds: HOUR_SECONDS },
	/** Yangi idol izlash — matnli AI chaqiruvi */
	research: { limit: 10, windowSeconds: HOUR_SECONDS },
	/** Admin login — brute-force himoyasi */
	adminLogin: { limit: 8, windowSeconds: 15 * 60 },
	/** Galereyaga ulashish/olib tashlash */
	showcase: { limit: 40, windowSeconds: HOUR_SECONDS }
} as const;

// ─── Zaxira (in-memory) ─────────────────────────────────────────────────────
const memory = new Map<string, number[]>();

function memoryCheck(bucket: string, limit: number, windowSeconds: number) {
	const now = Date.now();
	const windowStart = now - windowSeconds * 1000;
	const stamps = (memory.get(bucket) ?? []).filter((t) => t > windowStart);

	if (stamps.length >= limit) {
		return { allowed: false, retryAfterMs: stamps[0] + windowSeconds * 1000 - now };
	}

	stamps.push(now);
	memory.set(bucket, stamps);

	if (Math.random() < 0.001) {
		for (const [k, ts] of memory) {
			if (ts.every((t) => t <= windowStart)) memory.delete(k);
		}
	}

	return { allowed: true, retryAfterMs: 0 };
}

export interface RateLimitResult {
	allowed: boolean;
	retryAfterMs: number;
}

export async function checkRateLimit(
	bucket: string,
	limit: number,
	windowSeconds: number
): Promise<RateLimitResult> {
	try {
		const db = getSupabaseAdmin();
		const { data, error: rpcErr } = await db.rpc('check_rate_limit', {
			p_bucket: bucket,
			p_limit: limit,
			p_window_seconds: windowSeconds
		});

		if (rpcErr) throw rpcErr;

		const row = Array.isArray(data) ? data[0] : data;
		if (!row) throw new Error('check_rate_limit bo‘sh javob qaytardi');

		// Jadval cheksiz o'smasin — vaqti-vaqti bilan tozalash.
		if (Math.random() < 0.005) {
			db.rpc('prune_rate_limits').then(
				() => {},
				() => {}
			);
		}

		return {
			allowed: row.allowed,
			retryAfterMs: (row.retry_after_seconds ?? 0) * 1000
		};
	} catch (e) {
		console.warn('[rate-limit] DB tekshiruvi ishlamadi, in-memory zaxiraga o‘tildi:', e);
		return memoryCheck(bucket, limit, windowSeconds);
	}
}

/**
 * Limit oshgan bo'lsa 429 bilan to'xtatadi. Endpointlarda shu ishlatiladi.
 */
export async function enforceRateLimit(
	bucket: string,
	{ limit, windowSeconds }: { limit: number; windowSeconds: number }
): Promise<void> {
	const { allowed, retryAfterMs } = await checkRateLimit(bucket, limit, windowSeconds);
	if (allowed) return;

	const minutes = Math.max(1, Math.ceil(retryAfterMs / 60000));
	throw error(429, `Too many requests. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
}

/** Foydalanuvchi yoki IP bo'yicha bucket kaliti. */
export function rateLimitKey(
	scope: string,
	userId: string | null | undefined,
	clientAddress: string
): string {
	return userId ? `${scope}:user:${userId}` : `${scope}:ip:${clientAddress}`;
}
