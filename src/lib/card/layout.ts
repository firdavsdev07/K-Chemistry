// Shared numeric constants so the three card-rendering consumers (ShareCard.svelte,
// card-generator.ts, duo-card.ts) stop hand-tuning slightly different numbers
// for what's meant to be the same trading-card layout.

export const CARD_EXPORT_SIZES = {
	instagram: { width: 1080, height: 1080 },
	tiktok: { width: 1080, height: 1920 },
	duo: { width: 1080, height: 1350 }
} as const;

export type CardExportFormat = keyof typeof CARD_EXPORT_SIZES;

export const CARD_SAFE_PADDING = 64;

export const VERTICAL_STRIP = {
	repeat: 4,
	fontSize: 13,
	letterSpacing: '0.3em'
} as const;
