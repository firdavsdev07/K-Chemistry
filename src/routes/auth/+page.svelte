<script lang="ts">
	import { page } from '$app/stores';
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
	import StarField from '$lib/components/StarField.svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';

	// Auth States: 'login' | 'register' | 'forgot' | 'success'
	let mode = $state<'login' | 'register' | 'forgot' | 'success'>('login');
	let loading = $state(false);
	let error = $state('');
	let successMessage = $state('');

	// Form Inputs
	let email = $state('');
	let password = $state('');
	let fullName = $state('');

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
			error = err.message;
			loading = false;
		}
	}

	async function handleEmailAuth(e: Event) {
		e.preventDefault();
		loading = true;
		error = '';
		successMessage = '';

		const supabase = await getClient();
		if (!supabase) {
			error = 'Connection configuration issue.';
			loading = false;
			return;
		}

		if (mode === 'login') {
			const { error: err } = await supabase.auth.signInWithPassword({
				email,
				password
			});
			if (err) {
				error = err.message;
				loading = false;
			} else {
				goto(nextUrl);
			}
		} else if (mode === 'register') {
			const { error: err } = await supabase.auth.signUp({
				email,
				password,
				options: {
					data: {
						full_name: fullName
					},
					emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextUrl)}`
				}
			});
			if (err) {
				error = err.message;
				loading = false;
			} else {
				mode = 'success';
				successMessage = 'A celestial verification link has been transmitted. Please check your inbox.';
				loading = false;
			}
		} else if (mode === 'forgot') {
			const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
				redirectTo: `${window.location.origin}/auth/reset-password`
			});
			if (err) {
				error = err.message;
				loading = false;
			} else {
				mode = 'success';
				successMessage = 'Stellar password reset instructions have been successfully dispatched.';
				loading = false;
			}
		}
	}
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

	<!-- Auth Page Main Box: Dual-Column Glassmorphism -->
	<div class="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-[#06060a]/80 border border-purple-500/20 backdrop-blur-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] min-h-[580px] md:min-h-[620px]">
		
		<!-- Left Branding & Cosmic Visuals Column -->
		<div class="lg:col-span-5 relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#120732] via-[#080314] to-[#030107] border-r border-white/5 overflow-hidden">
			<!-- Glowing neon backdrops inside banner -->
			<div class="absolute -top-12 -left-12 w-52 h-52 bg-purple-600/20 blur-[60px] rounded-full pointer-events-none"></div>
			<div class="absolute bottom-0 right-0 w-48 h-48 bg-pink-600/15 blur-[50px] rounded-full pointer-events-none"></div>

			<!-- Brand Logo -->
			<div class="space-y-2 relative z-10 text-left">
				<a href="/" class="flex items-center gap-2 opacity-95 hover:opacity-100 transition-opacity">
					<span class="text-purple-400 text-lg">✦</span>
					<span class="text-base font-['Playfair_Display'] font-bold tracking-wide">
						<span class="text-purple-400">K</span><span class="text-white/90">-Chemistry</span>
					</span>
				</a>
			</div>

			<!-- Center Text Information -->
			<div class="space-y-6 my-auto relative z-10 text-left">
				<div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10px] font-bold tracking-wider uppercase">
					✦ Stellar Connection
				</div>
				<h3 class="text-3xl font-['Playfair_Display'] font-light leading-snug text-white/95">
					Your orbit in the <span class="italic text-purple-400 font-normal font-['Playfair_Display']">stars</span> is waiting.
				</h3>
				<p class="text-xs text-white/45 leading-relaxed">
					Unlock compatibility scores, generate custom AI duo photocards, and track your connection history.
				</p>
			</div>

			<!-- Footer Code -->
			<div class="text-[10px] text-white/25 tracking-widest font-mono relative z-10 text-left">
				SYS.LOC: CALIBRATED_2026
			</div>
		</div>

		<!-- Right Action Auth Form Column -->
		<div class="lg:col-span-7 p-8 md:p-12 lg:p-16 flex flex-col justify-between space-y-8 relative bg-[#07070c]/98">
			<!-- Form Header -->
			<div class="space-y-2 text-left">
				<h2 class="text-2xl font-bold tracking-tight text-white font-['Playfair_Display'] animate-fadeIn">
					{#if mode === 'login'}
						Welcome Back Bias
					{:else if mode === 'register'}
						Begin Your Orbit
					{:else if mode === 'forgot'}
						Recall Affinity
					{:else}
						Stellar Transmission
					{/if}
				</h2>
				<p class="text-white/50 text-xs leading-relaxed">
					{#if mode === 'login'}
						Sign in to sync your compatibility test scores and passes.
					{:else if mode === 'register'}
						Create a cosmic profile to save your photocard generations.
					{:else if mode === 'forgot'}
						Enter your email to request a secure password recovery transmission.
					{:else}
						A verification link has been successfully dispatched.
					{/if}
				</p>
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

			{#if mode === 'success'}
				<div class="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-center space-y-4 my-auto animate-fadeIn">
					<div class="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400 text-lg">✓</div>
					<p class="text-xs leading-relaxed">{successMessage}</p>
					<button onclick={() => mode = 'login'} class="cursor-pointer text-[10px] uppercase font-bold text-white tracking-widest hover:underline pt-2 block mx-auto">Go to Sign In</button>
				</div>
			{:else}
				<!-- Auth Form Fields -->
				<form onsubmit={handleEmailAuth} class="space-y-4 text-left">
					{#if mode === 'register'}
						<div class="space-y-1.5 animate-fadeIn">
							<label for="reg-name" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Full Name</label>
							<input
								id="reg-name"
								type="text"
								placeholder="Your Name"
								bind:value={fullName}
								required
								class="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
							/>
						</div>
					{/if}

					<div class="space-y-1.5">
						<label for="auth-email" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Email Address</label>
						<input
							id="auth-email"
							type="email"
							placeholder="your@email.com"
							bind:value={email}
							required
							class="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
						/>
					</div>

					{#if mode !== 'forgot'}
						<div class="space-y-1.5 animate-fadeIn">
							<div class="flex justify-between items-center">
								<label for="auth-password" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Password</label>
								{#if mode === 'login'}
									<button type="button" onclick={() => mode = 'forgot'} class="cursor-pointer text-[10px] font-bold text-purple-400 hover:underline">Forgot Password?</button>
								{/if}
							</div>
							<input
								id="auth-password"
								type="password"
								placeholder="••••••••"
								bind:value={password}
								required
								class="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
							/>
						</div>
					{/if}

					<button
						type="submit"
						disabled={loading}
						class="cursor-pointer w-full py-4 px-4 rounded-xl text-white font-bold text-sm hover:scale-[1.01] active:scale-100 transition-transform shadow-[0_0_20px_rgba(168,85,247,0.3)] flex items-center justify-center gap-2 mt-2"
						style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
					>
						{#if loading}
							<span class="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
							<span>Processing...</span>
						{:else}
							<span>
								{#if mode === 'login'}
									Sign In ✦
								{:else if mode === 'register'}
									Sign Up ✦
								{:else}
									Recover Password ✦
								{/if}
							</span>
						{/if}
					</button>
				</form>

				<!-- Divider -->
				{#if mode !== 'forgot'}
					<div class="relative flex py-1 items-center">
						<div class="flex-grow border-t border-white/5"></div>
						<span class="flex-shrink mx-3 text-[10px] font-bold uppercase tracking-widest text-white/20">or</span>
						<div class="flex-grow border-t border-white/5"></div>
					</div>

					<!-- OAuth Google -->
					<button 
						onclick={signInWithGoogle} 
						disabled={loading} 
						class="group cursor-pointer relative w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-xl bg-white text-black hover:bg-white/95 transition-all duration-300 text-sm font-bold active:scale-[0.98] disabled:opacity-50"
					>
						<svg width="18" height="18" viewBox="0 0 24 24" class="group-hover:scale-110 transition-transform duration-300">
							<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
							<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
							<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
							<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
						</svg>
						<span>Continue with Google</span>
					</button>
				{/if}

				<!-- Mode Swapping -->
				<div class="text-xs text-white/40 pt-1 text-center">
					{#if mode === 'login'}
						Don't have an account? 
						<button onclick={() => mode = 'register'} class="cursor-pointer text-purple-400 font-bold hover:underline ml-1">Sign Up</button>
					{:else if mode === 'register'}
						Already have an account? 
						<button onclick={() => mode = 'login'} class="cursor-pointer text-purple-400 font-bold hover:underline ml-1">Sign In</button>
					{:else}
						Remember credentials? 
						<button onclick={() => mode = 'login'} class="cursor-pointer text-purple-400 font-bold hover:underline ml-1">Sign In</button>
					{/if}
				</div>
			{/if}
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
