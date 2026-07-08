<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount, onDestroy } from 'svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';
	import StarField from '$lib/components/StarField.svelte';
	import CrystalScene from '$lib/components/three/CrystalScene.svelte';
	import { prefersLite3D } from '$lib/three/setup';
	import type { Idol } from '$lib/stores/test';

	interface Props {
		data: {
			featuredIdols: Idol[];
		};
	}

	let { data }: Props = $props();

	let use3D = $state(false);
	onMount(() => {
		use3D = !prefersLite3D();
	});

	function startTest() {
		goto('/test');
	}

	// KO ↔ EN headline pairs — the main h1 itself rotates
	const pairs = [
		{ en: ['Does your bias', 'feel it too?'],           ko: ['당신의 바이어스는', '느끼고 있을까?'] },
		{ en: ['The universe',   'never makes mistakes'],   ko: ['우주는',           '실수를 하지 않아'] },
		{ en: ['Your connection','is written in the stars'],ko: ['이 연결은',         '별에 새겨져 있어'] },
		{ en: ['It\'s time',     'to find out'],            ko: ['지금이',           '알아볼 시간이야'] }
	];

	let pairIdx  = $state(0);
	let isKo     = $state(false);
	let visible  = $state(true);

	// current two headline lines
	let lines = $derived(isKo ? pairs[pairIdx].ko : pairs[pairIdx].en);

	// subtitle lines — synced with same pairIdx / isKo
	const subPairs = [
		{ en: 'Your name. Your birthday. Your energy.',             ko: '이름. 생일. 에너지.' },
		{ en: "The universe doesn't make mistakes.",                ko: '우주는 실수를 하지 않아.' },
		{ en: 'The stars have known all along.',                    ko: '별들은 처음부터 알고 있었어.' },
		{ en: "There's a reason you can't stop thinking of them.", ko: '이유가 있어, 멈출 수 없는 데엔.' }
	];
	let subLine = $derived(isKo ? subPairs[pairIdx].ko : subPairs[pairIdx].en);

	let ticker: ReturnType<typeof setInterval>;

	onMount(() => {
		ticker = setInterval(() => {
			visible = false;
			setTimeout(() => {
				if (!isKo) {
					isKo = true;                                        // EN → KO
				} else {
					isKo = false;
					pairIdx = (pairIdx + 1) % pairs.length;            // KO → next EN
				}
				visible = true;
			}, 420);
		}, 5500);
	});

	onDestroy(() => clearInterval(ticker));

	// Flame visualizer bars — fixed to avoid SSR/hydration mismatch
	// Heights follow a flame silhouette (taller in middle, short at edges)
	const barHeights = [6,10,16,24,34,46,56,63,68,72,74,76,78,80,80,78,76,74,72,68,63,56,46,34,24,16,10,6];
	const barDurations = [0.65,0.45,0.8,0.5,0.7,0.4,0.85,0.55,0.6,0.75,0.45,0.8,0.5,0.7,0.4,0.8,0.65,0.75,0.45,0.6,0.5,0.85,0.4,0.7,0.55,0.8,0.45,0.6];
	const barDelays    = [0.0,0.35,0.1,0.45,0.2,0.5,0.15,0.3,0.05,0.4,0.25,0.1,0.4,0.15,0.35,0.05,0.5,0.2,0.3,0.0,0.45,0.1,0.25,0.4,0.15,0.3,0.5,0.05];

const reveals = [
		{
			num: '01', icon: 'score',
			title: 'Compatibility Score',
			desc: 'A number that explains the pull you\'ve always felt',
			locked: false,
			color: '#a855f7', rgb: '168,85,247'
		},
		{
			num: '02', icon: 'eye',
			title: 'How They See You',
			desc: 'The side of you your bias would notice first',
			locked: true,
			color: '#818cf8', rgb: '129,140,248'
		},
		{
			num: '03', icon: 'danger',
			title: 'Your Dangerous Side',
			desc: 'The energy that would make them nervous around you',
			locked: true,
			color: '#e879f9', rgb: '232,121,249'
		},
		{
			num: '04', icon: 'signal',
			title: 'Their Message to You',
			desc: 'What they\'d say if they could reach you right now',
			locked: true,
			color: '#c084fc', rgb: '192,132,252'
		}
	];
</script>

