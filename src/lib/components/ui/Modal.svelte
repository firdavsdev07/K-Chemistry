<script lang="ts">
	import { fly, fade } from 'svelte/transition';

	interface Props {
		open: boolean;
		onclose?: () => void;
		title?: string;
		maxWidth?: string;
		children?: import('svelte').Snippet;
	}

	let { open = $bindable(false), onclose, title, maxWidth = 'max-w-md', children }: Props = $props();

	function handleBackdrop(e: MouseEvent) {
		if (e.target === e.currentTarget) onclose?.();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onclose?.();
	}
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
		onclick={handleBackdrop}
		transition:fade={{ duration: 200 }}
	>
		<div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
		<div
			class="relative w-full {maxWidth} glass rounded-2xl p-0 z-10 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto scrollbar-hide"
			transition:fly={{ y: 20, duration: 300 }}
			role="dialog"
			aria-modal="true"
			aria-label={title || 'Modal'}
		>
			{#if title}
				<div class="flex items-center justify-between mb-6">
					<h2 class="text-xl font-semibold">{title}</h2>
					<button onclick={onclose}
						class="cursor-pointer p-2 rounded-xl hover:bg-white/5 transition-colors"
						aria-label="Close"
					>
						<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M18 6L6 18M6 6l12 12" />
						</svg>
					</button>
				</div>
			{/if}
			{#if children}
				{@render children()}
			{/if}
		</div>
	</div>
{/if}

<svelte:window onkeydown={handleKeydown} />

<style>
	.scrollbar-hide::-webkit-scrollbar { display: none; }
	.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>
