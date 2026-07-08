// Single seeded-star generator shared by ShareCard.svelte (client preview),
// card-generator.ts (Instagram/TikTok export) and duo-card.ts (server Duo Card) —
// previously each hand-duplicated their own copy of this hash.

function seedFromString(seed: string): number {
	let h = 5381;
	for (let i = 0; i < seed.length; i++) {
		h = (Math.imul(h, 33) ^ seed.charCodeAt(i)) | 0;
	}
	return h >>> 0;
}

function mulberry32(seed: number) {
	let s = seed;
	return () => {
		s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
		return s / 4294967296;
	};
}

export interface Star {
	/** normalized 0–1, multiply by target width */
	x: number;
	/** normalized 0–1, multiply by target height */
	y: number;
	/** normalized radius, multiply by target min(width, height) */
	r: number;
	op: number;
}

export function seededStars(seed: string, count: number): Star[] {
	const rand = mulberry32(seedFromString(seed));
	return Array.from({ length: count }, () => ({
		x: rand() * 0.86 + 0.07,
		y: rand() * 0.84 + 0.07,
		r: rand() * 0.014 + 0.005,
		op: rand() * 0.4 + 0.18
	}));
}

/** Connective constellation lines, seed-derived instead of a hardcoded index pair list. */
export function seededLines(stars: Star[], seed: string, edgeCount: number): [number, number][] {
	const rand = mulberry32(seedFromString(seed + ':lines'));
	const lines: [number, number][] = [];
	for (let i = 0; i < edgeCount && stars.length > 1; i++) {
		const a = Math.floor(rand() * stars.length);
		let b = Math.floor(rand() * stars.length);
		if (b === a) b = (b + 1) % stars.length;
		lines.push([a, b]);
	}
	return lines;
}
