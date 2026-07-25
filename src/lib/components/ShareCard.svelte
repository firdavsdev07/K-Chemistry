<script lang="ts">
	import { seededStars, seededLines } from '$lib/card/constellation';
	import { getScoreLabel } from '$lib/card/score-tiers';

	import SealFrame from './share-card/SealFrame.svelte';
	import PhotocardFrame from './share-card/PhotocardFrame.svelte';
	import PosterFrame from './share-card/PosterFrame.svelte';
	import PolaroidFrame from './share-card/PolaroidFrame.svelte';

	export type CardFrame = 'seal' | 'photocard' | 'poster' | 'polaroid';
	export type ArtStyle = 'classic' | 'anime' | 'chibi' | 'cyberpunk';

	interface Props {
		frame?: CardFrame;
		score: number;
		userName: string;
		idolColor: string;
		idolColorRgb: string;
		insight: string;
		stageName: string;
		idolGroup: string;
		photoUrl?: string | null;
		idolImageUrl?: string | null;
		artStyle?: ArtStyle;
	}

	let {
		frame = 'seal',
		score,
		userName,
		idolColor,
		idolColorRgb,
		insight,
		stageName,
		idolGroup,
		photoUrl = null,
		idolImageUrl = null,
		artStyle = 'classic'
	}: Props = $props();

	const short = $derived(insight.length > 85 ? insight.slice(0, 82) + '…' : insight);
	const scoreLabel = $derived(getScoreLabel(score).toUpperCase());
	const yr = new Date().getFullYear();

	// Art style CSS filters
	const filterClass = $derived(
		artStyle === 'anime' ? 'filter-anime' :
		artStyle === 'chibi' ? 'filter-chibi' :
		artStyle === 'cyberpunk' ? 'filter-cyberpunk' :
		'filter-classic'
	);

	// Deterministic constellation points
	const { stars, lines } = (() => {
		const normStars = seededStars(stageName, 14);
		return {
			stars: normStars.map((s) => ({ x: s.x * 93, y: s.y * 76, r: s.r * 100, op: s.op })),
			lines: seededLines(normStars, stageName, 6)
		};
	})();
</script>

<!-- SVG Filters for Art Styles -->
<svg class="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
	<defs>
		<!-- Anime filter: High contrast, saturated colors, comic book outline feel -->
		<filter id="anime-effect">
			<feColorMatrix type="saturate" values="1.8"/>
			<feComponentTransfer>
				<feFuncR type="linear" slope="1.1"/>
				<feFuncG type="linear" slope="1.1"/>
				<feFuncB type="linear" slope="1.1"/>
			</feComponentTransfer>
		</filter>
		<!-- Cyberpunk: Neon pink/blue tint mapping -->
		<filter id="cyberpunk-effect">
			<feColorMatrix type="matrix" values="
				0.8   0.0   0.0   0.0   0.2
				0.0   0.1   0.0   0.0   0.8
				0.5   0.0   0.8   0.0   0.5
				0.0   0.0   0.0   1.0   0.0
			"/>
		</filter>
		<!-- Chibi: Soft dreamlike glow -->
		<filter id="chibi-effect">
			<feColorMatrix type="saturate" values="1.4"/>
			<feGaussianBlur stdDeviation="1" result="blur"/>
			<feMerge>
				<feMergeNode in="blur"/>
				<feMergeNode in="SourceGraphic"/>
			</feMerge>
		</filter>
	</defs>
</svg>

{#if frame === 'seal'}
	<SealFrame
		{score}
		{scoreLabel}
		{userName}
		{idolColor}
		{idolColorRgb}
		{stageName}
		{idolGroup}
		{short}
		{photoUrl}
		{idolImageUrl}
		{filterClass}
	/>
{:else if frame === 'photocard'}
	<PhotocardFrame
		{score}
		{scoreLabel}
		{userName}
		{idolColor}
		{idolColorRgb}
		{stageName}
		{idolGroup}
		{photoUrl}
		{idolImageUrl}
		{filterClass}
		{artStyle}
		{stars}
	/>
{:else if frame === 'poster'}
	<PosterFrame
		{score}
		{scoreLabel}
		{userName}
		{idolColor}
		{idolColorRgb}
		{stageName}
		{idolGroup}
		{short}
		{photoUrl}
		{idolImageUrl}
		{filterClass}
		{yr}
	/>
{:else}
	<PolaroidFrame
		{score}
		{userName}
		{idolColor}
		{idolColorRgb}
		{stageName}
		{idolGroup}
		{photoUrl}
		{idolImageUrl}
		{filterClass}
		{artStyle}
	/>
{/if}

<style>
	/* Art style filter classes */
	:global(.filter-anime) {
		filter: url(#anime-effect) contrast(1.1);
	}
	:global(.filter-cyberpunk) {
		filter: url(#cyberpunk-effect) hue-rotate(-20deg);
	}
	:global(.filter-chibi) {
		filter: url(#chibi-effect) saturate(1.2);
	}
	:global(.filter-classic) {
		filter: none;
	}
</style>
