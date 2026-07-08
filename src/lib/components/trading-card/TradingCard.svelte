<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		accent?: string;
		accentRgb?: string;
		size?: 'hero' | 'compact';
		cornerBadge?: Snippet;
		bottomLogoBar?: Snippet;
		children?: Snippet;
		class?: string;
	}

	let {
		accent = 'var(--idol-color)',
		accentRgb = 'var(--idol-color-rgb)',
		size = 'hero',
		cornerBadge,
		bottomLogoBar,
		children,
		class: className = ''
	}: Props = $props();
</script>

<div
	class="trading-card contour-frame {size} {className}"
	style="--idol-color:{accent};--idol-color-rgb:{accentRgb}"
>
	{#if cornerBadge}
		<div class="tc-corner-badge">{@render cornerBadge()}</div>
	{/if}

	<div class="tc-body">
		{#if children}{@render children()}{/if}
	</div>

	{#if bottomLogoBar}
		<div class="tc-bottom-bar">{@render bottomLogoBar()}</div>
	{/if}
</div>

<style>
	.trading-card {
		position: relative;
		background: #0c0c10;
		overflow: hidden;
	}
	.trading-card.hero {
		aspect-ratio: 3 / 4;
		padding: 28px 24px;
	}
	.trading-card.compact {
		aspect-ratio: auto;
		padding: 16px 20px;
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.tc-corner-badge {
		position: absolute;
		top: 14px;
		right: 14px;
		z-index: 3;
	}
	.tc-body {
		position: relative;
		z-index: 1;
		width: 100%;
		height: 100%;
	}
	.tc-bottom-bar {
		position: absolute;
		bottom: 14px;
		left: 50%;
		transform: translateX(-50%);
		z-index: 3;
	}
</style>
