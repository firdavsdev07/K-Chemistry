<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { createBrowserClient, isBrowser } from '@supabase/ssr';
	import { invalidate } from '$app/navigation';
	import {
		PUBLIC_SUPABASE_URL,
		PUBLIC_SUPABASE_ANON_KEY,
		PUBLIC_APP_URL
	} from '$env/static/public';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import { userStore } from '$lib/stores/user';
	import { page } from '$app/stores';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import { hasEnteredPortal, enteredByGesture } from '$lib/stores/portal';

	let progress = $state(0);
	let progressComplete = $state(false);

	function enterCosmos() {
		// Klik = brauzer uchun haqiqiy foydalanuvchi harakati, ovozni yoqishga ruxsat.
		enteredByGesture.set(true);
		hasEnteredPortal.set(true);
	}

	interface Props {
		data: {
			session: import('@supabase/supabase-js').Session | null;
			user: import('@supabase/supabase-js').User | null;
			isPremium: boolean;
		};
		children?: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();

	const hasSupabase = Boolean(PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_ANON_KEY);

	const supabase = hasSupabase
		? createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
				global: { fetch },
				cookies: {
					getAll() {
						if (!isBrowser()) return [];
						return document.cookie.split(';').map((c) => {
							const [name, ...rest] = c.trim().split('=');
							return { name, value: rest.join('=') };
						});
					},
					setAll(cookies) {
						if (!isBrowser()) return;
						for (const { name, value, options } of cookies) {
							let str = `${name}=${value}; path=${options?.path ?? '/'}`;
							if (options?.maxAge != null) str += `; max-age=${options.maxAge}`;
							if (options?.expires)        str += `; expires=${options.expires instanceof Date ? options.expires.toUTCString() : new Date(options.expires).toUTCString()}`;
							if (options?.domain)         str += `; domain=${options.domain}`;
							if (options?.secure)         str += `; secure`;
							if (options?.sameSite)       str += `; samesite=${options.sameSite}`;
							document.cookie = str;
						}
					}
				}
			})
		: null;

	$effect(() => {
		if (!supabase) return;
		const { data: authData } = supabase.auth.onAuthStateChange((_, session) => {
			if (session?.expires_at !== data.session?.expires_at) {
				invalidate('supabase:auth');
			}
		});
		return () => authData.subscription.unsubscribe();
	});

	$effect(() => {
		userStore.set({
			user: data.user,
			session: data.session,
			isPremium: data.isPremium,
			loading: false
		});
	});

	$effect(() => {
		// Anonim test ni login qilgan userga bog'lash
		if (!data.user) return;
		const pendingId = typeof localStorage !== 'undefined' ? localStorage.getItem('pending_test_id') : null;
		if (!pendingId) return;

		fetch('/api/claim-test', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ testId: pendingId })
		}).finally(() => {
			localStorage.removeItem('pending_test_id');
		});
	});

	const pathname = $derived($page.url.pathname);

	/**
	 * Oracle kirish ekrani FAQAT landing sahifasida.
	 *
	 * NEGA: avval u butun ilova ustiga chiqardi — jumladan `/result/[id]` ga
	 * ham. Ulashilgan natija havolasi mahsulotning asosiy viral kirish nuqtasi:
	 * do'sti yuborgan havolani ochgan begona odam avval soxta progress barni
	 * kutib, keyin tugma bosishi kerak edi. Aynan eng qimmatli lahzada
	 * ishqalanish. Endi natija darhol ko'rinadi; marosim landingda qoladi.
	 */
	const portalEligible = $derived(pathname === '/');
	const showPortal = $derived(portalEligible && !$hasEnteredPortal);

	onMount(() => {
		userStore.update((s) => ({ ...s, loading: false }));

		if (!portalEligible) {
			// Landingdan boshqa sahifaga to'g'ridan-to'g'ri kirgan odam marosimni
			// ko'rmaydi — lekin keyin landingga o'tsa ham qayta ushlanib qolmasin.
			hasEnteredPortal.set(true);
			return;
		}

		let hasEnteredValue = false;
		hasEnteredPortal.subscribe((v) => (hasEnteredValue = v))();
		if (hasEnteredValue) return;

		// Harakatni kamaytirish so'ralgan bo'lsa marosim o'tkazib yuboriladi.
		const reduceMotion =
			typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduceMotion) {
			hasEnteredPortal.set(true);
			return;
		}

		// Bir tekis, qisqa (~0.9s) to'lish. Avval tasodifiy qadamlar edi va
		// sakrab-sakrab borardi — "haqiqiy yuklanish" taassuroti bermasdi.
		const interval = setInterval(() => {
			progress = Math.min(100, progress + 9);
			if (progress >= 100) {
				progressComplete = true;
				clearInterval(interval);
			}
		}, 80);

		return () => clearInterval(interval);
	});

	// Ijtimoiy tarmoq meta ma'lumotlari BITTA joyda chiqariladi. Sahifa o'zining
	// `meta` obyektini load'dan qaytarsa (masalan /result/[id]), o'sha ishlatiladi;
	// aks holda umumiy zaxira. Teglarni ham layout, ham sahifa chiqarsa ular
	// ikki marta paydo bo'lardi va crawler'lar birinchisini — ya'ni umumiy
	// variantni — olib, natijaga xos rasmni e'tiborsiz qoldirardi.
	const meta = $derived({
		type: 'website',
		title: 'K-Chemistry — Your cosmic match with your K-pop bias',
		description:
			'Find out your compatibility with your favorite K-pop idol. AI-powered personality matching.',
		image: `${PUBLIC_APP_URL}/og-image.png`,
		// `pathname` ham $derived — zaxira obyekt oddiy const bo'lsa og:url
		// birinchi sahifada muzlab qolardi va client-side navigatsiyadan keyin
		// yangilanmasdi.
		url: `${PUBLIC_APP_URL}${pathname}`,
		...($page.data.meta ?? {})
	});

	// @vercel/analytics package.json da bor edi, lekin hech qayerda mount
	// qilinmagandi — o'lik dependency, hech narsani kuzatmasdi (P1-5).
	injectAnalytics();
