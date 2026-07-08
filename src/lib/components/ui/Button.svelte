<script lang="ts">
	interface Props {
		variant?: 'primary' | 'secondary' | 'ghost' | 'idol';
		size?: 'sm' | 'md' | 'lg';
		disabled?: boolean;
		loading?: boolean;
		type?: 'button' | 'submit' | 'reset';
		class?: string;
		onclick?: () => void;
	}

	let {
		variant = 'primary',
		size = 'md',
		disabled = false,
		loading = false,
		type = 'button',
		class: className = '',
		onclick,
		children
	}: Props & { children?: import('svelte').Snippet } = $props();

	const sizeClasses = {
		sm: 'px-4 py-2 text-sm',
		md: 'px-6 py-3 text-base',
		lg: 'px-8 py-4 text-lg'
	};

	const variantClasses = {
		primary:
			'bg-white text-black font-semibold hover:bg-white/90 active:scale-95',
		secondary:
			'glass glass-hover text-white font-medium border border-white/10 hover:border-white/20',
		ghost: 'text-white/60 hover:text-white hover:bg-white/5 font-medium',
		idol:
			'bg-[var(--idol-color)] text-white font-semibold hover:opacity-90 active:scale-95 shadow-[0_0_20px_rgba(var(--idol-color-rgb),0.4)]'
	};
</script>

<button
	{type}
	disabled={disabled || loading}
	{onclick}
	class="
		inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200
		disabled:opacity-40 disabled:cursor-not-allowed
		{sizeClasses[size]}
		{variantClasses[variant]}
		{className}
	"
>
	{#if loading}
		<svg
			class="animate-spin h-4 w-4"
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
		>
			<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"
			></circle>
			<path
				class="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
			></path>
		</svg>
	{/if}
	{#if children}
		{@render children()}
	{/if}
</button>
