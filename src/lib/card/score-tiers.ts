// Single score→label mapping shared by the result page, ShareCard.svelte,
// card-generator.ts and duo-card.ts — previously duplicated as identical ternary chains.

const TIERS: { min: number; label: string }[] = [
	{ min: 90, label: 'Fated' },
	{ min: 75, label: 'Soulmates' },
	{ min: 60, label: 'Connected' },
	{ min: 45, label: 'Kindred' },
	{ min: 0, label: 'Cosmic Link' }
];

export function getScoreLabel(score: number): string {
	return TIERS.find((t) => score >= t.min)?.label ?? 'Cosmic Link';
}
