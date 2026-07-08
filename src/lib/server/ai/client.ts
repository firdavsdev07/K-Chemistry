import Groq from 'groq-sdk';
import { getGroqKey, reportRateLimited } from './keys';

interface CallParams {
	model: string;
	prompt: string;
	maxTokens?: number;
}

async function call(params: CallParams): Promise<string> {
	let lastErr: unknown;
	// Up to 2 attempts so a single rate-limited key can fail over to the next one in the pool.
	for (let attempt = 0; attempt < 2; attempt++) {
		const key = getGroqKey();
		const client = new Groq({ apiKey: key });
		try {
			const response = await client.chat.completions.create({
				model: params.model,
				max_tokens: params.maxTokens ?? 1024,
				messages: [{ role: 'user', content: params.prompt }]
			});
			return response.choices[0]?.message?.content ?? '';
		} catch (err) {
			lastErr = err;
			const status = (err as { status?: number })?.status;
			if (status === 429) {
				reportRateLimited(key);
				continue;
			}
			throw err;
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
