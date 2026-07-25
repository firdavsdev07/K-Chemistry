<script lang="ts">
	let { startTest }: { startTest: () => void } = $props();
</script>

<section class="relative py-32 text-center overflow-hidden z-10">
	<div class="relative max-w-xl mx-auto px-6">
		<!-- Eyebrow -->
		<div class="flex items-center gap-5 mb-12 sm:mb-16">
			<div class="flex-1 h-px bg-gradient-to-r from-transparent to-purple-500/30"></div>
			<p class="text-white/20 text-[9px] uppercase tracking-[0.32em] whitespace-nowrap">The universe doesn't make mistakes</p>
			<div class="flex-1 h-px bg-gradient-to-l from-transparent to-purple-500/30"></div>
		</div>

		<!-- Main headline -->
		<h2 class="font-['Playfair_Display'] leading-[1.08] text-center mb-7">
			<span class="block text-white text-4xl sm:text-6xl font-light">Your bias is your bias</span>
			<span class="block font-normal italic text-4xl sm:text-6xl text-purple-400/80 mt-2">for a reason.</span>
		</h2>

		<!-- Body -->
		<p class="text-white/45 leading-relaxed text-center mb-12 mx-auto text-sm max-w-xs">
			Stop wondering. Find out exactly what kind of connection the two of you share — and what they'd say to you if they could.
		</p>

		<!-- CTA -->
		<div class="flex justify-center">
			<button onclick={startTest} class="cursor-pointer orb-btn group px-8 py-4">
				<span class="relative z-10 flex items-center gap-3">
					<span style="font-size:0.85em;opacity:0.6">✦</span>
					Find Out Now
				</span>
				<svg class="relative z-10 group-hover:translate-x-1 transition-transform duration-200" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
					<path d="M5 12h14M12 5l7 7-7 7"/>
				</svg>
			</button>
		</div>
	</div>
</section>
