import { env } from '$env/dynamic/private';

// GROQ_API_KEYS=key1,key2,key3 (optional, comma-separated) — falls back to the
// single GROQ_API_KEY if unset, so existing single-key setups keep working.
const keys = (env.GROQ_API_KEYS?.split(',').map((k) => k.trim()).filter(Boolean)) ?? [];
// Bitta kalitli eski sozlamalar ishlashda davom etsin.
// `$env/dynamic/private` ataylab — static bo'lsa kalit yo'qligida build sinardi.
if (keys.length === 0 && env.GROQ_API_KEY) keys.push(env.GROQ_API_KEY);

const cooldowns = new Map<string, number>();
let cursor = 0;

export function getGroqKey(): string {
	const now = Date.now();
	for (let i = 0; i < keys.length; i++) {
		const idx = (cursor + i) % keys.length;
		const until = cooldowns.get(keys[idx]) ?? 0;
		if (until <= now) {
			cursor = (idx + 1) % keys.length;
			return keys[idx];
		}
	}
	// Every key is cooling down — best effort, just take the next one anyway.
	const key = keys[cursor];
	cursor = (cursor + 1) % keys.length;
	return key;
}

export function reportRateLimited(key: string, retryAfterMs = 30_000) {
	cooldowns.set(key, Date.now() + retryAfterMs);
}
