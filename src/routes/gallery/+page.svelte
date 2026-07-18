<script lang="ts">
	import StarField from '$lib/components/StarField.svelte';
	import HoloCard from '$lib/components/HoloCard.svelte';
	import { invalidateAll } from '$app/navigation';

	interface AICard {
		url: string;
		created_at: string;
		name: string;
	}

	interface Props {
		data: {
			aiCards: AICard[];
		};
	}

	let { data }: Props = $props();
	const aiCards = $derived(data.aiCards);

	let deletingName = $state<string | null>(null);
	let sortBy = $state<'newest' | 'oldest'>('newest');

	const sortedCards = $derived.by(() => {
		const list = [...aiCards];
		if (sortBy === 'oldest') {
			list.reverse();
		}
		return list;
	});

	async function deleteCard(fileName: string) {
		deletingName = fileName;
		try {
			const res = await fetch('/api/delete-ai-card', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ fileName })
			});
			if (res.ok) {
				await invalidateAll();
			} else {
				alert('Failed to delete card.');
			}
		} catch {
			alert('Something went wrong.');
		} finally {
			deletingName = null;
		}
	}

	function formatDate(dateStr: string) {
		return new Date(dateStr).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	function downloadCard(url: string, name: string) {
		const a = document.createElement('a');
		a.href = url;
		a.download = `k-chemistry-${name}`;
		a.target = '_blank';
		a.click();
	}
</script>

<svelte:head>
	<title>Cosmic Gallery — K-Chemistry</title>
</svelte:head>

<div class="relative min-h-dvh text-white font-sans overflow-x-hidden pb-20">
	<!-- Background Space Aesthetics -->
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
		<div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.15] bg-purple-600/10 blur-[120px]"></div>
	</div>

	<!-- Top Header -->
	<div class="w-full max-w-6xl mx-auto px-6 pt-8 pb-6 border-b border-white/5 flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-white font-['Playfair_Display']">Cosmic Gallery</h1>
			<p class="text-white/40 text-xs mt-0.5">Your personal collection of generated K-Pop AI Duo cards.</p>
		</div>
		<a href="/studio" class="cursor-pointer px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition-colors shadow-[0_0_15px_rgba(168,85,247,0.3)]">
			+ Generate New Card
		</a>
	</div>

	<!-- Filter / Sort Toolbar -->
	{#if aiCards.length > 0}
		<div class="w-full max-w-6xl mx-auto px-6 pt-6 flex justify-end items-center gap-4 fade-in">
			<div class="flex items-center gap-2">
				<span class="text-[10px] font-bold uppercase tracking-wider text-white/40">Sort By</span>
				<select 
					bind:value={sortBy}
					class="bg-white/5 border border-white/10 rounded-lg text-xs font-semibold px-3 py-1.5 text-white focus:outline-none focus:border-purple-500/50"
				>
					<option value="newest" class="bg-[#0c0c12]">Newest First</option>
					<option value="oldest" class="bg-[#0c0c12]">Oldest First</option>
				</select>
			</div>
		</div>
	{/if}

	<!-- Gallery Grid -->
	<div class="w-full max-w-6xl mx-auto px-6 py-8 fade-in">
		{#if aiCards.length === 0}
			<!-- Empty State -->
			<div class="w-full py-28 flex flex-col items-center justify-center text-center bg-white/[0.01] border border-white/5 rounded-3xl p-6">
				<div class="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mb-4 mx-auto">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
				</div>
				<h3 class="text-lg font-bold text-white mb-2">Your gallery is empty</h3>
				<p class="text-white/40 text-xs max-w-sm leading-relaxed mb-6">
					You haven't generated any AI Duo trading cards yet. Head over to the studio to merge your portrait with your bias!
				</p>
				<a href="/studio" class="cursor-pointer px-5 py-2.5 bg-white text-black font-bold text-xs rounded-xl hover:bg-white/90 transition-transform active:scale-95 shadow-lg">
					Open AI Studio
				</a>
			</div>
		{:else}
			<!-- Cards Grid (Larger sizes) -->
			<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
				{#each sortedCards as card}
					<HoloCard 
						url={card.url} 
						date={formatDate(card.created_at)}
						onDownload={() => downloadCard(card.url, card.name)}
						onDelete={() => deleteCard(card.name)}
						deleting={deletingName === card.name}
					/>
				{/each}
			</div>
		{/if}
	</div>
</div>