<svelte:head>
	<title>K-Chemistry — Does your bias feel it too?</title>
	<meta name="description" content="Your name. Your birthday. Your energy. Find out what your K-pop bias already senses about you." />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="K-Chemistry — Does your bias feel it too?" />
	<meta property="og:description" content="Your name. Your birthday. Your energy. Find out what your K-pop bias already senses about you." />
	<meta property="og:image" content="/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="K-Chemistry — Does your bias feel it too?" />
	<meta name="twitter:description" content="Your name. Your birthday. Your energy. Find out what your K-pop bias already senses about you." />
	<meta name="twitter:image" content="/og-image.png" />
</svelte:head>

<main class="relative min-h-dvh overflow-hidden">
	<AudioPlayer />

	<!-- Stars — fixed so they cover the entire page while scrolling -->
	<div class="fixed inset-0 pointer-events-none" style="z-index:0" aria-hidden="true">
		<StarField />
	</div>

	<!-- ─── HERO ─────────────────────────────────────────────────────── -->
	<section class="relative min-h-dvh flex flex-col items-center justify-center px-6 text-center overflow-hidden">

		<!-- Dot grid -->
		<div
			class="absolute inset-0 z-0 pointer-events-none"
			aria-hidden="true"
			style="background-image: radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px); background-size: 36px 36px; mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 0%, transparent 100%)"
		></div>

		<!-- Ambient 3D crystal — decorative depth, sits behind the headline, skipped entirely on low-end/reduced-motion -->
		{#if use3D}
			<div class="absolute top-[8%] right-[2%] sm:right-[8%] z-[1] pointer-events-none opacity-70 hidden sm:block" aria-hidden="true">
				<CrystalScene color="#a855f7" size={280} />
			</div>
		{/if}

		<!-- Content -->
		<div class="relative z-10 w-full max-w-2xl mx-auto">

			<!-- ✦ badge -->
			<div class="wave-word mb-8" style="--wi:0">
				<span class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-white/30">
					<span style="color:#a855f7">✦</span> Cosmic Compatibility
				</span>
			</div>

			<!-- Main headline — rotates EN ↔ KO, each line waves in -->
			<div class="h-[220px] sm:h-[260px] md:h-[300px] flex flex-col items-center justify-center mb-8">
				{#if visible}
					<h1
						class="font-['Playfair_Display'] leading-[1.08] text-white"
						style="font-family: {isKo ? '\'Noto Sans KR\', \'Playfair Display\', serif' : '\'Playfair Display\', serif'}"
					>
						<span
							class="block hero-line"
							style="--li:0; font-size: clamp(2.6rem, 8vw, 5rem)"
						>{lines[0]}</span>
						<span
							class="block hero-line idol-gradient-text font-bold"
							style="--li:1; font-size: clamp(3rem, 10vw, 6.5rem); --idol-color:#a855f7; --idol-color-rgb:168,85,247"
						>{lines[1]}</span>
					</h1>
				{/if}
			</div>

			<!-- Subtitle — rotates KO/EN in sync with headline -->
			<div class="wave-word text-center mb-10" style="--wi:1; min-height: 2.5rem; display:flex; align-items:center; justify-content:center">
				{#if visible}
					<span
						class="hero-line block text-white/32 text-sm sm:text-base tracking-wide"
						style="--li:0; font-family:{isKo ? '\'Noto Sans KR\', sans-serif' : 'inherit'}"
					>{subLine}</span>
				{/if}
			</div>

			<!-- CTA: Flame visualizer + button -->
			<div class="wave-word" style="--wi:2; margin-top:2rem; display:flex; justify-content:center">
				<div style="position:relative; display:inline-flex; flex-direction:column; align-items:center; gap:0">

					<!-- Flame bars (rise above button like fire from source) -->
					<div style="position:relative; z-index:1; height:84px; perspective:380px">
						<div style="
							display:flex; align-items:flex-end; gap:3px; height:100%;
							transform:rotateX(12deg);
							transform-style:preserve-3d;
						">
							{#each barHeights as h, i}
								<div style="
									width:5px;
									height:{h}px;
									flex-shrink:0;
									background:linear-gradient(
										to top,
										rgba(168,85,247,0.95) 0%,
										rgba(192,100,255,0.7) 40%,
										rgba(236,72,153,0.3) 75%,
										transparent 100%
									);
									border-radius:3px 3px 1px 1px;
									transform-origin:bottom center;
									animation:flame-bar {barDurations[i]}s ease-in-out {barDelays[i]}s infinite alternate;
									filter:blur(0.4px);
								"></div>
							{/each}
						</div>
					</div>

					<!-- Button — sits at base of flames -->
					<button onclick={startTest} class="orb-btn group relative z-10">
						<span class="relative z-10 flex items-center gap-3">
							<span style="font-size:0.85em;opacity:0.6">✦</span>
							Cosmic Compatibility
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
						position:absolute; bottom:-16px; left:50%; transform:translateX(-50%);
						width:300px; height:50px;
						background:radial-gradient(ellipse, rgba(168,85,247,0.28) 0%, transparent 70%);
						filter:blur(16px);
						border-radius:50%;
						pointer-events:none;
						animation:orb-glow 3.5s ease-in-out infinite;
					"></div>

				</div>
			</div>
		</div>

		<!-- Scroll hint -->
		<div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-10">
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M19 9l-7 7-7-7"/>
			</svg>
		</div>
	</section>

	<!-- ─── WHAT YOU'LL DISCOVER ─────────────────────────────────────── -->
	<section class="px-4 py-24 max-w-2xl mx-auto">
		<div class="text-center mb-14">
			<p class="text-white/20 text-[10px] uppercase tracking-[0.3em] mb-3">What awaits you</p>
			<h2 class="text-3xl sm:text-4xl font-['Playfair_Display'] text-white leading-tight">
				Your connection, revealed
			</h2>
		</div>

		<div class="grid sm:grid-cols-2 gap-4">
			{#each reveals as item}
				<div
					class="reveal-card"
					class:unlocked={!item.locked}
					style="--card-color:{item.color};--card-rgb:{item.rgb}"
				>
					<!-- 3D background icon -->
					<div class="card-bg-icon" style="color:{item.color}">
						{#if item.icon === 'score'}
							<!-- Concentric rings — score/target -->
							<svg viewBox="0 0 100 100" fill="none">
								<circle cx="50" cy="50" r="44" stroke="currentColor" stroke-width="1" opacity="0.22"/>
								<circle cx="50" cy="50" r="34" stroke="currentColor" stroke-width="1.5" opacity="0.38"/>
								<circle cx="50" cy="50" r="23" stroke="currentColor" stroke-width="2" opacity="0.6"/>
								<circle cx="50" cy="50" r="7" fill="currentColor" opacity="0.85"/>
								<!-- Tick marks -->
								<line x1="50" y1="4"  x2="50" y2="11"  stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
								<line x1="96" y1="50" x2="89" y2="50"  stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
								<line x1="50" y1="96" x2="50" y2="89"  stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
								<line x1="4"  y1="50" x2="11" y2="50"  stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
							</svg>
						{:else if item.icon === 'eye'}
							<!-- Eye -->
							<svg viewBox="0 0 100 100" fill="none">
								<path d="M10 50 Q30 16 50 16 Q70 16 90 50 Q70 84 50 84 Q30 84 10 50Z" stroke="currentColor" stroke-width="2.5" opacity="0.88"/>
								<circle cx="50" cy="50" r="15" stroke="currentColor" stroke-width="2.5" opacity="0.7"/>
								<circle cx="50" cy="50" r="6" fill="currentColor" opacity="0.9"/>
								<circle cx="55" cy="45" r="2.5" fill="white" opacity="0.4"/>
							</svg>
						{:else if item.icon === 'danger'}
							<!-- Hexagon / geometric shard -->
							<svg viewBox="0 0 100 100" fill="none">
								<polygon points="50,6 93,29 93,71 50,94 7,71 7,29" stroke="currentColor" stroke-width="2.5" opacity="0.88"/>
								<polygon points="50,26 73,39 73,61 50,74 27,61 27,39" stroke="currentColor" stroke-width="1.5" opacity="0.38"/>
								<circle cx="50" cy="50" r="5.5" fill="currentColor" opacity="0.85"/>
							</svg>
						{:else}
							<!-- Signal waves -->
							<svg viewBox="0 0 100 100" fill="none">
								<path d="M14 50 Q26 26 38 50 Q50 74 62 50 Q74 26 86 50" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" opacity="0.88"/>
								<path d="M4 50 Q22 8 40 50 Q58 92 76 50 Q85 29 96 50" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.28"/>
								<circle cx="86" cy="50" r="5" fill="currentColor" opacity="0.9"/>
								<circle cx="86" cy="50" r="10" stroke="currentColor" stroke-width="1.5" opacity="0.28"/>
							</svg>
						{/if}
					</div>

					<!-- Card number -->
					<p class="card-num">{item.num}</p>

					<!-- Text content -->
					<div class="card-content">
						<h3 class="card-title">{item.title}</h3>
						<p class="card-desc">{item.desc}</p>
					</div>

					<!-- Lock badge -->
					{#if item.locked}
						<div class="card-lock">
							<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
								<rect x="3" y="11" width="18" height="11" rx="2"/>
								<path d="M7 11V7a5 5 0 0 1 10 0v4"/>
							</svg>
						</div>
					{/if}

					<!-- Decorative elements -->
					<div class="card-top-line"></div>
					<div class="card-glow"></div>
				</div>
			{/each}
		</div>

		<p class="text-center text-white/18 text-[11px] mt-8 tracking-wide">
			Three revelations unlock with Premium · <span style="color:rgba(255,255,255,0.28)">$3 / mo</span>
		</p>
	</section>

	<!-- ─── BOTTOM CTA ───────────────────────────────────────────────── -->
	<section class="relative px-4 py-28 sm:py-40 text-center overflow-hidden">

		<!-- Deep atmospheric glow -->
		<div class="absolute inset-0 pointer-events-none" aria-hidden="true">
			<div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
				style="width:700px;height:420px;background:radial-gradient(ellipse,rgba(109,40,217,0.22) 0%,rgba(168,85,247,0.07) 45%,transparent 70%);filter:blur(50px)">
			</div>
			<div class="absolute -top-24 -left-24 w-96 h-96 rounded-full"
				style="background:radial-gradient(circle,rgba(168,85,247,1),transparent 70%);filter:blur(80px);opacity:0.055;animation:bg-drift-a 24s ease-in-out infinite">
			</div>
			<div class="absolute -bottom-24 -right-16 w-72 h-72 rounded-full"
				style="background:radial-gradient(circle,rgba(232,121,249,1),transparent 70%);filter:blur(70px);opacity:0.045;animation:bg-drift-b 30s ease-in-out infinite">
			</div>
		</div>

		<div class="relative max-w-xl mx-auto">

			<!-- Eyebrow with decorative lines -->
			<div class="flex items-center gap-5 mb-12 sm:mb-16">
				<div class="flex-1 h-px" style="background:linear-gradient(to right,transparent,rgba(168,85,247,0.3))"></div>
				<p class="text-white/20 text-[9px] uppercase tracking-[0.32em] whitespace-nowrap flex-shrink-0">
					The universe doesn't make mistakes
				</p>
				<div class="flex-1 h-px" style="background:linear-gradient(to left,transparent,rgba(168,85,247,0.3))"></div>
			</div>

			<!-- Main headline -->
			<h2 class="font-['Playfair_Display'] leading-[1.08] text-center mb-7">
				<span class="block text-white" style="font-size:clamp(2.7rem,8vw,4.4rem)">
					Your bias is your bias
				</span>
				<span class="block font-normal italic" style="font-size:clamp(2.7rem,8vw,4.4rem);color:rgba(168,85,247,0.72)">
					for a reason.
				</span>
			</h2>

			<!-- Body -->
			<p class="text-white/28 leading-relaxed text-center mb-12 mx-auto"
				style="font-size:0.9rem;max-width:360px">
				Stop wondering. Find out exactly what kind of connection the two of you share —
				and what they'd say to you if they could.
			</p>

			<!-- CTA -->
			<div class="flex justify-center">
				<button onclick={startTest} class="orb-btn group">
					<span class="relative z-10 flex items-center gap-3">
						<span style="font-size:0.85em;opacity:0.6">✦</span>
						Find Out Now
					</span>
					<svg class="relative z-10 group-hover:translate-x-1 transition-transform duration-200"
						width="18" height="18" viewBox="0 0 24 24" fill="none"
						stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
						<path d="M5 12h14M12 5l7 7-7 7"/>
					</svg>
				</button>
			</div>

		</div>
	</section>

	<!-- ─── FOOTER ───────────────────────────────────────────────────── -->
	<footer class="px-4 py-8 text-center border-t border-white/5">
		<p class="text-white/15 text-xs tracking-wide">
			K-Chemistry · For entertainment purposes only
		</p>
	</footer>
</main>
