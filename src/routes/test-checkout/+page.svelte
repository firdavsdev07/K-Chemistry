<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	let loading = $state(false);
	let error = $state('');

	const tierId = $derived(page.url.searchParams.get('tierId') || 'cosmic');

	const TIER_METADATA: Record<string, { name: string; price: string; credits: number }> = {
		test: { name: 'Payment Test', price: '$1.00', credits: 10 },
		cosmic: { name: 'Cosmic Pass', price: '$3.99', credits: 250 },
		supernova: { name: 'Pro Fan Pass', price: '$7.99', credits: 750 },
		galaxy: { name: 'VIP Galaxy Pass', price: '$14.99', credits: 2000 }
	};

	const meta = $derived(TIER_METADATA[tierId] || TIER_METADATA.cosmic);

	async function activatePremium() {
		loading = true;
		error = '';
		try {
			const res = await fetch(`/api/dev/activate-premium?tierId=${tierId}`, { method: 'POST' });
			if (res.status === 401) {
				error = 'Please sign in first to activate premium.';
				loading = false;
				return;
			}
			if (!res.ok) throw new Error('Failed');
			await goto('/dashboard');
		} catch {
			error = 'Something went wrong. Please try again.';
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>Test Checkout — K-Chemistry</title>
</svelte:head>

<div class="min-h-dvh flex items-center justify-center px-4" style="background: #080808;">

	<!-- Background glow -->
	<div class="fixed inset-0 pointer-events-none" aria-hidden="true">
		<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full"
			style="background: radial-gradient(ellipse, rgba(168,85,247,0.15) 0%, transparent 70%); filter: blur(60px);">
		</div>
	</div>

	<div class="relative w-full max-w-sm">

		<!-- Test mode badge -->
		<div class="flex justify-center mb-6">
			<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-widest"
				style="background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.3); color: rgb(251,191,36);">
				<span class="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse"></span>
				Test Mode
			</span>
		</div>

		<!-- Card -->
		<div class="glass rounded-2xl p-8 relative overflow-hidden"
			style="border-color: rgba(168,85,247,0.2); box-shadow: 0 0 60px rgba(168,85,247,0.1);">

			<!-- Top accent line -->
			<div class="absolute top-0 left-8 right-8 h-px"
				style="background: linear-gradient(90deg, transparent, rgba(168,85,247,0.6), transparent);">
			</div>

			<!-- Crown icon -->
			<div class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
				style="background: rgba(168,85,247,0.12); border: 1px solid rgba(168,85,247,0.3); box-shadow: 0 0 30px rgba(168,85,247,0.2);">
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/>
					<line x1="5" y1="20" x2="19" y2="20"/>
				</svg>
			</div>

			<h1 class="text-xl font-['Playfair_Display'] text-white text-center mb-1">
				Test Payment
			</h1>
			<p class="text-ink-3 text-sm text-center mb-6 leading-relaxed">
				Haqiqiy Paddle sozlanmagan.<br>Ushbu tugma premiumni to'g'ridan-to'g'ri faollashtiradi.
			</p>

			<!-- Fake order summary -->
			<div class="glass rounded-xl p-4 mb-6" style="background: rgba(255,255,255,0.03);">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-white/70 text-sm font-medium">{meta.name}</p>
						<p class="text-ink-3 text-xs mt-0.5">{meta.credits} Starlight Coins</p>
					</div>
					<p class="text-white font-semibold">{meta.price}</p>
				</div>
				<div class="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
					<p class="text-ink-3 text-xs">Total</p>
					<p class="text-xs font-mono px-2 py-0.5 rounded-md"
						style="background: rgba(251,191,36,0.1); color: rgb(251,191,36);">SIMULATED</p>
				</div>
			</div>

			{#if error}
				<p class="text-red-400 text-sm text-center mb-4">{error}</p>
			{/if}

			<button onclick={activatePremium}
				disabled={loading}
				class="cursor-pointer w-full py-3.5 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 disabled:opacity-60"
				style="background: linear-gradient(135deg, #7c3aed, #a855f7); box-shadow: 0 0 40px rgba(168,85,247,0.4), 0 4px 20px rgba(0,0,0,0.4);"
			>
				{#if loading}
					<span class="flex items-center justify-center gap-2">
						<span class="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
						Activating...
					</span>
				{:else}
					Activate {meta.name} (Test)
				{/if}
			</button>

			<p class="text-ink-4 text-[11px] text-center mt-4">
				Bu faqat development rejimda ko'rinadi
			</p>
		</div>

		<div class="text-center mt-4">
			<a href="/" class="cursor-pointer text-ink-4 text-xs hover:text-ink-2 transition-colors">← Orqaga</a>
		</div>
	</div>
</div>
