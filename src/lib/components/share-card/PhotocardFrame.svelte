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
		photoUrl?: string | null;
		idolImageUrl?: string | null;
		filterClass: string;
		artStyle: string;
		stars: { x: number; y: number; r: number; op: number }[];
	}

	let {
		score,
		scoreLabel,
		userName,
		idolColor,
		idolColorRgb,
		stageName,
		idolGroup,
		photoUrl,
		idolImageUrl,
		filterClass,
		artStyle,
		stars
	}: Props = $props();

	// Tashqi idol rasmi yuklanmasa (havola o'lik yoki tarmoq bloklagan)
	// buzuq rasm belgisi o'rniga pastdagi chiroyli zaxira ko'rinadi.
	let imgFailed = $state(false);
</script>

<div class="card photo" style="--c:{idolColor};--rgb:{idolColorRgb};--c-ink:{readableOnDark(idolColor)};--ink-rgb:{readableOnDarkRgb(idolColor)}">
	<div class="card-burst" aria-hidden="true"></div>

	<!-- art area: Side-by-side or split Duo design -->
	<div class="photo-art">
		<div class="photo-wash" aria-hidden="true"></div>

		<div class="photo-split-layout">
			<!-- User Column -->
			<div class="split-col col-user">
				{#if photoUrl}
					<img src={photoUrl} alt="You" class="split-img {filterClass}" />
				{:else}
					<div class="split-initial">
						<span>{userName[0]}</span>
					</div>
				{/if}
				<div class="split-label">YOU</div>
			</div>
			<!-- Idol Column -->
			<div class="split-col col-idol" style="background: radial-gradient(circle at center, rgba(var(--rgb), 0.3) 0%, #0c0c12 100%)">
				{#if idolImageUrl && !imgFailed}
					<img src={idolImageUrl} alt={stageName} onerror={() => (imgFailed = true)} class="split-img" />
				{:else}
					<!-- Stylized Idol Illustration placeholder -->
					<div class="split-idol-illustration">
						<svg class="photo-sky" viewBox="0 0 100 100" fill="none" aria-hidden="true">
							{#each stars.slice(0,6) as s}
								<circle cx={s.x} cy={s.y} r={s.r/4} fill="var(--c)" opacity={s.op}/>
							{/each}
						</svg>
						<span class="idol-initial-decor" style="color: var(--c-ink)">{stageName[0]}</span>
					</div>
				{/if}
				<div class="split-label" style="color: var(--c-ink)">{stageName.toUpperCase()}</div>
			</div>
		</div>

		<p class="photo-eyebrow">✦ &nbsp; BIAS CHECK &nbsp; ✦</p>

		<div class="photo-badge">
			<span class="photo-badge-num">{score}</span>
			<span class="photo-badge-pct">%</span>
		</div>
	</div>

	<!-- holographic strip -->
	<div class="photo-holo" aria-hidden="true"></div>

	<!-- info area -->
	<div class="photo-info">
		<div>
			<div class="photo-name-row">
				<span class="photo-fan-name">{userName}</span>
				<span class="photo-x-small">×</span>
				<span class="photo-idol-name">{stageName}</span>
			</div>
			<p class="photo-group-text">{idolGroup} · {artStyle.toUpperCase()} STYLE</p>
		</div>
		<div class="photo-bottom-row">
			<span class="photo-score-label">{scoreLabel}</span>
			<span class="photo-brand-text">K-CHEMISTRY.APP</span>
		</div>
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

	.photo {
		background: #07070e;
		display: flex;
		flex-direction: column;
		border: 3px solid rgba(8,8,8,0.9);
		box-shadow: 0 0 0 2px rgba(var(--rgb),0.4), 0 8px 24px rgba(0, 0, 0, 0.4);
	}
	.photo-art {
		position: relative;
		flex-grow: 1;
		width: 100%;
		overflow: hidden;
	}
	.photo-wash {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			148deg,
			rgba(var(--rgb),0.4) 0%,
			rgba(var(--rgb),0.05) 42%,
			transparent 68%
		);
		z-index: 2;
	}
	.photo-split-layout {
		display: flex;
		width: 100%;
		height: 100%;
	}
	.split-col {
		flex: 1;
		height: 100%;
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding-bottom: 16px;
		box-sizing: border-box;
		overflow: hidden;
	}
	.col-user {
		border-right: 1px solid rgba(255,255,255,0.08);
	}
	.split-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.split-initial {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #111;
		font-family: 'Fredoka', sans-serif;
		font-weight: 800;
		font-size: 3rem;
		color: rgba(255,255,255,0.15);
	}
	.split-label {
		position: relative;
		z-index: 3;
		text-align: center;
		font-size: 8px;
		font-weight: bold;
		letter-spacing: 0.1em;
		color: white;
		background: rgba(0,0,0,0.6);
		padding: 2px 0;
	}
	.split-idol-illustration {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.idol-initial-decor {
		font-family: 'Fredoka', sans-serif;
		font-weight: 800;
		font-size: 4rem;
		text-shadow: 0 0 30px rgba(var(--rgb), 0.5);
		opacity: 0.7;
	}
	.photo-sky {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 2;
	}
	.photo-eyebrow {
		position: absolute;
		top: 12px;
		left: 0; right: 0;
		text-align: center;
		font-size: 8px;
		letter-spacing: 0.2em;
		color: rgba(255,255,255,0.4);
		text-transform: uppercase;
		z-index: 3;
	}
	.photo-badge {
		position: absolute;
		bottom: 32px;
		right: 12px;
		background: rgba(0,0,0,0.75);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(var(--rgb),0.3);
		border-radius: 8px;
		padding: 4px 8px;
		display: flex;
		align-items: baseline;
		gap: 1px;
		z-index: 4;
	}
	.photo-badge-num {
		font-family: 'Fredoka', sans-serif;
		font-size: 1.3rem;
		font-weight: 800;
		color: var(--c-ink);
	}
	.photo-badge-pct {
		font-size: 0.8rem;
		font-weight: 800;
		color: var(--c-ink);
	}
	.photo-holo {
		height: 3px;
		background: linear-gradient(90deg, #ff0080, #ffed00, #00ff80, #00bfff, #8000ff);
		background-size: 200% 100%;
		animation: holo-anim 4s linear infinite;
	}
	@keyframes holo-anim {
		0% { background-position: 100% 0; }
		100% { background-position: -100% 0; }
	}
	.photo-info {
		flex-shrink: 0;
		height: 35%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 12px 16px;
		background: #09090f;
		box-sizing: border-box;
	}
	.photo-name-row {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.photo-fan-name {
		font-size: 0.85rem;
		font-weight: 700;
		color: #fff;
	}
	.photo-x-small {
		font-size: 0.7rem;
		color: rgba(var(--rgb),0.5);
	}
	.photo-idol-name {
		font-size: 0.9rem;
		font-weight: 800;
		color: var(--c-ink);
	}
	.photo-group-text {
		font-size: 8px;
		letter-spacing: 0.15em;
		color: rgba(255,255,255,0.3);
		text-transform: uppercase;
		margin-top: 1px;
	}
	.photo-bottom-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.photo-score-label {
		font-size: 8px;
		letter-spacing: 0.15em;
		color: rgba(var(--rgb),0.6);
		text-transform: uppercase;
	}
	.photo-brand-text {
		font-size: 7px;
		letter-spacing: 0.2em;
		color: rgba(255,255,255,0.15);
	}
</style>
