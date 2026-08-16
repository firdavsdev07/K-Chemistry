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
			<span class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-ink-3">
				<span class="text-cosmic" aria-hidden="true">✦</span> Cosmic Compatibility
			</span>
		</div>

		<!--
			Sarlavha EN ↔ KO almashadi. Avval almashuv paytida `{#if visible}`
			butun elementni DOM'dan olib tashlardi — natijada birinchi ekranning
			eng muhim joyida ~0.4s davomida KATTA BO'SH JOY paydo bo'lardi va
			sahifa "yuklanmagandek" ko'rinardi. Endi element joyida qoladi,
			faqat xiralashadi: harakat kinematik bo'lib qolaveradi, lekin
			ierarxiya hech qachon yo'qolmaydi.
		-->
		<div class="h-[180px] sm:h-[220px] md:h-[260px] flex flex-col items-center justify-center">
			<div class="transition-opacity duration-300 {visible ? 'opacity-100' : 'opacity-0'}">
				{#key lines[0]}
					<h1 class="font-['Playfair_Display'] leading-[1.08] text-white"
						style="font-family: {isKo ? '\'Noto Sans KR\', \'Playfair Display\', serif' : '\'Playfair Display\', serif'}">
						<span class="block hero-line text-4xl sm:text-6xl md:text-7xl font-light">{lines[0]}</span>
						<span class="block hero-line idol-gradient-text text-5xl sm:text-7xl md:text-8xl font-black mt-2"
							style="--idol-color:#a855f7; --idol-color-rgb:168,85,247">{lines[1]}</span>
					</h1>
				{/key}
			</div>
		</div>

		<!-- Subtitle -->
		<div class="min-h-[3.5rem] flex items-center justify-center">
			<div class="transition-opacity duration-300 {visible ? 'opacity-100' : 'opacity-0'}">
				{#key subLine}
					<p class="hero-line text-ink-2 text-base sm:text-lg tracking-wide max-w-xl mx-auto leading-relaxed"
						style="font-family:{isKo ? '\'Noto Sans KR\', sans-serif' : 'inherit'}">
						{subLine}
					</p>
				{/key}
			</div>
		</div>

		<!-- CTA Trigger and Flame design -->
		<div class="flex flex-col items-center pt-4">
			<div class="relative flex flex-col items-center">
				<!-- Mini visualizer -->
				<div class="flex items-end gap-1 mb-2 h-10 perspective-[300px]" aria-hidden="true">
					{#each barHeights.slice(0, 18) as h, i}
						<div style="
							width:4px; height:{h/1.6}px;
							background:linear-gradient(to top, #a855f7 0%, #ec4899 70%, transparent 100%);
							border-radius:2px; transform-origin:bottom center;
							animation:flame-bar {barDurations[i]}s ease-in-out {barDelays[i]}s infinite alternate;
						"></div>
					{/each}
				</div>

				<button onclick={startTest} class="cursor-pointer orb-btn group relative z-10 px-8 min-h-[60px]">
					<span class="relative z-10 flex items-center gap-3">
						<span style="font-size:0.85em;opacity:0.6" aria-hidden="true">✦</span>
						Calculate Compatibility
					</span>
					<svg class="relative z-10 group-hover:translate-x-1 transition-transform duration-200" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
						<path d="M5 12h14M12 5l7 7-7 7"/>
					</svg>
				</button>
				<div class="absolute -bottom-4 w-[200px] h-[30px] bg-purple-500/20 blur-[15px] rounded-full pointer-events-none"></div>
			</div>

			<!-- CTA ostidagi kutish: "necha daqiqa?" savoli birinchi ekranda
			     javobsiz qolardi, bu esa bosishdan oldingi eng katta ikkilanish. -->
			<p class="wave-word mt-5 text-[13px] text-ink-3" style="--wi:3">
				Free · 2 minutes · no sign-up needed
			</p>
		</div>
	</div>

	<!-- Scroll hint -->
	<div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-10" aria-hidden="true">
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
			<path d="M19 9l-7 7-7-7"/>
		</svg>
	</div>
</section>
