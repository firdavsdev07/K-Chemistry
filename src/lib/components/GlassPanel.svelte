<script lang="ts">
	interface Props {
		class?: string;
		children?: import('svelte').Snippet;
	}

	let { class: className = '', children }: Props = $props();
</script>

<div class="glass rounded-2xl p-6 {className}">
	{#if children}
		{@render children()}
	{/if}
</div>
