<script lang="ts">
	import { seededStars, seededLines } from '$lib/card/constellation';
	import { getScoreLabel } from '$lib/card/score-tiers';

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

<!-- ─── COSMIC SEAL ──────────────────────────────────────────── -->
{#if frame === 'seal'}
<div class="card seal" style="--c:{idolColor};--rgb:{idolColorRgb}">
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
					{#if idolImageUrl}
						<img src={idolImageUrl} alt={stageName} />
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

<!-- ─── PHOTOCARD ────────────────────────────────────────────── -->
{:else if frame === 'photocard'}
<div class="card photo" style="--c:{idolColor};--rgb:{idolColorRgb}">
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
				{#if idolImageUrl}
					<img src={idolImageUrl} alt={stageName} class="split-img" />
				{:else}
					<!-- Stylized Idol Illustration placeholder -->
					<div class="split-idol-illustration">
						<svg class="photo-sky" viewBox="0 0 100 100" fill="none" aria-hidden="true">
							{#each stars.slice(0,6) as s}
								<circle cx={s.x} cy={s.y} r={s.r/4} fill="var(--c)" opacity={s.op}/>
							{/each}
						</svg>
						<span class="idol-initial-decor" style="color: var(--c)">{stageName[0]}</span>
					</div>
				{/if}
				<div class="split-label" style="color: var(--c)">{stageName.toUpperCase()}</div>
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

<!-- ─── POSTER ───────────────────────────────────────────────── -->
{:else if frame === 'poster'}
<div class="card poster" style="--c:{idolColor};--rgb:{idolColorRgb}">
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
					{#if idolImageUrl}
						<img src={idolImageUrl} alt={stageName} class="w-full h-full object-cover" />
					{:else}
						<div class="poster-idol-placeholder text-center">
							<span class="text-xl font-bold block" style="color: var(--c)">{stageName}</span>
							<span class="text-[9px] text-white/40">{idolGroup}</span>
						</div>
					{/if}
					<div class="poster-photo-tag" style="color: var(--c)">BIAS</div>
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

<!-- ─── POLAROID ─────────────────────────────────────────────── -->
{:else}
<div class="card polaroid" style="--c:{idolColor};--rgb:{idolColorRgb}">
	<div class="polaroid-inner">
		<!-- Duo Polaroid Photo Slots -->
		<div class="polaroid-double-frame">
			<!-- Left Slot: User -->
			<div class="polaroid-slot">
				{#if photoUrl}
					<img src={photoUrl} alt="You" class="polaroid-img {filterClass}" />
				{:else}
					<div class="polaroid-no-photo">
						<span>Upload Photo</span>
					</div>
				{/if}
				<div class="polaroid-slot-label">YOU</div>
			</div>
			
			<!-- Right Slot: Idol -->
			<div class="polaroid-slot" style="background: radial-gradient(circle, rgba(var(--rgb), 0.2) 0%, #1e1e24 100%)">
				{#if idolImageUrl}
					<img src={idolImageUrl} alt={stageName} class="polaroid-img" />
				{:else}
					<div class="polaroid-idol-graphics">
						<span class="font-bold text-lg block" style="color: var(--c)">{stageName}</span>
						<span class="text-[8px] text-white/30 tracking-wider block mt-0.5">{idolGroup}</span>
					</div>
				{/if}
				<div class="polaroid-slot-label" style="color: var(--c)">BIAS</div>
			</div>

			<!-- Score Badge overlay -->
			<div class="polaroid-badge" style="background: var(--c)">
				{score}% Match
			</div>
		</div>

		<!-- Polaroid Caption Area -->
		<div class="polaroid-caption">
			<h3 class="polaroid-title">{userName} ✦ {stageName}</h3>
			<p class="polaroid-subtitle">{idolGroup} · {artStyle.toUpperCase()} DUO</p>
			<p class="polaroid-date">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
		</div>
	</div>
</div>
{/if}

<style>
	/* Shared Card Base styles */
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

	/* Art style filter classes */
	.filter-anime {
		filter: url(#anime-effect) contrast(1.1);
	}
	.filter-cyberpunk {
		filter: url(#cyberpunk-effect) hue-rotate(-20deg);
	}
	.filter-chibi {
		filter: url(#chibi-effect) saturate(1.2);
	}
	.filter-classic {
		filter: none;
	}

	/* COSMIC SEAL */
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
		background: linear-gradient(135deg, var(--c) 0%, rgba(var(--rgb),0.65) 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}
	.seal-pct {
		font-family: 'Fredoka', sans-serif;
		font-size: 1.1rem;
		font-weight: 800;
		color: var(--c);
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
	.seal-divider {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
	}
	.seal-line {
		flex: 1;
		height: 1px;
		background: linear-gradient(to right, transparent, rgba(var(--rgb),0.25), transparent);
	}
	.seal-diamond { font-size: 8px; }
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
		color: var(--c);
		text-shadow: 0 0 20px rgba(var(--rgb),0.4);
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

	/* PHOTOCARD */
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
		color: var(--c);
	}
	.photo-badge-pct {
		font-size: 0.8rem;
		font-weight: 800;
		color: var(--c);
	}
	.photo-holo {
		height: 3px;
		background: linear-gradient(90deg, #ff0080, #ffed00, #00ff80, #00bfff, #8000ff);
		background-size: 200% 100%;
		animation: holo-anim 4s linear infinite;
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
		color: var(--c);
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

	/* POSTER */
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
		color: var(--c);
		line-height: 1;
	}
	.poster-pct-badge {
		font-family: 'Fredoka', sans-serif;
		font-size: 1.2rem;
		font-weight: 800;
		color: var(--c);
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
		color: var(--c);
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
		color: var(--c);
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

	/* POLAROID */
	.polaroid {
		background: #fdfdfd;
		color: #111;
		padding: 14px 14px 20px;
		box-shadow: 0 10px 30px rgba(0,0,0,0.5);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	.polaroid-inner {
		display: flex;
		flex-direction: column;
		height: 100%;
		justify-content: space-between;
	}
	.polaroid-double-frame {
		position: relative;
		width: 100%;
		aspect-ratio: 1.5;
		display: flex;
		gap: 8px;
	}
	.polaroid-slot {
		flex: 1;
		height: 100%;
		background: #efefef;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid rgba(0,0,0,0.06);
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}
	.polaroid-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.polaroid-no-photo {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 9px;
		color: #999;
	}
	.polaroid-slot-label {
		position: relative;
		z-index: 3;
		text-align: center;
		font-size: 8px;
		font-weight: bold;
		letter-spacing: 0.05em;
		color: white;
		background: rgba(0,0,0,0.6);
		padding: 1px 0;
	}
	.polaroid-idol-graphics {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}
	.polaroid-badge {
		position: absolute;
		top: 8px;
		left: 50%;
		transform: translateX(-50%);
		color: white;
		font-weight: 800;
		font-size: 9px;
		padding: 2px 8px;
		border-radius: 999px;
		box-shadow: 0 2px 8px rgba(0,0,0,0.25);
		font-family: 'Fredoka', sans-serif;
		z-index: 5;
	}
	.polaroid-caption {
		text-align: center;
		margin-top: 10px;
	}
	.polaroid-title {
		font-family: 'Fredoka', sans-serif;
		font-weight: 800;
		font-size: 0.95rem;
		color: #111;
		letter-spacing: -0.01em;
	}
	.polaroid-subtitle {
		font-size: 8px;
		color: #666;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		margin-top: 1px;
	}
	.polaroid-date {
		font-size: 8px;
		color: #aaa;
		margin-top: 6px;
		letter-spacing: 0.05em;
	}
</style>
