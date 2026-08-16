<script lang="ts">
	import { readableOnDark, readableOnDarkRgb } from '$lib/utils/idol-colors';
	interface Props {
		score: number;
		scoreLabel: string;
		userName: string;
		idolColor: string;
		idolColorRgb: string;
		stageName: string;
		idolGroup: string;
		short: string;
		photoUrl?: string | null;
		idolImageUrl?: string | null;
		filterClass: string;
		yr: number;
	}

	let {
		score,
		scoreLabel,
		userName,
		idolColor,
		idolColorRgb,
		stageName,
		idolGroup,
		short,
		photoUrl,
		idolImageUrl,
		filterClass,
		yr
	}: Props = $props();

	// Tashqi idol rasmi yuklanmasa (havola o'lik yoki tarmoq bloklagan)
	// buzuq rasm belgisi o'rniga pastdagi chiroyli zaxira ko'rinadi.
	let imgFailed = $state(false);
</script>

<div class="card poster" style="--c:{idolColor};--rgb:{idolColorRgb};--c-ink:{readableOnDark(idolColor)};--ink-rgb:{readableOnDarkRgb(idolColor)}">
	<div class="card-burst" aria-hidden="true"></div>
	<div class="poster-bar" aria-hidden="true"></div>
	<div class="poster-glow" aria-hidden="true"></div>

	<div class="poster-layout">
		<!-- Duo Photo Containers side-by-side -->
		{#if photoUrl}
			<div class="poster-duo-photos">
				<div class="poster-photo-slot" style="border-color: rgba(255,255,255,0.1)">
					<img src={photoUrl} alt="You" class="w-full h-full object-cover {filterClass}" />
					<div class="poster-photo-tag">YOU</div>
				</div>
				<div class="poster-photo-slot" style="border-color: var(--c); background: rgba(var(--rgb), 0.1)">
					{#if idolImageUrl && !imgFailed}
						<img src={idolImageUrl} alt={stageName} onerror={() => (imgFailed = true)} class="w-full h-full object-cover" />
					{:else}
						<div class="poster-idol-placeholder text-center">
							<span class="text-xl font-bold block" style="color: var(--c-ink)">{stageName}</span>
							<span class="text-[9px] text-ink-3">{idolGroup}</span>
						</div>
					{/if}
					<div class="poster-photo-tag" style="color: var(--c-ink)">BIAS</div>
				</div>
			</div>
		{/if}

		<div class="poster-score-row">
			<div class="poster-score-wrap">
				<span class="poster-big-num">{score}</span>
				<span class="poster-pct-badge">%</span>
			</div>
			<div class="poster-meta-right">
				<p class="poster-pct-label">COMPATIBILITY</p>
				<p class="poster-score-label">{scoreLabel}</p>
			</div>
		</div>

		<div class="poster-thick-rule" aria-hidden="true"></div>

		<div class="poster-content">
			<div class="poster-names">
				<p class="poster-fan">{userName}</p>
				<p class="poster-times">×</p>
				<p class="poster-idol">{stageName}</p>
			</div>
			<p class="poster-group">{idolGroup}&ensp;·&ensp;{yr}</p>
			<div class="poster-thin-rule" aria-hidden="true"></div>
			<p class="poster-insight">"{short}"</p>
		</div>

		<p class="poster-brand">K-CHEMISTRY.APP</p>
	</div>
</div>

<style>
	.card {
		position: relative;
		width: 100%;
		aspect-ratio: 3 / 4;
		border-radius: 20px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	.card-burst {
		position: absolute;
		inset: -20%;
		pointer-events: none;
		z-index: 0;
		background-image: repeating-conic-gradient(
			from 0deg,
			rgba(var(--rgb), 0.08) 0deg 10deg,
			transparent 10deg 20deg
		);
	}

	.poster {
		background: #060609;
		padding: 20px;
		border: 3px solid rgba(8,8,8,0.9);
		box-shadow: 0 0 0 2px rgba(var(--rgb),0.4), 0 8px 24px rgba(0, 0, 0, 0.4);
		display: flex;
		flex-direction: column;
	}
	.poster-bar {
		position: absolute;
		left: 0; top: 0; bottom: 0;
		width: 4px;
		background: var(--c);
	}
	.poster-glow {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at -10% 15%, rgba(var(--rgb),0.12) 0%, transparent 55%);
		pointer-events: none;
	}
	.poster-layout {
		display: flex;
		flex-direction: column;
		height: 100%;
		justify-content: space-between;
		position: relative;
		z-index: 2;
	}
	.poster-duo-photos {
		display: flex;
		gap: 6px;
		width: 100%;
		aspect-ratio: 2.1;
		margin-bottom: 6px;
	}
	.poster-photo-slot {
		flex: 1;
		height: 100%;
		border-radius: 8px;
		overflow: hidden;
		border: 1px solid;
		position: relative;
	}
	.poster-photo-tag {
		position: absolute;
		bottom: 4px;
		left: 4px;
		background: rgba(0,0,0,0.6);
		font-size: 7px;
		font-weight: bold;
		padding: 1px 4px;
		border-radius: 3px;
	}
	.poster-idol-placeholder {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}
	.poster-score-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.poster-score-wrap {
		display: flex;
		align-items: baseline;
	}
	.poster-big-num {
		font-family: 'Fredoka', sans-serif;
		font-size: 3.2rem;
		font-weight: 800;
		color: var(--c-ink);
		line-height: 1;
	}
	.poster-pct-badge {
		font-family: 'Fredoka', sans-serif;
		font-size: 1.2rem;
		font-weight: 800;
		color: var(--c-ink);
		margin-left: 2px;
	}
	.poster-meta-right {
		text-align: right;
	}
	.poster-pct-label {
		font-size: 7px;
		letter-spacing: 0.15em;
		color: rgba(255,255,255,0.3);
		text-transform: uppercase;
	}
	.poster-score-label {
		font-size: 9px;
		font-weight: 700;
		color: var(--c-ink);
		letter-spacing: 0.05em;
	}
	.poster-thick-rule {
		height: 2px;
		background: rgba(var(--rgb),0.25);
		margin: 6px 0;
	}
	.poster-content {
		display: flex;
		flex-direction: column;
		gap: 3px;
	}
	.poster-names {
		display: flex;
		align-items: center;
		gap: 4px;
	}
	.poster-fan {
		font-size: 0.95rem;
		font-weight: 700;
	}
	.poster-times {
		font-size: 0.8rem;
		color: rgba(var(--rgb),0.4);
	}
	.poster-idol {
		font-size: 0.95rem;
		font-weight: 800;
		color: var(--c-ink);
	}
	.poster-group {
		font-size: 8px;
		letter-spacing: 0.15em;
		color: rgba(255,255,255,0.3);
		text-transform: uppercase;
	}
	.poster-thin-rule {
		height: 1px;
		background: rgba(255,255,255,0.06);
		margin: 4px 0;
	}
	.poster-insight {
		font-size: 0.68rem;
		color: rgba(255,255,255,0.5);
		line-height: 1.5;
		font-style: italic;
	}
	.poster-brand {
		font-size: 7px;
		letter-spacing: 0.2em;
		color: rgba(255,255,255,0.15);
		margin-top: auto;
	}
</style>
