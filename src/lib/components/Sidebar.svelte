<script lang="ts">
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { userStore } from '$lib/stores/user';
	import PricingModal from '$lib/components/PricingModal.svelte';

	import { goto } from '$app/navigation';

	const pathname = $derived($page.url.pathname);

	// `$page.data` SSR'da ham mavjud; `$userStore` esa `$effect` bilan to'ladi va
	// hydration'gacha bo'sh — shu sabab "Login" tugmasi chaqnab ketardi. Do'konni
	// SSR'da to'ldirib bo'lmaydi: modul darajasidagi writable serverda so'rovlar
	// o'rtasida umumiy bo'lib, sessiyani oqizib yuborardi.
	const user = $derived($page.data.user ?? $userStore.user);
	const isPremium = $derived($page.data.isPremium ?? $userStore.isPremium);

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
			goto(`/auth`);
			const newUrl = new URL($page.url);
			newUrl.searchParams.delete('login');
			window.history.replaceState({}, '', newUrl.toString());
		}
	});

	interface NavItem {
		href: string;
		label: string;
		short: string;
		icon: string;
		requiresAuth?: boolean;
		premiumBadge?: boolean;
	}

	const navItems: NavItem[] = [
		{ href: '/dashboard', label: 'My Results', short: 'Results', icon: 'chart', requiresAuth: true },
		{ href: '/test', label: 'Take Test', short: 'Test', icon: 'flask' },
		{ href: '/studio', label: 'AI Studio', short: 'Studio', icon: 'sparkle', premiumBadge: true },
		{ href: '/gallery', label: 'Gallery', short: 'Gallery', icon: 'book', requiresAuth: true, premiumBadge: true },
		{ href: '/pricing', label: 'Pricing', short: 'Plans', icon: 'star' }
	];

	function isActive(href: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}

	function handleNavClick(e: MouseEvent, item: NavItem) {
		if (item.requiresAuth && !user) {
			e.preventDefault();
			goto(`/auth?next=${encodeURIComponent(item.href)}`);
		}
	}

	const displayName = $derived(
		user?.user_metadata?.full_name ??
			user?.user_metadata?.name ??
			user?.email?.split('@')[0] ??
			'User'
	);

	const initials = $derived(
		(displayName as string)
			.split(' ')
			.map((w: string) => w[0])
			.join('')
			.toUpperCase()
			.slice(0, 2)
	);
</script>

