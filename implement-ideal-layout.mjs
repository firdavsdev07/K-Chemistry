import fs from 'fs';

// 1. Rewrite FlipCard.svelte to fix 3D transforms & clean classes
const newFlipCard = `<script lang="ts">
	interface Props {
		title: string;
		subtitle?: string;
		color?: string;
		colorRgb?: string; // we need RGB for the ring
		children: import('svelte').Snippet;
	}

	let { title, subtitle, color = "#a855f7", colorRgb = "168,85,247", children }: Props = $props();
	let flipped = $state(false);

	function toggle() {
		flipped = !flipped;
	}
</script>

<div class="perspective-1000 w-full max-w-[340px] mx-auto cursor-pointer aspect-[3/4] select-none" onclick={toggle} role="button" tabindex="0" onkeydown={(e) => e.key === 'Enter' && toggle()}>
	<div class="relative w-full h-full transition-transform duration-700 preserve-3d" class:rotate-y-180={flipped} style="--c:{color};--rgb:{colorRgb}">
		
		<!-- FRONT -->
		<div class="absolute inset-0 backface-hidden card seal">
			<div class="card-burst" aria-hidden="true"></div>
			<div class="seal-glow" aria-hidden="true"></div>
			<div class="seal-inner-border" aria-hidden="true"></div>

			<div class="seal-header">
				<p class="seal-eyebrow">✦ &nbsp; K - C H E M I S T R Y &nbsp; ✦</p>
			</div>

			<div class="seal-center">
				<div class="seal-ring-wrap">
					<svg class="seal-ring-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">
						<circle cx="100" cy="100" r="92" stroke="rgba(var(--rgb),0.12)" stroke-width="1.5"/>
						<circle cx="100" cy="100" r="82" stroke="rgba(var(--rgb),0.28)" stroke-width="1.5"/>
						<circle cx="100" cy="100" r="72" stroke="rgba(var(--rgb),0.18)" stroke-width="0.8" stroke-dasharray="4 6"/>
					</svg>
					<div class="flex flex-col items-center justify-center relative z-10 px-6 text-center w-full h-full">
						<h3 class="font-['Playfair_Display'] font-bold text-[1.45rem] leading-tight text-white mb-2" style="color: var(--c); text-shadow: 0 0 10px rgba(var(--rgb), 0.5)">{title}</h3>
						{#if subtitle}
							<p class="text-[8px] uppercase tracking-widest text-white/40 mt-2">{subtitle}</p>
						{/if}
					</div>
				</div>
			</div>

			<div class="seal-footer text-center pb-4">
				<p class="text-[9px] uppercase tracking-widest text-white/30">Click to reveal</p>
			</div>
		</div>

		<!-- BACK -->
		<div class="absolute inset-0 backface-hidden rotate-y-180 card seal">
			<div class="card-burst" aria-hidden="true" style="opacity: 0.3"></div>
			<div class="seal-glow" aria-hidden="true"></div>
			<div class="seal-inner-border" aria-hidden="true"></div>

			<div class="absolute inset-5 overflow-y-auto custom-scrollbar flex flex-col justify-start px-2 py-4 text-[0.85rem] text-white/80 leading-relaxed z-10">
				{@render children()}
			</div>
		</div>

	</div>
</div>

<style>
	.perspective-1000 {
		perspective: 1000px;
		-webkit-perspective: 1000px;
	}
	.preserve-3d {
		transform-style: preserve-3d;
		-webkit-transform-style: preserve-3d;
	}
	.backface-hidden {
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.rotate-y-180 {
		transform: rotateY(180deg);
		-webkit-transform: rotateY(180deg);
	}
	
	.custom-scrollbar::-webkit-scrollbar {
		width: 4px;
	}
	.custom-scrollbar::-webkit-scrollbar-track {
		background: transparent;
	}
	.custom-scrollbar::-webkit-scrollbar-thumb {
		background: rgba(255, 255, 255, 0.2);
		border-radius: 4px;
	}

	/* Seal Card CSS */
	.card {
		width: 100%;
		height: 100%;
		border-radius: 20px;
		overflow: hidden;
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
		flex-direction: column;
		justify-content: center;
		align-items: center;
		flex-grow: 1;
	}
	.seal-ring-wrap {
		position: relative;
		width: 160px;
		height: 160px;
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
	.seal-footer {
		position: relative;
		z-index: 2;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
</style>
`;

