<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount, onDestroy } from 'svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';
	import StarField from '$lib/components/StarField.svelte';
	import type { Idol } from '$lib/stores/test';
	import { userStore } from '$lib/stores/user';
	import AuthModal from '$lib/components/AuthModal.svelte';

	interface Props {
		data: {
			featuredIdols: Idol[];
		};
	}

	let { data }: Props = $props();

	let showAuthModal = $state(false);
	const user = $derived($userStore.user);
	const isPremium = $derived($userStore.isPremium);

	function startTest() {
		goto('/test');
	}

	async function handlePricingClick() {
		if (!user) {
			showAuthModal = true;
			return;
		}
		if (isPremium) {
			goto('/dashboard');
			return;
		}
		try {
			const res = await fetch('/api/checkout', { method: 'POST' });
			const { url } = await res.json();
			window.location.href = url;
		} catch {
			alert('Something went wrong.');
		}
	}

	// Headline rotation text
	const pairs = [
		{ en: ['Does your bias', 'feel it too?'],           ko: ['당신의 바이어스는', '느끼고 있을까?'] },
		{ en: ['The universe',   'never makes mistakes'],   ko: ['우주는',           '실수를 하지 않아'] },
		{ en: ['Your connection','is written in the stars'],ko: ['이 연결은',         '별에 새겨져 있어'] },
		{ en: ['It\'s time',     'to find out'],            ko: ['지금이',           '알아볼 시간이야'] }
	];

	let pairIdx  = $state(0);
	let isKo     = $state(false);
	let visible  = $state(true);
	let lines = $derived(isKo ? pairs[pairIdx].ko : pairs[pairIdx].en);

	const subPairs = [
		{ en: 'Your name. Your birthday. Your energy.',             ko: '이름. 생일. 에너지.' },
		{ en: "The universe doesn't make mistakes.",                ko: '우주는 실수를 하지 않아.' },
		{ en: 'The stars have known all along.',                    ko: '별들은 처음부터 알고 있었어.' },
		{ en: "There's a reason you can't stop thinking of them.", ko: '이유가 있어, 멈ultun bo\'lmagan bog\'liqlik.' }
	];
	let subLine = $derived(isKo ? subPairs[pairIdx].ko : subPairs[pairIdx].en);

	let ticker: ReturnType<typeof setInterval>;
	let scrollY = $state(0);

	// Flame visualizer heights
	const barHeights = [6,10,16,24,34,46,56,63,68,72,74,76,78,80,80,78,76,74,72,68,63,56,46,34,24,16,10,6];
	const barDurations = [0.65,0.45,0.8,0.5,0.7,0.4,0.85,0.55,0.6,0.75,0.45,0.8,0.5,0.7,0.4,0.8,0.65,0.75,0.45,0.6,0.5,0.85,0.4,0.7,0.55,0.8,0.45,0.6];
	const barDelays    = [0.0,0.35,0.1,0.45,0.2,0.5,0.15,0.3,0.05,0.4,0.25,0.1,0.4,0.15,0.35,0.05,0.5,0.2,0.3,0.0,0.45,0.1,0.25,0.4,0.15,0.3,0.5,0.05];

	// How it works steps
	const steps = [
		{ num: '01', title: 'Choose Your Bias', desc: 'Pick your K-Pop idol from our roster of 100+ artists across all major groups.', icon: 'heart', color: '#ec4899' },
		{ num: '02', title: 'Share Your Energy', desc: 'Enter your name, birthday, MBTI, zodiac, and passions. Our AI maps your compatibility.', icon: 'sparkle', color: '#a855f7' },
		{ num: '03', title: 'Receive Your Reading', desc: 'Get a compatibility score, personalized insights, and a collectible Concert Pass to share.', icon: 'star', color: '#3b82f6' }
	];

	// Discover Scanner HUD State
	let activeScanTab = $state('score');
	const scanTabs = [
		{
			id: 'score',
			num: '01',
			title: 'Compatibility Score',
			color: '#a855f7',
			rgb: '168,85,247',
			desc: 'A comprehensive numerical index calculated from your birth charts, zodiac resonance, and MBTI types to explain the exact gravitational pull you share.',
			tag: 'GRAVITY_CALIBRATION'
		},
		{
			id: 'eye',
			num: '02',
			title: 'How They See You',
			color: '#6366f1',
			rgb: '99,102,241',
			desc: 'The specific personality traits, aura frequency, and visual energy that your bias would notice first when you walk into the same room.',
			tag: 'AURA_RECONNAISSANCE'
		},
		{
			id: 'danger',
			num: '03',
			title: 'Your Dangerous Side',
			color: '#ec4899',
			rgb: '236,72,153',
			desc: 'The magnetic, chaotic, or intense energy that would make them nervous yet inexplicably drawn closer to you. A reveal of your shadow synergy.',
			tag: 'SHADOW_RESONANCE'
		},
		{
			id: 'message',
			num: '04',
			title: 'Their Message to You',
			color: '#eab308',
			rgb: '234,179,8',
			desc: 'An AI-channeled personal letter capturing exactly what your bias would say to you if they could reach out to you through the stellar matrix right now.',
			tag: 'STELLAR_SIGNAL'
		}
	];

	// Cosmic Scanner HUD active tab object
	const activeTabObj = $derived(scanTabs.find(t => t.id === activeScanTab));

	// Social Media Preview Active Tab
	let socialTab = $state<'instagram' | 'tiktok' | 'twitter'>('instagram');

	// Interactive 3D Tilt Svelte Action
	function tilt(node: HTMLElement, options = { max: 15, scale: 1.05 }) {
		const onMouseMove = (e: MouseEvent) => {
			const rect = node.getBoundingClientRect();
			const x = e.clientX - rect.left;
			const y = e.clientY - rect.top;
			
			const xc = rect.width / 2;
			const yc = rect.height / 2;
			
			const dx = x - xc;
			const dy = y - yc;
			
			const tiltX = (dy / yc) * -options.max;
			const tiltY = (dx / xc) * options.max;
			
			node.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(${options.scale}, ${options.scale}, ${options.scale})`;
		};

		const onMouseLeave = () => {
			node.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
		};

		node.addEventListener('mousemove', onMouseMove);
		node.addEventListener('mouseleave', onMouseLeave);

		return {
			destroy() {
				node.removeEventListener('mousemove', onMouseMove);
				node.removeEventListener('mouseleave', onMouseLeave);
			}
		};
	}

	onMount(() => {
		ticker = setInterval(() => {
			visible = false;
			setTimeout(() => {
				if (!isKo) {
					isKo = true;
				} else {
					isKo = false;
					pairIdx = (pairIdx + 1) % pairs.length;
				}
				visible = true;
			}, 420);
		}, 5500);

		const onScroll = () => { scrollY = window.scrollY; };
		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			clearInterval(ticker);
		};
	});
</script>

<main class="relative min-h-dvh overflow-hidden text-white">
	<AudioPlayer />

	<!-- Ambient Floating Glows (Breathes and moves) -->
	<div class="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
		<div class="absolute w-[800px] h-[800px] rounded-full opacity-[0.25] mix-blend-screen animate-pulse"
			style="top:-20%; left:-10%; background:radial-gradient(circle, #a855f7 0%, #6366f1 50%, transparent 70%); filter:blur(110px); transform: translateY({scrollY * 0.1}px)"></div>
		<div class="absolute w-[700px] h-[700px] rounded-full opacity-[0.2]"
			style="bottom:-10%; right:-10%; background:radial-gradient(circle, #ec4899 0%, #f43f5e 50%, transparent 70%); filter:blur(100px); transform: translateY({scrollY * -0.08}px)"></div>
		<div class="absolute w-[500px] h-[500px] rounded-full opacity-[0.15]"
			style="top:35%; right:15%; background:radial-gradient(circle, #eab308 0%, #f97316 50%, transparent 70%); filter:blur(90px); transform: translateY({scrollY * 0.04}px)"></div>
	</div>

	<!-- Fixed Stars -->
	<div class="fixed inset-0 pointer-events-none" style="z-index:1" aria-hidden="true">
		<StarField />
	</div>

	<!-- Header -->
	<header class="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 md:px-12 md:py-6">
		<a href="/" class="flex items-center gap-1.5 transition-opacity hover:opacity-80">
			<span class="text-purple-400 text-sm opacity-70">✦</span>
			<span class="text-lg font-['Playfair_Display'] font-bold tracking-wide">
				<span class="text-purple-400">K</span><span class="text-white/90">-Chemistry</span>
			</span>
		</a>
		<div>
			{#if user}
				<a href="/dashboard" class="cursor-pointer text-xs font-bold px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-colors">
					Dashboard
				</a>
			{:else}
				<button onclick={() => showAuthModal = true} class="cursor-pointer text-xs font-bold px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white transition-colors">
					Sign In
				</button>
			{/if}
		</div>
	</header>

	<!-- HERO SECTION (Centered clean design) -->
	<section class="relative min-h-dvh flex flex-col items-center justify-center px-6 text-center overflow-hidden z-10">

		<!-- Dot grid backdrop -->
		<div
			class="absolute inset-0 z-0 pointer-events-none"
			aria-hidden="true"
			style="background-image: radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px); background-size: 36px 36px; mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 0%, transparent 100%)"
		></div>

		<!-- Content -->
		<div class="relative z-10 w-full max-w-3xl mx-auto space-y-8">
			<!-- Badge -->
			<div class="wave-word" style="--wi:0">
				<span class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-white/30">
					<span style="color:#a855f7">✦</span> Cosmic Compatibility
				</span>
			</div>

			<!-- Main headline -->
			<div class="h-[180px] sm:h-[220px] md:h-[260px] flex flex-col items-center justify-center">
				{#if visible}
					<h1 class="font-['Playfair_Display'] leading-[1.08] text-white"
						style="font-family: {isKo ? '\'Noto Sans KR\', \'Playfair Display\', serif' : '\'Playfair Display\', serif'}">
						<span class="block hero-line text-4xl sm:text-6xl md:text-7xl font-light">{lines[0]}</span>
						<span class="block hero-line idol-gradient-text text-5xl sm:text-7xl md:text-8xl font-black mt-2"
							style="--idol-color:#a855f7; --idol-color-rgb:168,85,247">{lines[1]}</span>
					</h1>
				{/if}
			</div>

			<!-- Subtitle -->
			<div class="min-h-[2.5rem] flex items-center justify-center">
				{#if visible}
					<p class="hero-line text-white/50 text-base sm:text-lg tracking-wide max-w-xl mx-auto"
						style="font-family:{isKo ? '\'Noto Sans KR\', sans-serif' : 'inherit'}">
						{subLine}
					</p>
				{/if}
			</div>

			<!-- CTA Trigger and Flame design -->
			<div class="flex flex-col items-center pt-4">
				<div class="relative flex flex-col items-center">
					<!-- Mini visualizer -->
					<div class="flex items-end gap-1 mb-2 h-10 perspective-[300px]">
						{#each barHeights.slice(0, 18) as h, i}
							<div style="
								width:4px; height:{h/1.6}px;
								background:linear-gradient(to top, #a855f7 0%, #ec4899 70%, transparent 100%);
								border-radius:2px; transform-origin:bottom center;
								animation:flame-bar {barDurations[i]}s ease-in-out {barDelays[i]}s infinite alternate;
							"></div>
						{/each}
					</div>

					<button onclick={startTest} class="cursor-pointer orb-btn group relative z-10 px-8 py-4">
						<span class="relative z-10 flex items-center gap-3">
							<span style="font-size:0.85em;opacity:0.6">✦</span>
							Calculate Compatibility
						</span>
						<svg class="relative z-10 group-hover:translate-x-1 transition-transform duration-200" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
							<path d="M5 12h14M12 5l7 7-7 7"/>
						</svg>
					</button>
					<div class="absolute -bottom-4 w-[200px] h-[30px] bg-purple-500/20 blur-[15px] rounded-full pointer-events-none"></div>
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

	<!-- ── FEATURED IDOLS / CHOOSE YOUR BIAS ── -->
	<section class="relative py-24 px-6 z-10 bg-[#040408]">
		<div class="w-full max-w-6xl mx-auto space-y-12">
			<div class="text-center space-y-3">
				<p class="text-purple-400 text-[10px] uppercase tracking-[0.3em]">Choose Your Orbit</p>
				<h2 class="text-3xl sm:text-5xl font-['Playfair_Display'] text-white">Match with <span class="italic text-purple-300">Featured Idols</span></h2>
				<p class="text-white/45 text-xs sm:text-sm max-w-md mx-auto">
					Select your K-Pop bias below to instantly launch your cosmic compatibility reading.
				</p>
			</div>

			<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
				{#each data.featuredIdols as idol}
					<button
						onclick={() => goto(`/test?idol=${idol.id}`)}
						use:tilt={{ max: 12, scale: 1.04 }}
						class="cursor-pointer group relative rounded-2xl bg-white/[0.02] border border-white/5 p-4 text-center overflow-hidden transition-all duration-300 hover:bg-white/[0.04] hover:border-purple-500/20 hover:shadow-[0_15px_30px_rgba(var(--idol-color-rgb),0.15)] flex flex-col items-center justify-between min-h-[220px]"
						style="--idol-color:{idol.color}; --idol-color-rgb:{idol.color_rgb || '168,85,247'}"
					>
						<!-- Dynamic Glow core behind photo -->
						<div class="absolute -inset-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full"
							style="background: radial-gradient(circle, rgba(var(--idol-color-rgb),0.12) 0%, transparent 60%); filter:blur(15px); pointer-events:none"></div>

						<!-- Void-like silhouette K-Pop avatar representation -->
						<div class="relative w-20 h-20 rounded-full overflow-hidden bg-black/60 border border-white/10 flex items-center justify-center group-hover:scale-105 transition-transform duration-300"
							style="box-shadow: 0 0 15px rgba(var(--idol-color-rgb),0.15)">
							<!-- Cosmic galaxy fill inside circle -->
							<div class="absolute inset-0 bg-gradient-to-tr from-purple-950 via-black to-pink-950 opacity-80"></div>
							<div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(var(--idol-color-rgb),0.3)_0%,transparent_70%)]"></div>
							<!-- Mystical hair & silhouette face felt but not visible -->
							<svg class="w-14 h-14 text-white/20 transition-all duration-500 group-hover:text-[var(--idol-color)]" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.5">
								<!-- Hair lines flow -->
								<path d="M22,38 Q15,18 50,13 Q85,18 78,38 Q88,58 78,78 Q50,73 22,78 Q12,58 22,38" stroke-linecap="round" stroke-linejoin="round" />
								<!-- Shadow profile mask -->
								<path d="M36,44 Q50,47 64,44 Q68,58 50,68 Q32,58 36,44" fill="black" opacity="0.3" />
								<!-- Glowing stellar dots for eyes -->
								<circle cx="44" cy="48" r="1.5" fill="currentColor" class="animate-pulse" />
								<circle cx="56" cy="48" r="1.5" fill="currentColor" class="animate-pulse" />
								<!-- Sparkle dot on hair -->
								<polygon points="50,20 52,25 57,25 53,28 55,33 50,30 45,33 47,28 43,25 48,25" fill="currentColor" opacity="0.5" />
							</svg>
						</div>

						<!-- Name & Group info -->
						<div class="space-y-1 mt-3">
							<h3 class="text-xs font-bold text-white tracking-wide group-hover:text-purple-300 transition-colors">{idol.name}</h3>
							<p class="text-[9px] text-white/40 uppercase tracking-widest">{idol.group_name || 'Solo'}</p>
						</div>

						<!-- MBTI tag -->
						<span class="mt-3 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[8px] font-bold text-white/50 group-hover:text-white group-hover:border-purple-500/20 transition-all font-mono uppercase">
							{idol.mbti || '????'}
						</span>
					</button>
				{/each}

				<!-- 100+ More Request/Find Bias card -->
				<button
					onclick={startTest}
					use:tilt={{ max: 12, scale: 1.04 }}
					class="cursor-pointer group relative rounded-2xl bg-white/[0.02] border border-white/5 p-4 text-center overflow-hidden transition-all duration-300 hover:bg-purple-950/20 hover:border-purple-500/40 hover:shadow-[0_15px_30px_rgba(168,85,247,0.25)] flex flex-col items-center justify-between min-h-[220px]"
				>
					<!-- Cosmic Glow core -->
					<div class="absolute -inset-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full"
						style="background: radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 60%); filter:blur(15px); pointer-events:none"></div>

					<!-- Plus icon surrounded by dotted circle -->
					<div class="relative w-20 h-20 rounded-full border border-dashed border-white/20 flex items-center justify-center group-hover:border-purple-400 group-hover:scale-105 transition-all duration-300">
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-white/40 group-hover:text-purple-400"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
					</div>

					<!-- Name & Group info -->
					<div class="space-y-1 mt-3">
						<h3 class="text-xs font-bold text-white tracking-wide group-hover:text-purple-300 transition-colors">Request Idol</h3>
						<p class="text-[9px] text-white/40 uppercase tracking-widest">100+ More in Database</p>
					</div>

					<!-- Request tag -->
					<span class="mt-3 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-[8px] font-bold text-purple-300 transition-all font-mono uppercase">
						FIND YOUR BIAS
					</span>
				</button>
			</div>
		</div>
	</section>

	<!-- SOCIAL MEDIA SHOWCASE SECTION -->
	<section class="relative py-32 px-6 z-10 bg-[#06060c] border-y border-white/5">
		<div class="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
			
			<!-- Left side: Interactive Mockup Smartphone -->
			<div class="lg:col-span-5 flex justify-center order-2 lg:order-1">
				<div use:tilt={{ max: 10, scale: 1.02 }} class="w-[310px] h-[610px] bg-[#0c0c14] rounded-[3rem] p-3.5 border-4 border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] relative overflow-hidden transition-all duration-300">
					<!-- Notch / Dynamic Island -->
					<div class="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-7 bg-black rounded-full z-40 flex items-center justify-center">
						<div class="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800 ml-16"></div>
					</div>
					
					<!-- Phone Screen Content -->
					<div class="w-full h-full rounded-[2.2rem] overflow-hidden relative bg-black select-none">
						
						<!-- Instagram Story Preview (Collage: AI Duo + Stats + Ticket) -->
						{#if socialTab === 'instagram'}
							<div class="w-full h-full bg-gradient-to-tr from-[#f97316] via-[#d946ef] to-[#8b5cf6] p-4 flex flex-col justify-between relative text-white">
								<!-- IG story header -->
								<div class="flex items-center justify-between pt-6">
									<div class="flex items-center gap-2">
										<div class="w-7 h-7 rounded-full bg-white/20 border border-white/40 flex items-center justify-center font-black text-[9px]">F</div>
										<div>
											<p class="text-[9px] font-bold">firdavs_dev</p>
											<p class="text-[7px] text-white/70">1h · Cosmic Synergy</p>
										</div>
									</div>
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
								</div>

								<!-- Main Collage Wrapper -->
								<div class="flex-1 flex flex-col justify-center gap-3 my-auto py-2">
									
									<!-- 1. AI Duo Polaroid Photocard -->
									<div class="w-[180px] mx-auto rounded-lg bg-white p-2 pb-3 shadow-2xl rotate-[-2deg] relative z-10 transition-transform duration-500 hover:rotate-0">
										<!-- Glowing stage photo area -->
										<div class="w-full aspect-[1/1.1] rounded bg-gradient-to-tr from-[#2e0854] via-[#700851] to-[#0f0c24] relative overflow-hidden flex flex-col items-center justify-center">
											<div class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.35)_0%,transparent_70%)] animate-pulse"></div>
											<!-- stage spotlights vector -->
											<svg class="absolute top-0 w-full h-full opacity-60 text-white/20" viewBox="0 0 100 100" fill="currentColor">
												<polygon points="10,0 50,70 20,0" />
												<polygon points="90,0 50,70 80,0" />
											</svg>
											<!-- silhouettes -->
											<div class="relative w-16 h-16 flex items-end justify-center gap-1 opacity-90">
												<div class="w-7 h-10 bg-white/30 rounded-t-full relative">
													<div class="w-4 h-4 bg-white/40 rounded-full absolute -top-4 left-1.5"></div>
												</div>
												<div class="w-6 h-12 bg-pink-500/40 rounded-t-full relative">
													<div class="w-4 h-4 bg-pink-500/50 rounded-full absolute -top-4 left-1"></div>
												</div>
											</div>
											<!-- Heart sticker -->
											<svg class="absolute top-2 right-2 text-pink-400 animate-bounce" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
										</div>
										<!-- polaroid label -->
										<p class="text-[7px] text-slate-800 font-bold text-center mt-2 font-mono tracking-widest">LISA & FIRDAVS // AI DUO</p>
									</div>

									<!-- 2. Test Results Rating Pills -->
									<div class="w-full bg-black/40 border border-white/10 rounded-xl p-3 backdrop-blur-md space-y-1.5 text-center">
										<p class="text-[8px] font-mono text-purple-300 font-black tracking-widest uppercase">SYNERGY CALIBRATION</p>
										
										<div class="grid grid-cols-2 gap-1.5 text-[8px] font-mono text-white/80">
											<div class="bg-white/5 py-1 px-1.5 rounded flex justify-between">
												<span>Zodiac:</span> <span class="text-pink-400 font-bold">89%</span>
											</div>
											<div class="bg-white/5 py-1 px-1.5 rounded flex justify-between">
												<span>MBTI:</span> <span class="text-purple-400 font-bold">74%</span>
											</div>
											<div class="bg-white/5 py-1 px-1.5 rounded flex justify-between">
												<span>Energy:</span> <span class="text-yellow-400 font-bold">78%</span>
											</div>
											<div class="bg-white/5 py-1 px-1.5 rounded flex justify-between">
												<span>Total:</span> <span class="text-blue-400 font-bold">78%</span>
											</div>
										</div>
									</div>

									<!-- 3. Miniature Concert Pass -->
									<div class="w-full rounded-xl bg-gradient-to-r from-[#0d0d15] to-[#050508] border border-white/10 p-2.5 relative overflow-hidden text-left flex items-center justify-between">
										<!-- cuts -->
										<div class="absolute top-1/2 -translate-y-1/2 -left-1.5 w-3 h-3 bg-[#d946ef] rounded-full"></div>
										<div class="absolute top-1/2 -translate-y-1/2 -right-1.5 w-3 h-3 bg-[#8b5cf6] rounded-full"></div>
										
										<div class="space-y-0.5 font-mono text-[7px]">
											<p class="text-white font-bold leading-none">VIP TICKET #091FE2</p>
											<p class="text-white/40 leading-none">PASSENGER: FIRDAVS</p>
										</div>

										<div class="w-7 h-7 bg-[#0a0a0f] border border-white/10 rounded p-0.5 flex items-center justify-center">
											<img src="https://api.qrserver.com/v1/create-qr-code/?size=40x40&data={encodeURIComponent('https://k-chemistry.com')}&color=a855f7&bgcolor=0a0a0f" alt="QR" class="w-full h-full object-contain" />
										</div>
									</div>

								</div>

								<!-- IG music sticker -->
								<div class="rounded-xl bg-white/20 border border-white/20 px-3 py-1.5 backdrop-blur-md flex items-center gap-2 w-fit mx-auto mb-4">
									<svg class="animate-bounce" width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M9 18V5l12-2v13M9 15c0-1.6 1.3-3 3-3s3 1.3 3 3-1.3 3-3 3-3-1.3-3-3Zm12-2c0-1.6 1.3-3 3-3s3 1.3 3 3-1.3 3-3 3-3-1.3-3-3Z"/></svg>
									<span class="text-[8px] font-bold">BLACKPINK - Pink Venom</span>
								</div>
							</div>
						{/if}

						<!-- TikTok Screen Preview (Collage: AI Duo + Stats + Ticket) -->
						{#if socialTab === 'tiktok'}
							<div class="w-full h-full bg-[#08080c] p-4 flex flex-col justify-between relative text-white">
								<div class="absolute inset-0 bg-gradient-to-b from-purple-900/10 via-[#0c0c16] to-[#04040a] pointer-events-none"></div>
								
								<!-- Main Collage Wrapper Inside TikTok Video -->
								<div class="flex-1 flex flex-col justify-center gap-3 relative z-10 my-auto py-2">
									
									<!-- 1. AI Duo Polaroid Photocard -->
									<div class="w-[170px] mx-auto rounded-lg bg-white p-2 pb-3 shadow-2xl relative z-10 transition-transform duration-500 hover:scale-105">
										<!-- Glowing stage photo area -->
										<div class="w-full aspect-[1/1.1] rounded bg-gradient-to-tr from-[#160d30] via-[#540870] to-[#0a0515] relative overflow-hidden flex flex-col items-center justify-center">
											<div class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.3)_0%,transparent_70%)] animate-pulse"></div>
											<!-- silhouettes -->
											<div class="relative w-16 h-16 flex items-end justify-center gap-1 opacity-90">
												<div class="w-7 h-10 bg-white/30 rounded-t-full relative">
													<div class="w-4 h-4 bg-white/40 rounded-full absolute -top-4 left-1.5"></div>
												</div>
												<div class="w-6 h-12 bg-purple-500/40 rounded-t-full relative">
													<div class="w-4 h-4 bg-purple-500/50 rounded-full absolute -top-4 left-1"></div>
												</div>
											</div>
										</div>
										<!-- polaroid label -->
										<p class="text-[7px] text-slate-800 font-bold text-center mt-2 font-mono tracking-widest">LISA & FIRDAVS // AI DUO</p>
									</div>

									<!-- 2. Match Score Synergy Stats -->
									<div class="w-full bg-black/50 border border-white/10 rounded-xl p-3 backdrop-blur-md space-y-2 text-center">
										<p class="text-3xl font-black text-pink-400 font-mono tracking-tight animate-pulse">78%</p>
										<p class="text-[7px] text-white/50 font-mono uppercase tracking-widest leading-none">Synergy Index</p>
										
										<div class="space-y-1 text-left text-[8px] font-mono text-white/60">
											<p>Zodiac Synergy: <span class="text-yellow-400 font-bold">89% Leo & Taurus Match</span></p>
											<p>MBTI Synergy: <span class="text-purple-400 font-bold">74% VIP Synergy</span></p>
										</div>
									</div>

									<!-- 3. Ticket Pass -->
									<div class="w-full rounded-xl bg-gradient-to-r from-[#0d0d15] to-[#050508] border border-white/10 p-2.5 relative overflow-hidden text-left flex items-center justify-between">
										<div class="absolute top-1/2 -translate-y-1/2 -left-1.5 w-3 h-3 bg-[#08080c] rounded-full"></div>
										<div class="absolute top-1/2 -translate-y-1/2 -right-1.5 w-3 h-3 bg-[#08080c] rounded-full"></div>
										
										<div class="space-y-0.5 font-mono text-[7px]">
											<p class="text-white font-bold leading-none">COSMIC PASS #091FE2</p>
											<p class="text-white/40 leading-none">DESTINATION: LISA</p>
										</div>

										<div class="w-7 h-7 bg-[#0a0a0f] border border-white/10 rounded p-0.5 flex items-center justify-center">
											<img src="https://api.qrserver.com/v1/create-qr-code/?size=40x40&data={encodeURIComponent('https://k-chemistry.com')}&color=a855f7&bgcolor=0a0a0f" alt="QR" class="w-full h-full object-contain" />
										</div>
									</div>

								</div>

								<!-- TikTok Icons Overlay (Right aligned) -->
								<div class="absolute right-3 bottom-20 flex flex-col items-center gap-4 z-25">
									<div class="w-9 h-9 rounded-full bg-slate-800/80 border border-slate-700/50 flex items-center justify-center">
										<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="text-white"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
									</div>
									<div class="w-9 h-9 rounded-full bg-slate-800/80 border border-slate-700/50 flex items-center justify-center">
										<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-white"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
									</div>
									<div class="w-9 h-9 rounded-full bg-slate-800/80 border border-slate-700/50 flex items-center justify-center">
										<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-white"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
									</div>
									<div class="w-9 h-9 rounded-full bg-slate-800/80 border border-slate-700/50 flex items-center justify-center">
										<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-white"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>
									</div>
								</div>

								<div class="z-20 text-left pt-2 pb-6 px-2">
									<p class="text-xs font-bold font-mono">@firdavs_dev</p>
									<p class="text-[9px] text-white/80 mt-1">Lisa bilan compatibility natijamiz 78%! Testni k-chemistry.com da topshiring ✦ #kpop #chemistry</p>
								</div>
							</div>
						{/if}

						<!-- Twitter/X Post Preview -->
						{#if socialTab === 'twitter'}
							<div class="w-full h-full bg-[#000000] p-4 flex flex-col justify-between text-white font-sans">
								<div class="pt-6">
									<div class="flex items-center gap-2 mb-3">
										<div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold">F</div>
										<div>
											<p class="text-[11px] font-bold leading-tight">Firdavs <span class="text-white/40 text-[9px] font-normal">@firdavs_dev</span></p>
											<p class="text-[8px] text-white/40">Just now</p>
										</div>
									</div>

									<p class="text-[10px] leading-relaxed text-white/90 mb-3">
										Lisa (BLACKPINK) bilan cosmic chemistry natijamiz 78% chiqdi! Zodical moslik 89%, MBTI synergy 74%. Sizniki qancha? <span class="text-blue-400">k-chemistry.com</span> ✦
									</p>

									<!-- Tweet card containing photocard + ticket details -->
									<div class="rounded-xl border border-white/10 overflow-hidden bg-gradient-to-b from-[#0d0d15] to-[#050508] p-3 text-left relative flex gap-3 items-center">
										<!-- Miniature Polaroid Photo -->
										<div class="w-16 rounded bg-white p-1 pb-1.5 shadow flex-shrink-0">
											<div class="w-full aspect-square rounded bg-gradient-to-tr from-[#160d30] to-[#540870]"></div>
											<p class="text-[5px] text-slate-800 font-bold text-center mt-1">LISA & FIRDAVS</p>
										</div>

										<div class="flex-1 space-y-1">
											<div class="flex items-center justify-between border-b border-white/5 pb-1 text-[7px] font-mono text-purple-400">
												<span>✦ SYNERGY PASS</span>
												<span class="text-white/40">AST-09</span>
											</div>
											<div class="flex justify-between items-center text-[8px] font-mono">
												<div>
													<p class="text-white/30 text-[5px]">PASSENGER</p>
													<p class="font-bold text-white leading-none">FIRDAVS</p>
												</div>
												<div class="text-right">
													<p class="text-white/30 text-[5px]">BIAS</p>
													<p class="font-bold text-pink-400 leading-none">LISA</p>
												</div>
											</div>
											<div class="py-1 bg-white/5 rounded text-center text-[7px] text-pink-400 font-mono font-bold">
												78% SYNERGY MATCH
											</div>
										</div>
									</div>
								</div>

								<div class="flex items-center justify-between text-white/40 pt-3 border-t border-white/5 text-[9px] pb-6">
									<span class="flex items-center gap-1"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> 12</span>
									<span class="flex items-center gap-1"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 1l4 4-4 4M3 23l-4-4 4-4M3 19h18M21 5H3"/></svg> 24</span>
									<span class="flex items-center gap-1"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg> 158</span>
									<span class="flex items-center gap-1"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg> 1.2k</span>
								</div>
							</div>
						{/if}
						
					</div>
				</div>
			</div>

			<!-- Right side: Copy writing -->
			<div class="lg:col-span-7 space-y-8 text-left">
				<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20">
					<span class="text-pink-400 text-xs">✦</span>
					<span class="text-[10px] font-bold uppercase tracking-[0.2em] text-pink-300">Social Synergy</span>
				</div>
				
				<h2 class="text-3xl sm:text-5xl font-['Playfair_Display'] text-white leading-tight">
					Designed for sharing.<br/>
					<span class="idol-gradient-text" style="--idol-color:#ec4899; --idol-color-rgb:236,72,153">Show off your orbit</span>
				</h2>

				<p class="text-white/60 text-sm sm:text-base leading-relaxed">
					Har bir moslik testi natijasi ijtimoiy tarmoqlar uchun maxsus moslashtirilgan. 
					Instagram Stories, TikTok yoki Twitter formatida gologrammali Concert Ticket va AI Duo rasmlarini 
					o'zingiz xohlagandek yuklab oling va do'stlaringizga ulashing!
				</p>

				<!-- Toggle Tabs -->
				<div class="flex flex-wrap gap-3">
					<button 
						onclick={() => socialTab = 'instagram'} 
						class="cursor-pointer px-5 py-3 rounded-xl border text-xs font-bold transition-all duration-300 {socialTab === 'instagram' ? 'bg-gradient-to-r from-pink-500 to-purple-600 border-transparent text-white shadow-lg shadow-pink-500/20 scale-105' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'}"
					>
						Instagram Story
					</button>
					<button 
						onclick={() => socialTab = 'tiktok'} 
						class="cursor-pointer px-5 py-3 rounded-xl border text-xs font-bold transition-all duration-300 {socialTab === 'tiktok' ? 'bg-gradient-to-r from-cyan-500 to-slate-900 border-transparent text-white shadow-lg shadow-cyan-500/20 scale-105' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'}"
					>
						TikTok Video
					</button>
					<button 
						onclick={() => socialTab = 'twitter'} 
						class="cursor-pointer px-5 py-3 rounded-xl border text-xs font-bold transition-all duration-300 {socialTab === 'twitter' ? 'bg-white/80 border-transparent text-black shadow-lg scale-105' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'}"
					>
						Twitter/X Post
					</button>
				</div>

				<!-- Full-size Concert Ticket Card Showcase -->
				<div use:tilt class="cursor-grab active:cursor-grabbing select-none transition-transform duration-300 ease-out pt-6" style="transform-style: preserve-3d">
					<div class="w-full min-h-[290px] rounded-[2rem] bg-gradient-to-r from-[#0d0d15] via-[#10101c] to-[#0d0d15] relative overflow-hidden flex flex-col sm:flex-row shadow-[0_25px_60px_rgba(168,85,247,0.22)] group">
						
						<!-- Holographic Scan Overlay -->
						<div class="absolute inset-0 bg-gradient-to-tr from-purple-500/10 via-transparent to-pink-500/10 pointer-events-none z-15"></div>

						<!-- Left/Right Ticket Notch Cuts (No border, masks perfectly) -->
						<div class="hidden sm:block absolute top-1/2 -translate-y-1/2 -left-3.5 w-7 h-7 bg-[#06060c] rounded-full z-20"></div>
						<div class="hidden sm:block absolute top-1/2 -translate-y-1/2 -right-3.5 w-7 h-7 bg-[#06060c] rounded-full z-20"></div>
						
						<!-- Stub divider notch cuts (No border, masks perfectly) -->
						<div class="hidden sm:block absolute top-0 left-[72%] -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-[#06060c] rounded-full z-20"></div>
						<div class="hidden sm:block absolute bottom-0 left-[72%] translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-[#06060c] rounded-full z-20"></div>

						<!-- MAIN CONCERT TICKET BODY -->
						<div class="flex-1 p-5 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-dashed border-white/10 sm:max-w-[72%] relative z-10" style="transform: translateZ(30px)">
							<!-- Header -->
							<div class="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
								<div class="flex items-center gap-2">
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" class="animate-pulse"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
									<span class="text-white text-[9px] font-mono font-black tracking-widest">K-CHEMISTRY SYNERGY PASS</span>
								</div>
								<span class="text-[8px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/15 text-white/50 tracking-wider">CONCERT TICKET</span>
							</div>

							<!-- Details grid -->
							<div class="grid grid-cols-2 gap-y-3 gap-x-2 my-2 text-left">
								<div class="space-y-0.5">
									<span class="text-[7px] font-bold uppercase tracking-widest text-white/30 font-mono">PASSENGER NAME</span>
									<p class="text-xs font-black text-white font-mono truncate">FIRDAVS</p>
								</div>

								<div class="space-y-0.5 text-right">
									<span class="text-[7px] font-bold uppercase tracking-widest text-white/30 font-mono">ACCESS ORBIT</span>
									<p class="text-xs font-black font-mono truncate text-purple-400">LISA</p>
								</div>

								<div class="space-y-0.5">
									<span class="text-[7px] font-bold uppercase tracking-widest text-white/30 font-mono">SECTOR ZONING</span>
									<p class="text-[9px] font-black text-white font-mono uppercase tracking-wider">BLACKPINK ZONE</p>
								</div>

								<div class="space-y-0.5 text-right">
									<span class="text-[7px] font-bold uppercase tracking-widest text-white/30 font-mono">CALIBRATION DATE</span>
									<p class="text-[9px] font-black text-white font-mono">JUL 18, 2026</p>
								</div>
							</div>

							<!-- Ticket details footer -->
							<div class="grid grid-cols-3 gap-2 text-[8px] font-mono text-white/40 uppercase pt-3 border-t border-white/5 text-left">
								<div>
									<span class="block text-[6px] text-white/20 font-bold">SEAT</span>
									<span class="text-white font-bold">11F</span>
								</div>
								<div>
									<span class="block text-[6px] text-white/20 font-bold">CLASS</span>
									<span class="text-purple-400 font-bold">VIP SYNERGY</span>
								</div>
								<div>
									<span class="block text-[6px] text-white/20 font-bold">RESONANCE</span>
									<span class="text-pink-400 font-bold">78% MATCH</span>
								</div>
							</div>
						</div>

						<!-- VERTICAL TEAR DIVIDER HOLOGRAPHIC FOIL STAMP -->
						<div class="absolute top-1/2 left-[72%] -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full z-20 flex items-center justify-center border border-white/20 shadow-2xl transition-transform duration-1000 group-hover:rotate-180 bg-gradient-to-tr from-purple-600 to-pink-500" style="transform: translateZ(40px)">
							<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="text-white"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
						</div>

						<!-- TICKET STUB PORTION -->
						<div class="flex-[0_0_28%] p-5 flex flex-col justify-between items-center text-center relative z-10 bg-white/[0.01]" style="transform: translateZ(30px)">
							<div class="space-y-0.5">
								<span class="text-[7px] font-mono text-white/25 uppercase tracking-widest">SCAN TO VERIFY</span>
								<p class="text-[9px] font-mono font-bold text-white">STAGE TICKET</p>
							</div>

							<!-- Colored QR Code Image from goqr.me API matching Purple -->
							<div class="w-16 h-16 bg-[#0a0a0f] border border-white/10 rounded-xl p-1 flex items-center justify-center overflow-hidden shadow-inner my-2">
								<img 
									src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data={encodeURIComponent('https://k-chemistry.com')}&color=a855f7&bgcolor=0a0a0f" 
									alt="Verification QR Code" 
									class="w-full h-full object-contain filter brightness-110"
								/>
							</div>

				<div class="text-[7px] font-mono text-white/30 uppercase tracking-wider">
					#F1091FE2
				</div>
			</div>
			</div>
		</div>
	</div>
</section>

	<!-- ── INTERACTIVE COSMIC SCANNER HUD ── -->
	<section class="relative py-28 px-6 z-10 bg-[#06060c] border-t border-white/5">
		<div class="w-full max-w-5xl mx-auto space-y-16">
			
			<div class="text-center space-y-4">
				<p class="text-purple-400 text-[10px] uppercase tracking-[0.3em]">Cosmic Insights</p>
				<h2 class="text-3xl sm:text-5xl font-['Playfair_Display'] text-white">
					What awaits you, <span class="italic text-purple-300">unveiled</span>
				</h2>
				<p class="text-white/40 text-xs sm:text-sm max-w-md mx-auto">
					Explore the four dimensions of alignment calculated instantly with your Cosmic Pass.
				</p>
			</div>

			<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
				<!-- Left Triggers (Console controls) -->
				<div class="lg:col-span-5 flex flex-col gap-3 justify-center">
					{#each scanTabs as tab}
						<button
							onclick={() => activeScanTab = tab.id}
							class="cursor-pointer text-left w-full rounded-2xl p-5 border transition-all duration-300 flex items-center justify-between relative overflow-hidden group {activeScanTab === tab.id ? 'bg-[#0f0c1b] border-purple-500/30 shadow-[0_0_25px_rgba(168,85,247,0.1)]' : 'bg-white/[0.01] border-white/5 hover:bg-white/[0.03] hover:border-white/10'}"
							style="--tab-color:{tab.color}"
						>
							<div class="flex items-center gap-4">
								<span class="text-xs font-mono font-bold {activeScanTab === tab.id ? 'text-purple-400' : 'text-white/30'}">{tab.num}</span>
								<div>
									<h3 class="text-sm font-bold text-white tracking-wide">{tab.title}</h3>
									<span class="text-[7px] font-mono tracking-widest opacity-40 uppercase">{tab.tag}</span>
								</div>
							</div>
							<div class="w-2 h-2 rounded-full {activeScanTab === tab.id ? 'bg-purple-500 shadow-[0_0_10px_#a855f7] animate-pulse' : 'bg-white/15'}"></div>
						</button>
					{/each}
				</div>

				<!-- Right Monitor (High-tech Scanner View) -->
				<div class="lg:col-span-7 rounded-3xl bg-black border border-white/10 p-8 flex flex-col justify-between relative overflow-hidden min-h-[380px] shadow-[inset_0_0_30px_rgba(0,0,0,0.8)]">
					<!-- Tech crosshair corners -->
					<div class="absolute top-4 left-4 w-3.5 h-3.5 border-t-2 border-l-2 border-white/20"></div>
					<div class="absolute top-4 right-4 w-3.5 h-3.5 border-t-2 border-r-2 border-white/20"></div>
					<div class="absolute bottom-4 left-4 w-3.5 h-3.5 border-b-2 border-l-2 border-white/20"></div>
					<div class="absolute bottom-4 right-4 w-3.5 h-3.5 border-b-2 border-r-2 border-white/20"></div>
					
					<!-- Scan grid background overlay -->
					<div class="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
					
					{#if activeTabObj}
						<!-- Holographic scanner core color aura -->
						<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full pointer-events-none opacity-20 blur-[60px] transition-all duration-500"
							style="background: radial-gradient(circle, {activeTabObj.color} 0%, transparent 70%)"></div>

						<!-- Core visual representation -->
						<div class="h-44 w-full flex items-center justify-center relative z-10">
							{#if activeScanTab === 'score'}
								<!-- High-tech radar scanner sweep -->
								<div class="relative w-36 h-36 flex items-center justify-center">
									<!-- Concentric scan lines -->
									<div class="absolute inset-0 rounded-full border border-purple-500/10"></div>
									<div class="absolute inset-4 rounded-full border border-purple-500/20 border-dashed"></div>
									<div class="absolute inset-10 rounded-full border border-purple-500/30"></div>
									<!-- Scan radar line sweep -->
									<div class="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-purple-500/10 to-transparent animate-[spin_4s_linear_infinite]"></div>
									<!-- Crosshair lines -->
									<div class="absolute top-0 bottom-0 left-1/2 w-px bg-white/5"></div>
									<div class="absolute left-0 right-0 top-1/2 h-px bg-white/5"></div>
									<!-- Glowing data points -->
									<div class="absolute top-8 left-12 w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_10px_#ec4899] animate-ping"></div>
									<div class="absolute bottom-10 right-14 w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_10px_#a855f7]"></div>
									<!-- Numeric center read-out -->
									<span class="text-xl font-mono font-black text-white/90 tracking-tighter">78%</span>
								</div>
							{:else if activeScanTab === 'eye'}
								<!-- Glowing Aura Lens Scanner -->
								<div class="relative w-36 h-36 flex items-center justify-center">
									<!-- Rotating MBTI rings -->
									<div class="absolute inset-0 rounded-full border border-dashed border-indigo-500/20 animate-[spin_40s_linear_infinite]"></div>
									<div class="absolute inset-6 rounded-full border border-indigo-500/15"></div>
									<!-- Eye Iris scanner -->
									<svg class="w-20 h-20 text-indigo-400" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.8">
										<path d="M10 50 Q50 18 90 50 Q50 82 10 50 Z" class="animate-pulse" />
										<circle cx="50" cy="50" r="14" stroke-dasharray="3 3" class="animate-[spin_10s_linear_infinite]" />
										<circle cx="50" cy="50" r="5" fill="currentColor" />
										<!-- Scanner laser vertical line -->
										<line x1="50" y1="20" x2="50" y2="80" stroke="#818cf8" stroke-width="1.5" class="animate-pulse" />
									</svg>
								</div>
							{:else if activeScanTab === 'danger'}
								<!-- Supernova Shadow Core -->
								<div class="relative w-36 h-36 flex items-center justify-center">
									<div class="absolute inset-2 rounded-full bg-pink-500/5 blur-xl animate-pulse"></div>
									<!-- Pulsing star shards -->
									<svg class="w-20 h-20 text-pink-400 animate-[spin_25s_linear_infinite]" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
										<polygon points="50,5 64,36 95,50 64,64 50,95 36,64 5,50 36,36" />
										<polygon points="50,22 59,41 78,50 59,59 50,78 41,59 22,50 41,41" stroke-dasharray="2 2" />
										<circle cx="50" cy="50" r="6" fill="currentColor" />
									</svg>
									<!-- Cosmic spark counts -->
									<div class="absolute top-6 right-6 text-[8px] font-mono text-pink-400/60 tracking-wider">INTENSITY // 9.4</div>
								</div>
							{:else}
								<!-- Live Audio Frequency Waves -->
								<div class="relative w-full max-w-[240px] h-28 flex items-center justify-center gap-1.5">
									<div class="w-1.5 h-12 bg-yellow-400/80 rounded-full animate-[pulse_1s_infinite_100ms] shadow-[0_0_8px_#facc15]"></div>
									<div class="w-1.5 h-20 bg-yellow-400/90 rounded-full animate-[pulse_1s_infinite_200ms] shadow-[0_0_8px_#facc15]"></div>
									<div class="w-1.5 h-24 bg-yellow-500 rounded-full animate-[pulse_1s_infinite_300ms] shadow-[0_0_10px_#facc15]"></div>
									<div class="w-1.5 h-16 bg-yellow-400 rounded-full animate-[pulse_1s_infinite_400ms] shadow-[0_0_8px_#facc15]"></div>
									<div class="w-1.5 h-20 bg-yellow-400/90 rounded-full animate-[pulse_1s_infinite_500ms] shadow-[0_0_8px_#facc15]"></div>
									<div class="w-1.5 h-10 bg-yellow-400/70 rounded-full animate-[pulse_1s_infinite_600ms] shadow-[0_0_8px_#facc15]"></div>
								</div>
							{/if}
						</div>

						<!-- Text read-out console panel -->
						<div class="space-y-3 relative z-10 text-left border-t border-white/10 pt-5">
							<div class="flex items-center justify-between">
								<span class="text-[8px] font-mono font-bold tracking-[0.25em]" style="color:{activeTabObj.color}">SYSTEM_STATUS // RESOLVED</span>
								<span class="text-[8px] font-mono text-white/30 uppercase tracking-widest">{activeTabObj.tag}</span>
							</div>
							<h3 class="text-xl font-bold font-['Playfair_Display'] text-white leading-none">{activeTabObj.title}</h3>
							<p class="text-xs text-white/50 leading-relaxed min-h-[50px] transition-all duration-300">{activeTabObj.desc}</p>
						</div>
					{/if}
				</div>
			</div>

		</div>
	</section>

	<!-- PRICING PLANS -->
	<section class="relative py-28 px-6 z-10 bg-[#040408]">
		<div class="w-full max-w-4xl mx-auto space-y-16">
			
			<div class="text-center space-y-4">
				<p class="text-white/20 text-[10px] uppercase tracking-[0.3em]">Pricing Plans</p>
				<h2 class="text-3xl sm:text-5xl font-['Playfair_Display'] text-white">
					Choose your <span class="italic text-purple-300">cosmic path</span>
				</h2>
			</div>

			<div class="grid grid-cols-1 md:grid-cols-2 gap-8">
				<!-- Free Tier -->
				<div use:tilt class="cursor-pointer transition-all duration-300 rounded-[2rem] overflow-hidden">
					<div class="rounded-[2rem] bg-white/[0.02] border border-white/5 p-8 flex flex-col justify-between h-full relative overflow-hidden">
						<div>
							<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-white/40 text-[9px] font-bold tracking-wider uppercase mb-6">Free</span>
							<h3 class="text-xl font-bold text-white mb-2">Starlight</h3>
							<div class="flex items-baseline gap-1 mb-6">
								<span class="text-3xl font-bold text-white">$0</span>
								<span class="text-white/40 text-xs">/ forever</span>
							</div>
							<p class="text-white/40 text-xs mb-8 leading-relaxed">Basic compatibility matching with your favorite bias.</p>
							
							<ul class="space-y-4">
								<li class="flex items-center gap-3">
									<svg class="text-purple-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
									<span class="text-xs text-white/70">Basic Chemistry Match Score</span>
								</li>
								<li class="flex items-center gap-3">
									<svg class="text-purple-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
									<span class="text-xs text-white/70">3 General Analysis Readings</span>
								</li>
								<li class="flex items-center gap-3">
									<svg class="text-purple-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
									<span class="text-xs text-white/70">Shareable Concert Pass Card</span>
								</li>
							</ul>
						</div>

						<button onclick={startTest} class="cursor-pointer w-full py-4 rounded-xl border border-white/10 text-white/60 font-bold text-xs hover:bg-white/5 transition-colors mt-12">Get Started</button>
					</div>
				</div>

				<!-- Premium Tier -->
				<div use:tilt class="cursor-pointer transition-all duration-300 rounded-[2rem] overflow-hidden">
					<div class="rounded-[2rem] bg-gradient-to-b from-[#1a103c]/60 to-[#0c0c16] border border-purple-500/30 p-8 flex flex-col justify-between h-full relative overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.15)]">
						<div class="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none"></div>
						
						<div>
							<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[9px] font-bold tracking-wider uppercase mb-6 shadow-[0_0_10px_rgba(168,85,247,0.4)]">✦ Best Value</span>
							<h3 class="text-xl font-bold text-white mb-2">Cosmic Access</h3>
							<div class="flex items-baseline gap-1 mb-6">
								<span class="text-3xl font-bold text-white">$3</span>
								<span class="text-white/50 text-xs">/ one-time</span>
							</div>
							<p class="text-purple-200/50 text-xs mb-8 leading-relaxed">Full access to K-Chemistry features and AI Duo Photo Studio.</p>
							
							<ul class="space-y-4">
								<li class="flex items-center gap-3">
									<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
									<span class="text-xs text-white/90">Everything in Starlight</span>
								</li>
								<li class="flex items-center gap-3">
									<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
									<span class="text-xs text-white/90">4x AI Duo Photo Studio Generation</span>
								</li>
								<li class="flex items-center gap-3">
									<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
									<span class="text-xs text-white/90">Deep "How They See You" Insight</span>
								</li>
								<li class="flex items-center gap-3">
									<svg class="text-pink-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
									<span class="text-xs text-white/90">Personal Letter from Bias</span>
								</li>
							</ul>
						</div>

						<button onclick={handlePricingClick} class="cursor-pointer w-full py-4 rounded-xl text-white font-bold text-xs hover:scale-[1.02] transition-transform shadow-[0_0_20px_rgba(168,85,247,0.4)] mt-12" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
							{#if isPremium}
								You Have Premium (Go Dashboard)
							{:else}
								Upgrade to Cosmic
							{/if}
						</button>
					</div>
				</div>
			</div>

		</div>
	</section>

	<!-- ── FAQ SECTION ── -->
	<section class="relative py-28 px-6 z-10 bg-[#06060c] border-t border-white/5">
		<div class="w-full max-w-3xl mx-auto space-y-12">
			
			<div class="text-center space-y-3">
				<p class="text-purple-400 text-[10px] uppercase tracking-[0.3em]">FAQ</p>
				<h2 class="text-3xl sm:text-4xl font-['Playfair_Display'] text-white">Frequently Asked Questions</h2>
			</div>

			<div class="space-y-4">
				<!-- Q1 -->
				<details class="group rounded-2xl bg-white/[0.02] border border-white/5 p-6 transition-colors duration-300 hover:bg-white/[0.04] [&_summary::-webkit-details-marker]:hidden">
					<summary class="flex justify-between items-center cursor-pointer list-none">
						<span class="text-sm font-bold text-white tracking-wide">Moslik tahlillari qanchalik to'g'ri?</span>
						<span class="transition group-open:rotate-180 text-purple-400"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 9l-7 7-7-7"/></svg></span>
					</summary>
					<p class="text-xs text-white/50 leading-relaxed mt-4 pt-4 border-t border-white/5">
						K-Chemistry sizning tug'ilgan chartingiz astrologiyasi, MBTI shaxsiyat turlari va shaxsiy qarashlaringizni zamonaviy sun'iy intellekt (AI) algoritmlari orqali tekshiradi va moslik koeffitsientini hisoblaydi. Bu tahlillar ilmiy va astrologik ma'lumotlarga asoslangan bo'lsa-da, u ko'ngilochar maqsadlarda ishlab chiqilgan.
					</p>
				</details>

				<!-- Q2 -->
				<details class="group rounded-2xl bg-white/[0.02] border border-white/5 p-6 transition-colors duration-300 hover:bg-white/[0.04] [&_summary::-webkit-details-marker]:hidden">
					<summary class="flex justify-between items-center cursor-pointer list-none">
						<span class="text-sm font-bold text-white tracking-wide">Cosmic Access nima beradi?</span>
						<span class="transition group-open:rotate-180 text-purple-400"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 9l-7 7-7-7"/></svg></span>
					</summary>
					<p class="text-xs text-white/50 leading-relaxed mt-4 pt-4 border-t border-white/5">
						Cosmic Access orqali siz moslik natijalarini (Compatibility Score, MBTI breakdown, Dangerous Side) to'liq ochasiz, bayasingizdan shaxsiy maktub qabul qilasiz, gologrammali VIP Concert Ticketni yuqori sifatda yuklab olasiz va AI Duo Studio uchun 4x kreditga ega bo'lasiz.
					</p>
				</details>

				<!-- Q3 -->
				<details class="group rounded-2xl bg-white/[0.02] border border-white/5 p-6 transition-colors duration-300 hover:bg-white/[0.04] [&_summary::-webkit-details-marker]:hidden">
					<summary class="flex justify-between items-center cursor-pointer list-none">
						<span class="text-sm font-bold text-white tracking-wide">Yangi K-Pop a'zolarini qo'shishni so'rasa bo'ladimi?</span>
						<span class="transition group-open:rotate-180 text-purple-400"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 9l-7 7-7-7"/></svg></span>
					</summary>
					<p class="text-xs text-white/50 leading-relaxed mt-4 pt-4 border-t border-white/5">
						Albatta! Agar sizning sevimli bayasingiz ro'yxatda bo'lmasa, shaxsiy kabinetingiz (Dashboard) orqali yangi a'zo so'rovini yuborishingiz mumkin. Biz haftalik yangilanishlar orqali yangi guruhlar va a'zolarni qo'shib boramiz.
					</p>
				</details>
			</div>

		</div>
	</section>

	<!-- BOTTOM CTA -->
	<section class="relative py-32 text-center overflow-hidden z-10">
		<div class="relative max-w-xl mx-auto px-6">
			<!-- Eyebrow -->
			<div class="flex items-center gap-5 mb-12 sm:mb-16">
				<div class="flex-1 h-px bg-gradient-to-r from-transparent to-purple-500/30"></div>
				<p class="text-white/20 text-[9px] uppercase tracking-[0.32em] whitespace-nowrap">The universe doesn't make mistakes</p>
				<div class="flex-1 h-px bg-gradient-to-l from-transparent to-purple-500/30"></div>
			</div>

			<!-- Main headline -->
			<h2 class="font-['Playfair_Display'] leading-[1.08] text-center mb-7">
				<span class="block text-white text-4xl sm:text-6xl font-light">Your bias is your bias</span>
				<span class="block font-normal italic text-4xl sm:text-6xl text-purple-400/80 mt-2">for a reason.</span>
			</h2>

			<!-- Body -->
			<p class="text-white/45 leading-relaxed text-center mb-12 mx-auto text-sm max-w-xs">
				Stop wondering. Find out exactly what kind of connection the two of you share — and what they'd say to you if they could.
			</p>

			<!-- CTA -->
			<div class="flex justify-center">
				<button onclick={startTest} class="cursor-pointer orb-btn group px-8 py-4">
					<span class="relative z-10 flex items-center gap-3">
						<span style="font-size:0.85em;opacity:0.6">✦</span>
						Find Out Now
					</span>
					<svg class="relative z-10 group-hover:translate-x-1 transition-transform duration-200" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
						<path d="M5 12h14M12 5l7 7-7 7"/>
					</svg>
				</button>
			</div>
		</div>
	</section>

	<!-- Footer -->
	<footer class="py-8 text-center border-t border-white/5 relative z-10">
		<p class="text-white/20 text-[10px] tracking-wide">
			K-Chemistry · For entertainment purposes only
		</p>
	</footer>
</main>

<AuthModal bind:open={showAuthModal} onclose={() => showAuthModal = false} />

<style>
	/* Background drift */
	@keyframes bg-drift-a {
		0%, 100% { transform: translate(0, 0) scale(1); }
		50% { transform: translate(40px, -30px) scale(1.05); }
	}
	@keyframes bg-drift-b {
		0%, 100% { transform: translate(0, 0) scale(1); }
		50% { transform: translate(-30px, 30px) scale(1.05); }
	}

	.holo-sheen {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			135deg,
			transparent 35%,
			rgba(255, 255, 255, 0.05) 45%,
			rgba(var(--card-rgb), 0.2) 50%,
			rgba(255, 255, 255, 0.05) 55%,
			transparent 65%
		);
		background-size: 250% 250%;
		background-position: 200% 200%;
		transition: background-position 0.6s ease;
		pointer-events: none;
		z-index: 5;
	}
	.group:hover .holo-sheen {
		background-position: -50% -50%;
	}
</style>
