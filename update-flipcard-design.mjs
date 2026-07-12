import fs from 'fs';

let flipCardContent = `<script lang="ts">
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

<div class="perspective-1000 w-full max-w-[340px] mx-auto cursor-pointer aspect-[3/4]" onclick={toggle} role="button" tabindex="0" onkeydown={(e) => e.key === 'Enter' && toggle()}>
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
						<h3 class="font-['Playfair_Display'] font-bold text-[1.35rem] leading-tight text-white mb-2" style="color: var(--c); text-shadow: 0 0 10px rgba(var(--rgb), 0.5)">{title}</h3>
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

			<div class="absolute inset-5 overflow-y-auto custom-scrollbar flex flex-col justify-start px-2 py-4 text-[0.8rem] text-white/80 leading-relaxed z-10">
				{@render children()}
			</div>
		</div>

	</div>
</div>

<style>
	.perspective-1000 {
		perspective: 1000px;
	}
	.preserve-3d {
		transform-style: preserve-3d;
	}
	.backface-hidden {
		backface-visibility: hidden;
	}
	.rotate-y-180 {
		transform: rotateY(180deg);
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
		position: relative;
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
fs.writeFileSync('src/lib/components/FlipCard.svelte', flipCardContent);

// Update +page.svelte to pass colorRgb
let pageContent = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');
pageContent = pageContent.replace(/<FlipCard(.*?)color="var\(--idol-color\)"/g, '<FlipCard$1color="var(--idol-color)" colorRgb="{data.test.idol.color_rgb}"');
// Wait, the regex might miss if there are newlines.
pageContent = pageContent.replaceAll('color="var(--idol-color)">', 'color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>');

// Remove w-full from the wrapper in page because it's not needed if FlipCard uses max-w-[340px]
// Actually, it's fine.

fs.writeFileSync('src/routes/result/[id]/+page.svelte', pageContent);

console.log('Done redesigning FlipCard');
