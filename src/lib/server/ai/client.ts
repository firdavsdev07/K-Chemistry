import Groq from 'groq-sdk';
import { getGroqKey, reportRateLimited } from './keys';

interface CallParams {
	model: string;
	prompt: string;
	maxTokens?: number;
	/** Bitta chaqiruv uchun maksimal kutish (ms). Default 25s. */
	timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 25_000;
const MAX_ATTEMPTS = 3;

/**
 * Groq chaqiruvi.
 *
 * TIMEOUT (P2-3): avval AbortController umuman yo'q edi — Groq javob bermay
 * osilib qolsa so'rov Vercel funksiyasining limitigacha kutardi va foydalanuvchi
 * "muzlab qolgan" sahifani ko'rardi. Endi har urinishning qat'iy muddati bor.
 *
 * RETRY: avval faqat 429 (rate limit) uchun qayta urinilardi. Tarmoq uzilishi
 * va 5xx (Groq tomonidagi vaqtinchalik nosozlik) hech qanday qayta urinishsiz
 * yiqilardi — holbuki aynan shular eng tez-tez uchraydigan o'tkinchi xatolar.
 */
async function call(params: CallParams): Promise<string> {
	let lastErr: unknown;

	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
		const key = getGroqKey();
		const client = new Groq({ apiKey: key });
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? DEFAULT_TIMEOUT_MS);

		try {
			const response = await client.chat.completions.create(
				{
					model: params.model,
					max_tokens: params.maxTokens ?? 1024,
					messages: [{ role: 'user', content: params.prompt }]
				},
				{ signal: controller.signal }
			);
			return response.choices[0]?.message?.content ?? '';
		} catch (err) {
			lastErr = err;
			const status = (err as { status?: number })?.status;

			// 429 — shu kalitni sovutib, puldagi keyingisiga o'tamiz.
			if (status === 429) {
				reportRateLimited(key);
				continue;
			}

			// 5xx / timeout / tarmoq — o'tkinchi, qisqa kutib qayta uramiz.
			const isTransient =
				(typeof status === 'number' && status >= 500) ||
				status === undefined ||
				(err as { name?: string })?.name === 'AbortError';

			if (isTransient && attempt < MAX_ATTEMPTS - 1) {
				await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
				continue;
			}

			throw err;
		} finally {
			clearTimeout(timer);
		}
	}

	throw lastErr;
}

/** Plain text completion — for the reasoning/"thinker" stage, no JSON parsing needed. */
export async function groqText(params: CallParams): Promise<string> {
	return call(params);
}

/** Extracts the first {...} block from the response. Compound/reasoning models don't
 *  reliably honor response_format, so we prompt for JSON-only and parse defensively
 *  instead of depending on that parameter. */
export async function groqJSON<T>(params: CallParams): Promise<T> {
	const text = await call(params);
	const match = text.match(/\{[\s\S]*\}/);
	if (!match) throw new Error('Invalid AI response format');
	return JSON.parse(match[0]) as T;
}
