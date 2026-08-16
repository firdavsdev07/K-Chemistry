<script lang="ts">
	interface Option {
		name: string;
		svg: string;
		img?: string;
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
	<div class="border-b border-line pb-3 mb-5 flex items-end justify-between gap-4">
		<div class="min-w-0">
			<span class="block text-[13px] font-bold uppercase tracking-[0.14em] {titleClass}">{title}</span>
			<p class="meta mt-1">{description}</p>
		</div>

		<!-- Tanlanganlar hisoblagichi: avval foydalanuvchi nechta tanlagani va
		     limitga yetganini FAQAT xato xabaridan bilardi. Endi holat doim ko'rinadi. -->
		<span
			class="shrink-0 text-[11px] font-mono font-bold tabular-nums px-2.5 py-1 rounded-full border transition-colors
				{selectedValues.length >= maxSelections
					? 'border-white/20 bg-white/8 text-white'
					: 'border-line text-ink-3'}"
			aria-live="polite"
		>
			{selectedValues.length}/{maxSelections}
		</span>
	</div>

	<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
		{#each options as option}
			{@const selected = selectedValues.includes(option.name)}
			{@const atLimit = !selected && selectedValues.length >= maxSelections}
			<button
				type="button"
				onclick={() => toggle(option.name)}
				aria-pressed={selected}
				class="relative h-28 rounded-2xl bg-white/[0.01] border transition-all duration-200 cursor-pointer select-none flex flex-col justify-between p-3.5 group overflow-hidden
					{selected
						? `${activeBorderClass} ${activeShadowClass} ${activeBgClass} scale-[1.02]`
						: 'border-line hover:border-line-strong active:scale-[0.98]'}
					{atLimit ? 'opacity-45' : ''}"
			>
				<!--
					Fon rasmi FAQAT foto mazmunli bo'lgan kategoriyalarda bor
					(Music, Rain, Cat…). "Liars", "Silence", "Small Talk",
					"Rude People" kabi abstrakt tushunchalarni foto bilan
					ifodalab bo'lmaydi — ularga mavjud SVG ikonka ishlatiladi.
					Avval hammasiga tasodifiy stok foto qo'yilgan edi va natijada
					Koala o'rnida sher, Messiness o'rnida toza hammom chiqardi.
				-->
				{#if option.img}
					<img
						src={option.img}
						alt=""
						loading="lazy"
						class="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 pointer-events-none {selected
							? 'opacity-60'
							: 'opacity-30 group-hover:opacity-50'}"
					/>
					<!-- Matn ustidagi qatlam: rasm qanchalik yorug' bo'lsa ham yorliq o'qiladi -->
					<div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10"></div>
				{:else}
					<!-- Ikonka yuqori qismda: pastdagi yorliq ikki qatorli bo'lsa
					     ("SMALL TALK", "RUDE PEOPLE") ustma-ust tushmasligi kerak. -->
					<div
						class="absolute inset-x-0 top-0 h-[60%] flex items-center justify-center pointer-events-none transition-transform duration-300 {selected
							? 'scale-110'
							: 'group-hover:scale-105'}"
						aria-hidden="true"
					>
						{@html option.svg}
					</div>
				{/if}

				{#if selected}
					<div class="absolute inset-0 rounded-2xl {activeBlurClass} blur-sm z-0"></div>
				{/if}

				<!-- Top Bar with just Checkbox -->
				<div class="relative z-10 w-full flex items-center justify-end">
					{#if selected}
						<span
							class="w-5 h-5 rounded-full {checkBgClass} text-white text-[11px] flex items-center justify-center font-bold z-10 shadow-lg"
							aria-hidden="true">{checkText}</span
						>
					{/if}
				</div>

				<!-- Bottom Title -->
				<span
					class="relative z-10 text-xs font-extrabold tracking-[0.1em] uppercase text-left transition-colors {selected
						? 'text-white'
						: 'text-white/85 group-hover:text-white'}">{option.name}</span
				>
			</button>
		{/each}
	</div>
</div>
