<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick, onMount } from 'svelte';
	import StarField from '$lib/components/StarField.svelte';
	import GroupScene from '$lib/components/three/GroupScene.svelte';
	import IdolAvatar from '$lib/components/three/IdolAvatar.svelte';
	import { prefersLite3D } from '$lib/three/setup';
	import BurstStage from '$lib/components/trading-card/BurstStage.svelte';
	import TradingCard from '$lib/components/trading-card/TradingCard.svelte';
	import VerticalNameStrip from '$lib/components/trading-card/VerticalNameStrip.svelte';
	import LogoBar from '$lib/components/trading-card/LogoBar.svelte';
	import type { Idol } from '$lib/stores/test';

	interface Props {
		data: { idols: Idol[] };
	}

	let { data }: Props = $props();

	let use3D = $state(false);
	onMount(() => {
		use3D = !prefersLite3D();
	});

	const groupColors = $derived(data.idols.map((i) => i.color).slice(0, 5));

	let step = $state<1 | 2 | 3>(1);
	let selectedIdol = $state<Idol | null>(null);
	let userName = $state('');
	let userMBTI = $state('');
	let userBirthDate = $state('');
	let searchQuery = $state('');
	let loading = $state(false);
	let error = $state('');

	const MBTI_TYPES = [
		'INTJ', 'INTP', 'ENTJ', 'ENTP',
		'INFJ', 'INFP', 'ENFJ', 'ENFP',
		'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
		'ISTP', 'ISFP', 'ESTP', 'ESFP'
	];

	const MBTI_DESC: Record<string, string> = {
		INTJ: 'The Architect — strategic, visionary, fiercely independent',
		INTP: 'The Thinker — curious, logical, lives inside their own mind',
		ENTJ: 'The Commander — bold, decisive, born to lead',
		ENTP: 'The Debater — quick-witted, loves to challenge everything',
		INFJ: 'The Advocate — rare, intuitive, quietly intense',
		INFP: 'The Dreamer — idealistic, deeply feeling, quietly magnetic',
		ENFJ: 'The Protagonist — charismatic, empathetic, lights up the room',
		ENFP: 'The Campaigner — free spirit, passionate, endlessly curious',
		ISTJ: 'The Logistician — reliable, precise, loyal to the core',
		ISFJ: 'The Defender — warm, devoted, remembers every little detail',
		ESTJ: 'The Executive — organized, direct, gets things done',
		ESFJ: 'The Consul — caring, social, thrives on connection',
		ISTP: 'The Virtuoso — cool, observant, masters any skill quietly',
		ISFP: 'The Adventurer — gentle, artistic, lives fully in the moment',
		ESTP: 'The Entrepreneur — energetic, bold, always in the action',
		ESFP: 'The Entertainer — spontaneous, fun, magnetic energy'
	};

	// Idols found via the research pipeline this session — merged in alongside the seed set.
	let researchedIdols = $state<Idol[]>([]);
	const allIdols = $derived([...data.idols, ...researchedIdols]);

	// Search-first: nothing shown until the user types — never exposes the full roster at once
	const searchResults = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (q.length < 2) return [];
		return allIdols
			.filter(
				(idol) =>
					idol.name.toLowerCase().includes(q) ||
					(idol.group_name?.toLowerCase() || '').includes(q)
			)
			.slice(0, 8);
	});

	let researching = $state(false);

	async function selectIdol(idol: Idol) {
		selectedIdol = idol;
		await tick();
	}

	async function askTheStars() {
		const query = searchQuery.trim();
		if (query.length < 2 || researching) return;
		researching = true;
		error = '';
		try {
			const res = await fetch('/api/idols/research', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: query })
			});
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				error = (body as { message?: string }).message ?? `"${query}" wasn't found as a K-pop idol.`;
				return;
			}
			const { idol } = (await res.json()) as { idol: Idol };
			researchedIdols = [...researchedIdols, idol];
			selectedIdol = idol;
		} catch {
			error = 'Something went wrong. Please try again.';
		} finally {
			researching = false;
		}
	}

	function goToStep2() {
		if (!selectedIdol) {
			error = 'Please select an idol first';
			return;
		}
		error = '';
		step = 2;
	}

	async function submitTest() {
		if (!userName.trim()) {
			error = 'Please enter your name';
			return;
		}
		if (!selectedIdol) return;

		error = '';
		loading = true;
		step = 3;

		try {
			const res = await fetch('/api/ai', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					idolId: selectedIdol.id,
					userName: userName.trim(),
					userMBTI,
					userBirthDate
				})
			});

			if (res.status === 429) {
				const data = await res.json().catch(() => ({}));
				error = (data as { message?: string }).message ?? 'Too many tests. Please wait a while.';
				loading = false;
				step = 2;
				return;
			}

			if (!res.ok) throw new Error('Analysis failed');

			const result = await res.json();
			// Anonim test — login qilgandan keyin bog'lash uchun saqlaymiz
			if (typeof localStorage !== 'undefined') {
				localStorage.setItem('pending_test_id', result.id);
			}
			await goto(`/result/${result.id}`);
		} catch (err) {
			error = 'Something went wrong. Please try again.';
			loading = false;
			step = 2;
		}
	}

	let progressPct = $derived(step === 1 ? 33 : step === 2 ? 66 : 90);

	// Flame bars — identical to landing page hero (28 bars, bell-curve silhouette)
	const barHeights   = [6,10,16,24,34,46,56,63,68,72,74,76,78,80,80,78,76,74,72,68,63,56,46,34,24,16,10,6];
	const barDurations = [0.65,0.45,0.8,0.5,0.7,0.4,0.85,0.55,0.6,0.75,0.45,0.8,0.5,0.7,0.4,0.8,0.65,0.75,0.45,0.6,0.5,0.85,0.4,0.7,0.55,0.8,0.45,0.6];
	const barDelays    = [0.0,0.35,0.1,0.45,0.2,0.5,0.15,0.3,0.05,0.4,0.25,0.1,0.4,0.15,0.35,0.05,0.5,0.2,0.3,0.0,0.45,0.1,0.25,0.4,0.15,0.3,0.5,0.05];

	// CTA flame color — idol color when selected, default purple when not
	const ctaFlameRgb = $derived(selectedIdol?.color_rgb ?? '168,85,247');
	const ctaFlameColor = $derived(selectedIdol?.color ?? '#a855f7');

	// CTA stage name for the button label
	const ctaStageName = $derived(
		selectedIdol
			? (selectedIdol.group_name && selectedIdol.name.startsWith(selectedIdol.group_name)
					? selectedIdol.name.slice(selectedIdol.group_name.length).trim()
					: selectedIdol.name.split(' ').slice(1).join(' ') || selectedIdol.name
				).split('(')[0].trim()
			: ''
	);
