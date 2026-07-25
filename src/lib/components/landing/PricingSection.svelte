<script lang="ts">
	import { tilt } from '$lib/utils/tilt';

	let { data, startTest, handlePricingClick }: {
		data: { config?: { pricing_tiers?: Array<{ id: string; name: string; price: number; credits: number; badge: string }> } | null };
		startTest: () => void;
		handlePricingClick: (tierId: string) => void;
	} = $props();
</script>

<section class="relative py-28 px-6 z-10 bg-[#040408]">
	<div class="w-full max-w-6xl mx-auto space-y-16">
		
		<div class="text-center space-y-4">
			<p class="text-white/20 text-[10px] uppercase tracking-[0.3em]">Pricing Plans</p>
			<h2 class="text-3xl sm:text-5xl font-['Playfair_Display'] text-white">
				Choose your <span class="italic text-purple-300">cosmic path</span>
			</h2>
		</div>

		<!-- Free Plan: Standalone Wide Horizontal Banner -->
		<div class="rounded-3xl bg-white/[0.01] border border-white/5 p-8 flex flex-col md:flex-row items-center justify-between gap-8 hover:border-purple-500/10 transition-all duration-300">
			<div class="space-y-4 text-left">
				<div class="flex items-center gap-3">
					<span class="px-3 py-1 rounded-full bg-white/5 text-white/40 text-[9px] font-bold tracking-wider uppercase">✦ Free Plan</span>
					<div class="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1 text-amber-400 font-mono font-bold text-xs select-none">
						<svg width="12" height="12" viewBox="0 0 24 24" class="animate-pulse">
							<circle cx="12" cy="12" r="10" fill="url(#coinGradFree2)" stroke="#f59e0b" stroke-width="1.5"/>
							<path d="M12 7v10M9 9h6M9 15h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
							<defs>
								<radialGradient id="coinGradFree2" cx="50%" cy="50%" r="50%">
									<stop offset="0%" stop-color="#fbbf24"/>
									<stop offset="100%" stop-color="#d97706"/>
								</radialGradient>
							</defs>
						</svg>
						<span>10 Coins Included</span>
					</div>
				</div>
				<h3 class="text-2xl font-bold text-white">Starlight Trial</h3>
				<p class="text-xs text-white/50 max-w-xl leading-relaxed">
					Try out K-Chemistry and create your first AI Solo or Duo card. Best way to test matching compatibility.
				</p>
				
				<ul class="flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/70">
					<li class="flex items-center gap-2">
						<svg class="text-purple-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span>Generates 1 AI Photo Card</span>
					</li>
					<li class="flex items-center gap-2">
						<svg class="text-purple-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span>Standard generation queues</span>
					</li>
					<li class="flex items-center gap-2">
						<svg class="text-purple-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
						<span>Basic compatibility matching</span>
					</li>
				</ul>
			</div>

			<button onclick={startTest} class="cursor-pointer w-full md:w-auto px-8 py-4 rounded-xl border border-white/10 text-white font-bold text-xs hover:bg-white/5 transition-colors shrink-0">
				Get Started Now
			</button>
		</div>

		<!-- Premium Plans: Spacious 3-Column Grid -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
			{#each data.config?.pricing_tiers ?? [] as tier}
				<div use:tilt class="cursor-pointer transition-all duration-300 rounded-[2rem] overflow-hidden flex flex-col">
					<div class="rounded-[2rem] bg-gradient-to-b from-[#161030]/50 to-[#06060c] border border-purple-500/20 p-8 flex flex-col justify-between h-full relative overflow-hidden flex-1 hover:border-purple-500/40 transition-all duration-300 shadow-[0_0_40px_rgba(168,85,247,0.05)]">
						<div class="absolute -top-20 -right-20 w-36 h-36 bg-purple-500/10 blur-[40px] rounded-full pointer-events-none"></div>
						
						<div>
							<div class="flex items-center justify-between mb-6">
								<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[9px] font-bold tracking-wider uppercase">
									✦ {tier.id}
								</span>
								{#if tier.badge}
									<span class="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[8px] font-bold uppercase tracking-wider shadow-sm">{tier.badge}</span>
								{/if}
							</div>
							
							<h3 class="text-xl font-bold text-white mb-2">{tier.name}</h3>
							
							<div class="flex items-baseline gap-1 mb-6">
								<span class="text-3xl font-bold text-white">${tier.price}</span>
								<span class="text-white/40 text-xs">/ one-time</span>
							</div>

							<!-- Glowing Coin Credit Value -->
							<div class="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2 w-fit mb-8 text-amber-400 font-mono font-bold text-xs select-none">
								<svg width="14" height="14" viewBox="0 0 24 24" class="animate-pulse">
									<circle cx="12" cy="12" r="10" fill="url(#coinGradLand)" stroke="#f59e0b" stroke-width="1.5"/>
									<path d="M12 7v10M9 9h6M9 15h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
									<defs>
										<radialGradient id="coinGradLand" cx="50%" cy="50%" r="50%">
											<stop offset="0%" stop-color="#fbbf24"/>
											<stop offset="100%" stop-color="#d97706"/>
										</radialGradient>
									</defs>
								</svg>
								<span>{tier.credits} Coins Included</span>
							</div>
							
							<ul class="space-y-4 text-xs text-white/70">
								{#if tier.id === 'cosmic'}
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90">Generates 25 AI Duo Photos</span>
									</li>
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90"><strong>Fast Generation Speed</strong> (Optimized queue)</span>
									</li>
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90">Full Astrology Compatibility Readings</span>
									</li>
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90">Personal Message from Bias</span>
									</li>
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90">Download High-Res Trading Cards</span>
									</li>
								{:else}
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90">Generates {Math.round(tier.credits / 10)} AI Duo Photos</span>
									</li>
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90">
											<strong>
												{tier.id === 'galaxy' ? 'Instant Generation Speed' : 'Ultra-Fast Priority Queue'}
											</strong>
										</span>
									</li>
									<li class="flex items-center gap-3">
										<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
										<span class="text-xs text-white/90">Download High-Res Trading Cards</span>
									</li>
									{#if tier.id === 'supernova'}
										<li class="flex items-center gap-3">
											<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
											<span class="text-xs text-white/90">Unlock all premium card art styles</span>
										</li>
										<li class="flex items-center gap-3">
											<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
											<span class="text-xs text-white/90">Regular exclusive discounts & coupons</span>
										</li>
									{:else if tier.id === 'galaxy'}
										<li class="flex items-center gap-3">
											<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
											<span class="text-xs text-white/90"><strong>New features released here first</strong></span>
										</li>
										<li class="flex items-center gap-3">
											<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
											<span class="text-xs text-white/90">Frequent heavy discounts & custom gifts</span>
										</li>
									{/if}
								{/if}
							</ul>
						</div>

						<button onclick={() => handlePricingClick(tier.id)} class="cursor-pointer w-full py-4 rounded-xl text-white font-bold text-xs hover:scale-[1.02] transition-transform shadow-[0_0_20px_rgba(168,85,247,0.3)] mt-10" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
							Purchase {tier.name}
						</button>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>
