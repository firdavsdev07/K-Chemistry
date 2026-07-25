<script lang="ts">
	import { fade } from 'svelte/transition';

	interface Props {
		showExportModal: boolean;
		isPremium: boolean;
		exportCard: boolean;
		exportTicket: boolean;
		exportStory: boolean;
		sharing: boolean;
		exporting: boolean;
		onclose: () => void;
		onUnlock: () => void;
		onExportShare: () => void;
		onExportDownload: () => void;
	}

	let { 
		showExportModal,
		isPremium,
		exportCard = $bindable(),
		exportTicket = $bindable(),
		exportStory = $bindable(),
		sharing,
		exporting,
		onclose,
		onUnlock,
		onExportShare,
		onExportDownload
	}: Props = $props();
</script>

{#if showExportModal}
	<div class="fixed inset-0 z-50 bg-[#050507]/80 backdrop-blur-md flex items-center justify-center p-4" transition:fade={{ duration: 200 }}>
		<div class="bg-[#0a0a0f] border border-white/10 rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl relative p-6 md:p-8 space-y-6 text-left">
			<div class="space-y-1">
				<h3 class="text-xl font-bold font-serif text-white flex items-center gap-2">
					<span>Export & Share Studio</span>
					<span class="text-xs px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono">v1.2</span>
				</h3>
				<p class="text-xs text-white/50">Select the assets you want to download or share directly to your stories.</p>
			</div>

			<div class="space-y-3">
				<label class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all select-none">
					<input type="checkbox" bind:checked={exportCard} class="w-4 h-4 rounded border-white/10 text-purple-600 focus:ring-0 focus:ring-offset-0 bg-black/40" />
					<div class="space-y-0.5">
						<span class="block text-xs font-bold text-white uppercase tracking-wider font-mono">✦ Cosmic Match Card</span>
						<span class="block text-[10px] text-white/40">The 3:4 holographic compatibility card</span>
					</div>
				</label>

				<label class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all select-none">
					<input type="checkbox" bind:checked={exportTicket} class="w-4 h-4 rounded border-white/10 text-purple-600 focus:ring-0 focus:ring-offset-0 bg-black/40" />
					<div class="space-y-0.5">
						<span class="block text-xs font-bold text-white uppercase tracking-wider font-mono">✦ Stellar Concert Ticket</span>
						<span class="block text-[10px] text-white/40">Your official souvenir VIP Synergy Ticket</span>
					</div>
				</label>

				{#if isPremium}
					<label class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all select-none">
						<input type="checkbox" bind:checked={exportStory} class="w-4 h-4 rounded border-white/10 text-purple-600 focus:ring-0 focus:ring-offset-0 bg-black/40" />
						<div class="space-y-0.5">
							<span class="block text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
								✦ Cosmic Story Card
								<span class="text-[7px] px-1.5 py-0.5 rounded bg-pink-500/10 border border-pink-500/20 text-pink-400 font-bold uppercase tracking-widest font-mono">9:16 Story</span>
							</span>
							<span class="block text-[10px] text-white/40">Your premium readings rendered as a Story Card</span>
						</div>
					</label>
				{:else}
					<div 
						onclick={onUnlock}
						class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 border-dashed transition-all select-none opacity-60"
						role="presentation"
					>
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-white/30"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
						<div class="space-y-0.5">
							<span class="block text-xs font-bold text-white/50 uppercase tracking-wider font-mono flex items-center gap-1.5">
								✦ Cosmic Story Card (Locked)
								<span class="text-[7px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/30 font-bold uppercase tracking-widest font-mono">Premium</span>
							</span>
							<span class="block text-[10px] text-white/30">Unlock Premium Cosmic Profile to share this vertical card</span>
						</div>
					</div>
				{/if}
			</div>

			<div class="space-y-2 pt-2">
				<div class="flex gap-3">
					<button 
						onclick={onExportShare}
						disabled={sharing || exporting}
						class="cursor-pointer flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#e1306c] to-[#c13584] text-white font-mono text-xs font-black transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
					>
						{#if sharing}
							<div class="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
							SHARING...
						{:else}
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
							SHARE SELECTED
						{/if}
					</button>

					<button 
						onclick={onExportDownload}
						disabled={sharing || exporting}
						class="cursor-pointer py-3.5 px-5 rounded-xl bg-white text-black font-mono text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
					>
						{#if exporting}
							<div class="w-4 h-4 rounded-full border-2 border-black/30 border-t-black animate-spin"></div>
						{:else}
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
							DOWNLOAD
						{/if}
					</button>
				</div>

				<button 
					onclick={onclose}
					class="cursor-pointer w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-mono text-[10px] font-bold transition-all"
				>
					CLOSE STUDIO
				</button>
			</div>
		</div>
	</div>
{/if}
