<script lang="ts">
	import { enhance } from '$app/forms';
	import StarField from '$lib/components/StarField.svelte';
	import AdminLogin from '$lib/components/admin/AdminLogin.svelte';
	import OverviewTab from '$lib/components/admin/OverviewTab.svelte';
	import PricingTab from '$lib/components/admin/PricingTab.svelte';
	import SubscribersTab from '$lib/components/admin/SubscribersTab.svelte';
	import PaymentsTab from '$lib/components/admin/PaymentsTab.svelte';

	interface PricingTier {
		id: string;
		name: string;
		price: number;
		credits: number;
		badge: string;
	}

	interface DiscountConfig {
		code: string;
		percentage: number;
		expires_at: string;
		max_uses?: number | null;
		uses_count?: number;
		enabled: boolean;
	}

	interface AdminConfig {
		ai_generation_enabled: boolean;
		pricing_tiers: PricingTier[];
		active_discount: {
			cosmic: DiscountConfig;
			supernova: DiscountConfig;
			galaxy: DiscountConfig;
		};
	}

	interface AdminUser {
		id: string;
		name: string;
		email: string;
		is_premium: boolean;
		ai_credits: number;
		plan_tier: string;
		created_at: string;
	}

	interface AdminPayment {
		id: string;
		user_name: string;
		order_id: string | null;
		paddle_transaction_id: string | null;
		paddle_subscription_id: string | null;
		lemon_squeezy_id: string | null;
		status: string;
		amount: number | null;
		currency: string;
		created_at: string;
	}

	interface Props {
		data: {
			isAuthenticated: boolean;
			config: AdminConfig | null;
			users: AdminUser[];
			payments: AdminPayment[];
		};
		form: {
			success?: boolean;
			error?: string;
			giftedTo?: string;
			newBalance?: number;
		} | null;
	}

	let { data, form }: Props = $props();

	const isAuthenticated = $derived(data.isAuthenticated);
	const config = $derived(data.config);
	const users = $derived(data.users ?? []);
	const payments = $derived(data.payments ?? []);

	// Navigation Tab
	let activeTab = $state<'dashboard' | 'pricing' | 'users' | 'payments'>('dashboard');

	let adminState = $state({
		cosmicPrice: 3.99,
		cosmicCredits: 250,
		supernovaPrice: 7.99,
		supernovaCredits: 750,
		galaxyPrice: 14.99,
		galaxyCredits: 2000,

		cosmicDiscountCode: 'COSMIC20',
		cosmicDiscountPercentage: 20,
		cosmicDiscountExpires: '',
		cosmicDiscountMaxUses: '' as string | number,
		cosmicDiscountEnabled: false,
		cosmicDiscountUsesCount: 0,

		supernovaDiscountCode: 'SUPER30',
		supernovaDiscountPercentage: 30,
		supernovaDiscountExpires: '',
		supernovaDiscountMaxUses: '' as string | number,
		supernovaDiscountEnabled: false,
		supernovaDiscountUsesCount: 0,

		galaxyDiscountCode: 'GALAXY50',
		galaxyDiscountPercentage: 50,
		galaxyDiscountExpires: '',
		galaxyDiscountMaxUses: '' as string | number,
		galaxyDiscountEnabled: false,
		galaxyDiscountUsesCount: 0,

		aiGenerationEnabled: true
	});

	// Sync state when config changes from server-side load function
	$effect(() => {
		if (config) {
			adminState.cosmicPrice = config.pricing_tiers?.find(t => t.id === 'cosmic')?.price ?? 3.99;
			adminState.cosmicCredits = config.pricing_tiers?.find(t => t.id === 'cosmic')?.credits ?? 250;
			adminState.supernovaPrice = config.pricing_tiers?.find(t => t.id === 'supernova')?.price ?? 7.99;
			adminState.supernovaCredits = config.pricing_tiers?.find(t => t.id === 'supernova')?.credits ?? 750;
			adminState.galaxyPrice = config.pricing_tiers?.find(t => t.id === 'galaxy')?.price ?? 14.99;
			adminState.galaxyCredits = config.pricing_tiers?.find(t => t.id === 'galaxy')?.credits ?? 2000;

			adminState.cosmicDiscountCode = config.active_discount?.cosmic?.code ?? 'COSMIC20';
			adminState.cosmicDiscountPercentage = config.active_discount?.cosmic?.percentage ?? 20;
			adminState.cosmicDiscountExpires = config.active_discount?.cosmic?.expires_at ? new Date(config.active_discount.cosmic.expires_at).toISOString().slice(0, 16) : '';
			adminState.cosmicDiscountMaxUses = config.active_discount?.cosmic?.max_uses ?? '';
			adminState.cosmicDiscountEnabled = config.active_discount?.cosmic?.enabled ?? false;
			adminState.cosmicDiscountUsesCount = config.active_discount?.cosmic?.uses_count ?? 0;

			adminState.supernovaDiscountCode = config.active_discount?.supernova?.code ?? 'SUPER30';
			adminState.supernovaDiscountPercentage = config.active_discount?.supernova?.percentage ?? 30;
			adminState.supernovaDiscountExpires = config.active_discount?.supernova?.expires_at ? new Date(config.active_discount.supernova.expires_at).toISOString().slice(0, 16) : '';
			adminState.supernovaDiscountMaxUses = config.active_discount?.supernova?.max_uses ?? '';
			adminState.supernovaDiscountEnabled = config.active_discount?.supernova?.enabled ?? false;
			adminState.supernovaDiscountUsesCount = config.active_discount?.supernova?.uses_count ?? 0;

			adminState.galaxyDiscountCode = config.active_discount?.galaxy?.code ?? 'GALAXY50';
			adminState.galaxyDiscountPercentage = config.active_discount?.galaxy?.percentage ?? 50;
			adminState.galaxyDiscountExpires = config.active_discount?.galaxy?.expires_at ? new Date(config.active_discount.galaxy.expires_at).toISOString().slice(0, 16) : '';
			adminState.galaxyDiscountMaxUses = config.active_discount?.galaxy?.max_uses ?? '';
			adminState.galaxyDiscountEnabled = config.active_discount?.galaxy?.enabled ?? false;
			adminState.galaxyDiscountUsesCount = config.active_discount?.galaxy?.uses_count ?? 0;

			adminState.aiGenerationEnabled = config.ai_generation_enabled ?? true;
		}
	});

	// Status messages
	let successMsg = $state('');
	let errorMsg = $state('');

	$effect(() => {
		if (form) {
			if (form.success) {
				if (form.giftedTo) {
					successMsg = `Gifting complete. User ${form.giftedTo} credits set to ${form.newBalance}.`;
				} else {
					successMsg = 'Configuration saved.';
				}
				errorMsg = '';
				setTimeout(() => successMsg = '', 4000);
			} else if (form.error) {
				errorMsg = form.error;
				successMsg = '';
				setTimeout(() => errorMsg = '', 4000);
			}
		}
	});

	// Quick stats
	const totalUsers = $derived(users.length);
	const totalPremium = $derived(users.filter(u => u.is_premium).length);
	const totalRevenue = $derived(
		payments
			.filter(p => p.status === 'paid' || p.status === 'completed' || p.status === 'active')
			.reduce((acc, curr) => acc + (curr.amount ?? 0), 0)
	);
