<script lang="ts">
	interface Props {
		text: string;
		repeat?: number;
		side?: 'left' | 'right';
		color?: string;
		size?: number;
		class?: string;
	}

	let { text, repeat = 4, side = 'right', color, size = 13, class: className = '' }: Props = $props();

	const label = $derived(Array(repeat).fill(text.toUpperCase()).join('   ✦   '));
</script>

<p
	class="vertical-strip side-{side} {className}"
	style="--strip-size:{size}px;{color ? ` color:${color};` : ''}"
	aria-hidden="true"
>{label}</p>
