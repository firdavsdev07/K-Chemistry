<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { createBrowserClient, isBrowser } from '@supabase/ssr';
	import { invalidate } from '$app/navigation';
	import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
	import { userStore } from '$lib/stores/user';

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
</script>

<svelte:head>
	<meta
		name="description"
		content="Find out your compatibility with your favorite K-pop idol. AI-powered personality matching."
	/>
</svelte:head>

{#if children}
	{@render children()}
{/if}