{#snippet navIcon(icon: string)}
	{#if icon === 'home'}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
			<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
		</svg>
	{:else if icon === 'flask'}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
			<path d="M9 3h6"/><path d="M10 3v7L5 17.5A2 2 0 0 0 6.7 21h10.6a2 2 0 0 0 1.7-3.5L14 10V3"/>
		</svg>
	{:else if icon === 'chart'}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
			<path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-5"/>
		</svg>
	{:else if icon === 'sparkle'}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
			<path d="M12 3l1.8 5.6L20 10.5l-6.2 1.9L12 18l-1.8-5.6L4 10.5l6.2-1.9z"/>
			<path d="M20 14l.6 1.8 1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6z"/>
		</svg>
	{:else if icon === 'star'}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
			<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26"/>
		</svg>
	{:else if icon === 'book'}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
			<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/>
			<path d="M6 6h10M6 10h10"/>
		</svg>
	{/if}
{/snippet}

<!-- ─── DESKTOP SIDEBAR ─── -->
<aside class="hidden md:flex fixed top-0 left-0 bottom-0 w-[260px] flex-col z-40 sidebar-bg">
	<!-- Logo -->
	<div class="px-6 h-16 flex items-center shrink-0 border-b border-white/[0.04]">
		<a href="/" class="flex items-center gap-1.5 transition-opacity hover:opacity-80">
			<span class="text-purple-400 text-sm opacity-70">✦</span>
			<span class="text-lg font-['Playfair_Display'] font-bold tracking-wide">
				<span class="text-purple-400">K</span><span class="text-white/90">-Chemistry</span>
			</span>
		</a>
	</div>

	<!-- Navigation -->
	<nav class="flex-1 px-3 pt-4 pb-2 space-y-0.5 overflow-y-auto scrollbar-hide">
		{#each navItems as item}
			<a
				href={item.href}
				onclick={(e) => handleNavClick(e, item)}
				class="nav-item"
				class:active={isActive(item.href)}
				aria-current={isActive(item.href) ? 'page' : undefined}
			>
				{#if isActive(item.href)}<div class="active-bar"></div>{/if}
				<div class="nav-icon">{@render navIcon(item.icon)}</div>
				<span class="flex-1 text-sm font-medium">{item.label}</span>
				{#if item.premiumBadge && !isPremium}
					<span class="pro-badge">PRO</span>
				{/if}
			</a>
		{/each}
	</nav>

	<!-- Bottom Section -->
	<div class="px-3 pb-4 pt-2 shrink-0 space-y-3 border-t border-white/[0.04]">
		<!-- Upgrade Card -->
		{#if user && !isPremium}
			<div class="upgrade-card">
				<div class="flex items-center gap-2 mb-2">
					<span class="text-purple-400 text-xs">✦</span>
					<span class="text-white text-xs font-bold">Go Cosmic</span>
				</div>
				<p class="text-white/40 text-[10px] leading-relaxed mb-3">Unlock AI Studio & deep cosmic insights</p>
				<button onclick={() => (showPricingModal = true)} class="cursor-pointer w-full py-2 rounded-lg text-[11px] font-bold text-white transition-all hover:brightness-110 active:scale-95" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
					Upgrade
				</button>
			</div>
		{/if}

		<!-- User Profile Card -->
		{#if user}
			<div class="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
				<div class="flex items-center gap-2.5 min-w-0">
					<div class="relative w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 border bg-white/5 {isPremium ? 'border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.2)]' : 'border-white/10'}">
						{initials}
						{#if isPremium}
							<span class="absolute -top-0.5 -right-0.5 text-[8px] text-purple-400">✦</span>
						{/if}
					</div>
					<div class="min-w-0">
						<p class="text-white text-xs font-bold truncate tracking-wide">{displayName}</p>
						<p class="text-[9px] font-semibold mt-0.5 {isPremium ? 'text-purple-400' : 'text-white/30'}">
							{isPremium ? 'Cosmic Member' : 'Free Plan'}
						</p>
					</div>
				</div>
				
				<form method="POST" action="/auth/logout" class="flex shrink-0">
					<button type="submit" aria-label="Sign Out" class="cursor-pointer p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-all">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
					</button>
				</form>
			</div>
		{:else}
			<a href="/auth" class="cursor-pointer w-full py-2 rounded-xl text-xs font-bold text-white transition-all hover:brightness-110 active:scale-95 flex items-center justify-center" style="background: linear-gradient(135deg, #7c3aed, #a855f7);">
				Sign In
			</a>
		{/if}

		<!-- Huquqiy havolalar: ilova yuz rasmlarini saqlaydi, shuning uchun
		     Privacy Policy har sahifadan yetib boradigan bo'lishi kerak -->
		<nav class="flex items-center justify-center gap-2 pt-1 text-[9px]">
			<a href="/privacy" class="text-white/25 hover:text-white/60 transition-colors">Privacy</a>
			<span class="text-white/10">·</span>
			<a href="/terms" class="text-white/25 hover:text-white/60 transition-colors">Terms</a>
		</nav>
	</div>
</aside>

<!-- ─── MOBILE BOTTOM BAR ─── -->
<nav class="flex md:hidden fixed bottom-0 left-0 right-0 z-40 mobile-bar">
	{#each navItems as item}
		<a
			href={item.href}
			onclick={(e) => handleNavClick(e, item)}
			class="mobile-item"
			class:active={isActive(item.href)}
		>
			<div class="mobile-icon">{@render navIcon(item.icon)}</div>
			<span class="mobile-label">{item.short}</span>
			{#if isActive(item.href)}<div class="mobile-dot"></div>{/if}
		</a>
	{/each}
</nav>

<!-- Modals -->
<PricingModal bind:open={showPricingModal} onclose={() => (showPricingModal = false)} oncheckout={initiateCheckout} />

<style>
	.sidebar-bg {
		background: #09090f;
		border-right: 1px solid rgba(255, 255, 255, 0.06);
	}

	.nav-item {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 14px;
		border-radius: 12px;
		color: rgba(255, 255, 255, 0.38);
		transition: all 0.2s ease;
		text-decoration: none;
	}
	.nav-item:hover {
		color: rgba(255, 255, 255, 0.75);
		background: rgba(255, 255, 255, 0.04);
	}
	.nav-item.active {
		color: white;
		background: rgba(168, 85, 247, 0.1);
	}

	.active-bar {
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 3px;
		height: 20px;
		border-radius: 0 3px 3px 0;
		background: #a855f7;
		box-shadow: 0 0 8px rgba(168, 85, 247, 0.5);
	}

	.nav-icon {
		width: 20px;
		height: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.pro-badge {
		font-size: 9px;
		font-weight: 700;
		letter-spacing: 0.1em;
		padding: 2px 6px;
		border-radius: 6px;
		background: rgba(168, 85, 247, 0.15);
		color: #a855f7;
		border: 1px solid rgba(168, 85, 247, 0.25);
	}

	.upgrade-card {
		padding: 14px;
		border-radius: 14px;
		background: linear-gradient(135deg, rgba(168, 85, 247, 0.08), rgba(236, 72, 153, 0.06));
		border: 1px solid rgba(168, 85, 247, 0.15);
	}

	/* Mobile bottom bar */
	.mobile-bar {
		background: rgba(8, 8, 12, 0.92);
		backdrop-filter: blur(20px);
		-webkit-backdrop-filter: blur(20px);
		border-top: 1px solid rgba(255, 255, 255, 0.06);
		padding-bottom: max(8px, env(safe-area-inset-bottom));
	}
	.mobile-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		padding: 10px 4px 6px;
		color: rgba(255, 255, 255, 0.35);
		text-decoration: none;
		position: relative;
		transition: color 0.2s ease;
	}
	.mobile-item.active {
		color: #a855f7;
	}
	.mobile-icon {
		width: 20px;
		height: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.mobile-label {
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.02em;
	}
	.mobile-dot {
		position: absolute;
		bottom: max(4px, env(safe-area-inset-bottom));
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: #a855f7;
		box-shadow: 0 0 6px rgba(168, 85, 247, 0.6);
	}

	.scrollbar-hide::-webkit-scrollbar { display: none; }
	.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>
