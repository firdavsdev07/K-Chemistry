<script lang="ts">
	import { enhance } from '$app/forms';
	import StarField from '$lib/components/StarField.svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';

	interface Props {
		form: {
			success?: boolean;
			error?: string;
		} | null;
	}

	let { form }: Props = $props();

	let password = $state('');
	let confirmPassword = $state('');
	let loading = $state(false);
	let error = $state('');

	function handleSubmit(e: Event) {
		if (password !== confirmPassword) {
			e.preventDefault();
			error = "Passwords do not match.";
			return;
		}
		loading = true;
		error = '';
	}
</script>

<main class="relative min-h-dvh overflow-hidden text-white flex items-center justify-center p-6">
	<!-- Fixed Stars Background -->
	<div class="fixed inset-0 pointer-events-none" style="z-index:1" aria-hidden="true">
		<StarField />
	</div>

	<!-- Ambient Floating Glows -->
	<div class="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
		<div class="absolute w-[600px] h-[600px] rounded-full opacity-[0.2] mix-blend-screen animate-pulse"
			style="top:-10%; left:-10%; background:radial-gradient(circle, #a855f7 0%, #6366f1 50%, transparent 70%); filter:blur(110px);"></div>
		<div class="absolute w-[500px] h-[500px] rounded-full opacity-[0.15]"
			style="bottom:-10%; right:-10%; background:radial-gradient(circle, #ec4899 0%, #f43f5e 50%, transparent 70%); filter:blur(100px);"></div>
	</div>

	<AudioPlayer />

	<div class="relative z-10 w-full max-w-md p-6 rounded-2xl bg-[#09090f]/90 border border-purple-500/20 backdrop-blur-xl text-center space-y-6 shadow-2xl">
		<!-- Star/Orbit Icon -->
		<div class="relative flex items-center justify-center mx-auto w-14 h-14 rounded-full bg-purple-500/10 border border-purple-500/30 shadow-inner">
			<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="url(#cosmicResetIcon)" stroke-width="2" class="animate-pulse">
				<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
				<defs>
					<linearGradient id="cosmicResetIcon" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" stop-color="#a855f7" />
						<stop offset="100%" stop-color="#ec4899" />
					</linearGradient>
				</defs>
			</svg>
			<span class="absolute top-1 right-2 text-pink-400 text-xs animate-ping">✦</span>
		</div>

		<!-- Title & Subtitle -->
		<div class="space-y-2">
			<h2 class="text-2xl font-bold tracking-tight text-white font-['Playfair_Display']">
				Calibrate Password
			</h2>
			<p class="text-white/50 text-xs leading-relaxed max-w-sm mx-auto">
				Establish your new secure access credentials to reconnect with the cosmic matrix.
			</p>
		</div>

		<!-- Status Messages -->
		{#if error || (form && form.error)}
			<div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-left flex items-start gap-2.5 animate-fadeIn">
				<svg class="shrink-0 text-rose-400 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
					<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
				</svg>
				<span>{error || form?.error}</span>
			</div>
		{/if}

		{#if form && form.success}
			<div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs space-y-4 animate-fadeIn">
				<div class="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">✓</div>
				<p>Your password has been successfully calibrated.</p>
				<a href="/" class="cursor-pointer inline-block py-2.5 px-6 rounded-xl bg-white text-black hover:bg-white/90 text-xs font-bold transition-all active:scale-[0.98]">
					Go to Homepage
				</a>
			</div>
		{:else}
			<!-- Reset Password Form -->
			<form method="POST" use:enhance class="space-y-4 text-left">
				<div class="space-y-1.5">
					<label for="new-password" class="text-[9px] font-bold uppercase tracking-widest text-white/40">New Password</label>
					<input
						id="new-password"
						name="password"
						type="password"
						placeholder="••••••••"
						bind:value={password}
						required
						class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
					/>
				</div>

				<div class="space-y-1.5">
					<label for="confirm-password" class="text-[9px] font-bold uppercase tracking-widest text-white/40">Confirm New Password</label>
					<input
						id="confirm-password"
						type="password"
						placeholder="••••••••"
						bind:value={confirmPassword}
						required
						class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
					/>
				</div>

				<button
					type="submit"
					disabled={loading}
					onclick={handleSubmit}
					class="cursor-pointer w-full py-3 px-4 rounded-xl text-white font-bold text-xs hover:scale-[1.02] active:scale-100 transition-transform shadow-[0_0_20px_rgba(168,85,247,0.3)] flex items-center justify-center gap-2"
					style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
				>
					{#if loading}
						<span class="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
						<span>Calibrating...</span>
					{:else}
						<span>Calibrate Password ✦</span>
					{/if}
				</button>
			</form>
		{/if}

		<!-- Footer -->
		<p class="text-[9px] text-white/30 tracking-wider">
			Secured connection via Cosmic Security System.
		</p>
	</div>
</main>

<style>
	@keyframes fadeIn {
		from { opacity: 0; transform: translateY(4px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-fadeIn {
		animation: fadeIn 0.25s ease-out forwards;
	}
</style>