</script>

<svelte:head>
	<title>K-Chemistry — Take the Test</title>
</svelte:head>

<div class="relative min-h-dvh bg-[var(--bg-primary)] px-4 py-8 overflow-hidden">

	<!-- StarField — fixed, same depth as landing/result pages -->
	<div class="fixed inset-0 pointer-events-none" style="z-index:0" aria-hidden="true">
		<StarField />
	</div>

	<!-- Calm ambient glow — the single decorative focal moment per step now lives
	     inside each step's own BurstStage, so the page shell stays quiet. -->
	<div class="fixed inset-0 pointer-events-none" style="z-index:0" aria-hidden="true">
		<div
			class="absolute -top-48 -left-48 w-[600px] h-[600px] rounded-full"
			style="background:radial-gradient(circle,#7c3aed 0%,transparent 70%);filter:blur(90px);opacity:0.14"
		></div>
		<div
			class="absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full"
			style="background:radial-gradient(circle,#ec4899 0%,transparent 70%);filter:blur(100px);opacity:0.08"
		></div>
	</div>

	<!-- Header -->
	<div class="relative z-10 max-w-5xl mx-auto mb-10">

		<!-- Top row: back + brand + step dots -->
		<div class="flex items-center justify-between mb-6">
			<a
				href="/"
				class="inline-flex items-center gap-1.5 text-white/35 hover:text-white/65 transition-colors text-sm group"
			>
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="group-hover:-translate-x-0.5 transition-transform duration-200">
					<path d="M19 12H5M12 19l-7-7 7-7"/>
				</svg>
				Back
			</a>

			<!-- Brand -->
			<span class="text-[11px] uppercase tracking-[0.28em] text-white/20 font-medium">
				<span style="color:rgba(168,85,247,0.6)">✦</span> K-Chemistry
			</span>

			<!-- Step dots -->
			<div class="flex gap-1.5">
				{#each [1, 2, 3] as s}
					<div
						class="rounded-full transition-all duration-400"
						style={step >= s
							? 'width:16px;height:6px;background:#a855f7;box-shadow:0 0 8px rgba(168,85,247,0.8)'
							: 'width:6px;height:6px;background:rgba(255,255,255,0.12)'}
					></div>
				{/each}
			</div>
		</div>

		<!-- Progress bar -->
		<div class="h-[3px] rounded-full overflow-hidden" style="background:rgba(255,255,255,0.05)">
			<div
				class="h-full rounded-full transition-all duration-700 ease-out"
				style="width:{progressPct}%;background:linear-gradient(90deg,#7c3aed,#a855f7,#ec4899);box-shadow:0 0 16px rgba(168,85,247,0.7)"
			></div>
		</div>
	</div>

	<!-- STEP 1: Choose idol -->
	{#if step === 1}
		<div class="relative z-10 max-w-5xl mx-auto fade-in">

			<!-- Eyebrow -->
			<div class="flex items-center gap-3 mb-5">
				<div class="flex-1 h-px" style="background:linear-gradient(to right,transparent,rgba(168,85,247,0.3))"></div>
				<p class="text-[10px] uppercase tracking-[0.3em] text-white/25 whitespace-nowrap">Step 1 of 3</p>
				<div class="flex-1 h-px" style="background:linear-gradient(to left,transparent,rgba(168,85,247,0.3))"></div>
			</div>

			<h1 class="text-3xl sm:text-4xl font-['Playfair_Display'] text-white mb-2 leading-tight">
				Who calls to<br>
				<span style="color:rgba(168,85,247,0.85);text-shadow:0 0 32px rgba(168,85,247,0.5)">your heart?</span>
			</h1>
			<p class="text-white/35 text-sm mb-9">Type the name only you would recognize</p>

			<div class="lg:grid lg:grid-cols-[420px_1fr] lg:gap-12 lg:items-start">

			<!-- ═══ Team scene card — one focal moment, no stacked orbit rings ═══ -->
			<div class="mb-10 lg:mb-0 lg:sticky lg:top-10">
				<TradingCard
					accent={ctaFlameColor}
					accentRgb={ctaFlameRgb}
					class="mx-auto max-w-[300px] lg:max-w-none"
				>
					{#snippet bottomLogoBar()}
						<LogoBar color="rgba(255,255,255,0.4)">
							{selectedIdol ? ctaStageName : 'Choose your bias'}
						</LogoBar>
					{/snippet}

					<BurstStage color={ctaFlameColor} colorRgb={ctaFlameRgb} spin={searchResults.length > 0}>
						<div class="flex items-center justify-center" style="width:220px;height:220px">
							{#if use3D}
								<GroupScene colors={groupColors} active={searchResults.length > 0} size={220} />
							{:else}
								<span style="font-size:1.6rem;opacity:0.5">✦</span>
							{/if}
						</div>
					</BurstStage>
				</TradingCard>
			</div>

			<div>

			<!-- Search -->
			<div class="relative mb-3 max-w-md mx-auto">
				<div class="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="11" cy="11" r="8"></circle>
						<path d="m21 21-4.35-4.35"></path>
					</svg>
				</div>
				<input
					type="search"
					bind:value={searchQuery}
					placeholder="Search your bias..."
					class="w-full pl-10 pr-4 py-3 glass rounded-xl text-white placeholder:text-white/30 border border-white/8 focus:outline-none focus:border-purple-500 transition-colors"
				/>
			</div>

			<div class="max-w-md mx-auto mb-8">
				{#if searchQuery.trim().length < 2}
					<p class="text-center text-white/20 text-xs pt-4">Start typing to find them</p>
				{:else if searchResults.length === 0}
					<div class="text-center pt-4">
						<p class="text-white/30 text-sm mb-3">No idols found for "{searchQuery}"</p>
						<button
							onclick={askTheStars}
							disabled={researching}
							class="inline-flex items-center gap-2 text-[13px] font-medium px-4 py-2 rounded-full transition-colors disabled:opacity-50"
							style="background:rgba(168,85,247,0.12);border:1px solid rgba(168,85,247,0.3);color:#c084fc"
						>
							{#if researching}
								<span class="w-1 h-1 rounded-full bg-current animate-pulse"></span>
								Asking the stars...
							{:else}
								<span style="font-size:0.85em">✦</span> Ask the stars
							{/if}
						</button>
					</div>
				{:else}
					<div class="glass rounded-xl overflow-hidden divide-y divide-white/5">
						{#each searchResults as idol (idol.id)}
							{@const idolStage = idol.group_name && idol.name.startsWith(idol.group_name)
								? idol.name.slice(idol.group_name.length).trim().split('(')[0].trim()
								: idol.name}
							<button
								onclick={() => selectIdol(idol)}
								class="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors relative"
								style={selectedIdol?.id === idol.id ? `background:rgba(${idol.color_rgb},0.12)` : ''}
							>
								<span class="w-1 h-8 rounded-full flex-shrink-0" style="background:{idol.color}"></span>
								<span class="flex-1 min-w-0">
									<span class="block text-white text-sm font-medium truncate">{idolStage}</span>
									{#if idol.group_name}
										<span class="block text-white/35 text-xs truncate">{idol.group_name}</span>
									{/if}
								</span>
								{#if idol.mbti}
									<span class="text-[10px] font-mono px-1.5 py-[3px] rounded-md flex-shrink-0"
										style="background:rgba({idol.color_rgb},0.14);color:{idol.color}">{idol.mbti}</span>
								{/if}
								{#if selectedIdol?.id === idol.id}
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={idol.color} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="flex-shrink-0"><path d="M20 6L9 17l-5-5"/></svg>
								{/if}
							</button>
						{/each}
					</div>
				{/if}
			</div>

			{#if error}
				<p class="text-red-400 text-sm mb-4 text-center">{error}</p>
			{/if}

			<!-- CTA stage — own section with breathing room and dramatic treatment -->
			<div class="relative mt-12 pb-8">
				<!-- Fade-up vignette behind the CTA so it has its own dark "stage" -->
				<div
					class="absolute inset-x-0 bottom-0 pointer-events-none"
					style="top:-60px;background:linear-gradient(to bottom,transparent 0%,rgba(8,8,16,0.55) 60%,rgba(8,8,16,0.8) 100%);border-radius:24px"
				></div>

				<!-- Eyebrow divider -->
				<div class="flex items-center gap-4 mb-10 relative">
					<div class="flex-1 h-px" style="background:linear-gradient(to right,transparent,rgba({ctaFlameRgb},0.2))"></div>
					<p class="text-[10px] uppercase tracking-[0.32em] whitespace-nowrap transition-all duration-500" style="color:rgba({ctaFlameRgb},0.45)">
						{selectedIdol ? `${ctaStageName} awaits` : 'choose your bias'}
					</p>
					<div class="flex-1 h-px" style="background:linear-gradient(to left,transparent,rgba({ctaFlameRgb},0.2))"></div>
				</div>

				<!-- Flames + button, centered -->
				<div class="relative flex justify-center">
					<div style="position:relative;display:inline-flex;flex-direction:column;align-items:center;gap:0">

						<!-- Flame bars — exact landing page pattern, 3D perspective -->
						<div style="position:relative;z-index:1;height:84px;perspective:380px">
							<div style="display:flex;align-items:flex-end;gap:3px;height:100%;transform:rotateX(12deg);transform-style:preserve-3d">
								{#each barHeights as h, i}
									<div style="
										width:5px;height:{h}px;flex-shrink:0;
										background:linear-gradient(to top,rgba({ctaFlameRgb},0.95) 0%,rgba({ctaFlameRgb},0.7) 40%,rgba(236,72,153,0.3) 75%,transparent 100%);
										border-radius:3px 3px 1px 1px;
										transform-origin:bottom center;
										animation:flame-bar {barDurations[i]}s ease-in-out {barDelays[i]}s infinite alternate;
										filter:blur(0.4px);
									"></div>
								{/each}
							</div>
						</div>

						<!-- orb-btn — same class as landing page hero button -->
						<button
							onclick={goToStep2}
							disabled={!selectedIdol}
							class="orb-btn orb-btn-idol group relative z-10 disabled:opacity-40 disabled:cursor-not-allowed"
							style="--btn-rgb:{ctaFlameRgb}"
						>
							<span class="relative z-10 flex items-center gap-3">
								<span style="font-size:0.85em;opacity:0.6">✦</span>
								{selectedIdol ? `Continue with ${ctaStageName}` : 'Select an idol first'}
							</span>
							<svg
								class="relative z-10 group-hover:translate-x-1 transition-transform duration-200"
								width="18" height="18" viewBox="0 0 24 24" fill="none"
								stroke="currentColor" stroke-width="2.5"
								stroke-linecap="round" stroke-linejoin="round"
							>
								<path d="M5 12h14M12 5l7 7-7 7"/>
							</svg>
						</button>

						<!-- Ground glow beneath button -->
						<div style="
							position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);
							width:300px;height:50px;
							background:radial-gradient(ellipse,rgba({ctaFlameRgb},0.28) 0%,transparent 70%);
							filter:blur(16px);border-radius:50%;pointer-events:none;
							animation:orb-glow 3.5s ease-in-out infinite;
						"></div>
					</div>
				</div>
			</div>

			</div>
			</div>
		</div>

	<!-- STEP 2: About you -->
	{:else if step === 2}
		{@const s2rgb = selectedIdol?.color_rgb ?? '168,85,247'}
		{@const s2color = selectedIdol?.color ?? '#a855f7'}
		{@const s2stage = selectedIdol ? (
			selectedIdol.group_name && selectedIdol.name.startsWith(selectedIdol.group_name)
				? selectedIdol.name.slice(selectedIdol.group_name.length).trim()
				: selectedIdol.name.split(' ').slice(1).join(' ') || selectedIdol.name
		).split('(')[0].trim() : ''}
		{@const s2initial = s2stage.length <= 4 ? s2stage : s2stage[0]?.toUpperCase() ?? ''}

		<div class="relative z-10 max-w-5xl mx-auto fade-in">

			<!-- Back link — top left, outside the card feel -->
			<div class="flex justify-start mb-8">
				<button
					onclick={() => { step = 1; error = ''; }}
					class="inline-flex items-center gap-1.5 text-white/30 hover:text-white/60 transition-colors text-sm group"
				>
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="group-hover:-translate-x-0.5 transition-transform">
						<path d="M19 12H5M12 19l-7-7 7-7"/>
					</svg>
					Back
				</button>
			</div>

			<div class="lg:grid lg:grid-cols-[420px_1fr] lg:gap-12 lg:items-start">

			<!-- ═══ Compact confirmation strip — condensed, not a repeat of step 1's big card ═══ -->
			<div class="mb-10 lg:mb-0 lg:sticky lg:top-10">
				<TradingCard accent={s2color} accentRgb={s2rgb} size="compact" class="max-w-md mx-auto lg:max-w-none">
					<div class="relative flex-shrink-0 rounded-full overflow-hidden flex items-center justify-center"
						style="width:76px;height:76px;background:rgba({s2rgb},0.12)">
						{#if use3D}
							<IdolAvatar gender={selectedIdol?.gender ?? null} color={s2color} size={76} />
						{:else}
							<span class="select-none font-['Playfair_Display'] font-bold"
								style="font-size:{s2initial.length <= 2 ? '1.9rem' : '1.3rem'};color:{s2color}"
							>{s2initial}</span>
						{/if}
					</div>
					<div class="flex-1 min-w-0 text-left">
						<p class="diagonal-type ink-outline text-white text-xl leading-tight">{s2stage}</p>
						{#if selectedIdol?.group_name}
							<p class="text-xs mt-2.5" style="color:rgba(255,255,255,0.38)">{selectedIdol.group_name}</p>
						{/if}
						{#if selectedIdol?.mbti}
							<div class="mt-2">
								<LogoBar color={s2color}>{selectedIdol.mbti}</LogoBar>
							</div>
						{/if}
					</div>
				</TradingCard>
			</div>

			<!-- Form column -->
			<div>

			<!-- Form -->
			<div class="text-left space-y-7">

				<!-- Name -->
				<div>
					<p class="text-[11px] text-white/35 uppercase tracking-[0.22em] mb-3">Your name</p>
					<input
						id="user-name"
						bind:value={userName}
						placeholder="What do they call you..."
						required
						class="w-full px-4 py-3.5 rounded-xl text-white placeholder:text-white/20 border transition-colors focus:outline-none"
						style="background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.08)"
						onfocus={(e) => { e.currentTarget.style.borderColor = s2color; e.currentTarget.style.background = `rgba(${s2rgb},0.07)`; }}
						onblur={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
					/>
				</div>

				<!-- MBTI -->
				<div>
					<p class="text-[11px] text-white/35 uppercase tracking-[0.22em] mb-3">MBTI <span class="normal-case tracking-normal text-white/18">— optional</span></p>
					<div
						class="grid grid-cols-4 gap-1.5"
						style="--mbti-bg:rgba({s2rgb},0.16);--mbti-color:{s2color};--mbti-glow:rgba({s2rgb},0.28)"
						role="group"
						aria-label="MBTI type"
					>
						{#each MBTI_TYPES as type (type)}
							<button
								onclick={() => { userMBTI = userMBTI === type ? '' : type; }}
								class="mbti-btn py-2 rounded-lg text-xs font-mono transition-all duration-150 border active:scale-95"
								class:active={userMBTI === type}
							>{type}</button>
						{/each}
					</div>
					{#if userMBTI}
						<p class="mt-2.5 text-[12px] leading-snug" style="color:rgba({s2rgb},0.65)">
							{MBTI_DESC[userMBTI]}
						</p>
					{/if}
				</div>

				<!-- Birth date -->
				<div>
					<p class="text-[11px] text-white/35 uppercase tracking-[0.22em] mb-3">Date of birth <span class="normal-case tracking-normal text-white/18">— optional</span></p>
					<input
						id="user-birth"
						type="date"
						bind:value={userBirthDate}
						class="w-full px-4 py-3.5 rounded-xl text-white border transition-colors focus:outline-none [color-scheme:dark]"
						style="background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.08)"
						onfocus={(e) => { e.currentTarget.style.borderColor = s2color; e.currentTarget.style.background = `rgba(${s2rgb},0.07)`; }}
						onblur={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
					/>
				</div>
			</div>

			{#if error}
				<p class="text-red-400 text-sm mt-5 text-left">{error}</p>
			{/if}

			<!-- CTA: flames + orb-btn -->
			<div class="mt-12">
				<div style="position:relative;display:flex;justify-content:center">
					<div style="position:relative;display:inline-flex;flex-direction:column;align-items:center;gap:0">
						<div style="position:relative;z-index:1;height:84px;perspective:380px">
							<div style="display:flex;align-items:flex-end;gap:3px;height:100%;transform:rotateX(12deg);transform-style:preserve-3d">
								{#each barHeights as h, i}
									<div style="
										width:5px;height:{h}px;flex-shrink:0;
										background:linear-gradient(to top,rgba({s2rgb},0.95) 0%,rgba({s2rgb},0.7) 40%,rgba(236,72,153,0.3) 75%,transparent 100%);
										border-radius:3px 3px 1px 1px;
										transform-origin:bottom center;
										animation:flame-bar {barDurations[i]}s ease-in-out {barDelays[i]}s infinite alternate;
										filter:blur(0.4px);
									"></div>
								{/each}
							</div>
						</div>
						<button
							onclick={submitTest}
							disabled={!userName.trim() || loading}
							class="orb-btn orb-btn-idol group relative z-10 disabled:opacity-40 disabled:cursor-not-allowed"
							style="--btn-rgb:{s2rgb}"
						>
							<span class="relative z-10 flex items-center gap-3">
								<span style="font-size:0.85em;opacity:0.6">✦</span>
								{loading ? 'Reading the stars...' : 'Reveal Our Chemistry'}
							</span>
							{#if !loading}
								<svg class="relative z-10 group-hover:translate-x-1 transition-transform duration-200" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
									<path d="M5 12h14M12 5l7 7-7 7"/>
								</svg>
							{/if}
						</button>
						<div style="position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);width:300px;height:50px;background:radial-gradient(ellipse,rgba({s2rgb},0.28) 0%,transparent 70%);filter:blur(16px);border-radius:50%;pointer-events:none;animation:orb-glow 3.5s ease-in-out infinite"></div>
					</div>
				</div>
				<p class="text-white/15 text-[11px] mt-8 tracking-widest text-center">THE STARS HAVE WAITED LONG ENOUGH</p>
			</div>

			</div>
			</div>
		</div>

	<!-- STEP 3: Loading -->
	{:else if step === 3}
		{@const s3rgb = selectedIdol?.color_rgb ?? '168,85,247'}
		{@const s3color = selectedIdol?.color ?? '#a855f7'}
		{@const s3stage = selectedIdol ? (
			selectedIdol.group_name && selectedIdol.name.startsWith(selectedIdol.group_name)
				? selectedIdol.name.slice(selectedIdol.group_name.length).trim()
				: selectedIdol.name.split(' ').slice(1).join(' ') || selectedIdol.name
		).split('(')[0].trim() : ''}
		{@const s3initial = s3stage.length <= 4 ? s3stage : s3stage[0]?.toUpperCase() ?? ''}
		{@const userInitial = userName.trim()[0]?.toUpperCase() ?? '?'}

		<div class="relative z-10 w-full max-w-2xl mx-auto text-center fade-in pt-10 pb-16 px-4">

			<!-- Single backdrop layer — replaces the old dual ambient glow clouds -->
			<div class="absolute inset-0 burst-bg pointer-events-none" style="--idol-color-rgb:{s3rgb}" aria-hidden="true"></div>

			<!-- Eyebrow -->
			<p class="text-[10px] tracking-[0.32em] uppercase mb-12" style="color:rgba(255,255,255,0.18)">✦ the cosmos is reading ✦</p>

			<!-- Main visual: user sphere — heart — idol sphere -->
			<div class="flex items-center justify-center gap-0 mb-14">

				<!-- User sphere -->
				<div class="relative flex-shrink-0 contour-frame flex items-center justify-center" style="width:110px;height:110px;border-radius:50%;background:#0c0c10;--idol-color-rgb:255,255,255">
					<div class="absolute inset-[-18px] rounded-full pointer-events-none"
						style="background:radial-gradient(circle,rgba(255,255,255,0.1) 0%,transparent 65%);filter:blur(20px)"
					></div>
					<span class="relative font-['Playfair_Display'] font-bold select-none"
						style="font-size:2.1rem;color:white;text-shadow:0 0 22px rgba(255,255,255,0.9),0 0 48px rgba(255,255,255,0.4)"
					>{userInitial}</span>
				</div>

				<!-- Connection + heartbeat -->
				<div class="relative flex-shrink-0 flex items-center justify-center" style="width:150px;height:110px">
					<!-- Energy beam: user → heart -->
					<div class="absolute pointer-events-none"
						style="top:50%;right:50%;transform:translateY(-50%);width:65px;height:1px;background:linear-gradient(to right,rgba(255,255,255,0.22),transparent);animation:pulse 2.4s ease-in-out infinite"
					></div>
					<!-- Energy beam: idol → heart -->
					<div class="absolute pointer-events-none"
						style="top:50%;left:50%;transform:translateY(-50%);width:65px;height:1px;background:linear-gradient(to left,rgba({s3rgb},0.42),transparent);animation:pulse 2.4s ease-in-out infinite;animation-delay:0.5s"
					></div>
					<!-- Heartbeat -->
					<div class="relative" style="width:90px;height:90px">
						<div class="absolute inset-0 rounded-full pointer-events-none"
							style="background:radial-gradient(circle,rgba(236,72,153,0.32) 0%,transparent 65%);filter:blur(14px);animation:heartbeat 1.1s ease-in-out infinite"
						></div>
						<svg viewBox="0 0 24 24" class="absolute inset-0 w-full h-full p-5" style="animation:heartbeat 1.1s ease-in-out infinite">
							<path fill="url(#heart-grad)" d="M12 21s-7.5-4.6-10.2-9.3C.2 8.8 1.4 5 5 4.1c2.1-.5 4 .4 5 2.1 1-1.7 2.9-2.6 5-2.1 3.6.9 4.8 4.7 3.2 7.6C19.5 16.4 12 21 12 21z"/>
							<defs>
								<linearGradient id="heart-grad" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stop-color="#ffffff"/>
									<stop offset="100%" stop-color="{s3color}"/>
								</linearGradient>
							</defs>
						</svg>
					</div>
				</div>

				<!-- Idol sphere -->
				<div class="relative flex-shrink-0 contour-frame flex items-center justify-center" style="width:110px;height:110px;border-radius:50%;background:#0c0c10;--idol-color-rgb:{s3rgb}">
					<div class="absolute inset-[-18px] rounded-full pointer-events-none"
						style="background:radial-gradient(circle,rgba({s3rgb},0.16) 0%,transparent 65%);filter:blur(20px)"
					></div>
					<span class="relative font-['Playfair_Display'] font-bold select-none"
						style="font-size:{s3initial.length <= 2 ? '2.1rem' : s3initial.length <= 3 ? '1.65rem' : '1.25rem'};color:{s3color};text-shadow:0 0 22px rgba({s3rgb},1),0 0 48px rgba({s3rgb},0.5)"
					>{s3initial}</span>
				</div>

			</div>

			<!-- Names below spheres -->
			<div class="flex justify-between px-2 -mt-10 mb-10" style="padding-left:8px;padding-right:8px">
				<p class="text-[11px] tracking-wide truncate" style="width:110px;color:rgba(255,255,255,0.38)">{userName}</p>
				<div style="width:150px"></div>
				<p class="text-[11px] tracking-wide truncate" style="width:110px;color:rgba({s3rgb},0.55)">{s3stage}</p>
			</div>

			<!-- Heading + subtext -->
			<h2 class="text-2xl font-['Playfair_Display'] text-white mb-2">Analyzing your chemistry…</h2>
			<p class="text-sm mb-10 leading-relaxed" style="color:rgba(255,255,255,0.35)">
				The stars are tracing the thread between
				<span class="font-medium" style="color:rgba(255,255,255,0.7)">{userName}</span>
				and
				<span class="font-semibold" style="color:{s3color}">{s3stage}</span>
			</p>

			<!-- Progress steps -->
			<div class="flex flex-col gap-3.5 max-w-xs mx-auto text-left">
				{#each [
					{label:'Reading your energy field...', delay:0},
					{label:'Mapping compatibility patterns...', delay:0.55},
					{label:'Channeling cosmic insights...', delay:1.1}
				] as item}
					<div class="flex items-center gap-3">
						<div class="w-1.5 h-1.5 rounded-full flex-shrink-0"
							style="background:{s3color};box-shadow:0 0 6px rgba({s3rgb},1);animation:pulse 1.5s ease-in-out infinite;animation-delay:{item.delay}s"
						></div>
						<p class="text-xs tracking-wide" style="color:rgba(255,255,255,0.32)">{item.label}</p>
					</div>
				{/each}
			</div>

		</div>
	{/if}
</div>