</script>

<svelte:head>
	<title>Admin Dashboard — K-Chemistry</title>
</svelte:head>

<div class="min-h-screen text-slate-100 font-sans flex bg-[#030307] relative overflow-hidden">
	
	<!-- Background Space Matrix -->
	<div class="fixed inset-0 pointer-events-none -z-10">
		<StarField />
		<div class="absolute -top-40 left-1/4 w-[600px] h-[600px] rounded-full opacity-[0.12] bg-purple-600/30 blur-[130px]"></div>
		<div class="absolute -bottom-40 right-1/4 w-[600px] h-[600px] rounded-full opacity-[0.1] bg-pink-600/20 blur-[130px]"></div>
	</div>

	{#if !isAuthenticated}
		<!-- LOGIN SCREEN (Centered Panel) -->
		<AdminLogin {errorMsg} />
	{:else}
		<!-- SIDEBAR NAVIGATION PANEL -->
		<aside class="hidden md:flex w-64 bg-[#07070e]/80 border-r border-white/5 flex-col justify-between shrink-0 relative z-20 backdrop-blur-xl">
			<div class="p-6 space-y-8">
				<!-- Brand Header -->
				<div class="flex items-center gap-2.5">
					<div class="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-xs font-bold shadow-md shadow-purple-500/20">K</div>
					<div class="space-y-0.5">
						<h1 class="text-sm font-bold tracking-tight">Chemistry</h1>
						<p class="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold">Admin System</p>
					</div>
				</div>

				<!-- Navigation link nodes -->
				<nav class="space-y-1">
					<button 
						onclick={() => activeTab = 'dashboard'}
						class="w-full h-10 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-3 {activeTab === 'dashboard' ? 'bg-white/10 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'}"
					>
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>
						Overview Dashboard
					</button>
					<button 
						onclick={() => activeTab = 'pricing'}
						class="w-full h-10 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-3 {activeTab === 'pricing' ? 'bg-white/10 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'}"
					>
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="2" y1="12" x2="22" y2="12"/></svg>
						Pricing & Settings
					</button>
					<button 
						onclick={() => activeTab = 'users'}
						class="w-full h-10 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-3 {activeTab === 'users' ? 'bg-white/10 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'}"
					>
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
						Subscribers List
					</button>
					<button 
						onclick={() => activeTab = 'payments'}
						class="w-full h-10 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-3 {activeTab === 'payments' ? 'bg-white/10 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'}"
					>
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
						Payments History
					</button>
				</nav>
			</div>

			<!-- Exit / Sign out footer action -->
			<div class="p-6 border-t border-white/5">
				<form action="?/logout" method="POST" use:enhance>
					<button type="submit" class="cursor-pointer w-full h-10 px-4 rounded-xl text-left text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all flex items-center gap-3">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
						Sign Out
					</button>
				</form>
			</div>
		</aside>

		<!-- MAIN CONTAINER INTERFACE -->
		<div class="flex-1 flex flex-col min-w-0 relative z-10">
			
			<!-- Top Navbar HUD -->
			<header class="h-16 border-b border-white/5 px-6 md:px-10 flex items-center justify-between shrink-0 bg-[#030307]/40 backdrop-blur-md">
				<div class="flex items-center gap-4">
					<!-- Mobile menu headers -->
					<div class="flex items-center gap-2 md:hidden">
						<span class="text-purple-400 font-bold">✦</span>
						<h1 class="text-xs font-bold uppercase tracking-wider font-mono">Chemistry Admin</h1>
					</div>
					<h2 class="hidden md:block text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
						System configuration portal
					</h2>
				</div>

				<div class="flex items-center gap-4">
					<!-- Notification Alert Banner -->
					{#if successMsg}
						<span class="text-xs text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg animate-pulse">
							{successMsg}
						</span>
					{/if}
					{#if errorMsg}
						<span class="text-xs text-red-400 font-medium bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
							{errorMsg}
						</span>
					{/if}
				</div>
			</header>

			<!-- Mobile navigation tab bar -->
			<nav class="md:hidden flex h-12 bg-[#07070e] border-b border-white/5 px-4 items-center justify-around shrink-0 text-slate-400 text-[10px] font-bold">
				<button onclick={() => activeTab = 'dashboard'} class="{activeTab === 'dashboard' ? 'text-purple-400' : ''}">Overview</button>
				<button onclick={() => activeTab = 'pricing'} class="{activeTab === 'pricing' ? 'text-purple-400' : ''}">Pricing</button>
				<button onclick={() => activeTab = 'users'} class="{activeTab === 'users' ? 'text-purple-400' : ''}">Subscribers</button>
				<button onclick={() => activeTab = 'payments'} class="{activeTab === 'payments' ? 'text-purple-400' : ''}">Payments</button>
			</nav>

			<!-- Scrollable layout body -->
			<main class="flex-1 p-6 md:p-10 overflow-y-auto space-y-8">
				
				{#if activeTab === 'dashboard'}
					<!-- 1. ANALYTICAL METRICS DASHBOARD -->
					<OverviewTab {adminState} {totalUsers} {totalPremium} {totalRevenue} />
				{:else if activeTab === 'pricing'}
					<!-- 2. PRICING PASS LEVELS & DISCOUNTS EDIT TAB -->
					<PricingTab {adminState} />
				{:else if activeTab === 'users'}
					<!-- 3. SUBSCRIBERS DIRECTORY -->
					<SubscribersTab {users} {form} />
				{:else if activeTab === 'payments'}
					<!-- 4. PAYMENTS AUDIT HISTORY -->
					<PaymentsTab {payments} />
				{/if}

			</main>
		</div>
	{/if}
</div>
