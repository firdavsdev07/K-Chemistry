<script lang="ts">
	import type { Idol } from '$lib/types/idol';

	interface Props {
		currentStep: number;
		loading: boolean;
		selectedIdol: Idol | null;
		onPrev: () => void;
		onNext: () => void;
		onSubmit: () => void;
	}

	let { currentStep, loading, selectedIdol, onPrev, onNext, onSubmit }: Props = $props();
</script>

<div class="pt-5 mt-6 border-t border-line max-w-xl">
	<div class="flex items-center gap-3">
		{#if currentStep > 1}
			<button
				type="button"
				onclick={onPrev}
				class="cursor-pointer w-1/3 h-13 min-h-[52px] bg-white/5 hover:bg-white/10 text-white rounded-xl text-[13px] font-bold transition-all border border-line-strong active:scale-[0.98] uppercase tracking-[0.12em] font-sans"
			>
				Back
			</button>
		{/if}

		{#if currentStep < 5}
			<button
				type="button"
				onclick={onNext}
				class="cursor-pointer flex-1 h-13 min-h-[52px] bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-[13px] font-bold transition-all active:scale-[0.98] shadow-[0_2px_14px_rgba(168,85,247,0.25)] uppercase tracking-[0.12em] font-sans"
			>
				Continue
			</button>
		{/if}

		{#if currentStep === 5}
			<button
				type="button"
				onclick={onSubmit}
				disabled={loading || !selectedIdol}
				class="cursor-pointer flex-1 h-13 min-h-[52px] rounded-xl text-white font-bold text-[13px] flex justify-center items-center gap-2.5 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.98] shadow-[0_0_24px_rgba(168,85,247,0.35)] uppercase tracking-[0.12em] font-sans"
				style="background: linear-gradient(135deg, var(--color-cosmic-deep), var(--color-flare));"
			>
				{#if loading}
					<span class="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" aria-hidden="true"></span>
					Reading the stars…
				{:else}
					<span>Reveal Chemistry</span>
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
				{/if}
			</button>
		{/if}
	</div>

	<!-- Nega tugma o'chiq ekanini aytamiz. Avval oxirgi bosqichda idol
	     tanlanmasa tugma jimgina o'chiq turardi va sabab ko'rinmasdi. -->
	{#if currentStep === 5 && !selectedIdol && !loading}
		<p class="meta mt-3">Choose your bias above to reveal your chemistry.</p>
	{/if}
</div>
