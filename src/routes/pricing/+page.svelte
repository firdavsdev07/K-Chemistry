<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { userStore } from '$lib/stores/user';
	import StarField from '$lib/components/StarField.svelte';

	interface PricingTier {
		id: string;
		name: string;
		price: number;
		credits: number;
		badge: string;
	}

	interface Props {
		data: {
			isPremium: boolean;
			config: {
				pricing_tiers: PricingTier[];
				active_discount: any;
			};
		};
	}

	let { data }: Props = $props();

	// `$page.data` SSR paytida ham mavjud — Sidebar.svelte dagi izohga qarang.
	const user = $derived($page.data.user ?? $userStore.user);
	const isPremium = $derived(data.isPremium || $userStore.isPremium);

	async function handleCheckout(tierId: string) {
		if (!user) {
			goto(`/auth?next=/pricing`);
			return;
		}
		if (isPremium) {
			goto('/dashboard');
			return;
		}
		try {
			const res = await fetch(`/api/checkout?tierId=${tierId}`, { method: 'POST' });
			if (!res.ok) {
				alert('Checkout could not be initialized. Please check backend settings.');
				return;
			}
			const data = await res.json();
			if (data && data.url) {
				window.location.href = data.url;
			} else {
				alert('Checkout URL is missing from the response.');
			}
		} catch {
			alert('Something went wrong. Please try again.');
		}
	}

	// FAQ active state tracking
	let activeFaq = $state<number | null>(null);
	function toggleFaq(index: number) {
		if (activeFaq === index) {
			activeFaq = null;
		} else {
			activeFaq = index;
		}
	}

	const faqs = [
		{
			q: 'Is this a monthly subscription?',
			a: 'Yes. All K-Chemistry plans are billed monthly. Your Starlight Coins refresh at the start of every billing cycle — they do not roll over — and you keep full access to the AI Studio photo generator, High-Res downloads, and premium chemistry readings for as long as your plan is active. You can cancel anytime; your plan stays active until the end of the period you already paid for, and any coins left over expire together with the plan.'
		},
		{
			q: 'How does the AI Studio Photo Generator work?',
			a: 'Our AI studio uses Replicate\'s InstantID face-swap technology. You upload a clear photo of your face, select a compatibility test result or upload a custom target (VIP Galaxy users), and our pipeline merges your facial traits into customized card arts.'
		},
		{
			q: 'Are my uploaded face photos private?',
			a: 'Absolutely. Your photo is securely stored in a private Supabase bucket and is only ever processed to render your personal AI cards. We never sell, share, or train general models on your face data.'
		},
		{
			q: 'What is included in the secret letter from my bias?',
			a: 'The secret letter is generated using an advanced LLM writer that takes your compatibility chemistry score, birth signs, and MBTI types to write a personal, immersive, and in-character message from your bias to you.'
		}
	];
</script>

<svelte:head>
	<title>Pricing — K-Chemistry</title>
</svelte:head>

