<script lang="ts">
	import type { Idol } from '$lib/stores/test';

	interface Props {
		idols: Idol[];
		selectedIdol: Idol | null;
		searchQuery: string;
		isDropdownOpen: boolean;
	}

	let { idols, selectedIdol = $bindable(), searchQuery = $bindable(), isDropdownOpen = $bindable() }: Props = $props();

	import { getStageName } from '$lib/utils/idol-colors';

	export function formatGroupName(groupName?: string): string {
		if (!groupName) return '';
		if (groupName.toUpperCase() === '(G)I-DLE') return 'G-Idle';
		return groupName;
	}

	let searchResults = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (q.length === 0) return idols.slice(0, 10);
		return idols
			.filter(
				(idol) =>
					idol.name.toLowerCase().includes(q) ||
					getStageName(idol.name, idol.group_name).toLowerCase().includes(q) ||
					(idol.group_name?.toLowerCase() || '').includes(q)
			)
			.slice(0, 8);
	});

	function selectIdol(idol: Idol) {
		selectedIdol = idol;
		searchQuery = getStageName(idol.name, idol.group_name);
		isDropdownOpen = false;
	}
</script>

<div class="space-y-6">
	<div class="border-b border-white/5 pb-2 mb-4">
		<span class="block text-xs font-bold uppercase tracking-wider text-purple-400">Search Your Bias</span>
		<p class="text-[10px] text-white/40 mt-0.5">Select the K-Pop idol you want to calculate your final chemistry with.</p>
	</div>

	<div class="relative group max-w-xl">
		<div class="absolute inset-y-0 left-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-purple-400 transition-colors">
			<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
			</svg>
		</div>
		<input
			id="bias"
			type="text"
			bind:value={searchQuery}
			onfocus={() => (isDropdownOpen = true)}
			placeholder="Search bias name or group..."
			class="w-full h-12 pl-12 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
		/>
		<div class="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-purple-500 to-pink-500 w-0 group-focus-within:w-full transition-all duration-300"></div>

		{#if isDropdownOpen && searchResults.length > 0}
			<div class="fixed inset-0 z-40" onclick={() => (isDropdownOpen = false)} role="presentation"></div>
			
			<div class="absolute top-full left-0 right-0 mt-2 bg-[#0d0d12]/95 backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 max-h-52 overflow-y-auto">
				{#each searchResults as idol}
					<button 
						type="button"
						class="cursor-pointer w-full text-left px-4 py-3.5 hover:bg-white/5 flex items-center justify-between group transition-colors border-b border-white/5 last:border-0"
						onclick={() => selectIdol(idol)}
					>
						<div>
							<p class="text-white text-sm font-semibold group-hover:text-purple-300 transition-colors">{getStageName(idol.name, idol.group_name)}</p>
							{#if idol.group_name}
								<p class="text-white/40 text-[10px] mt-0.5">{formatGroupName(idol.group_name)}</p>
							{/if}
						</div>
						<div class="w-3.5 h-3.5 rounded-full opacity-60 group-hover:opacity-100 transition-all border border-white/25 shadow-sm" style="background: {idol.color}; box-shadow: 0 0 10px {idol.color}88"></div>
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Visual Selected Idol Card -->
	{#if selectedIdol}
		<div class="w-full max-w-[280px] mt-6 relative">
			<!-- Glowing backdrop -->
			<div class="absolute -inset-2 rounded-2xl opacity-20 blur-lg pointer-events-none transition-all duration-500 animate-pulse" style="background-color: {selectedIdol.color}"></div>
			
			<div class="relative rounded-2xl bg-gradient-to-b from-[#111119] via-[#08080c] to-[#040406] border border-white/10 p-5 overflow-hidden shadow-2xl">
				<!-- Top banner -->
				<div class="flex justify-between items-center mb-4">
					<span class="text-[8px] uppercase font-bold tracking-widest text-purple-400/80">Destiny Aligned</span>
					<div class="w-3.5 h-3.5 rounded-full border border-white/20 shadow-md" style="background-color: {selectedIdol.color}; box-shadow: 0 0 10px {selectedIdol.color}"></div>
				</div>

				<!-- Icon background backdrop -->
				<div class="absolute -top-8 -right-8 w-32 h-32 opacity-[0.03] pointer-events-none" style="color: {selectedIdol.color}">
					<svg viewBox="0 0 100 100" fill="currentColor">
						<polygon points="50,6 93,29 93,71 50,94 7,71 7,29"/>
					</svg>
				</div>

				<div class="text-center py-2 relative z-10">
					<!-- Zodiac & MBTI Badges -->
					<div class="flex justify-center gap-2 mb-3">
						<span class="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-bold text-white/50 uppercase tracking-widest">{selectedIdol.mbti || '????'}</span>
						<span class="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-bold text-white/50 uppercase tracking-widest">{selectedIdol.zodiac || 'Astral'}</span>
					</div>

					<h3 class="text-2xl font-bold font-serif text-white tracking-wide">{getStageName(selectedIdol.name, selectedIdol.group_name)}</h3>
					{#if selectedIdol.group_name}
						<p class="text-[10px] text-white/40 font-semibold uppercase tracking-wider mt-0.5">{formatGroupName(selectedIdol.group_name)}</p>
					{/if}

					<!-- Keywords/Vibe tags -->
					{#if selectedIdol.keywords && selectedIdol.keywords.length > 0}
						<div class="flex flex-wrap justify-center gap-1 mt-4">
							{#each selectedIdol.keywords as kw}
								<span class="px-2 py-0.5 rounded bg-purple-950/20 border border-purple-500/10 text-[8.5px] font-semibold text-purple-300 lowercase">#{kw}</span>
							{/each}
						</div>
					{/if}
				</div>

				<!-- Decorative divider -->
				<div class="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-3"></div>

				<div class="text-center text-[9px] text-white/20 italic tracking-wider">
					Click below to calculate compatibility coordinates...
				</div>
			</div>
		</div>
	{/if}
</div>
