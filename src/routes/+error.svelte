<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} — K-Chemistry</title>
</svelte:head>

<div class="min-h-dvh flex items-center justify-center px-4 bg-[var(--bg-primary)]">
	<div class="text-center max-w-sm mx-auto fade-in">
		<div
			class="w-20 h-20 rounded-2xl glass flex items-center justify-center mx-auto mb-6"
			style="background: rgba(168,85,247,0.08); border-color: rgba(168,85,247,0.2)"
		>
			{#if page.status === 404}
				<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="rgba(168,85,247,0.7)" stroke-width="1.5">
					<circle cx="11" cy="11" r="8" stroke-linecap="round" stroke-linejoin="round"/>
					<path d="m21 21-4.35-4.35" stroke-linecap="round" stroke-linejoin="round"/>
					<path d="M8 11h6M11 8v6" stroke-linecap="round" stroke-linejoin="round"/>
				</svg>
			{:else}
				<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="rgba(168,85,247,0.7)" stroke-width="1.5">
					<path d="M12 9v4M12 17h.01" stroke-linecap="round" stroke-linejoin="round"/>
					<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke-linecap="round" stroke-linejoin="round"/>
				</svg>
			{/if}
		</div>

		<p class="text-6xl font-bold font-['Playfair_Display'] mb-3" style="color: rgba(168,85,247,0.6)">
			{page.status}
		</p>

		<h1 class="text-xl font-semibold text-white mb-2">
			{#if page.status === 404}
				Page not found
			{:else if page.status === 503}
				Service unavailable
			{:else}
				Something went wrong
			{/if}
		</h1>

		<p class="text-white/40 text-sm mb-8 leading-relaxed">
			{#if page.status === 404}
				This result doesn't exist or was removed.
			{:else}
				{page.error?.message ?? 'An unexpected error occurred. Please try again.'}
			{/if}
		</p>

		<div class="flex flex-col sm:flex-row gap-3 justify-center">
			<a href="/test"
				class="cursor-pointer px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all active:scale-95"
				style="background: linear-gradient(135deg, #7c3aed, #a855f7)"
			>
				Take a test
			</a>
			<a href="/"
				class="cursor-pointer px-6 py-3 rounded-xl text-white/60 hover:text-white text-sm transition-colors glass"
			>
				Go home
			</a>
		</div>
	</div>
</div>
