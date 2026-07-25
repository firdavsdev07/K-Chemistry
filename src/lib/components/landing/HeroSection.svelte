<script lang="ts">
	interface Props {
		visible: boolean;
		lines: string[];
		subLine: string;
		isKo: boolean;
		barHeights: number[];
		barDurations: number[];
		barDelays: number[];
		startTest: () => void;
	}

	let { visible, lines, subLine, isKo, barHeights, barDurations, barDelays, startTest }: Props = $props();
</script>

<!-- HERO SECTION (Centered clean design) -->
<section class="relative min-h-dvh flex flex-col items-center justify-center px-6 text-center overflow-hidden z-10">

	<!-- Dot grid backdrop -->
	<div
		class="absolute inset-0 z-0 pointer-events-none"
		aria-hidden="true"
		style="background-image: radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px); background-size: 36px 36px; mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 0%, transparent 100%)"
	></div>

	<!-- Content -->
	<div class="relative z-10 w-full max-w-3xl mx-auto space-y-8">
		<!-- Badge -->
		<div class="wave-word" style="--wi:0">
			<span class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-white/30">
				<span style="color:#a855f7">✦</span> Cosmic Compatibility
			</span>
		</div>

		<!-- Main headline -->
		<div class="h-[180px] sm:h-[220px] md:h-[260px] flex flex-col items-center justify-center">
			{#if visible}
				<h1 class="font-['Playfair_Display'] leading-[1.08] text-white"
					style="font-family: {isKo ? '\'Noto Sans KR\', \'Playfair Display\', serif' : '\'Playfair Display\', serif'}">
					<span class="block hero-line text-4xl sm:text-6xl md:text-7xl font-light">{lines[0]}</span>
					<span class="block hero-line idol-gradient-text text-5xl sm:text-7xl md:text-8xl font-black mt-2"
						style="--idol-color:#a855f7; --idol-color-rgb:168,85,247">{lines[1]}</span>
				</h1>
			{/if}
		</div>

		<!-- Subtitle -->
		<div class="min-h-[2.5rem] flex items-center justify-center">
			{#if visible}
				<p class="hero-line text-white/50 text-base sm:text-lg tracking-wide max-w-xl mx-auto"
					style="font-family:{isKo ? '\'Noto Sans KR\', sans-serif' : 'inherit'}">
					{subLine}
				</p>
			{/if}
		</div>

		<!-- CTA Trigger and Flame design -->
		<div class="flex flex-col items-center pt-4">
			<div class="relative flex flex-col items-center">
				<!-- Mini visualizer -->
				<div class="flex items-end gap-1 mb-2 h-10 perspective-[300px]">
					{#each barHeights.slice(0, 18) as h, i}
						<div style="
							width:4px; height:{h/1.6}px;
							background:linear-gradient(to top, #a855f7 0%, #ec4899 70%, transparent 100%);
							border-radius:2px; transform-origin:bottom center;
							animation:flame-bar {barDurations[i]}s ease-in-out {barDelays[i]}s infinite alternate;
						"></div>
					{/each}
				</div>

				<button onclick={startTest} class="cursor-pointer orb-btn group relative z-10 px-8 py-4">
					<span class="relative z-10 flex items-center gap-3">
						<span style="font-size:0.85em;opacity:0.6">✦</span>
						Calculate Compatibility
					</span>
					<svg class="relative z-10 group-hover:translate-x-1 transition-transform duration-200" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
						<path d="M5 12h14M12 5l7 7-7 7"/>
					</svg>
				</button>
				<div class="absolute -bottom-4 w-[200px] h-[30px] bg-purple-500/20 blur-[15px] rounded-full pointer-events-none"></div>
			</div>
		</div>
	</div>

	<!-- Scroll hint -->
	<div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-10">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<path d="M19 9l-7 7-7-7"/>
		</svg>
	</div>
</section>
