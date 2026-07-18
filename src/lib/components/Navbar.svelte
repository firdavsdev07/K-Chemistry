<script lang="ts">
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { userStore } from '$lib/stores/user';
	import AuthModal from '$lib/components/AuthModal.svelte';
	import PricingModal from '$lib/components/PricingModal.svelte';

	const pathname = $derived($page.url.pathname);
	const user = $derived($userStore.user);
	const isPremium = $derived($userStore.isPremium);

	let showAuthModal = $state(false);
	let showPricingModal = $state(false);

	async function initiateCheckout() {
		try {
			const res = await fetch('/api/checkout', { method: 'POST' });
			const { url } = await res.json();
			window.location.href = url;
		} catch {
			alert('Something went wrong.');
		}
	}

	onMount(() => {
		if ($page.url.searchParams.get('login') === 'true') {
			showAuthModal = true;
			// Optional: clean up the URL without a reload
			const newUrl = new URL($page.url);
			newUrl.searchParams.delete('login');
			window.history.replaceState({}, '', newUrl.toString());
		}
	});
</script>

<nav class="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 glass" style="border-radius: 0 0 24px 24px; border-top: none;">
	<a href="/" class="cursor-pointer flex items-center gap-2 group transition-opacity hover:opacity-80">
		<span class="text-xl font-['Playfair_Display'] font-bold text-white tracking-wide">
			<span class="text-purple-400">K</span>-Chemistry
		</span>
	</a>

	<div class="flex items-center gap-6">
		<a href="/" class="cursor-pointer text-sm font-medium transition-colors {pathname === '/' ? 'text-white' : 'text-white/50 hover:text-white'}">
			Home
		</a>
		<a href="/test" class="cursor-pointer text-sm font-medium transition-colors {pathname === '/test' ? 'text-white' : 'text-white/50 hover:text-white'}">
			Take Test
		</a>
		{#if user}
			{#if !isPremium}
				<button onclick={() => showPricingModal = true} class="cursor-pointer text-xs font-bold px-3 py-1.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 hover:bg-purple-500/30 transition-colors shadow-[0_0_10px_rgba(168,85,247,0.3)]">
					✦ Upgrade
				</button>
			{/if}
			<a href="/dashboard" class="cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-purple-400">
					<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
					<circle cx="12" cy="7" r="4"/>
				</svg>
				<span class="text-sm text-white font-medium">Dashboard</span>
			</a>
		{:else}
			<button onclick={() => showAuthModal = true} class="cursor-pointer text-sm font-medium px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white transition-colors">
				Sign In
			</button>
		{/if}
	</div>
</nav>

<!-- Global Modals -->
<AuthModal bind:open={showAuthModal} onclose={() => showAuthModal = false} />
<PricingModal bind:open={showPricingModal} onclose={() => showPricingModal = false} oncheckout={initiateCheckout} />

<!-- Spacer to prevent content from going under the fixed navbar -->
<div class="h-20"></div>
