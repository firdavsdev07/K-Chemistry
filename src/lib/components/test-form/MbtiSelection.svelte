<script lang="ts">
	interface Props {
		userMbti: string;
		mbtiList: string[];
	}

	let { userMbti = $bindable(), mbtiList }: Props = $props();
</script>

<div class="space-y-2">
	<label for="mbti" class="block text-xs font-bold uppercase tracking-wider text-white/50 ml-1">Your MBTI (Optional)</label>
	<div class="relative">
		<select
			id="mbti"
			bind:value={userMbti}
			class="w-full h-12 px-4 bg-[#0c0c12] border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
		>
			<option value="" class="bg-[#0c0c12] text-white/30">Skip / Unknown</option>
			{#each mbtiList as m}
				<option value={m} class="bg-[#0c0c12] text-white">{m}</option>
			{/each}
		</select>
		<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-white/40">
			<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
		</div>
	</div>
</div>
