<script lang="ts">
	import { enhance } from '$app/forms';

	interface Props {
		errorMsg: string;
	}

	let { errorMsg }: Props = $props();
</script>

<div class="w-full flex items-center justify-center p-6">
	<div class="w-full max-w-md bg-[#0a0a14]/60 border border-white/10 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] backdrop-blur-xl space-y-6">
		<div class="text-center space-y-2">
			<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 p-0.5 flex items-center justify-center mx-auto shadow-md">
				<div class="w-full h-full bg-[#0a0a14] rounded-2xl flex items-center justify-center">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
				</div>
			</div>
			<h2 class="text-xl font-bold tracking-tight">Admin Portal</h2>
			<p class="text-xs text-slate-400">Provide credential keys to manage Svelte application database</p>
		</div>

		{#if errorMsg}
			<div class="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold text-center">
				{errorMsg}
			</div>
		{/if}

		<form action="?/login" method="POST" use:enhance class="space-y-4">
			<div class="space-y-1.5">
				<label for="username" class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Username</label>
				<input
					id="username"
					name="username"
					type="text"
					required
					placeholder="Username"
					class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all"
				/>
			</div>

			<div class="space-y-1.5">
				<label for="password" class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
				<input
					id="password"
					name="password"
					type="password"
					required
					placeholder="Password"
					class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all"
				/>
			</div>

			<button
				type="submit"
				class="cursor-pointer w-full h-11 rounded-xl text-white font-bold text-xs hover:scale-[1.01] transition-all duration-200 shadow-lg shadow-purple-900/20"
				style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
			>
				Authenticate
			</button>
		</form>
	</div>
</div>
