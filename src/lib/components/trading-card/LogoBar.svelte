<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		color?: string;
		children?: Snippet;
	}

	let { color = 'var(--idol-color)', children }: Props = $props();
</script>

<span class="logo-bar" style="color:{color}">
	{#if children}{@render children()}{/if}
</span>
