<script lang="ts">
	import MbtiSelection from './MbtiSelection.svelte';

	interface Props {
		userName: string;
		userMbti: string;
		birthYear: string;
		birthMonth: string;
		birthDay: string;
		userVibeDescription: string;
		mbtiList: string[];
	}

	let {
		userName = $bindable(),
		userMbti = $bindable(),
		birthYear = $bindable(),
		birthMonth = $bindable(),
		birthDay = $bindable(),
		userVibeDescription = $bindable(),
		mbtiList
	}: Props = $props();

	// Dynamic Years list up to current year
	const currentYear = new Date().getFullYear();
	const years = Array.from({ length: 50 }, (_, i) => (currentYear - i).toString());
	
	// Months list
	const months = [
		{ value: '01', label: 'January' },
		{ value: '02', label: 'February' },
		{ value: '03', label: 'March' },
		{ value: '04', label: 'April' },
		{ value: '05', label: 'May' },
		{ value: '06', label: 'June' },
		{ value: '07', label: 'July' },
		{ value: '08', label: 'August' },
		{ value: '09', label: 'September' },
		{ value: '10', label: 'October' },
		{ value: '11', label: 'November' },
		{ value: '12', label: 'December' }
	];

	// Days list (01 to 31)
	const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));
</script>

<div class="space-y-6">
	<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
		<div class="md:col-span-2 space-y-2">
			<label for="name" class="block text-xs font-bold uppercase tracking-wider text-ink-2 ml-1">What is your earthly name?</label>
			<input
				id="name"
				type="text"
				bind:value={userName}
				placeholder="Type your name..."
				class="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-ink-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
			/>
		</div>
		
		<MbtiSelection bind:userMbti {mbtiList} />
	</div>

	<div class="space-y-2">
		<span class="block text-xs font-bold uppercase tracking-wider text-ink-2 ml-1">When did your stars align? (Birth Date)</span>
		<div class="grid grid-cols-3 gap-3">
			<div class="relative">
				<select
					id="birth-year"
					aria-label="Birth year"
					bind:value={birthYear}
					class="w-full h-12 px-3 bg-surface-1 border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
				>
					<option value="" class="bg-surface-1 text-ink-3">Year</option>
					{#each years as yr}
						<option value={yr} class="bg-surface-1 text-white">{yr}</option>
					{/each}
				</select>
				<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-3">
					<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
				</div>
			</div>

			<div class="relative">
				<select
					id="birth-month"
					aria-label="Birth month"
					bind:value={birthMonth}
					class="w-full h-12 px-3 bg-surface-1 border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
				>
					<option value="" class="bg-surface-1 text-ink-3">Month</option>
					{#each months as m}
						<option value={m.value} class="bg-surface-1 text-white">{m.label}</option>
					{/each}
				</select>
				<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-3">
					<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
				</div>
			</div>

			<div class="relative">
				<select
					id="birth-day"
					aria-label="Birth day"
					bind:value={birthDay}
					class="w-full h-12 px-3 bg-surface-1 border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
				>
					<option value="" class="bg-surface-1 text-ink-3">Day</option>
					{#each days as d}
						<option value={d} class="bg-surface-1 text-white">{d}</option>
					{/each}
				</select>
				<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-3">
					<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
				</div>
			</div>
		</div>
	</div>

	<div class="space-y-2">
		<label for="vibe" class="block text-xs font-bold uppercase tracking-wider text-ink-2 ml-1">Describe your inner vibe (Optional)</label>
		<textarea
			id="vibe"
			bind:value={userVibeDescription}
			placeholder="E.g. 'I enjoy warm tea, quiet bookstores, vinyl records, and rainy Sunday afternoons. I value honesty and simple quiet talks'."
			class="w-full h-28 p-4 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-ink-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all resize-none leading-relaxed"
		></textarea>
	</div>
</div>