<div class="relative min-h-dvh text-white font-sans overflow-x-hidden pb-20">
	<!-- Background Space Aesthetics -->
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
		<div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.15] bg-purple-600/10 blur-[120px]"></div>
	</div>

	<!-- Top Header -->
	<div class="w-full max-w-6xl mx-auto px-6 pt-8 pb-10 text-center space-y-3">
		<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-bold tracking-widest uppercase">
			✦ Membership plans
		</span>
		<h1 class="text-4xl md:text-5xl font-bold tracking-tight text-white font-['Playfair_Display']">
			Choose Your Cosmic Path
		</h1>
		<p class="text-white/40 text-sm max-w-md mx-auto">Unlock the full power of K-Chemistry to get deeper chemistry analysis and custom AI trading cards.</p>
	</div>

	<!-- Plans Comparison Cards -->
	<div class="w-full max-w-6xl mx-auto px-6 space-y-12 mb-20 fade-in">
		
		<!-- Free Plan: Standalone Wide Horizontal Banner -->
		<div class="rounded-3xl bg-white/[0.01] border border-white/5 p-8 flex flex-col md:flex-row items-center justify-between gap-8 hover:border-purple-500/10 transition-all duration-300">
			<div class="space-y-4 text-left">
				<div class="flex items-center gap-3">
					<span class="px-3 py-1 rounded-full bg-white/5 text-white/40 text-[9px] font-bold tracking-wider uppercase">✦ Free Plan</span>
					<div class="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1 text-amber-400 font-mono font-bold text-xs select-none">
						<svg width="12" height="12" viewBox="0 0 24 24" class="animate-pulse">
							<circle cx="12" cy="12" r="10" fill="url(#coinGradFreePricing)" stroke="#f59e0b" stroke-width="1.5"/>
							<path d="M12 7v10M9 9h6M9 15h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
							<defs>
								<radialGradient id="coinGradFreePricing" cx="50%" cy="50%" r="50%">
									<stop offset="0%" stop-color="#fbbf24"/>
									<stop offset="100%" stop-color="#d97706"/>
								</radialGradient>
							</defs>
						</svg>
						<span>10 Coins Included</span>
					</div>
				</div>
				<h3 class="text-2xl font-bold text-white font-['Playfair_Display']">Starlight Trial</h3>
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

			<a href="/test" class="cursor-pointer w-full md:w-auto px-8 py-4 rounded-xl border border-white/10 text-white text-center font-bold text-xs hover:bg-white/5 transition-colors shrink-0">
				Get Started Now
			</a>
		</div>

		<!-- Premium Plans: Spacious 3-Column Grid -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
			{#each data.config?.pricing_tiers ?? [] as tier}
				<div class="rounded-[2rem] bg-gradient-to-b from-[#161030]/50 to-[#06060c] border border-purple-500/20 p-8 flex flex-col justify-between relative overflow-hidden transition-all duration-300 shadow-[0_0_40px_rgba(168,85,247,0.05)] hover:border-purple-500/40">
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
						
						<h3 class="text-xl font-bold text-white mb-2 font-['Playfair_Display']">{tier.name}</h3>
						
						<div class="flex items-baseline gap-1 mb-6">
							<span class="text-3xl font-bold text-white">${tier.price}</span>
							<span class="text-white/40 text-xs">/ month</span>
						</div>

						<!-- Glowing Coin Credit Value -->
						<div class="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2 w-fit mb-8 text-amber-400 font-mono font-bold text-xs select-none">
							<svg width="14" height="14" viewBox="0 0 24 24" class="animate-pulse">
								<circle cx="12" cy="12" r="10" fill="url(#coinGradPricingPage)" stroke="#f59e0b" stroke-width="1.5"/>
								<path d="M12 7v10M9 9h6M9 15h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
								<defs>
									<radialGradient id="coinGradPricingPage" cx="50%" cy="50%" r="50%">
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

					<button onclick={() => handleCheckout(tier.id)} class="cursor-pointer w-full py-4 rounded-xl text-white font-bold text-xs hover:scale-[1.02] transition-transform shadow-[0_0_20px_rgba(168,85,247,0.3)] mt-10" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
						Purchase {tier.name}
					</button>
				</div>
			{/each}
		</div>

	</div>

	<!-- FAQ Accordion Sensation -->
	<div class="w-full max-w-2xl mx-auto px-6 space-y-6">
		<h2 class="text-2xl font-bold font-['Playfair_Display'] text-center mb-8">Frequently Asked Questions</h2>
		
		<div class="space-y-4">
			{#each faqs as faq, index}
				<div class="border border-white/5 bg-white/[0.01] rounded-2xl overflow-hidden transition-colors {activeFaq === index ? 'bg-white/[0.03] border-white/10' : ''}">
					<button
						onclick={() => toggleFaq(index)}
						class="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
					>
						<span class="text-sm font-bold text-white/80">{faq.q}</span>
						<span class="text-white/40 transition-transform duration-200 {activeFaq === index ? 'rotate-180 text-purple-400' : ''}">
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
						</span>
					</button>
					
					{#if activeFaq === index}
						<div class="px-6 pb-5 text-xs text-white/50 leading-relaxed border-t border-white/5 pt-4">
							{faq.a}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</div>
