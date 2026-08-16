<script lang="ts">
	import StarField from '$lib/components/StarField.svelte';
	import type { Idol } from '$lib/types/idol';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { invalidateAll } from '$app/navigation';
	import { planLabel } from '$lib/utils/plan';

	interface Test {
		id: string;
		score: number;
		created_at: string;
		idols: {
			name: string;
			group_name: string;
			color: string;
			color_rgb: string;
		};
	}

	interface Profile {
		name: string | null;
		is_premium: boolean;
		premium_until: string | null;
		ai_credits: number;
		plan_tier: string;
	}

	interface Props {
		data: {
			profile: Profile | null;
			tests: Test[];
			idols: Idol[];
		};
	}

	let { data }: Props = $props();

	const profile = $derived(data.profile);
	const tests = $derived(data.tests);

	// LS brauzerni to'lovdan ~2s keyin qaytaradi, kredit yozadigan webhook esa
	// ~30s kechikadi — oradagi vaqtda eski balans ko'rinmasin uchun kutish holati.
	let activating = $state(false);
	let activationTimedOut = $state(false);

	const planIsActive = $derived((profile?.plan_tier ?? 'free') !== 'free');
	// Tarif nomlari layout ma'lumotida (`tiers`) — admin panelda o'zgartirilsa
	// nishon ham o'zgaradi.
	const membershipLabel = $derived(planLabel(profile?.plan_tier, $page.data.tiers));

	onMount(() => {
		if ($page.url.searchParams.get('checkout') !== 'success') return;
		if (planIsActive) return;

		activating = true;
		let stopped = false;
		const deadline = Date.now() + 120_000;

		(async () => {
			while (!stopped && Date.now() < deadline) {
				await new Promise((r) => setTimeout(r, 2500));
				if (stopped) return;
				await invalidateAll();
				if (planIsActive) break;
			}
			if (stopped) return;
			activating = false;
			// Ikki daqiqada kelmasa webhook'da muammo bor — foydalanuvchi jimgina qolmasin.
			if (!planIsActive) activationTimedOut = true;
		})();

		return () => {
			stopped = true;
		};
	});

	const avgScore = $derived(
		tests.length
			? Math.round(tests.reduce((s, t) => s + (t.score ?? 0), 0) / tests.length)
			: 0
	);

	const bestTest = $derived(
		tests.reduce((best, t) => (!best || t.score > best.score ? t : best), null as Test | null)
	);

	const bestIdolName = $derived(bestTest?.idols?.name?.split('(')[0]?.trim() ?? 'None');
	const displayName = $derived(profile?.name ?? 'Explorer');
	const initials = $derived(
		displayName
			.split(' ')
			.map((w) => w[0])
			.join('')
			.toUpperCase()
			.slice(0, 2)
	);

	function formatDate(dateStr: string) {
		return new Date(dateStr).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Dashboard — K-Chemistry</title>
</svelte:head>

<div class="relative min-h-dvh text-white font-sans overflow-x-hidden pb-20">
	<!-- Background Space Aesthetics -->
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
		<div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.15] bg-purple-600/10 blur-[120px]"></div>
	</div>

	<div class="w-full max-w-6xl mx-auto px-6 py-8 md:py-12 space-y-10 fade-in">
		
		<!-- Welcome Header -->
		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
			<div>
				<h1 class="text-3xl font-bold tracking-tight text-white font-['Playfair_Display']">
					Welcome back, {displayName}
				</h1>
				<p class="text-ink-3 text-xs mt-1">Review your cosmic connections and chemistry insights.</p>
			</div>
			<div class="flex items-center gap-3">
				<a href="/test" class="cursor-pointer px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors shadow-[0_0_15px_rgba(168,85,247,0.3)]">
					+ Take New Test
				</a>
				{#if profile?.is_premium}
					<a href="/studio" class="cursor-pointer px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:brightness-110 text-white font-bold text-xs transition-transform hover:scale-[1.02] shadow-[0_0_15px_rgba(236,72,153,0.3)]">
						AI Studio
					</a>
				{/if}
			</div>
		</div>

		<!-- To'lovdan keyingi faollashtirish holati -->
		{#if activating}
			<div class="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-3">
				<svg class="animate-spin shrink-0 mt-0.5" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.5">
					<path d="M21 12a9 9 0 1 1-6.219-8.56" stroke-linecap="round" />
				</svg>
				<div>
					<p class="text-amber-300 text-xs font-bold tracking-wide">Payment received — activating your plan…</p>
					<p class="text-amber-200/50 text-[10px] mt-0.5">
						Your Starlight Coins usually land within a minute. This page updates by itself — no need to refresh.
					</p>
				</div>
			</div>
		{:else if activationTimedOut}
			<div class="mb-6 flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/[0.07] px-4 py-3">
				<svg class="shrink-0 mt-0.5" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.5">
					<circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
				</svg>
				<div>
					<p class="text-red-300 text-xs font-bold tracking-wide">This is taking longer than usual</p>
					<p class="text-red-200/50 text-[10px] mt-0.5">
						Your payment went through, but the plan has not activated yet. Nothing is lost — please
						<a href="/#contact" class="underline hover:text-red-200">contact us</a> and we will sort it out.
					</p>
				</div>
			</div>
		{/if}

		<!-- Top Grid: Profile & Stats -->
		<div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
			
			<!-- Profile Card (lg:col-span-4) -->
			<div class="lg:col-span-4 bg-white/[0.02] border border-white/10 rounded-xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
				<div class="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/10 blur-[80px] rounded-full"></div>
				
				<div class="w-full flex flex-col items-center relative z-10 py-6">
					<!-- Avatar initials -->
					<div class="relative w-20 h-20 mb-4 rounded-full overflow-hidden border flex items-center justify-center bg-white/5 shadow-md {profile?.is_premium ? 'border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.25)]' : 'border-white/10'}">
						<span class="text-white font-bold text-lg tracking-wide">{initials}</span>
					</div>

					<h2 class="text-lg font-bold text-white tracking-wide">{displayName}</h2>
					<!-- Bu ham qotib yozilgan "Cosmic Plan" edi — Pro Fan yoki VIP Galaxy
					     sotib olgan foydalanuvchiga ham shu ko'rinardi. -->
					<p class="eyebrow mt-1.5">{profile?.is_premium ? membershipLabel : 'Starlight Plan'}</p>
					{#if profile}
						<div class="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-1 mt-3 text-amber-400 font-mono font-bold text-xs select-none shadow-sm">
							<svg width="12" height="12" viewBox="0 0 24 24" class="animate-pulse">
								<circle cx="12" cy="12" r="10" fill="url(#coinGradDash)" stroke="#f59e0b" stroke-width="1.5"/>
								<path d="M12 7v10M9 9h6M9 15h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
								<defs>
									<radialGradient id="coinGradDash" cx="50%" cy="50%" r="50%">
										<stop offset="0%" stop-color="#fbbf24"/>
										<stop offset="100%" stop-color="#d97706"/>
									</radialGradient>
								</defs>
							</svg>
							<span>{profile.ai_credits ?? 0} Coins</span>
						</div>
					{/if}

					<div class="w-full h-px bg-white/5 my-6"></div>

					<!-- Plan Status Details -->
					{#if profile?.is_premium}
						<div class="w-full py-3 rounded-xl bg-purple-500/5 border border-purple-500/20 text-purple-300 text-xs font-bold tracking-wide flex items-center justify-center gap-2">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
							{membershipLabel}
						</div>
					{:else}
						<div class="w-full p-4 rounded-xl bg-white/[0.01] border border-white/5 flex flex-col items-center">
							<span class="text-ink-3 text-xs mb-3">Free Star Account</span>
							<a href="/pricing" class="cursor-pointer w-full py-2.5 rounded-xl text-center text-xs font-bold text-white transition-all hover:brightness-110 active:scale-[0.99] shadow-md" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
								Upgrade to Cosmic
							</a>
						</div>
					{/if}
				</div>
			</div>

			<!-- Stats Cards (lg:col-span-8) -->
			<div class="lg:col-span-8 grid grid-cols-2 gap-4">
				<div class="bg-white/[0.02] border border-white/5 rounded-xl p-6 flex flex-col justify-between">
					<p class="text-ink-3 text-xs font-bold uppercase tracking-wider">Total Connections</p>
					<div>
						<p class="text-4xl font-bold text-white mt-4">{tests.length}</p>
						<p class="text-ink-3 text-[10px] mt-1">Tests completed</p>
					</div>
				</div>
				
				<div class="bg-white/[0.02] border border-white/5 rounded-xl p-6 flex flex-col justify-between">
					<p class="text-purple-400/60 text-xs font-bold uppercase tracking-wider">Average Match</p>
					<div>
						<p class="text-4xl font-bold text-purple-400 mt-4">{avgScore}%</p>
						<p class="text-ink-3 text-[10px] mt-1">Overall compatibility</p>
					</div>
				</div>

				<div class="bg-white/[0.02] border border-white/5 rounded-xl p-6 flex flex-col justify-between">
					<p class="text-pink-400/60 text-xs font-bold uppercase tracking-wider">Highest Match</p>
					<div>
						<p class="text-4xl font-bold text-pink-400 mt-4">{bestTest?.score ?? 0}%</p>
						<p class="text-ink-3 text-[10px] mt-1">Peak connection</p>
					</div>
				</div>

				<div class="bg-white/[0.02] border border-white/5 rounded-xl p-6 flex flex-col justify-between">
					<p class="text-blue-400/60 text-xs font-bold uppercase tracking-wider">Best Match Bias</p>
					<div>
						<p class="text-xl sm:text-2xl font-bold text-blue-400 mt-4 truncate">{bestIdolName}</p>
						<p class="text-ink-3 text-[10px] mt-1">Highest sync rating</p>
					</div>
				</div>
			</div>

		</div>

		<!-- Test History Section -->
		<div class="space-y-6">
			<h3 class="text-xl font-bold text-white tracking-wide font-['Playfair_Display']">Your Cosmic History</h3>
			
			{#if tests.length === 0}
				<div class="w-full py-16 flex flex-col items-center justify-center text-center bg-white/[0.01] border border-white/5 rounded-xl p-6">
					<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="text-ink-4 mb-4"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
					<p class="text-ink-3 text-sm">You haven't run any chemistry tests yet.</p>
					<a href="/test" class="cursor-pointer mt-4 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs transition-colors border border-white/10">
						Start First Test
					</a>
				</div>
			{:else}
				<!-- Clean Connection Cards Grid -->
				<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
					{#each tests as test}
						<a 
							href="/result/{test.id}" 
							class="group relative block bg-black/40 border border-white/5 hover:border-white/20 rounded-xl p-5 transition-all duration-300 cursor-pointer overflow-hidden shadow-md hover:shadow-xl"
						>
							<!-- Glow background matching the idol's theme color -->
							<div class="absolute -top-12 -right-12 w-28 h-28 blur-[30px] opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300 rounded-full" style="background-color: {test.idols.color}"></div>
							
							<!-- Card Layout -->
							<div class="flex justify-between items-start mb-5">
								<div>
									<h4 class="text-base font-bold text-white group-hover:text-purple-300 transition-colors tracking-wide">
										{test.idols.name.startsWith(test.idols.group_name) ? test.idols.name.slice(test.idols.group_name.length).trim().split('(')[0].trim() : test.idols.name.split('(')[0].trim()}
									</h4>
									<p class="text-[10px] text-ink-3 font-semibold uppercase tracking-wider mt-0.5">{test.idols.group_name === '(G)I-DLE' ? 'G-Idle' : test.idols.group_name}</p>
								</div>
								
								<div class="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center font-bold text-sm bg-black/30 shadow-sm" style="color: {test.idols.color}; border-color: {test.idols.color}33">
									{test.score}%
								</div>
							</div>

							<!-- Connection Details and Date -->
							<div class="flex items-center justify-between border-t border-white/5 pt-4">
								<span class="text-xs text-ink-3 group-hover:text-white transition-colors flex items-center gap-1">
									View Insights
									<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
								</span>
								
								<span class="text-[9px] text-ink-3 font-medium">
									{formatDate(test.created_at)}
								</span>
							</div>
						</a>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
