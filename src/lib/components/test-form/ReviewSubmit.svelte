<script lang="ts">
	import type { Idol } from '$lib/stores/test';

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

<div class="flex items-center gap-4 pt-5 mt-6 border-t border-white/5 max-w-xl">
	{#if currentStep > 1}
		<button 
			type="button"
			onclick={onPrev}
			class="cursor-pointer w-1/3 h-12 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/10 active:scale-[0.98] uppercase tracking-wider font-sans"
		>
			Back
		</button>
	{/if}
	
	{#if currentStep < 5}
		<button 
			type="button"
			onclick={onNext}
			class="cursor-pointer flex-1 h-12 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98] shadow-[0_2px_10px_rgba(168,85,247,0.15)] uppercase tracking-wider font-sans"
		>
			Next
		</button>
	{/if}
	
	{#if currentStep === 5}
		<button 
			type="button"
			onclick={onSubmit}
			disabled={loading || !selectedIdol}
			class="cursor-pointer flex-1 h-12 rounded-xl text-white font-bold text-xs flex justify-center items-center gap-2 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.98] shadow-[0_0_20px_rgba(168,85,247,0.3)] uppercase tracking-wider font-sans"
			style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
		>
			{#if loading}
				<span class="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
				Analyzing Stars...
			{:else}
				<span>Reveal Chemistry</span>
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
			{/if}
		</button>
	{/if}
</div>
