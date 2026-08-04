<script lang="ts">
	import Modal from '$lib/components/ui/Modal.svelte';
	import { page } from '$app/stores';

	interface Props {
		open: boolean;
		onclose: () => void;
		oncheckout: () => void;
	}

	let { open = $bindable(false), onclose, oncheckout }: Props = $props();

	// Narx va kredit soni app_config'dan (layout data orqali) keladi.
	// Avval bu yerda "$3.99" va "25 AI Duo Photos" qattiq yozilgandi — admin
	// panelda narx yoki kredit o'zgartirilsa modal eski qiymatni ko'rsatib
	// turardi va foydalanuvchi checkout'da boshqa summani ko'rardi.
	const cosmic = $derived(
		$page.data.tiers?.find((t: { id: string }) => t.id === 'cosmic') ?? {
			name: 'Cosmic Pass',
			price: 3.99,
			credits: 250
		}
	);
	// 10 kredit = 1 rasm (005_add_credits.sql)
	const cosmicImages = $derived(Math.floor((cosmic.credits ?? 0) / 10));
</script>

<Modal {open} {onclose} title="" maxWidth="max-w-3xl">
	<div class="px-6 pb-6 pt-4 w-full mx-auto relative">
		<!-- Close button -->
		<button 
			onclick={onclose} 
			class="absolute top-2 right-2 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all cursor-pointer z-30"
			aria-label="Close modal"
		>
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
				<path d="M18 6L6 18M6 6l12 12" />
			</svg>
		</button>

		<div class="text-center mb-6 mt-2">
			<h2 class="text-xl md:text-2xl font-['Playfair_Display'] font-bold text-white mb-2">Choose Your Cosmic Path</h2>
			<p class="text-white/40 text-xs max-w-sm mx-auto leading-relaxed">Unlock the full power of K-Chemistry to get deeper insights and generate AI studio photos with your bias.</p>
		</div>

		<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
			<!-- Free Tier -->
			<div class="rounded-2xl bg-white/[0.02] border border-white/5 p-5 relative flex flex-col justify-between">
				<div>
					<div class="mb-4">
						<div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 text-white/40 text-[9px] font-bold tracking-widest uppercase mb-2">
							Free
						</div>
						<h3 class="text-lg font-bold text-white mb-1">Starlight</h3>
						<div class="flex items-baseline gap-1">
							<span class="text-2xl font-bold text-white">$0</span>
							<span class="text-white/40 text-xs">/ forever</span>
						</div>
						<p class="text-white/45 text-[10px] mt-1.5">Basic access to check your compatibility.</p>
					</div>

					<div class="space-y-2 mb-6 pt-2 border-t border-white/5">
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/60">Basic Chemistry Match Score</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/60">3 General Analysis Readings</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/60">Shareable Result Cards</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-white/30 shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/60">Standard Profile Dashboard</span>
						</div>
						
						<!-- Unavailable Features -->
						<div class="flex items-start gap-2.5 pt-2 border-t border-white/5 opacity-50">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-red-500/40 shrink-0 mt-0.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
							<span class="text-xs text-white/30">AI Duo Photo Studio Generation</span>
						</div>
						<div class="flex items-start gap-2.5 opacity-50">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-red-500/40 shrink-0 mt-0.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
							<span class="text-xs text-white/30">Deep "How They See You" Insight</span>
						</div>
						<div class="flex items-start gap-2.5 opacity-50">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-red-500/40 shrink-0 mt-0.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
							<span class="text-xs text-white/30">Personal Letter from Idol</span>
						</div>
					</div>
				</div>

				<button onclick={onclose} class="cursor-pointer w-full py-2.5 rounded-xl border border-white/10 text-white/50 font-bold text-xs hover:bg-white/5 transition-colors">
					Current Plan
				</button>
			</div>

			<!-- Premium Tier -->
			<div class="rounded-2xl bg-gradient-to-b from-[#1a103c] to-[#0a0a0f] border border-purple-500/30 p-5 relative flex flex-col justify-between shadow-[0_0_30px_rgba(168,85,247,0.15)] overflow-hidden">
				<div class="absolute -top-20 -right-20 w-36 h-36 bg-purple-500/20 blur-[40px] rounded-full pointer-events-none"></div>
				<div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 pointer-events-none"></div>
				
				<div class="relative z-10">
					<div class="mb-4">
						<div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[9px] font-bold tracking-widest uppercase mb-2 shadow-[0_0_8px_rgba(168,85,247,0.3)]">
							<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
							Premium
						</div>
						<h3 class="text-lg font-bold text-white mb-1">Cosmic</h3>
						<div class="flex items-baseline gap-1">
							<span class="text-2xl font-bold text-white">${cosmic.price}</span>
							<span class="text-white/50 text-xs">/ month</span>
						</div>
						<p class="text-purple-200/50 text-[10px] mt-1.5">Billed monthly. Your coins refresh every cycle — cancel anytime.</p>
					</div>

					<div class="space-y-2 mb-6 pt-2 border-t border-white/5 relative z-10">
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2.5" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/90 font-medium">Everything in Starlight</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2.5" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/90 font-medium">{cosmic.credits} credits — about {cosmicImages} AI Duo Photos</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2.5" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/90 font-medium">Deep "How They See You" Insight</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2.5" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/90 font-medium">Personal Letter from your Bias</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2.5" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/90 font-medium">"Dangerous Side" Compatibility</span>
						</div>
						<div class="flex items-start gap-2.5">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2.5" class="shrink-0 mt-0.5"><polyline points="20 6 9 17 4 12"/></svg>
							<span class="text-xs text-white/90 font-medium">Download High-Res Trading Cards</span>
						</div>
					</div>
				</div>

				<div class="relative z-10 w-full">
					<button onclick={oncheckout} class="cursor-pointer w-full py-2.5 rounded-xl text-white font-bold text-xs hover:scale-[1.02] active:scale-100 transition-all shadow-[0_0_15px_rgba(168,85,247,0.35)]" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
						Upgrade to Cosmic
					</button>
					
					<a href="/pricing" onclick={onclose} class="text-[9px] text-white/40 hover:text-white mt-3 text-center block underline transition-colors">
						View all membership tiers (Pro Fan & VIP Galaxy)
					</a>
				</div>
			</div>
		</div>
	</div>
</Modal>
