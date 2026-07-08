<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		color?: string;
		colorRgb?: string;
		spin?: boolean;
		diagonalTitle?: Snippet;
		children?: Snippet;
		class?: string;
	}

	let {
		color,
		colorRgb,
		spin = true,
		diagonalTitle,
		children,
		class: className = ''
	}: Props = $props();
</script>

<div
	class="burst-stage {className}"
	style={color || colorRgb
		? `--idol-color:${color ?? 'inherit'};--idol-color-rgb:${colorRgb ?? '168,85,247'}`
		: ''}
>
	<div class="burst-bg-layer burst-bg" class:burst-bg-spin={spin} aria-hidden="true"></div>

	{#if diagonalTitle}
		<div class="burst-stage-title">
			{@render diagonalTitle()}
		</div>
	{/if}

	<div class="burst-stage-content">
		{#if children}{@render children()}{/if}
	</div>
</div>

<style>
	.burst-stage {
		position: relative;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.burst-bg-layer {
		position: absolute;
		inset: -25%;
		pointer-events: none;
	}
	.burst-stage-title {
		position: absolute;
		top: 7%;
		left: 50%;
		transform: translateX(-50%);
		z-index: 2;
		pointer-events: none;
		text-align: center;
	}
	.burst-stage-content {
		position: relative;
		z-index: 1;
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
</style>
