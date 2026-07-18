<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { userStore } from '$lib/stores/user';
	import StarField from '$lib/components/StarField.svelte';

	interface IdolData {
		id: string;
		name: string;
		group_name: string;
		color: string;
		color_rgb: string;
	}

	interface TestRow {
		id: string;
		score: number;
		created_at: string;
		idols: IdolData | null;
	}

	interface Profile {
		name: string | null;
		is_premium: boolean;
		photo_url: string | null;
	}

	interface Props {
		data: {
			profile: Profile | null;
			tests: TestRow[];
			photoSignedUrl: string | null;
			selectedTestId: string | null;
			idols: IdolData[];
		};
	}

	let { data }: Props = $props();

	const profile = $derived(data.profile);
	const tests = $derived(data.tests);
	const idols = $derived(data.idols ?? []);

	// Selection Mode: 'test' (from previous tests) or 'direct' (from list of K-Pop idols directly)
	let selectionMode = $state<'test' | 'direct'>('direct');

	$effect(() => {
		if (data.selectedTestId || tests.length > 0) {
			selectionMode = 'test';
		}
	});

	// Test Selection
	let selectedTestId = $state('');
	const selectedTest = $derived(tests.find(t => t.id === selectedTestId));

	$effect(() => {
		if (data.selectedTestId) {
			selectedTestId = data.selectedTestId;
		} else if (!selectedTestId && tests.length > 0) {
			selectedTestId = tests[0].id;
		}
	});

	// Direct Selection
	let selectedIdolId = $state('');
	const selectedDirectIdol = $derived(idols.find(i => i.id === selectedIdolId));

	$effect(() => {
		if (!selectedIdolId && idols.length > 0) {
			selectedIdolId = idols[0].id;
		}
	});

	// The derived target K-Pop idol used for card generation
	const targetIdol = $derived.by(() => {
		if (selectionMode === 'test') {
			return selectedTest?.idols ?? null;
		} else {
			return selectedDirectIdol ?? null;
		}
	});

	// Style selection with high-quality placeholder image examples
	const styles = [
		{ id: 'fantasy', label: 'Fantasy Duo', img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80', desc: 'Storybook 3D-cartoon style with a whimsical look' },
		{ id: 'anime', label: 'Anime Duo', img: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&auto=format&fit=crop&q=80', desc: 'Vivid Japanese 2D anime screenshot style' },
		{ id: 'webtoon', label: 'Webtoon Duo', img: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300&auto=format&fit=crop&q=80', desc: 'Romantic Korean manhwa webtoon digital art style' },
		{ id: 'concept_photo', label: 'Concept Photo', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&auto=format&fit=crop&q=80', desc: 'Dreamy Y2K aesthetic polaroid concept photo style' },
		{ id: 'cyberpunk', label: 'Cyberpunk Duo', img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=300&auto=format&fit=crop&q=80', desc: 'Playful futuristic cyberpunk with pastel-tech jacket' },
		{ id: 'chibi', label: 'Chibi Duo', img: 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=80', desc: 'Adorable Popmart-style 3D miniature toy figurine rendering' },
		{ id: 'dark_gothic', label: 'Dark Gothic', img: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80', desc: 'Vampiric elegance with black lace, velvet, and candles' },
		{ id: 'crayon_sketch', label: 'Cozy Crayon', img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=300&auto=format&fit=crop&q=80', desc: 'Warm colored-pencil crayon drawing on textured paper' },
		{ id: 'watercolor', label: 'Watercolor', img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=300&auto=format&fit=crop&q=80', desc: 'Dreamy watercolor splashes and soft pastel washes' },
		{ id: 'claymation', label: 'Claymation', img: 'https://images.unsplash.com/photo-1560942485-b2a11cc13456?w=300&auto=format&fit=crop&q=80', desc: 'Playful 3D clay-molded doll miniature rendering' }
	];
	let selectedStyle = $state('fantasy');

	// Image upload/generation states
	let photoUrl = $derived(data.photoSignedUrl);
	let uploading = $state(false);
	let photoError = $state('');
	let fileInput = $state<HTMLInputElement>();

	let generating = $state(false);
	let currentGeneratedUrl = $state<string | null>(null);
	let generationError = $state('');

	async function onPhotoChosen(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		photoError = '';
		uploading = true;
		try {
			const form = new FormData();
			form.append('photo', file);
			const res = await fetch('/api/upload-photo', { method: 'POST', body: form });
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				photoError = (body as { message?: string }).message ?? 'Upload failed';
				return;
			}
			await invalidateAll();
		} catch {
			photoError = 'Something went wrong. Please try again.';
		} finally {
			uploading = false;
			input.value = '';
		}
	}

	async function removePhoto() {
		uploading = true;
		try {
			await fetch('/api/upload-photo', { method: 'DELETE' });
			await invalidateAll();
		} finally {
			uploading = false;
		}
	}

	async function generateCard() {
		if (!targetIdol) {
			generationError = 'Please select a K-Pop idol first.';
			return;
		}
		if (!photoUrl) {
			generationError = 'Please upload your face portrait photo first.';
			return;
		}

		generating = true;
		generationError = '';
		currentGeneratedUrl = null;

		try {
			const res = await fetch('/api/generate-ai-card', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					stageName: targetIdol.name.split('(')[0].trim(),
					idolName: targetIdol.name,
					idolGroup: targetIdol.group_name,
					artStyle: selectedStyle
				})
			});

			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				generationError = (body as { error?: string }).error ?? 'Generation failed. Please try again.';
				return;
			}

			const body = await res.json();
			if (body.success && body.url) {
				currentGeneratedUrl = body.url;
				// Invalidate server data so the gallery list refreshes!
				await invalidateAll();
			} else {
				generationError = 'Failed to generate card.';
			}
		} catch {
			generationError = 'Connection failed. Please check your network and try again.';
		} finally {
			generating = false;
		}
	}

	async function initiateCheckout() {
		try {
			const res = await fetch('/api/checkout', { method: 'POST' });
			const { url } = await res.json();
			window.location.href = url;
		} catch {
			alert('Something went wrong. Please try again.');
		}
	}
</script>

<svelte:head>
	<title>AI Duo Studio — K-Chemistry</title>
</svelte:head>

<div class="relative min-h-dvh text-white font-sans overflow-x-hidden">
	<!-- Background Space Aesthetics -->
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
		<div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.15] bg-purple-600/10 blur-[120px]"></div>
	</div>

	<!-- Top Header -->
	<div class="w-full max-w-6xl mx-auto px-6 pt-8 pb-4 border-b border-white/5 flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-white font-['Playfair_Display']">AI Duo Studio</h1>
			<p class="text-white/40 text-xs mt-0.5">Generate customized trading cards featuring you and your bias.</p>
		</div>
		<a href="/dashboard" class="text-xs text-white/50 hover:text-white flex items-center gap-1 transition-colors">
			<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
			Back to Dashboard
		</a>
	</div>

	{#if profile && !profile.is_premium}
		<!-- Locked Screen Upgrade Prompt -->
		<div class="max-w-xl mx-auto px-6 py-20 text-center fade-in">
			<div class="w-20 h-20 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
				<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
			</div>
			
			<h2 class="text-3xl font-serif text-white mb-4">Unlock AI Photo Studio</h2>
			<p class="text-white/50 text-sm leading-relaxed mb-10">
				Get full Cosmic access to upload your portrait and use our Replicate InstantID pipeline to generate 4 high-resolution stylized Duo trading cards of you and your favorite bias together.
			</p>

			<div class="space-y-4">
				<button onclick={initiateCheckout} class="cursor-pointer w-full py-4 rounded-xl text-white font-bold text-sm hover:scale-[1.01] transition-transform shadow-[0_0_20px_rgba(168,85,247,0.4)]" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
					Upgrade to Cosmic — $3
				</button>
				<a href="/dashboard" class="block text-white/40 hover:text-white text-xs py-2 transition-colors">
					Return to Dashboard
				</a>
			</div>
		</div>
	{:else}
		<!-- Main Studio Interface -->
		<div class="w-full max-w-6xl mx-auto px-6 py-8 md:py-12 space-y-10 fade-in">
			
			<!-- Top Section: Controls & Output Canvas -->
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
				
				<!-- Left Column: Controls (lg:col-span-5) -->
				<div class="lg:col-span-5 space-y-6">
					<!-- Select Connection Mode & K-Pop Idol -->
					<div class="space-y-3">
						<span class="block text-xs font-bold uppercase tracking-wider text-white/50">1. Select K-Pop Idol</span>
						
						<!-- Selection Mode Tabs -->
						<div class="grid grid-cols-2 gap-2 p-1 bg-white/5 rounded-xl border border-white/10 h-12 items-center">
							<button
								onclick={() => selectionMode = 'test'}
								class="h-9 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all {selectionMode === 'test' ? 'bg-purple-600 text-white shadow-md' : 'text-white/40 hover:text-white/70'}"
							>
								From Test
							</button>
							<button
								onclick={() => selectionMode = 'direct'}
								class="h-9 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all {selectionMode === 'direct' ? 'bg-purple-600 text-white shadow-md' : 'text-white/40 hover:text-white/70'}"
							>
								Direct Choose
							</button>
						</div>

						<!-- Option Selector -->
						{#if selectionMode === 'test'}
							{#if tests.length === 0}
								<div class="p-4 rounded-xl bg-white/[0.01] border border-white/5 text-center space-y-2">
									<p class="text-xs text-white/40 font-medium">No compatibility tests found.</p>
									<a href="/test" class="cursor-pointer inline-block px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold rounded-lg border border-white/10 transition-colors">
										Take Test Now
									</a>
								</div>
							{:else}
								<select
									id="test-select"
									bind:value={selectedTestId}
									class="w-full h-12 px-4 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
								>
									{#each tests as test}
										{#if test.idols}
											<option value={test.id} class="bg-[#0c0c12] text-white">
												{test.idols.name.split('(')[0].trim()} ({test.score}% Match)
											</option>
										{/if}
									{/each}
								</select>
							{/if}
						{:else}
							{#if idols.length === 0}
								<p class="text-xs text-white/30 text-center p-4">Loading K-Pop idols...</p>
							{:else}
								<select
									id="idol-select"
									bind:value={selectedIdolId}
									class="w-full h-12 px-4 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
								>
									{#each idols as idol}
										<option value={idol.id} class="bg-[#0c0c12] text-white">
											{idol.name.split('(')[0].trim()} ({idol.group_name})
										</option>
									{/each}
								</select>
							{/if}
						{/if}
					</div>

					<!-- Profile Photo Status -->
					<div class="space-y-3">
						<span class="block text-xs font-bold uppercase tracking-wider text-white/50">2. Your Face Portrait</span>
						
						<div class="bg-white/[0.02] border border-white/10 rounded-xl p-5 flex items-center justify-between gap-4">
							<div class="flex items-center gap-3">
								<div class="w-12 h-12 rounded-full overflow-hidden border border-white/10 flex items-center justify-center bg-black/50 shrink-0">
									{#if photoUrl}
										<img src={photoUrl} alt="You" class="w-full h-full object-cover" />
									{:else}
										<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
									{/if}
								</div>
								<div>
									{#if photoUrl}
										<h4 class="font-bold text-xs text-green-400">Photo Uploaded</h4>
										<p class="text-[10px] text-white/40 mt-0.5">Ready for face-swap generator</p>
									{:else}
										<h4 class="font-bold text-xs text-white/70">No Photo Uploaded</h4>
										<p class="text-[10px] text-white/40 mt-0.5">Requires clear front-facing face photo</p>
									{/if}
								</div>
							</div>
							
							<div>
								<input bind:this={fileInput} type="file" accept="image/jpeg,image/png,image/webp" class="hidden" onchange={onPhotoChosen} />
								{#if photoUrl}
									<div class="flex items-center gap-2">
										<button onclick={() => fileInput?.click()} disabled={uploading} class="cursor-pointer text-[10px] font-bold text-white/60 hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">Replace</button>
										<button onclick={removePhoto} disabled={uploading} class="cursor-pointer text-[10px] font-bold text-red-400 hover:text-red-300 transition-colors">Delete</button>
									</div>
								{:else}
									<button onclick={() => fileInput?.click()} disabled={uploading} class="cursor-pointer px-4 py-2 rounded-xl bg-white text-black font-bold text-[10px] hover:bg-white/90 transition-transform active:scale-95">
										{uploading ? 'Uploading...' : 'Upload'}
									</button>
								{/if}
							</div>
						</div>
						{#if photoError}
							<p class="text-red-400 text-[10px] mt-1">{photoError}</p>
						{/if}
					</div>

					<!-- Generation Trigger Button -->
					<div class="pt-4 space-y-4">
						<button
							onclick={generateCard}
							disabled={generating || uploading || !photoUrl || !targetIdol}
							class="cursor-pointer w-full py-4 rounded-2xl text-white font-bold text-sm transition-transform hover:scale-[1.01] shadow-[0_0_20px_rgba(168,85,247,0.3)] disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center gap-2"
							style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
						>
							{#if generating}
								<span class="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
								Generating Duo Art...
							{:else}
								✦ Generate AI Duo Card
							{/if}
						</button>
						
						{#if generationError}
							<p class="text-red-400 text-xs text-center">{generationError}</p>
						{/if}
					</div>
				</div>

				<!-- Right Column: Output Showcase Canvas (lg:col-span-7) -->
				<div class="lg:col-span-7">
					<div class="w-full rounded-3xl border border-white/10 bg-black/40 p-6 flex flex-col items-center justify-center min-h-[460px] relative overflow-hidden">
						{#if generating}
							<!-- Processing Screen -->
							<div class="text-center space-y-4 z-10">
								<div class="relative w-16 h-16 mx-auto">
									<div class="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
								</div>
								<h4 class="font-bold text-sm text-purple-300 animate-pulse">Running AI face stylization pipeline...</h4>
								<p class="text-xs text-white/40 max-w-xs mx-auto leading-relaxed">
									Please wait about 20-30 seconds. Replicate is composite blending your features with {targetIdol?.name.split('(')[0].trim()}.
								</p>
							</div>
						{:else if currentGeneratedUrl}
							<!-- Successful card render (Clean Image + Hover Overlay) -->
							<div class="group relative w-full max-w-[340px] z-10 scale-95 md:scale-100 rounded-2xl overflow-hidden border border-white/10 bg-black/60 shadow-2xl transition-transform duration-200">
								<!-- The Raw Generated Image -->
								<img
									src={currentGeneratedUrl}
									alt="AI Duo Card"
									class="w-full h-auto object-cover aspect-[3/4]"
								/>

								<!-- Hover Overlay Actions -->
								<div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-6 space-y-3 z-20">
									<div class="flex flex-col gap-2">
										<a 
											href={currentGeneratedUrl} 
											download="KChemistry-Studio.jpg" 
											target="_blank" 
											class="cursor-pointer w-full py-2.5 bg-white text-black font-bold text-xs rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-1.5 shadow-lg"
										>
											<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
											Download Card
										</a>
										<a 
											href="/gallery" 
											class="cursor-pointer w-full py-2.5 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold text-xs rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-1.5 shadow-lg backdrop-blur-md"
										>
											<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg>
											Open Card Binder
										</a>
									</div>
								</div>
							</div>
						{:else}
							<!-- Placeholder Screen (Without emojis) -->
							<div class="text-center space-y-3 z-10 max-w-sm px-6">
								<div class="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/30 text-2xl">
									<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
								</div>
								<h4 class="font-bold text-sm text-white/70">Ready to paint</h4>
								<p class="text-xs text-white/40 leading-relaxed">
									Configure options on the left and trigger generation. AI will display your newly styled Duo photo card right here.
								</p>
								<div class="pt-4">
									<a href="/gallery" class="text-xs text-purple-400 hover:text-purple-300 transition-colors font-medium flex items-center justify-center gap-1">
										Go to your Cosmic Card Binder
										<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
									</a>
								</div>
							</div>
						{/if}
					</div>
				</div>
			</div>

			<!-- Bottom Section: Select Art Style (Visual Grid, 10 items) -->
			<div class="space-y-4 border-t border-white/5 pt-10">
				<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
					<h3 class="text-xs font-bold uppercase tracking-wider text-white/50">3. Select Art Style</h3>
					<span class="text-[10px] text-white/30">Choose one of the 10 custom styles</span>
				</div>
				
				<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
					{#each styles as style}
						<button
							onclick={() => selectedStyle = style.id}
							class="cursor-pointer group relative rounded-2xl overflow-hidden aspect-[3/4] border transition-all text-left flex flex-col justify-end p-4 {selectedStyle === style.id ? 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.25)] ring-1 ring-purple-500' : 'border-white/5 hover:border-white/20'}"
						>
							<!-- Background Image Example -->
							<img src={style.img} alt={style.label} class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 transition-opacity duration-300" />
							<div class="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent"></div>

							<!-- Selection indicator -->
							{#if selectedStyle === style.id}
								<div class="absolute top-3 right-3 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white shadow-md">
									<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
								</div>
							{/if}
							
							<!-- Text details -->
							<div class="relative z-10 space-y-1">
								<h4 class="font-bold text-xs text-white group-hover:text-purple-300 transition-colors">{style.label}</h4>
								<p class="text-[9px] text-white/50 leading-normal line-clamp-2">{style.desc}</p>
							</div>
						</button>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</div>