</script>

<svelte:head>
	<meta name="description" content={meta.description} />

	<!--
		Open Graph (P1-1). Avval butun ilovada birorta ham og:* tegi yo'q edi —
		natija havolasi Telegram / Instagram DM / KakaoTalk / Twitter'ga
		tashlanganda quruq matn bo'lib ko'rinardi va butun viral halqa uzilardi.
	-->
	<meta property="og:site_name" content="K-Chemistry" />
	<meta property="og:type" content={meta.type} />
	<meta property="og:title" content={meta.title} />
	<meta property="og:description" content={meta.description} />
	<meta property="og:image" content={meta.image} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={meta.title} />
	<meta property="og:url" content={meta.url} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={meta.title} />
	<meta name="twitter:description" content={meta.description} />
	<meta name="twitter:image" content={meta.image} />
</svelte:head>

{#if showPortal}
	<div
		class="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-space text-white select-none overflow-hidden"
		role="dialog"
		aria-modal="true"
		aria-label="K-Chemistry — enter the oracle"
	>
		<!-- Floating stars backdrop -->
		<div class="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.06)_0%,transparent_75%)] pointer-events-none"></div>

		<!-- Solar System Orbit -->
		<div class="relative w-64 h-64 mb-12 flex items-center justify-center">
			<!-- Rotating outer ring -->
			<div class="absolute inset-0 rounded-full border border-dashed border-white/10 animate-spin" style="animation-duration: 25s"></div>
			<!-- Rotating middle ring -->
			<div class="absolute inset-8 rounded-full border border-white/5 animate-spin" style="animation-duration: 15s; animation-direction: reverse"></div>
			<!-- Glowing inner circle -->
			<div class="absolute inset-16 rounded-full bg-gradient-to-tr from-purple-600/10 via-pink-500/10 to-transparent border border-white/10 blur-[8px] animate-pulse"></div>
			
			<!-- Glowing core particle -->
			<div class="relative flex flex-col items-center justify-center text-center">
				<span class="text-4xl text-purple-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)] animate-pulse">✦</span>
			</div>
		</div>

		<!-- Title & Progress -->
		<div class="text-center max-w-sm space-y-6 z-10 px-6">
			<div class="space-y-2">
				<h1 class="font-serif text-3xl md:text-4xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-300 to-white">
					K-CHEMISTRY
				</h1>
				<p class="text-[11px] font-mono tracking-[0.2em] text-cosmic uppercase">
					Cosmic compatibility oracle
				</p>
			</div>

			{#if !progressComplete}
				<!-- Progress bar -->
				<div class="space-y-2.5" role="status" aria-live="polite">
					<div class="w-48 h-[3px] bg-white/8 rounded-full overflow-hidden mx-auto relative">
						<div class="h-full bg-gradient-to-r from-cosmic-deep to-flare transition-all duration-150" style="width: {progress}%"></div>
					</div>
					<div class="text-[11px] font-mono text-ink-3 tracking-[0.2em]">
						ALIGNING THE STARS
					</div>
				</div>
			{:else}
				<!-- Enter Button with premium glowing transitions -->
				<div class="fade-in pt-2">
					<button
						onclick={enterCosmos}
						class="cursor-pointer mx-auto min-h-[52px] px-9 py-3.5 rounded-full bg-white text-black font-bold text-[13px] uppercase tracking-[0.16em] transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_25px_rgba(255,255,255,0.25)] hover:shadow-[0_0_35px_rgba(168,85,247,0.4)] flex items-center justify-center gap-2.5 border border-white/10"
					>
						Enter The Oracle
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
					</button>
				</div>
			{/if}
		</div>
	</div>
{/if}

<!-- Marosim faqat landingda ekran ustini yopadi; qolgan sahifalar (ayniqsa
     ulashilgan `/result/[id]`) hech qanday pardasiz, darhol ko'rinadi. -->
<div class="transition-opacity duration-700 {showPortal ? 'opacity-0 pointer-events-none' : 'opacity-100'}">
	{#if pathname === '/' || pathname.startsWith('/admin') || pathname.startsWith('/auth')}
		{#if children}
			{@render children()}
		{/if}
	{:else}
		<div class="min-h-dvh bg-space text-white">
			<Sidebar />
			<main class="md:pl-[260px] pb-24 md:pb-0 min-h-dvh w-full flex flex-col relative z-10">
				{#if children}
					{@render children()}
				{/if}
			</main>
		</div>
	{/if}
</div>
