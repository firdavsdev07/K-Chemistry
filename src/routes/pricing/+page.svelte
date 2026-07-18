<script lang="ts">
	import { goto } from '$app/navigation';
	import { userStore } from '$lib/stores/user';
	import StarField from '$lib/components/StarField.svelte';
	import AuthModal from '$lib/components/AuthModal.svelte';

	interface Props {
		data: {
			isPremium: boolean;
		};
	}

	let { data }: Props = $props();

	const user = $derived($userStore.user);
	const isPremium = $derived(data.isPremium || $userStore.isPremium);

	let showAuthModal = $state(false);

	async function handleCheckout() {
		if (!user) {
			showAuthModal = true;
			return;
		}
		if (isPremium) {
			goto('/dashboard');
			return;
		}
		try {
			const res = await fetch('/api/checkout', { method: 'POST' });
			const { url } = await res.json();
			window.location.href = url;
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
			a: 'No. Cosmic Access is a one-time, $3 payment. Once unlocked, you have lifetime access to premium features, trading card downloads, and AI Studio Duo generation for your profile.'
		},
		{
			q: 'How does the AI Studio Photo Generator work?',
			a: 'Our AI studio uses Replicate\'s InstantID face-swap technology. You upload a clear photo of your face, select one of your compatibility test results, and our pipeline merges your facial traits with your selected K-Pop bias in 4 distinct themes (Fantasy, Anime, Cyberpunk, and Retro).'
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
	<div class="w-full max-w-4xl mx-auto px-6 grid md:grid-cols-2 gap-8 mb-20 fade-in">
		
		<!-- Free / Starlight -->
		<div class="rounded-[2rem] bg-white/[0.02] border border-white/5 p-8 relative flex flex-col justify-between overflow-hidden">
			<div>
				<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-white/40 text-[9px] font-bold tracking-wider uppercase mb-6">
					Free Plan
				</span>
				<h3 class="text-2xl font-bold text-white mb-2 font-['Playfair_Display']">Starlight</h3>
				<div class="flex items-baseline gap-1 mb-6">
					<span class="text-4xl font-bold text-white">$0</span>
					<span class="text-white/40 text-xs">/ forever</span>
				</div>
				<p class="text-white/40 text-xs mb-8 leading-relaxed">Basic compatibility matching to verify your sync score.</p>
				
				<ul class="space-y-4">
					<li class="flex items-start gap-3">
						<svg class="text-purple-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">Basic Chemistry Match Score</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-purple-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">3 General Analysis Readings</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-purple-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">Shareable Result Cards</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-purple-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/70">Standard Profile Dashboard</span>
					</li>
				</ul>
			</div>
			
			<a href="/test" class="cursor-pointer w-full py-4.5 rounded-xl border border-white/10 text-white/60 font-bold text-xs hover:bg-white/5 transition-colors mt-12 text-center block">
				Get Started
			</a>
		</div>

		<!-- Premium / Cosmic -->
		<div class="rounded-[2rem] bg-gradient-to-b from-[#1a103c]/60 to-[#0a0a0f] border border-purple-500/30 p-8 relative flex flex-col justify-between overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.15)]">
			<div class="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none"></div>
			<div>
				<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[9px] font-bold tracking-wider uppercase mb-6 shadow-[0_0_10px_rgba(168,85,247,0.4)]">
					✦ Full Studio Access
				</span>
				<h3 class="text-2xl font-bold text-white mb-2 font-['Playfair_Display']">Cosmic</h3>
				<div class="flex items-baseline gap-1 mb-6">
					<span class="text-4xl font-bold text-white">$3</span>
					<span class="text-white/50 text-xs">/ one-time payment</span>
				</div>
				<p class="text-purple-200/50 text-xs mb-8 leading-relaxed">Full access to K-Chemistry premium insights and custom face-styling studio.</p>

				<ul class="space-y-4">
					<li class="flex items-start gap-3">
						<svg class="text-pink-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/90">Everything in Starlight free plan</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-pink-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/90">4x AI Duo Photo Studio Generation</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-pink-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/90">Deep "How They See You" Insight</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-pink-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/90">Personal Message Letter from your Bias</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-pink-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/90">"Dangerous Side" Compatibility metrics</span>
					</li>
					<li class="flex items-start gap-3">
						<svg class="text-pink-400 shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
						<span class="text-sm text-white/90">Download High-Res Trading Cards</span>
					</li>
				</ul>
			</div>
			
			<button onclick={handleCheckout} class="cursor-pointer w-full py-4.5 rounded-xl text-white font-bold text-xs hover:scale-[1.02] transition-transform shadow-[0_0_25px_rgba(168,85,247,0.45)] mt-12" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
				{#if isPremium}
					Premium Unlocked (Go Dashboard)
				{:else}
					Upgrade to Cosmic
				{/if}
			</button>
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

<AuthModal bind:open={showAuthModal} onclose={() => showAuthModal = false} description="Please sign in to upgrade and access K-Chemistry Cosmic tools." />