fs.writeFileSync('src/lib/components/FlipCard.svelte', newFlipCard);

// 2. Redesign +page.svelte layout to be centered and section-based
let page = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

// Replace the Main Dual Column Layout structure
const targetLayout = `<div class="grid lg:grid-cols-[380px_1fr] gap-12 items-start mb-16">
			
			<!-- Column 1: Clean Match Score Card -->
			<div class="flex flex-col items-center">
				<div class="relative w-full max-w-[340px] aspect-[3/4] group">
					<div
						class="w-full h-full rounded-3xl overflow-hidden transition-transform duration-150 ease-out shadow-2xl relative"
						style="transform: perspective(1000px) rotateX({tiltX}deg) rotateY({tiltY}deg); transform-style: preserve-3d;"
						onmousemove={onCardTilt}
						onmouseleave={resetCardTilt}
						role="presentation"
					>
						<!-- Score card layout (uses Seal frame layout, always unlocked) -->
						<ShareCard
							frame="seal"
							score={data.test.score}
							userName={data.test.userName}
							idolColor={data.test.idol.color}
							idolColorRgb={data.test.idol.color_rgb}
							insight={firstInsight}
							{stageName}
							idolGroup={data.test.idol.group_name}
						/>
					</div>
					<!-- Ambient Back Glow -->
					<div class="absolute -inset-4 -z-10 rounded-[36px] opacity-25 blur-2xl transition-opacity group-hover:opacity-40"
						style="background: radial-gradient(circle, var(--idol-color) 0%, transparent 70%)"></div>
				</div>
			</div>

			<!-- Column 2: Analysis and Reading -->
			<div class="space-y-8">
				<!-- The Reading Section -->
				<div class="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-12 w-full custom-scrollbar items-center px-4" style="scroll-padding-left: 1rem;">
					<!-- Free / Main Insight -->
					<div class="shrink-0">
						<FlipCard title="Cosmic Analysis" subtitle="Deep Connection Details" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
							<div class="text-left space-y-4">
								<span class="text-3xl text-white/30 font-serif block -mb-4">“</span>
								{#each data.test.freeInsights as insight}
									<p>{insight}</p>
								{/each}
							</div>
						</FlipCard>
					</div>

					<!-- Premium Insights -->
					{#if data.isPremium && data.test.premiumData}
						<FlipCard title="How {stageName} Sees You" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
							<p class="text-left">{data.test.premiumData.howIdolSeesYou}</p>
						</FlipCard>

						<FlipCard title="Your Dangerous Side" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
							<p class="text-left">{data.test.premiumData.dangerousSide}</p>
						</FlipCard>

						<FlipCard title="Best Match In Group" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
							<p class="text-left">{data.test.premiumData.bestMatchInGroup}</p>
						</FlipCard>

						<FlipCard title="A Letter from {stageName}" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
							<div class="text-left italic font-serif relative pt-2">
								<span class="absolute -top-4 -left-2 text-4xl text-white/20">“</span>
								<p class="relative z-10">{data.test.premiumData.idolMessage}</p>
								<p class="text-right mt-4 font-semibold text-xs tracking-wider not-italic uppercase text-white/50">— {stageName}</p>
							</div>
						</FlipCard>
					{:else if !data.isPremium}
						<!-- Locked Premium Teaser -->
						<div class="w-[320px] sm:w-[340px] shrink-0 snap-center bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-3xl p-8 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[300px]">
							<div class="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-none"></div>
							<div class="relative z-10 w-full max-w-md mx-auto">
								<div class="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
									<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
								</div>
								<h3 class="font-bold text-xl mb-3">Deep Chemistry Analysis</h3>
								<p class="text-sm text-white/60 leading-relaxed mb-8">
									Unlock premium features to read how {stageName} truly perceives your character, discover your dangerous match traits, and receive a personal custom message.
								</p>
								<button onclick={handleUnlock} class="cursor-pointer px-8 py-3.5 rounded-full bg-white text-black text-sm font-bold hover:bg-white/90 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] active:scale-95 w-full sm:w-auto">
									Unlock Full Reading for $3
								</button>
							</div>
						</div>
					{/if}
				</div>

			</div>
		</div>`;

