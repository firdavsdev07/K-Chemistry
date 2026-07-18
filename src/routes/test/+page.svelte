<script lang="ts">
	import type { Idol } from '$lib/stores/test';
	import TestForm from '$lib/components/TestForm.svelte';
	import StarField from '$lib/components/StarField.svelte';

	interface Props {
		data: { idols: Idol[] };
	}

	let { data }: Props = $props();
</script>

<svelte:head>
	<title>K-Chemistry — Take the Test</title>
</svelte:head>

<div class="relative min-h-dvh overflow-hidden flex flex-col">

	<!-- Optimized Background matching global theme -->
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden" aria-hidden="true">
		<StarField />
		<div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.15] bg-purple-600/10 blur-[120px]"></div>
	</div>

	<!-- Main Content Area -->
	<div class="relative z-10 flex flex-col w-full max-w-6xl mx-auto justify-center px-6 py-12 min-h-dvh">
		<!-- Form Panel -->
		<div class="w-full fade-in">
			<TestForm idols={data.idols} />
			
			<div class="text-left mt-8 max-w-xl">
				<a href="/" class="cursor-pointer inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm font-medium">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
						<path d="M19 12H5M12 19l-7-7 7-7"/>
					</svg>
					Back Home
				</a>
			</div>
		</div>
	</div>
</div>
