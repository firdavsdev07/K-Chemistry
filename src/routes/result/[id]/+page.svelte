<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import ShareCard from '$lib/components/ShareCard.svelte';
	import StarField from '$lib/components/StarField.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import TradingCard from '$lib/components/trading-card/TradingCard.svelte';
	import LogoBar from '$lib/components/trading-card/LogoBar.svelte';
	import { applyIdolColor, getStageName, getIdolImage } from '$lib/utils/idol-colors';
	import { userStore } from '$lib/stores/user';

	interface TestData {
		id: string;
		score: number;
		userName: string;
		idol: {
			id: string;
			name: string;
			group_name: string;
			color: string;
			color_rgb: string;
			youtube_mv_id: string | null;
		};
		freeInsights: string[];
		premiumData: {
			howIdolSeesYou: string;
			dangerousSide: string;
			bestMatchInGroup: string;
			idolMessage: string;
		} | null;
	}

	interface Props {
		data: {
			test: TestData;
			isPremium: boolean;
			photoSignedUrl: string | null;
			session: import('@supabase/supabase-js').Session | null;
			user: import('@supabase/supabase-js').User | null;
		};
	}

	let { data }: Props = $props();

	const stageName = $derived(getStageName(data.test.idol.name, data.test.idol.group_name));
	const idolGroup = $derived(data.test.idol.group_name);
	const userName = $derived(data.test.userName);
	const firstInsight = $derived(data.test.freeInsights[0] ?? '');
	const idolImageUrl = $derived(getIdolImage(data.test.idol.name));

	// Animated score
	let displayScore = $state(0);
	let mounted = $state(false);
	let showAuthModal = $state(false);
	let downloadingCard = $state(false);
	let copied = $state(false);

	// Photo Upload State — $derived, lekin upload/remove'da qayta-assign qilinadi
	// (Svelte 5 writable derived: data o'zgarsa server qiymatiga qaytadi)
	let photoUrl = $derived(data.photoSignedUrl);
	let uploading = $state(false);
	let photoError = $state('');
	let fileInput = $state<HTMLInputElement>();

	// 3D tilt-on-hover for the card preview
	let tiltX = $state(0);
	let tiltY = $state(0);
	function onCardTilt(e: MouseEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const px = (e.clientX - rect.left) / rect.width - 0.5;
		const py = (e.clientY - rect.top) / rect.height - 0.5;
		tiltY = px * 14;
		tiltX = -py * 14;
	}
	function resetCardTilt() {
		tiltX = 0;
		tiltY = 0;
	}

	const frames: { id: string; label: string }[] = [
		{ id: 'seal',      label: 'Seal'      },
		{ id: 'photocard', label: 'Photocard' },
		{ id: 'poster',    label: 'Poster'    }
	];

	onMount(() => {
		applyIdolColor(data.test.idol.color, data.test.idol.color_rgb);
		mounted = true;

		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (prefersReduced) {
			displayScore = data.test.score;
		} else {
			const duration = 1200;
			const start = Date.now();
			const tick = () => {
				const elapsed = Date.now() - start;
				const p = Math.min(elapsed / duration, 1);
				const eased = 1 - Math.pow(1 - p, 3);
				displayScore = Math.round(eased * data.test.score);
				if (p < 1) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		}
	});

	async function handleUnlock() {
		if (!data.user && !$userStore.user) {
			showAuthModal = true;
		} else {
			initiateCheckout();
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

	let generatingCards = $state(false);
	let cardsGenerated = $state(false);

	// AI Generated Cards - each slot holds a URL or null
	interface AICard {
		style: string;
		label: string;
		url: string | null;
		loading: boolean;
		error: boolean;
	}

	// Prompt matnlari server tomonda (generate-ai-card) — client faqat style nomini
	// yuboradi. Barcha 4ta karta ham Duo: ikkalasi (fan + idol) bir kartada birga
	// chiqadi, har biri boshqacha kiyim/soch/fon/rang-uslubda (2026-07-08: 5tadan
	// 4taga tushirildi — Replicate balansi past bo'lganda 5ta = 10 chaqiruv ko'p
	// throttling'ga uchrardi, watercolor olib tashlandi chunki eng kam farqlanuvchi
	// edi).
	const AI_STYLES: { style: string; label: string }[] = [
		{ style: 'fantasy', label: 'Fantasy Duo' },
		{ style: 'anime', label: 'Anime Duo' },
		{ style: 'cyberpunk', label: 'Cyberpunk Duo' },
		{ style: 'retro', label: 'Retro Duo' }
	];

	let aiCards = $state<AICard[]>([]);

	async function fetchAICardUrl(styleDef: typeof AI_STYLES[0]) {
		try {
			const res = await fetch('/api/generate-ai-card', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					stageName,
					idolName: data.test.idol.name,
					idolGroup,
					artStyle: styleDef.style
				})
			});
			if (res.ok) {
				const body = await res.json();
				if (body.success && body.url) {
					console.log(`[AI Gen] Successfully generated ${styleDef.label} via ${body.mode}`);
					return { url: body.url, mode: body.mode };
				} else {
					console.warn(`[AI Gen] Backend API returned unsuccessful response for ${styleDef.label}:`, body);
				}
			} else {
				const errText = await res.text();
				console.error(`[AI Gen] Backend returned error status ${res.status} for ${styleDef.label}:`, errText);
			}
		} catch (e) {
			console.error(`[AI Gen] Failed to call backend for ${styleDef.label}:`, e);
		}

		// Client-side fallback YO'Q: matn-asosli generatsiya foydalanuvchi/idol yuzini
		// saqlay olmaydi (tasodifiy odamlar chiqadi) — error ko'rsatib qayta urinishga qo'yamiz.
		return null;
	}

	async function generateAllAICards() {
		generatingCards = true;
		cardsGenerated = false;

		// Initialize cards with loading state
		aiCards = AI_STYLES.map(s => ({
			style: s.style,
			label: s.label,
			url: null,
			loading: true,
			error: false
		}));
		cardsGenerated = true;

		// Barcha kartalarni PARALLEL so'raymiz — Replicate'ning umumiy limiti (600
		// so'rov/daqiqa) buni bemalol ko'taradi, ketma-ket + sun'iy 3s kechikish endi
		// shart emas (bu eski Gemini+face-swap pipeline uchun ehtiyot chorasi edi).
		// Har bir karta o'z so'rovi tugashi bilan alohida yangilanadi.
		await Promise.all(
			AI_STYLES.map(async (styleDef, idx) => {
				const result = await fetchAICardUrl(styleDef);
				if (result) {
					aiCards[idx] = { ...aiCards[idx], url: result.url, loading: true, error: false };
				} else {
					aiCards[idx] = { ...aiCards[idx], url: null, loading: false, error: true };
				}
			})
		);

		generatingCards = false;
	}

	async function regenerateSingleCard(idx: number) {
		const styleDef = AI_STYLES[idx];
		aiCards[idx] = { ...aiCards[idx], loading: true, error: false, url: null };

		const result = await fetchAICardUrl(styleDef);
		if (result) {
			aiCards[idx] = { ...aiCards[idx], url: result.url, loading: true, error: false };
		} else {
			aiCards[idx] = { ...aiCards[idx], url: null, loading: false, error: true };
		}
	}

	function downloadAICard(card: AICard) {
		if (!card.url) return;
		const a = document.createElement('a');
		a.href = card.url;
		a.download = `k-chemistry-${card.style}-${stageName.replace(/\s+/g, '-').toLowerCase()}.png`;
		a.target = '_blank';
		a.click();
	}

	async function onPhotoChosen(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		photoError = '';
		uploading = true;
		cardsGenerated = false;
		aiCards = [];
		try {
			const form = new FormData();
			form.append('photo', file);
			const res = await fetch('/api/upload-photo', { method: 'POST', body: form });
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				photoError = (body as { message?: string }).message ?? 'Upload failed';
				return;
			}
			const { photoUrl: url } = (await res.json()) as { photoUrl: string | null };
			photoUrl = url;
		} catch {
			photoError = 'Failed to upload photo. Please try again.';
		} finally {
			uploading = false;
			input.value = '';
		}
	}

	async function removePhoto() {
		uploading = true;
		try {
			await fetch('/api/upload-photo', { method: 'DELETE' });
			photoUrl = null;
			cardsGenerated = false;
			aiCards = [];
		} finally {
			uploading = false;
		}
	}

	async function downloadCard(platform: 'instagram' | 'tiktok') {
		downloadingCard = true;
		try {
			const res = await fetch('/api/card', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ testId: data.test.id, platform })
			});
			const svg = await res.text();
			const blob = new Blob([svg], { type: 'image/svg+xml' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `k-chemistry-${stageName.replace(/\s+/g, '-').toLowerCase()}-${platform}.svg`;
			a.click();
			URL.revokeObjectURL(url);
		} finally {
			downloadingCard = false;
		}
	}

	async function copyLink() {
		await navigator.clipboard.writeText(window.location.href);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	function signInWithGoogle() {
		goto(`/auth/login?next=/result/${data.test.id}`);
	}
</script>

<svelte:head>
	<title>{data.test.score}% Chemistry with {data.test.idol.name} — K-Chemistry</title>
	<meta name="description" content="I got {data.test.score}% compatibility with {data.test.idol.name}! Find out yours on K-Chemistry." />
</svelte:head>

<div class="min-h-dvh relative pb-24 text-white bg-[#050507] overflow-x-hidden font-sans">
	<!-- Background Space Aesthetics -->
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
		<div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.2]"
			style="background: radial-gradient(ellipse, rgba(var(--idol-color-rgb), 0.25) 0%, transparent 70%); filter: blur(100px)"></div>
	</div>

	<div class="max-w-6xl mx-auto px-6">
		<!-- Header -->
		<header class="py-6 flex items-center justify-between border-b border-white/5 mb-10">
			<a href="/test" class="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm group">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="group-hover:-translate-x-1 transition-transform">
					<path d="M19 12H5M12 19l-7-7 7-7"/>
				</svg>
				New Test
			</a>
			<span class="text-xs font-semibold tracking-[0.2em] text-white/30 uppercase">✦ K-Chemistry</span>
			<button onclick={copyLink} class="text-xs font-medium px-4 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-all text-white/70 hover:text-white">
				{copied ? 'Copied Link!' : 'Share Result'}
			</button>
		</header>

		<!-- Main Dual Column Layout -->
		<div class="grid lg:grid-cols-[380px_1fr] gap-12 items-start mb-16">
			
			<!-- Column 1: Clean Match Score Card -->
			<div class="flex flex-col items-center">
				<div class="relative w-full max-w-[340px] aspect-[3/4] group">
					<div
						class="w-full h-full rounded-3xl overflow-hidden transition-transform duration-150 ease-out shadow-2xl relative"
						style="transform: perspective(1000px) rotateX({tiltX}deg) rotateY({tiltY}deg); transform-style: preserve-3d;"
						onmousemove={onCardTilt}
						onmouseleave={resetCardTilt}
						role="presentation"
					>
						<!-- Score card layout (uses Seal frame layout, always unlocked) -->
						<ShareCard
							frame="seal"
							score={data.test.score}
							userName={data.test.userName}
							idolColor={data.test.idol.color}
							idolColorRgb={data.test.idol.color_rgb}
							insight={firstInsight}
							{stageName}
							idolGroup={data.test.idol.group_name}
						/>
					</div>
					<!-- Ambient Back Glow -->
					<div class="absolute -inset-4 -z-10 rounded-[36px] opacity-25 blur-2xl transition-opacity group-hover:opacity-40"
						style="background: radial-gradient(circle, var(--idol-color) 0%, transparent 70%)"></div>
				</div>
			</div>

			<!-- Column 2: Analysis and Reading -->
			<div class="space-y-8">
				<!-- Match Score & Bio Header -->
				<div class="bg-white/5 border border-white/5 rounded-3xl p-6 relative overflow-hidden">
					<div class="absolute -right-10 -bottom-10 w-40 h-40 rounded-full opacity-[0.08]" style="background: var(--idol-color); filter: blur(30px)"></div>
					<div class="flex items-center justify-between">
						<div>
							<h1 class="text-2xl font-black mb-1">{stageName}</h1>
							<p class="text-xs text-white/40 uppercase tracking-widest">{data.test.idol.group_name}</p>
						</div>
						<div class="text-right">
							<span class="text-4xl font-extrabold" style="color: var(--idol-color); text-shadow: 0 0 15px rgba(var(--idol-color-rgb), 0.5)">
								{displayScore}%
							</span>
							<p class="text-[9px] text-white/30 uppercase tracking-widest mt-0.5">Compatibility</p>
						</div>
					</div>
				</div>

				<!-- The Reading Section -->
				<div class="space-y-6">
					<!-- Free / Main Insight -->
					<div class="space-y-3">
						<h2 class="text-xs font-bold text-white/30 uppercase tracking-widest">Cosmic Analysis</h2>
						<div class="bg-white/5 border border-white/5 rounded-3xl p-6 leading-relaxed text-sm text-white/80">
							<span class="text-2xl text-white/20 font-serif block -mb-2">“</span>
							{#each data.test.freeInsights as insight}
								<p class="mb-4 last:mb-0">{insight}</p>
							{/each}
						</div>
					</div>

					<!-- Premium Insights -->
					{#if data.isPremium && data.test.premiumData}
						<div class="space-y-4">
							<div>
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">How {stageName} Sees You</h3>
								<p class="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-white/70 leading-relaxed">
									{data.test.premiumData.howIdolSeesYou}
								</p>
							</div>

							<div>
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">Your Dangerous Side</h3>
								<p class="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-white/70 leading-relaxed">
									{data.test.premiumData.dangerousSide}
								</p>
							</div>

							<div>
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">Best Match In Group</h3>
								<p class="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-white/70 leading-relaxed">
									{data.test.premiumData.bestMatchInGroup}
								</p>
							</div>

							<div class="border-t border-white/5 pt-6">
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">A Letter from {stageName}</h3>
								<div class="bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 rounded-3xl p-6 italic font-serif text-white/95 text-base leading-relaxed relative">
									<span class="absolute top-2 left-4 text-4xl text-white/10">“</span>
									<p class="relative z-10">{data.test.premiumData.idolMessage}</p>
									<p class="text-right mt-4 font-semibold text-xs tracking-wider not-italic uppercase text-white/40">— {stageName}</p>
								</div>
							</div>
						</div>
					{:else if !data.isPremium}
						<!-- Locked Premium Teaser -->
						<div class="bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-3xl p-6 text-center relative overflow-hidden">
							<div class="absolute inset-0 bg-black/25 backdrop-blur-[2px] pointer-events-none"></div>
							<div class="relative z-10">
								<h3 class="font-bold text-base mb-1">Deep Chemistry Analysis</h3>
								<p class="text-xs text-white/50 leading-relaxed max-w-sm mx-auto mb-5">
									Unlock premium features to read how {stageName} truly perceives your character, discover your dangerous match traits, and receive a personal custom message.
								</p>
								<button onclick={handleUnlock} class="px-6 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-white/90 transition-all shadow-md active:scale-95">
									Unlock Full Reading for $3
								</button>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>

			<!-- Bottom Section: AI Generated Cards -->
		<div class="border-t border-white/5 pt-12">
			<div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
				<div>
					<h2 class="text-xl font-bold tracking-tight">✦ AI Card Generator</h2>
					<p class="text-xs text-white/40 mt-1">Rasmingizni yuklang — AI ikkalangizning yuzi birga tushgan 4 xil uslubdagi Duo karta yasaydi</p>
				</div>
				
				{#if data.isPremium}
					<div class="flex flex-wrap items-center gap-3">
						<input
							bind:this={fileInput}
							type="file"
							accept="image/jpeg,image/png,image/webp"
							class="hidden"
							onchange={onPhotoChosen}
						/>
						{#if photoUrl}
							<div class="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-full text-xs">
								<span class="w-2 h-2 rounded-full bg-green-500"></span>
								<span class="text-white/70">Rasm yuklangan</span>
								<button onclick={() => fileInput?.click()} disabled={uploading} class="text-white hover:text-white/70 font-semibold ml-2 border-l border-white/10 pl-2">Almashtirish</button>
								<button onclick={removePhoto} disabled={uploading} class="text-red-400 hover:text-red-300 font-semibold ml-1">O'chirish</button>
							</div>
							<button onclick={generateAllAICards} disabled={generatingCards || uploading} class="px-5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg active:scale-95">
								{generatingCards ? '⏳ Generatsiya...' : cardsGenerated ? '🔄 Qayta Generatsiya' : '✦ 4 ta AI Card Yaratish'}
							</button>
						{:else}
							<button onclick={() => fileInput?.click()} disabled={uploading} class="px-5 py-2 rounded-full bg-white text-black text-xs font-bold hover:bg-white/90 transition-all">
								{uploading ? 'Yuklanmoqda...' : '📷 Rasm Yuklash'}
							</button>
						{/if}
					</div>
				{/if}
			</div>

			{#if !data.isPremium}
				<div class="bg-white/5 border border-white/5 rounded-3xl p-10 text-center relative overflow-hidden">
					<div class="absolute -right-20 -top-20 w-60 h-60 rounded-full opacity-[0.05]" style="background: var(--idol-color); filter: blur(50px)"></div>
					<div class="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
						<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
					</div>
					<h3 class="text-lg font-bold mb-2">AI Card Generatorni Ochish</h3>
					<p class="text-sm text-white/50 max-w-md mx-auto mb-6">
						Rasmingizni yuklang va AI {stageName} bilan 2 ta yuzi bor va 3 ta yulduzli kartalar generatsiya qilsin.
					</p>
					<button onclick={handleUnlock} class="px-8 py-3 rounded-full bg-white text-black text-xs font-bold hover:bg-white/90 transition-all shadow-lg active:scale-95">
						Premium ga O'tish
					</button>
				</div>
			{:else}
				{#if !photoUrl}
					<div class="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
						<div class="flex items-center gap-3">
							<div class="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
							</div>
							<div>
								<h4 class="font-bold text-sm text-amber-400">Avval rasmingizni yuklang</h4>
								<p class="text-xs text-white/50 mt-0.5">AI rasmingiz asosida {stageName} bilan chiroyli kartalar generatsiya qiladi</p>
							</div>
						</div>
						<button onclick={() => fileInput?.click()} disabled={uploading} class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold transition-all shrink-0">
							{uploading ? 'Yuklanmoqda...' : '📷 Rasm Yuklash'}
						</button>
					</div>
				{/if}

				{#if photoUrl && !cardsGenerated}
					<div class="bg-indigo-500/5 border border-indigo-500/10 rounded-3xl p-10 text-center relative overflow-hidden">
						<div class="absolute -right-20 -top-20 w-60 h-60 rounded-full opacity-[0.05]" style="background: var(--idol-color); filter: blur(50px)"></div>
						<div class="w-16 h-16 rounded-full bg-indigo-500/15 flex items-center justify-center mx-auto mb-4 text-3xl">
							🎨
						</div>
						<h3 class="text-lg font-bold mb-2">AI kartalar generatsiya qilishga tayyor!</h3>
						<p class="text-sm text-white/50 max-w-md mx-auto mb-6">
							Tugmani bosing — AI siz bilan {stageName}ning 4 xil uslubdagi Duo rasmini birga generatsiya qiladi.
						</p>
						<button onclick={generateAllAICards} disabled={generatingCards} class="px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-all shadow-lg active:scale-95">
							{generatingCards ? '⏳ AI rasmlar generatsiya qilinmoqda...' : '✦ 4 ta AI Card Yaratish'}
						</button>
					</div>
				{/if}

				{#if cardsGenerated && aiCards.length > 0}
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
						{#each aiCards as card, idx}
							<div class="group">
								<TradingCard
									accent={data.test.idol.color}
									accentRgb={data.test.idol.color_rgb}
									class="mx-auto max-w-[340px]"
								>
									{#snippet cornerBadge()}
										<span class="ai-card-eyebrow">✦ {card.label.replace(' Duo', '').toUpperCase()}</span>
									{/snippet}

									{#snippet bottomLogoBar()}
										<LogoBar color="rgba(255,255,255,0.6)">{userName} × {stageName}</LogoBar>
									{/snippet}

									<div class="relative w-full h-full rounded-lg overflow-hidden bg-[#0a0a12]">
										{#if card.loading}
											<div class="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10 bg-[#0a0a12]">
												<div class="w-10 h-10 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin"></div>
												<p class="text-[10px] text-white/30 font-medium tracking-wider uppercase">AI generatsiya...</p>
											</div>
											<div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent animate-pulse z-10"></div>
										{/if}

										{#if card.error}
											<div class="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-4 z-20 bg-[#0a0a12]">
												<div class="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-400">
													<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
												</div>
												<p class="text-xs text-red-400/70">Xatolik yuz berdi</p>
												<button onclick={() => regenerateSingleCard(idx)} class="px-3 py-1 text-[10px] rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold transition-all">
													Qayta urinish
												</button>
											</div>
										{/if}

										{#if card.url}
											<img
												src={card.url}
												alt="{card.label} - {userName} × {stageName}"
												class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
												style="display: {card.loading ? 'none' : 'block'}"
												onload={() => { card.loading = false; card.error = false; }}
												onerror={() => { card.error = true; card.loading = false; }}
											/>

											{#if !card.loading && !card.error}
												<div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3 z-30">
													<div class="flex gap-2 w-full">
														<button onclick={() => downloadAICard(card)} class="flex-1 py-2 rounded-lg bg-white text-black text-[10px] font-bold hover:bg-white/90 transition-all flex items-center justify-center gap-1">
															<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
															Yuklash
														</button>
														<button onclick={() => regenerateSingleCard(idx)} class="py-2 px-3 rounded-lg bg-white/20 backdrop-blur-sm text-white text-[10px] font-bold hover:bg-white/30 transition-all">
															🔄
														</button>
													</div>
												</div>
											{/if}
										{/if}
									</div>
								</TradingCard>
							</div>
						{/each}
					</div>

					<div class="mt-8 flex justify-center">
						<button onclick={generateAllAICards} disabled={generatingCards} class="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white/70 transition-all">
							{generatingCards ? '⏳ Generatsiya...' : '🔄 Hammasini Qayta Generatsiya'}
						</button>
					</div>
				{/if}
			{/if}
		</div>
	</div>
</div>
	
<!-- Auth Modal -->
<Modal bind:open={showAuthModal} onclose={() => (showAuthModal = false)} title="Sign In Required">
	<div class="space-y-4 p-2">
		<p class="text-white/60 text-sm leading-relaxed">Please sign in to unlock and associate your tests and save your premium Duo Cards.</p>
		<button onclick={signInWithGoogle} class="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white transition-all text-sm font-semibold active:scale-98">
			<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
			Continue with Google
		</button>
	</div>
</Modal>

<style>
	.ai-card-eyebrow {
		display: inline-block;
		font-size: 8px;
		font-weight: 700;
		letter-spacing: 0.18em;
		color: var(--idol-color);
		background: rgba(0, 0, 0, 0.55);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(var(--idol-color-rgb), 0.35);
		border-radius: 999px;
		padding: 4px 9px;
		text-transform: uppercase;
		white-space: nowrap;
	}
</style>