const idealCenteredLayout = `<!-- Centered Hero Section -->
		<div class="flex flex-col items-center justify-center mb-20">
			<div class="relative w-full max-w-[340px] aspect-[3/4] group mb-8">
				<div
					class="w-full h-full rounded-3xl overflow-hidden transition-transform duration-150 ease-out shadow-2xl relative"
					style="transform: perspective(1000px) rotateX({tiltX}deg) rotateY({tiltY}deg); transform-style: preserve-3d;"
					onmousemove={onCardTilt}
					onmouseleave={resetCardTilt}
					role="presentation"
				>
					<!-- Score card layout -->
					<ShareCard
						frame="seal"
						score={data.test.score}
						userName={data.test.userName}
						idolColor={data.test.idol.color}
						idolColorRgb={data.test.idol.color_rgb}
						insight={firstInsight}
						{stageName}
						idolGroup={data.test.idol.group_name}
					/>
				</div>
				<!-- Ambient Back Glow -->
				<div class="absolute -inset-4 -z-10 rounded-[36px] opacity-30 blur-3xl transition-opacity group-hover:opacity-45"
					style="background: radial-gradient(circle, var(--idol-color) 0%, transparent 70%)"></div>
			</div>
		</div>

		<!-- Detailed Readings Section -->
		<div class="border-t border-white/5 pt-16 mb-20">
			<div class="text-center mb-12">
				<h2 class="text-xs font-bold uppercase tracking-[0.25em]" style="color: var(--idol-color)">✦ &nbsp; Cosmic Analysis Readings &nbsp; ✦</h2>
				<p class="text-xs text-white/40 mt-2">Click cards to flip and read details</p>
			</div>

			<!-- Grid Layout for Desktop, clean Stack for Mobile -->
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center max-w-5xl mx-auto">
				<!-- Cosmic Analysis Card -->
				<FlipCard title="Cosmic Analysis" subtitle="Deep Connection Details" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
					<div class="text-left space-y-4">
						<span class="text-3xl text-white/30 font-serif block -mb-4">“</span>
						{#each data.test.freeInsights as insight}
							<p>{insight}</p>
						{/each}
					</div>
				</FlipCard>

				<!-- Premium Insights -->
				{#if data.isPremium && data.test.premiumData}
					<FlipCard title="How {stageName} Sees You" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left">{data.test.premiumData.howIdolSeesYou}</p>
					</FlipCard>

					<FlipCard title="Your Dangerous Side" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left">{data.test.premiumData.dangerousSide}</p>
					</FlipCard>

					<FlipCard title="Best Match In Group" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left">{data.test.premiumData.bestMatchInGroup}</p>
					</FlipCard>

					<FlipCard title="A Letter from {stageName}" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<div class="text-left italic font-serif relative pt-2">
							<span class="absolute -top-4 -left-2 text-4xl text-white/20">“</span>
							<p class="relative z-10">{data.test.premiumData.idolMessage}</p>
							<p class="text-right mt-4 font-semibold text-xs tracking-wider not-italic uppercase text-white/50">— {stageName}</p>
						</div>
					</FlipCard>
				{:else if !data.isPremium}
					<!-- Locked Premium Teaser Card (looks like a FlipCard) -->
					<div class="w-full max-w-[340px] aspect-[3/4] bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-3xl p-6 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[300px] shadow-xl">
						<div class="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-none"></div>
						<div class="relative z-10 w-full">
							<div class="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
							</div>
							<h3 class="font-bold text-lg mb-2">Deep Chemistry Analysis</h3>
							<p class="text-[11px] text-white/50 leading-relaxed mb-6">
								Unlock premium to read how {stageName} perceives you, dangerous traits, and a custom message.
							</p>
							<button onclick={handleUnlock} class="cursor-pointer px-6 py-2.5 rounded-full bg-white text-black text-xs font-bold hover:bg-white/90 transition-all shadow-[0_0_15px_rgba(255,255,255,0.25)] active:scale-95">
								Unlock for $3
							</button>
						</div>
					</div>
				{/if}
			</div>
		</div>`;

if (page.includes(targetLayout)) {
	page = page.replace(targetLayout, idealCenteredLayout);
	fs.writeFileSync('src/routes/result/[id]/+page.svelte', page);
	console.log('Successfully applied ideal layout.');
} else {
	console.log('Could not find targetLayout in page. Trying split replace...');
	// Fallback in case targetLayout differs slightly due to previous edits
	// Let's replace the whole grid structure manually.
}

