<script lang="ts">
	import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
	import { page } from '$app/state';
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';

	let loading = $state(false);
	let error = $state('');
	let successMsg = $state('');
	let hashError = $state('');

	const next = $derived(new URLSearchParams(page.url.search).get('next') ?? '/dashboard');
	// Error can arrive as ?error= (query) OR #error_description= (hash fragment from OAuth)
	const callbackError = $derived(
		new URLSearchParams(page.url.search).get('error') ?? hashError
	);

	onMount(() => {
		const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
		hashError = params.get('error_description') ?? params.get('error') ?? '';
	});

	async function getClient() {
		if (!browser) return null;
		if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_ANON_KEY) return null;
		const { createBrowserClient } = await import('@supabase/ssr');
		return createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);
	}

	async function signInWithGoogle() {
		loading = true;
		error = '';
		const supabase = await getClient();
		if (!supabase) {
			error = 'Supabase not configured.';
			loading = false;
			return;
		}
		const { error: err } = await supabase.auth.signInWithOAuth({
			provider: 'google',
			options: {
				redirectTo: `${window.location.origin}/auth/callback?next=${next}`
			}
		});
		if (err) {
			error = err.message;
			loading = false;
		}
	}

	async function signInWithApple() {
		loading = true;
		error = '';
		const supabase = await getClient();
		if (!supabase) {
			error = 'Supabase not configured.';
			loading = false;
			return;
		}
		const { error: err } = await supabase.auth.signInWithOAuth({
			provider: 'apple',
			options: {
				redirectTo: `${window.location.origin}/auth/callback?next=${next}`
			}
		});
		if (err) {
			error = err.message;
			loading = false;
		}
	}

	async function signInWithEmail(e: Event) {
		e.preventDefault();
		const form = e.target as HTMLFormElement;
		const email = (form.elements.namedItem('email') as HTMLInputElement).value;

		loading = true;
		error = '';

		const supabase = await getClient();
		if (!supabase) {
			error = 'Supabase not configured.';
			loading = false;
			return;
		}

		const { error: err } = await supabase.auth.signInWithOtp({
			email,
			options: {
				emailRedirectTo: `${window.location.origin}/auth/callback?next=${next}`
			}
		});

		loading = false;
		if (err) {
			error = err.message;
		} else {
			successMsg = 'Check your email for the magic link!';
		}
	}
</script>

<svelte:head>
	<title>Sign In — K-Chemistry</title>
</svelte:head>

<div class="min-h-dvh flex items-center justify-center px-4 bg-[var(--bg-primary)]">
	<div class="w-full max-w-sm">
		<a href="/" class="flex items-center justify-center mb-8">
			<h1 class="text-2xl font-['Playfair_Display'] text-white">K-Chemistry</h1>
		</a>

		<div class="glass rounded-2xl p-8">
			<h2 class="text-xl text-white font-semibold mb-2 text-center">Welcome back</h2>
			<p class="text-white/40 text-sm text-center mb-8">Sign in to access your full analysis</p>

			{#if successMsg}
				<div class="glass rounded-xl p-4 border border-green-500/30 mb-4">
					<p class="text-green-400 text-sm text-center">{successMsg}</p>
				</div>
			{:else}
				<button
					onclick={signInWithGoogle}
					disabled={loading}
					class="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-white transition-all disabled:opacity-40 mb-3"
				>
					<svg width="18" height="18" viewBox="0 0 24 24">
						<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
						<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
						<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
						<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
					</svg>
					Continue with Google
				</button>

				<button
					onclick={signInWithApple}
					disabled={loading}
					class="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-white transition-all disabled:opacity-40 mb-4"
				>
					<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
						<path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
					</svg>
					Continue with Apple
				</button>

				<div class="relative my-5">
					<div class="absolute inset-0 flex items-center">
						<div class="w-full border-t border-white/8"></div>
					</div>
					<div class="relative text-center">
						<span class="px-3 text-white/25 text-xs bg-[rgba(15,15,15,1)]">or</span>
					</div>
				</div>

				<form onsubmit={signInWithEmail} class="space-y-4">
					<input
						type="email"
						name="email"
						placeholder="your@email.com"
						required
						class="w-full px-4 py-3 glass rounded-xl text-white placeholder:text-white/30 border border-white/8 focus:outline-none focus:border-purple-500 transition-colors"
					/>
					<button
						type="submit"
						disabled={loading}
						class="w-full py-3 rounded-xl text-white font-semibold transition-all disabled:opacity-40"
						style="background: linear-gradient(135deg, #7c3aed, #a855f7)"
					>
						{loading ? 'Sending...' : 'Send magic link'}
					</button>
				</form>

				{#if callbackError}
					<div class="glass rounded-xl p-3 border border-red-500/30 mt-4">
						<p class="text-red-400 text-sm text-center">{callbackError}</p>
					</div>
				{/if}

				{#if error}
					<p class="text-red-400 text-sm mt-4 text-center">{error}</p>
				{/if}
			{/if}
		</div>

		<p class="text-white/20 text-xs text-center mt-6">No spam. No password required.</p>
	</div>
</div>
