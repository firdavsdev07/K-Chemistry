const requests = new Map<string, number[]>();

const WINDOW_MS = 60 * 60 * 1000; // 1 soat
const MAX_ANON = 5;
const MAX_USER = 15;

export function checkRateLimit(key: string, isAuthenticated: boolean): { allowed: boolean; retryAfterMs: number } {
	const limit = isAuthenticated ? MAX_USER : MAX_ANON;
	const now = Date.now();
	const windowStart = now - WINDOW_MS;

	const timestamps = (requests.get(key) ?? []).filter((t) => t > windowStart);

	if (timestamps.length >= limit) {
		const oldest = timestamps[0];
		return { allowed: false, retryAfterMs: oldest + WINDOW_MS - now };
	}

	timestamps.push(now);
	requests.set(key, timestamps);

	// Eski kalitlarni tozalash (har 1000 so'rovda bir marta)
	if (Math.random() < 0.001) {
		for (const [k, ts] of requests) {
			if (ts.every((t) => t <= windowStart)) requests.delete(k);
		}
	}

	return { allowed: true, retryAfterMs: 0 };
}
