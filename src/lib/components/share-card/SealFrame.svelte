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
		filterClass
	}: Props = $props();

	// Tashqi idol rasmi yuklanmasa (havola o'lik yoki tarmoq bloklagan)
	// buzuq rasm belgisi o'rniga pastdagi chiroyli zaxira ko'rinadi.
	let imgFailed = $state(false);
</script>

<div class="card seal" style="--c:{idolColor};--rgb:{idolColorRgb};--c-ink:{readableOnDark(idolColor)};--ink-rgb:{readableOnDarkRgb(idolColor)}">
	<div class="card-burst" aria-hidden="true"></div>
	<div class="seal-glow" aria-hidden="true"></div>
	<div class="seal-inner-border" aria-hidden="true"></div>

	<div class="seal-header">
		<p class="seal-eyebrow">✦ &nbsp; K - C H E M I S T R Y &nbsp; ✦</p>
	</div>

	<div class="seal-center">
		<!-- score ring + number -->
		<div class="seal-ring-wrap">
			<svg class="seal-ring-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">
				<circle cx="100" cy="100" r="92" stroke="rgba(var(--rgb),0.12)" stroke-width="1.5"/>
				<circle cx="100" cy="100" r="82" stroke="rgba(var(--rgb),0.28)" stroke-width="1.5"/>
				<circle cx="100" cy="100" r="72" stroke="rgba(var(--rgb),0.18)" stroke-width="0.8" stroke-dasharray="4 6"/>
			</svg>
			<div class="seal-score-inner">
				<span class="seal-num">{score}</span>
				<span class="seal-pct">%</span>
				<p class="seal-score-label">{scoreLabel}</p>
			</div>
		</div>
	</div>

	<div class="seal-footer">
		<!-- names -->
		<div class="seal-names">
			<p class="seal-fan">{userName}</p>
			<p class="seal-x">×</p>
			<p class="seal-idol">{stageName}</p>
			<p class="seal-group">{idolGroup}</p>
		</div>

		<!-- insight -->
		<div class="seal-insight-box">
			<p class="seal-quote">"{short}"</p>
		</div>

		<!-- Double Profile Avatar (User & Idol) -->
		{#if photoUrl}
			<div class="duo-avatars">
				<!-- User Avatar -->
				<div class="avatar-ring user-avatar" style="border-color: var(--c)">
					<img src={photoUrl} alt="You" class={filterClass} />
				</div>
				<!-- Idol Avatar (Stylized Representation) -->
				<div class="avatar-ring idol-avatar" style="border-color: var(--c); background: rgba(var(--rgb), 0.2)">
					{#if idolImageUrl && !imgFailed}
						<img src={idolImageUrl} alt={stageName} onerror={() => (imgFailed = true)} />
					{:else}
						<div class="idol-avatar-placeholder">
							<span>{stageName[0]}</span>
						</div>
					{/if}
				</div>
			</div>
		{/if}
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

	.seal {
		background: #09090f;
		border: 3px solid rgba(8,8,8,0.9);
		box-shadow: 0 0 0 2px rgba(var(--rgb),0.4), 0 8px 24px rgba(0, 0, 0, 0.4);
		padding: 24px 20px;
	}
	.seal-glow {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at 50% 28%, rgba(var(--rgb),0.16) 0%, transparent 65%);
		pointer-events: none;
	}
	.seal-inner-border {
		position: absolute;
		inset: 8px;
		border: 1px solid rgba(var(--rgb),0.18);
		border-radius: 14px;
		pointer-events: none;
	}
	.seal-header {
		position: relative;
		z-index: 2;
		width: 100%;
		text-align: center;
	}
	.seal-eyebrow {
		font-size: 8px;
		font-weight: 700;
		letter-spacing: 0.28em;
		color: rgba(var(--rgb),0.5);
		text-transform: uppercase;
	}
	.seal-center {
		position: relative;
		z-index: 2;
		display: flex;
		justify-content: center;
		align-items: center;
		flex-grow: 1;
	}
	.seal-ring-wrap {
		position: relative;
		width: 120px;
		height: 120px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.seal-ring-svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.seal-score-inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		position: relative;
	}
	.seal-num {
		font-family: 'Fredoka', sans-serif;
		font-weight: 800;
		font-size: 2.8rem;
		line-height: 1;
		/* Matn — o'qiladigan variantda. To'q idol ranglarida (RM #1e3a8a,
		   Suga #4b5563) ball raqami qora fonda deyarli ko'rinmasdi. */
		background: linear-gradient(135deg, var(--c-ink) 0%, rgba(var(--ink-rgb),0.7) 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}
	.seal-pct {
		font-family: 'Fredoka', sans-serif;
		font-size: 1.1rem;
		font-weight: 800;
		color: var(--c-ink);
		margin-top: -4px;
	}
	.seal-score-label {
		font-size: 7px;
		letter-spacing: 0.2em;
		color: rgba(255,255,255,0.3);
		text-transform: uppercase;
		margin-top: 2px;
	}
	.seal-footer {
		position: relative;
		z-index: 2;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.seal-names {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1px;
		text-align: center;
	}
	.seal-fan {
		font-size: 1.05rem;
		font-weight: 700;
		color: rgba(255,255,255,0.9);
	}
	.seal-x {
		font-size: 0.75rem;
		color: rgba(255,255,255,0.22);
	}
	.seal-idol {
		font-size: 1.2rem;
		font-weight: 800;
		color: var(--c-ink);
		text-shadow: 0 0 20px rgba(var(--ink-rgb),0.4);
	}
	.seal-group {
		font-size: 8px;
		letter-spacing: 0.2em;
		color: rgba(255,255,255,0.3);
		text-transform: uppercase;
		margin-top: 1px;
	}
	.seal-insight-box {
		width: 100%;
		background: rgba(255,255,255,0.03);
		border: 1px solid rgba(255,255,255,0.06);
		border-radius: 10px;
		padding: 8px 12px;
		text-align: center;
		min-height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.seal-quote {
		font-size: 0.72rem;
		line-height: 1.4;
		color: rgba(255,255,255,0.75);
		font-weight: 500;
	}
	.duo-avatars {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 8px;
		margin-top: 6px;
	}
	.avatar-ring {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		overflow: hidden;
		border: 2px solid;
		box-shadow: 0 4px 10px rgba(0,0,0,0.5);
	}
	.avatar-ring img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.idol-avatar-placeholder {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: 'Fredoka', sans-serif;
		font-weight: 800;
		font-size: 14px;
		color: white;
	}
</style>
