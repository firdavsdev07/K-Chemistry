<script lang="ts">
	import Modal from '$lib/components/ui/Modal.svelte';

	interface Props {
		open: boolean;
		onclose: () => void;
		oncheckout: () => void;
	}

	let { open = $bindable(false), onclose, oncheckout }: Props = $props();
</script>

<Modal {open} {onclose} title="" maxWidth="max-w-4xl">
	<div class="px-2 pb-6 pt-2 w-full mx-auto relative">
		<!-- Close button -->
		<button 
			onclick={onclose} 
			class="absolute -top-2 right-0 p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all cursor-pointer z-30"
			aria-label="Close modal"
		>
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
				<path d="M18 6L6 18M6 6l12 12" />
			</svg>
		</button>

		<div class="text-center mb-10">
			<h2 class="text-3xl font-['Playfair_Display'] font-bold text-white mb-3">Choose Your Cosmic Path</h2>
			<p class="text-white/50 text-sm max-w-md mx-auto">Unlock the full power of K-Chemistry to get deeper insights and generate AI studio photos with your bias.</p>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
			<!-- Free Tier -->
			<div class="rounded-[32px] bg-white/[0.02] border border-white/5 p-8 relative flex flex-col">
				<div class="mb-6">
					<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-white/40 text-[10px] font-bold tracking-widest uppercase mb-4">
						Free
					</div>
					<h3 class="text-2xl font-bold text-white mb-2">Starlight</h3>
					<div class="flex items-baseline gap-1">
						<span class="text-3xl font-bold text-white">$0</span>
						<span class="text-white/40 text-sm">/ forever</span>
					</div>
					<p class="text-white/40 text-xs mt-3">Basic access to check your compatibility.</p>
				</div>

				<div class="flex-1 space-y-4 mb-8">
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">Basic Chemistry Match Score</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">3 General Analysis Readings</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">Shareable Result Cards</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">Standard Profile Dashboard</span>
					</div>
					
					<!-- Unavailable Features -->
					<div class="flex items-start gap-3 pt-4">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-red-500/30 shrink-0 mt-0.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
						<span class="text-sm text-white/30">AI Duo Photo Studio Generation</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-red-500/30 shrink-0 mt-0.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
						<span class="text-sm text-white/30">Deep "How They See You" Insight</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-red-500/30 shrink-0 mt-0.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
						<span class="text-sm text-white/30">Personal Letter from Idol</span>
					</div>
				</div>

				<button onclick={onclose} class="cursor-pointer w-full py-3.5 rounded-xl border border-white/10 text-white/60 font-bold text-sm hover:bg-white/5 transition-colors">
					Current Plan
				</button>
			</div>

			<!-- Premium Tier -->
			<div class="rounded-[32px] bg-gradient-to-b from-[#1a103c] to-[#0a0a0f] border border-purple-500/30 p-8 relative flex flex-col shadow-[0_0_40px_rgba(168,85,247,0.15)] overflow-hidden">
				<div class="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/30 blur-[50px] rounded-full pointer-events-none"></div>
				<div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
				
				<div class="relative z-10 mb-6">
					<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[10px] font-bold tracking-widest uppercase mb-4 shadow-[0_0_10px_rgba(168,85,247,0.4)]">
						<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
						Premium
					</div>
					<h3 class="text-2xl font-bold text-white mb-2">Cosmic</h3>
					<div class="flex items-baseline gap-1">
						<span class="text-3xl font-bold text-white">$3.99</span>
						<span class="text-white/50 text-sm">/ one-time</span>
					</div>
					<p class="text-purple-200/60 text-xs mt-3">Full access to everything K-Chemistry has to offer.</p>
				</div>

				<div class="relative z-10 flex-1 space-y-4 mb-8">
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white font-medium">Everything in Starlight</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white font-medium">Generates 25 AI Duo Photos</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white font-medium">Deep "How They See You" Insight</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white font-medium">Personal Letter from your Bias</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white font-medium">"Dangerous Side" Compatibility</span>
					</div>
					<div class="flex items-start gap-3">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white font-medium">Download High-Res Trading Cards</span>
					</div>
				</div>

				<button onclick={oncheckout} class="cursor-pointer relative z-10 w-full py-3.5 rounded-xl text-white font-bold text-sm hover:scale-105 transition-transform shadow-[0_0_20px_rgba(168,85,247,0.4)]" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
					Upgrade to Cosmic
				</button>
				
				<a href="/pricing" onclick={onclose} class="relative z-10 text-[11px] text-white/40 hover:text-white mt-4 text-center block underline transition-colors">
					View all membership tiers (Pro Fan & VIP Galaxy)
				</a>
			</div>
		</div>
	</div>
</Modal>
