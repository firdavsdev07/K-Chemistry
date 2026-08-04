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

	onMount(() => {
		userStore.update((s) => ({ ...s, loading: false }));
	});

	const pathname = $derived($page.url.pathname);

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

{#if pathname === '/' || pathname.startsWith('/admin') || pathname.startsWith('/auth')}
	{#if children}
		{@render children()}
	{/if}
{:else}
	<div class="min-h-dvh bg-[#050507] text-white">
		<Sidebar />
		<main class="md:pl-[260px] pb-24 md:pb-0 min-h-dvh w-full flex flex-col relative z-10">
			{#if children}
				{@render children()}
			{/if}
		</main>
	</div>
{/if}
