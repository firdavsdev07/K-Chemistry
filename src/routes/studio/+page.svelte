<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { userStore } from '$lib/stores/user';
	import StarField from '$lib/components/StarField.svelte';
	import ArtStylePicker from '$lib/components/studio/ArtStylePicker.svelte';
	import { getStageName } from '$lib/utils/idol-colors';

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
		ai_credits: number;
		plan_tier?: string;
	}

	interface Props {
		data: {
			profile: Profile | null;
			tests: TestRow[];
			photoSignedUrl: string | null;
			customTargetSignedUrl?: string | null;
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

	let searchQuery = $state('');
	let isDropdownOpen = $state(false);

	let searchResults = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (q.length === 0) return idols.slice(0, 10);
		return idols
			.filter(
				(idol) =>
					idol.name.toLowerCase().includes(q) ||
					getStageName(idol.name, idol.group_name).toLowerCase().includes(q) ||
					(idol.group_name?.toLowerCase() || '').includes(q)
			)
			.slice(0, 8);
	});

	function selectIdol(idol: IdolData) {
		selectedIdolId = idol.id;
		searchQuery = getStageName(idol.name, idol.group_name);
		isDropdownOpen = false;
	}

	import { untrack } from 'svelte';

	$effect(() => {
		const idolId = selectedIdolId;
		untrack(() => {
			if (idolId && idols.length > 0) {
				const found = idols.find(i => i.id === idolId);
				if (found) {
					searchQuery = getStageName(found.name, found.group_name);
				}
			}
		});
	});

	// The derived target K-Pop idol used for card generation
	const targetIdol = $derived.by(() => {
		if (selectionMode === 'test') {
			return selectedTest?.idols ?? null;
		} else {
			return selectedDirectIdol ?? null;
		}
	});

	let selectedStyle = $state('fantasy');

	// Image upload/generation states
	let photoUrl = $derived(data.photoSignedUrl);
	let uploading = $state(false);
	let photoError = $state('');
	let fileInput = $state<HTMLInputElement>();

	// Custom target photo & custom prompt for VIP Galaxy Pass
	let customTargetUrl = $derived(data.customTargetSignedUrl);
	let useCustomTarget = $state(false);
	let customPrompt = $state('');
	let customTargetFileInput = $state<HTMLInputElement>();
	let customTargetUploading = $state(false);
	let customTargetError = $state('');

	let generating = $state(false);
	let currentGeneratedUrl = $state<string | null>(null);
	let isMockupResult = $state(false);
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

	async function onCustomTargetChosen(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		customTargetError = '';
		customTargetUploading = true;
		try {
			const form = new FormData();
			form.append('photo', file);
			const res = await fetch('/api/upload-photo?type=custom_target', { method: 'POST', body: form });
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				customTargetError = (body as { message?: string }).message ?? 'Upload failed';
				return;
			}
			await invalidateAll();
		} catch {
			customTargetError = 'Something went wrong. Please try again.';
		} finally {
			customTargetUploading = false;
			input.value = '';
		}
	}

	async function removeCustomTarget() {
		customTargetUploading = true;
		try {
			await fetch('/api/upload-photo?type=custom_target', { method: 'DELETE' });
			await invalidateAll();
		} finally {
			customTargetUploading = false;
		}
	}

	async function generateCard() {
		if (!useCustomTarget && !targetIdol) {
			generationError = 'Please select a K-Pop idol first.';
			return;
		}
		if (useCustomTarget && !customTargetUrl) {
			generationError = 'Please upload a custom target photo first.';
			return;
		}
		if (!photoUrl) {
			generationError = 'Please upload your face portrait photo first.';
			return;
		}

		generating = true;
		generationError = '';
		currentGeneratedUrl = null;
		isMockupResult = false;

		try {
			const res = await fetch('/api/generate-ai-card', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					stageName: useCustomTarget ? 'Custom Partner' : (targetIdol ? targetIdol.name.split('(')[0].trim() : ''),
					idolName: useCustomTarget ? 'Custom Partner' : (targetIdol ? targetIdol.name : ''),
					idolGroup: useCustomTarget ? 'Custom' : (targetIdol ? targetIdol.group_name : ''),
					artStyle: selectedStyle,
					useCustomTarget,
					customPrompt,
					score: useCustomTarget ? null : (selectionMode === 'test' && selectedTest ? selectedTest.score : null)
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
				isMockupResult = body.mode === 'mockup';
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
		<div class="flex items-center gap-6">
			{#if profile}
				<div class="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/25 rounded-xl px-2.5 py-1 text-amber-400 font-mono font-bold text-xs select-none">
					<svg width="12" height="12" viewBox="0 0 24 24" class="animate-pulse">
						<circle cx="12" cy="12" r="10" fill="url(#coinGradStudio)" stroke="#f59e0b" stroke-width="1.5"/>
						<path d="M12 7v10M9 9h6M9 15h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
						<defs>
							<radialGradient id="coinGradStudio" cx="50%" cy="50%" r="50%">
								<stop offset="0%" stop-color="#fbbf24"/>
								<stop offset="100%" stop-color="#d97706"/>
							</radialGradient>
						</defs>
					</svg>
					<span>{profile.ai_credits ?? 0} Coins</span>
				</div>
			{/if}
			<a href="/dashboard" class="text-xs text-white/50 hover:text-white flex items-center gap-1 transition-colors">
				<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
				Back to Dashboard
			</a>
		</div>
	</div>

	{#if profile && !profile.is_premium}
		<!-- Informative Banner for Free Users -->
		<div class="w-full max-w-6xl mx-auto px-6 mt-4">
			<div class="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-center flex flex-col sm:flex-row items-center justify-between gap-4">
				<div class="text-left space-y-1">
					<h3 class="text-sm font-bold text-white flex items-center gap-1.5 justify-center sm:justify-start">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
						Free Plan — Preview Mode Active
					</h3>
					<p class="text-xs text-white/50">You can design and generate preview cards. To unlock clear faces and HD downloads, upgrade to Cosmic Pass.</p>
				</div>
				<button onclick={initiateCheckout} class="cursor-pointer px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-xs hover:scale-105 transition-transform shrink-0">
					Unlock AI Face Swap ($3.99)
				</button>
			</div>
		</div>
	{/if}

	<!-- Main Studio Interface -->
		<div class="w-full max-w-6xl mx-auto px-6 py-8 md:py-12 space-y-10 fade-in">
			
			<!-- Top Section: Controls & Output Canvas -->
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
				
				<!-- Left Column: Controls (lg:col-span-5) -->
				<div class="lg:col-span-5 space-y-6">
					<!-- Select Connection Mode & K-Pop Idol -->
					<div class="space-y-3">
						{#if profile?.plan_tier === 'galaxy'}
							<div class="flex items-center justify-between p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 mb-2">
								<div class="text-left space-y-0.5">
									<h4 class="text-xs font-bold text-amber-400">VIP Custom Partner Mode</h4>
									<p class="text-[9px] text-white/40">Upload any photo instead of K-Pop idols!</p>
								</div>
								<label class="relative inline-flex items-center cursor-pointer">
									<input type="checkbox" bind:checked={useCustomTarget} class="sr-only peer" />
									<div class="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
								</label>
							</div>
						{/if}

						{#if useCustomTarget}
							<span class="block text-xs font-bold uppercase tracking-wider text-white/50">1. Partner Photo (Custom)</span>
							<div class="bg-white/[0.02] border border-white/10 rounded-xl p-5 flex items-center justify-between gap-4">
								<div class="flex items-center gap-3">
									<div class="w-12 h-12 rounded-full overflow-hidden border border-white/10 flex items-center justify-center bg-black/50 shrink-0">
										{#if customTargetUrl}
											<img src={customTargetUrl} alt="Partner" class="w-full h-full object-cover" />
										{:else}
											<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
										{/if}
									</div>
									<div>
										{#if customTargetUrl}
											<h4 class="font-bold text-xs text-green-400">Target Photo Uploaded</h4>
											<p class="text-[10px] text-white/40 mt-0.5">Ready for custom face-swap</p>
										{:else}
											<h4 class="font-bold text-xs text-white/70">No Target Uploaded</h4>
											<p class="text-[10px] text-white/40 mt-0.5">Upload partner face photo</p>
										{/if}
									</div>
								</div>
								
								<div>
									<input bind:this={customTargetFileInput} type="file" accept="image/jpeg,image/png,image/webp" class="hidden" onchange={onCustomTargetChosen} />
									{#if customTargetUrl}
										<div class="flex items-center gap-2">
											<button onclick={() => customTargetFileInput?.click()} disabled={customTargetUploading} class="cursor-pointer text-[10px] font-bold text-white/60 hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">Replace</button>
											<button onclick={removeCustomTarget} disabled={customTargetUploading} class="cursor-pointer text-[10px] font-bold text-red-400 hover:text-red-300 transition-colors">Delete</button>
										</div>
									{:else}
										<button onclick={() => customTargetFileInput?.click()} disabled={customTargetUploading} class="cursor-pointer px-4 py-2 rounded-xl bg-white text-black font-bold text-[10px] hover:bg-white/90 transition-transform active:scale-95">
											{customTargetUploading ? 'Uploading...' : 'Upload'}
										</button>
									{/if}
								</div>
							</div>
							{#if customTargetError}
								<p class="text-red-400 text-[10px] mt-1">{customTargetError}</p>
							{/if}
						{:else}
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
									<div class="relative group w-full">
										<div class="absolute inset-y-0 left-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-purple-400 transition-colors">
											<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
												<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
											</svg>
										</div>
										<input
											id="idol-search"
											type="text"
											bind:value={searchQuery}
											onfocus={() => (isDropdownOpen = true)}
											placeholder="Search bias name or group..."
											class="w-full h-12 pl-12 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
										/>
										<div class="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-purple-500 to-pink-500 w-0 group-focus-within:w-full transition-all duration-300"></div>

										{#if isDropdownOpen && searchResults.length > 0}
											<div class="fixed inset-0 z-40" onclick={() => (isDropdownOpen = false)} role="presentation"></div>
											
											<div class="absolute top-full left-0 right-0 mt-2 bg-[#0d0d12]/95 backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 max-h-52 overflow-y-auto">
												{#each searchResults as idol}
													<button 
														type="button"
														class="cursor-pointer w-full text-left px-4 py-3 hover:bg-white/5 flex items-center justify-between group transition-colors border-b border-white/5 last:border-0"
														onclick={() => selectIdol(idol)}
													>
														<div>
															<p class="text-white text-xs font-semibold group-hover:text-purple-300 transition-colors">
																{getStageName(idol.name, idol.group_name)}
															</p>
															{#if idol.group_name}
																<p class="text-white/40 text-[9px] mt-0.5">
																	{idol.group_name === '(G)I-DLE' ? 'G-Idle' : idol.group_name}
																</p>
															{/if}
														</div>
														<div class="w-2.5 h-2.5 rounded-full opacity-60 group-hover:opacity-100 transition-all border border-white/25 shadow-sm" style="background: {idol.color}; box-shadow: 0 0 10px {idol.color}88"></div>
													</button>
												{/each}
											</div>
										{/if}
									</div>
								{/if}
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

					<!-- VIP Custom Prompt Override (Galaxy VIP Only) -->
					{#if profile?.plan_tier === 'galaxy'}
						<div class="space-y-1.5 pt-2">
							<span class="block text-[10px] font-bold uppercase tracking-wider text-amber-400">VIP Custom Prompt Style (Optional)</span>
							<textarea 
								bind:value={customPrompt} 
								placeholder="e.g., Disney Pixar illustration of partner and user in a warm coffee shop with autumn leaves falling outside..."
								class="w-full h-20 p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500/50"
							></textarea>
							<p class="text-[9px] text-white/30 leading-relaxed">Overrides the default art styles. Describe the clothes, backdrop, and artistic style you want!</p>
						</div>
					{/if}

					<!-- Generation Trigger Button -->
					<div class="pt-4 space-y-4">
						<button
							onclick={generateCard}
							disabled={generating || uploading || customTargetUploading || !photoUrl || (!useCustomTarget && !targetIdol) || (useCustomTarget && !customTargetUrl)}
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
										{#if isMockupResult}
											<button 
												onclick={initiateCheckout} 
												class="cursor-pointer w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-xs rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-1.5 shadow-lg"
											>
												<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
												Unlock Clear Face
											</button>
										{:else}
											<a 
												href={currentGeneratedUrl} 
												download="KChemistry-Studio.jpg" 
												target="_blank" 
												class="cursor-pointer w-full py-2.5 bg-white text-black font-bold text-xs rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-1.5 shadow-lg"
											>
												<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
												Download Card
											</a>
										{/if}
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

							{#if isMockupResult}
								<!-- Mockup Upgrade Prompt -->
								<div class="w-full max-w-[340px] mt-4 p-5 rounded-2xl bg-purple-600/10 border border-purple-500/20 text-center space-y-3 z-10">
									<p class="text-xs text-purple-200 font-semibold leading-relaxed">
										Siz va sevimli idolingiz uchun maxsus rasm tayyorlandi! Yuzni ochish va HD yuklab olish uchun Cosmic Pass-ni faollashtiring.
									</p>
									<button onclick={initiateCheckout} class="cursor-pointer w-full py-2.5 bg-gradient-to-r from-[#7c3aed] to-[#ec4899] text-white font-bold text-xs rounded-xl hover:scale-[1.02] transition-transform shadow-md">
										Upgrade to Cosmic — $3.99
									</button>
								</div>
							{/if}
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
			<ArtStylePicker bind:selectedStyle />
		</div>
</div>

