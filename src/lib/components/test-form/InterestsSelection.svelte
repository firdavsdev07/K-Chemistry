<script lang="ts">
	interface Option {
		name: string;
		svg: string;
	}

	interface Props {
		title: string;
		titleClass: string;
		description: string;
		options: Option[];
		selectedValues: string[];
		maxSelections?: number;
		error?: string;
		activeBorderClass: string;
		activeShadowClass: string;
		activeBgClass: string;
		activeBlurClass: string;
		checkBgClass: string;
		checkText: string;
	}

	let {
		title,
		titleClass,
		description,
		options,
		selectedValues = $bindable(),
		maxSelections = 4,
		error = $bindable(''),
		activeBorderClass,
		activeShadowClass,
		activeBgClass,
		activeBlurClass,
		checkBgClass,
		checkText
	}: Props = $props();

	function toggle(name: string) {
		error = '';
		if (selectedValues.includes(name)) {
			selectedValues = selectedValues.filter((v) => v !== name);
		} else {
			if (selectedValues.length < maxSelections) {
				selectedValues = [...selectedValues, name];
			} else {
				error = `Select up to ${maxSelections} items`;
			}
		}
	}
</script>

<div class="space-y-4">
	<div class="border-b border-white/5 pb-2 mb-4">
		<span class="block text-xs font-bold uppercase tracking-wider {titleClass}">{title}</span>
		<p class="text-[10px] text-white/40 mt-0.5">{description}</p>
	</div>

	<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
		{#each options as option}
			{@const selected = selectedValues.includes(option.name)}
			<button
				type="button"
				onclick={() => toggle(option.name)}
				class="relative h-24 rounded-xl bg-white/[0.01] hover:bg-white/[0.03] border transition-all duration-300 cursor-pointer select-none flex flex-col items-center justify-center p-3 gap-2 group {selected ? `${activeBorderClass} ${activeShadowClass} ${activeBgClass}` : 'border-white/10 hover:border-white/20'}"
			>
				{#if selected}
					<div class="absolute inset-0 rounded-xl {activeBlurClass} blur-sm"></div>
				{/if}
				
				<div class="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-0.5">
					{@html option.svg}
				</div>

				<span class="text-[9px] font-bold text-white/50 tracking-widest uppercase group-hover:text-white transition-colors">{option.name}</span>
				
				{#if selected}
					<span class="absolute top-2 right-2 w-3.5 h-3.5 rounded-full {checkBgClass} text-white text-[8px] flex items-center justify-center font-bold">{checkText}</span>
				{/if}
			</button>
		{/each}
	</div>
</div>
