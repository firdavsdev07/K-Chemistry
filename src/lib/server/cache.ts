/**
 * Simple in-memory TTL cache for data that changes infrequently
 * (idol lists, app_config, pricing tiers).
 *
 * This avoids hitting the database on every page load for static-ish data.
 * The cache lives in the Node.js process — on Vercel serverless, each
 * cold-start gets a fresh cache that warms up on the first request and
 * persists for the lifetime of the function instance (~5–15 min).
 */

interface CacheEntry<T> {
	data: T;
	expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

/**
 * Get a cached value or compute it if missing/expired.
 *
 * @param key    — Unique cache key (e.g. 'featured-idols', 'app-config')
 * @param ttlMs  — Time-to-live in milliseconds (default: 5 minutes)
 * @param fetcher — Async function to compute the value on cache miss
 */
export async function cached<T>(
	key: string,
	ttlMs: number,
	fetcher: () => Promise<T>
): Promise<T> {
	const entry = store.get(key) as CacheEntry<T> | undefined;
	if (entry && Date.now() < entry.expiresAt) {
		return entry.data;
	}

	const data = await fetcher();
	store.set(key, { data, expiresAt: Date.now() + ttlMs });
	return data;
}

/**
 * Invalidate a specific cache key (e.g. after admin updates config).
 */
export function invalidateCache(key: string): void {
	store.delete(key);
}

/**
 * Invalidate all cache entries (e.g. after deployment or admin bulk update).
 */
export function clearCache(): void {
	store.clear();
}

// ─── Common TTL constants ───────────────────────────────────────────────────
/** 5 minutes — good for idol lists, config that rarely changes */
export const CACHE_5MIN = 5 * 60 * 1000;

/** 1 minute — good for data that changes a bit more often */
export const CACHE_1MIN = 60 * 1000;

/** 30 seconds — good for semi-dynamic data */
export const CACHE_30SEC = 30 * 1000;
