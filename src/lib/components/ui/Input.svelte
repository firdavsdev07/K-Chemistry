<script lang="ts">
	interface Props {
		value?: string;
		placeholder?: string;
		type?: string;
		label?: string;
		error?: string;
		disabled?: boolean;
		required?: boolean;
		id?: string;
		class?: string;
		onchange?: (value: string) => void;
	}

	let {
		value = $bindable(''),
		placeholder = '',
		type = 'text',
		label,
		error,
		disabled = false,
		required = false,
		id,
		class: className = '',
		onchange
	}: Props = $props();

	const _fallbackId = `input-${Math.random().toString(36).slice(2)}`;
	const inputId = $derived(id ?? _fallbackId);

	function handleInput(e: Event) {
		const target = e.target as HTMLInputElement;
		value = target.value;
		onchange?.(target.value);
	}
</script>

<div class="flex flex-col gap-1.5 {className}">
	{#if label}
		<label for={inputId} class="text-sm text-white/60 font-medium">
			{label}
			{#if required}<span class="text-[var(--idol-color)] ml-0.5">*</span>{/if}
		</label>
	{/if}

	<input
		{type}
		id={inputId}
		bind:value
		{placeholder}
		{disabled}
		{required}
		oninput={handleInput}
		class="
			w-full px-4 py-3 rounded-xl
			glass text-white placeholder:text-white/30
			border border-white/8
			focus:outline-none focus:border-[var(--idol-color)] focus:ring-1 focus:ring-[var(--idol-color)]
			transition-all duration-200
			disabled:opacity-40 disabled:cursor-not-allowed
			{error ? 'border-red-500/60' : ''}
		"
	/>

	{#if error}
		<p class="text-red-400 text-xs">{error}</p>
	{/if}
</div>
