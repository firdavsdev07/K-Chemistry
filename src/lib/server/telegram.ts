import { env } from '$env/dynamic/private';

/**
 * Telegram bot orqali xabar yuboradi.
 *
 * MUHIM: bu yerda ataylab `$env/dynamic/private` ishlatiladi, `static` emas.
 * `$env/static/private` build vaqtida hal bo'ladi — o'zgaruvchi .env da bo'lmasa
 * Rollup butun build'ni to'xtatadi (aynan shu sabab bilan build sinib turgan edi).
 * Dynamic bilan esa sozlanmagan muhitda build o'tadi, funksiya runtime'da
 * shunchaki `false` qaytaradi.
 */
export function hasTelegram(): boolean {
	return Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);
}

export async function sendTelegram(text: string, parseMode?: 'Markdown' | 'HTML'): Promise<boolean> {
	if (!hasTelegram()) {
		console.warn('[telegram] TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID sozlanmagan — xabar yuborilmadi');
		return false;
	}

	try {
		const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				chat_id: env.TELEGRAM_CHAT_ID,
				text,
				...(parseMode ? { parse_mode: parseMode } : {})
			})
		});
		const result = await res.json().catch(() => ({ ok: false }));
		if (!res.ok || !result.ok) {
			console.error('[telegram] API xatosi:', result);
			return false;
		}
		return true;
	} catch (e) {
		console.error('[telegram] yuborishda xato:', e);
		return false;
	}
}

/**
 * Kritik server xatosi haqida ogohlantirish. Hech qachon throw qilmaydi —
 * alert yuborilmagani asosiy oqimni buzmasligi kerak.
 */
export async function alertError(scope: string, err: unknown, extra?: Record<string, unknown>) {
	const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
	console.error(`[alert:${scope}]`, err, extra ?? '');

	const lines = [`🚨 K-Chemistry xatosi`, ``, `Joy: ${scope}`, `Xato: ${message}`];
	if (extra) {
		for (const [k, v] of Object.entries(extra)) lines.push(`${k}: ${String(v)}`);
	}
	await sendTelegram(lines.join('\n'));
}
