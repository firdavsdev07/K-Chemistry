<script lang="ts">
	interface Props {
		glow?: boolean;
		hover?: boolean;
		class?: string;
		children?: import('svelte').Snippet;
	}

	let { glow = false, hover = true, class: className = '', children }: Props = $props();
</script>

<div
	class="
		glass rounded-2xl
		{hover ? 'glass-hover cursor-pointer' : ''}
		{glow ? 'idol-glow' : ''}
		{className}
	"
>
	{#if children}
		{@render children()}
	{/if}
</div>
