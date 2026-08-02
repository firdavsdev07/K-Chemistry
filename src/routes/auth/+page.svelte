<script lang="ts">
	import { page } from '$app/stores';
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
	import StarField from '$lib/components/StarField.svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';

	let loading = $state(true);
	let error = $state('');

	async function getClient() {
		if (!browser) return null;
		if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_ANON_KEY) return null;
		const { createBrowserClient } = await import('@supabase/ssr');
		return createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);
	}

	const nextUrl = $derived($page.url.searchParams.get('next') || '/dashboard');

	async function signInWithGoogle() {
		loading = true;
		error = '';
		const supabase = await getClient();
		if (!supabase) {
			error = 'Supabase client configuration error.';
			loading = false;
			return;
		}
		
		const { error: err } = await supabase.auth.signInWithOAuth({
			provider: 'google',
			options: {
				redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`
			}
		});

		if (err) {
			error = err.message || JSON.stringify(err) || 'Supabase authentication error';
			loading = false;
		}
	}

	onMount(() => {
		// Automatically trigger Google Sign-In on mount
		signInWithGoogle();
	});
</script>

<main class="relative min-h-dvh overflow-hidden text-white flex items-center justify-center p-4 md:p-8">
	<!-- Fixed Stars Background -->
	<div class="fixed inset-0 pointer-events-none" style="z-index:1" aria-hidden="true">
		<StarField />
	</div>

	<!-- Ambient Floating Glows -->
	<div class="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
		<div class="absolute w-[800px] h-[800px] rounded-full opacity-[0.25] mix-blend-screen animate-pulse"
			style="top:-20%; left:-10%; background:radial-gradient(circle, #a855f7 0%, #6366f1 50%, transparent 70%); filter:blur(110px);"></div>
		<div class="absolute w-[700px] h-[700px] rounded-full opacity-[0.2]"
			style="bottom:-10%; right:-10%; background:radial-gradient(circle, #ec4899 0%, #f43f5e 50%, transparent 70%); filter:blur(100px);"></div>
	</div>

	<AudioPlayer />

	<div class="relative z-10 w-full max-w-md p-8 md:p-10 rounded-3xl bg-[#06060a]/80 border border-purple-500/20 backdrop-blur-2xl text-center space-y-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
		<!-- Brand Header -->
		<div class="space-y-3">
			<div class="flex items-center justify-center gap-2 opacity-95">
				<span class="text-purple-400 text-lg">✦</span>
				<span class="text-lg font-['Playfair_Display'] font-bold tracking-wide">
					<span class="text-purple-400">K</span><span class="text-white/90">-Chemistry</span>
				</span>
			</div>
			<p class="text-[10px] text-white/30 tracking-widest uppercase font-mono">Cosmic Compatibility & AI Studio</p>
		</div>

		<!-- Status Info -->
		<div class="space-y-4">
			{#if loading}
				<div class="relative w-16 h-16 mx-auto flex items-center justify-center">
					<div class="absolute inset-0 border-2 border-purple-500/20 rounded-full"></div>
					<div class="absolute inset-0 border-2 border-t-purple-500 rounded-full animate-spin"></div>
					<span class="text-[10px] font-bold text-purple-400 uppercase tracking-widest animate-pulse">✦</span>
				</div>
				<div class="space-y-1">
					<h3 class="text-lg font-semibold text-white">Connecting Orbit...</h3>
					<p class="text-xs text-white/50 max-w-xs mx-auto leading-relaxed">
						Redirecting you to Google Sign-In. Please wait a moment.
					</p>
				</div>
			{:else}
				<div class="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center mx-auto text-purple-400">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
					</svg>
				</div>
				<div class="space-y-1">
					<h3 class="text-lg font-semibold text-white">Sign In Required</h3>
					<p class="text-xs text-white/50 max-w-xs mx-auto leading-relaxed">
						Click the button below to continue with Google and secure your orbit.
					</p>
				</div>
			{/if}
		</div>

		<!-- Error Alert banner -->
		{#if error}
			<div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-left flex items-start gap-2.5 animate-fadeIn">
				<svg class="shrink-0 text-rose-400 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
					<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
				</svg>
				<span>{error}</span>
			</div>
		{/if}

		<!-- Single Action Button -->
		<div class="pt-2">
			<button 
				onclick={signInWithGoogle} 
				disabled={loading} 
				class="group cursor-pointer relative w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-xl bg-white text-black hover:bg-white/95 transition-all duration-300 text-sm font-bold active:scale-[0.98] disabled:opacity-75 shadow-[0_0_30px_rgba(255,255,255,0.08)]"
			>
				<svg width="18" height="18" viewBox="0 0 24 24" class="group-hover:scale-110 transition-transform duration-300">
					<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
					<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
					<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
					<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
				</svg>
				<span>Continue with Google</span>
			</button>
		</div>
	</div>
</main>

<style>
	@keyframes fadeIn {
		from { opacity: 0; transform: translateY(4px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-fadeIn {
		animation: fadeIn 0.22s ease-out forwards;
	}
</style>
