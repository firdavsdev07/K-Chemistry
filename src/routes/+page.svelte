<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount, onDestroy } from 'svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';
	import StarField from '$lib/components/StarField.svelte';
	import type { Idol } from '$lib/stores/test';
	import { userStore } from '$lib/stores/user';
	import AuthModal from '$lib/components/AuthModal.svelte';
	import QRCode from 'qrcode';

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

	function getHairstyle(name: string, gender: string | null): number {
		if (gender === 'female') {
			if (name.includes('Lisa') || name.includes('Jennie') || name.includes('Minji')) {
				return 4; // Female bangs/bob
			}
			return 3; // Female long hair
		} else {
			if (name.includes('V ') || name.includes('Jimin') || name.includes('Kai') || name.includes('Taehyung')) {
				return 2; // Male wavy
			}
			return 1; // Male short
		}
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
		{ en: "There's a reason you can't stop thinking of them.", ko: '자꾸 생각나는 데는 다 이유가 있어.' }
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

	let landingQrCode = $state('');

	$effect(() => {
		QRCode.toDataURL('https://k-chemistry.com', {
			margin: 1,
			width: 120,
			color: {
				dark: '#a855f7',
				light: '#0a0a0f'
			}
		}).then(url => {
			landingQrCode = url;
		}).catch(err => {
			console.error(err);
		});
	});
</script>

<main class="relative min-h-dvh overflow-hidden text-white">
	<!-- Sentry Void SVG filters definition -->
	<svg class="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
		<defs>
			<filter id="void-tendrils-effect">
				<feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" result="noise" />
				<feDisplacementMap in="SourceGraphic" in2="noise" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
			</filter>
		</defs>
	</svg>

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
										<div class="w-7 h-7 rounded-full bg-white/20 border border-white/40 flex items-center justify-center font-black text-[9px]">S</div>
										<div>
											<p class="text-[9px] font-bold">sena_kpop</p>
											<p class="text-[7px] text-white/70">1h · Cosmic Synergy</p>
										</div>
									</div>
									<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
								</div>

								<!-- Main Collage Wrapper -->
								<div class="flex-1 flex flex-col justify-center gap-3 my-auto py-2">
									
									<!-- 1. AI Duo Polaroid Photocard -->
									<div class="w-[180px] mx-auto rounded-lg bg-white p-2 pb-3 shadow-2xl rotate-[-2deg] relative z-10 transition-transform duration-500 hover:rotate-0">
										<!-- Real AI Duo card image -->
										<div class="w-full aspect-[3/4] rounded overflow-hidden relative">
											<img src="/images/cosmic_duo_card.jpg" alt="AI Duo Card" class="w-full h-full object-cover" />
											<!-- Heart sticker -->
											<svg class="absolute top-2 right-2 text-pink-400 animate-bounce" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
										</div>
										<!-- polaroid label -->
										<p class="text-[7px] text-slate-800 font-bold text-center mt-2 font-mono tracking-widest">LISA & SENA // AI DUO</p>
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
											<p class="text-white/40 leading-none">PASSENGER: SENA</p>
										</div>

										<div class="w-7 h-7 bg-[#0a0a0f] border border-white/10 rounded p-0.5 flex items-center justify-center">
											{#if landingQrCode}
												<img src={landingQrCode} alt="QR" class="w-full h-full object-contain" />
											{:else}
												<div class="w-2.5 h-2.5 rounded-full border border-white/30 border-t-white animate-spin"></div>
											{/if}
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
										<!-- Real AI Duo card image -->
										<div class="w-full aspect-[3/4] rounded overflow-hidden">
											<img src="/images/cosmic_duo_card.jpg" alt="AI Duo Card" class="w-full h-full object-cover" />
										</div>
										<!-- polaroid label -->
										<p class="text-[7px] text-slate-800 font-bold text-center mt-2 font-mono tracking-widest">LISA & SENA // AI DUO</p>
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
											{#if landingQrCode}
												<img src={landingQrCode} alt="QR" class="w-full h-full object-contain" />
											{:else}
												<div class="w-2.5 h-2.5 rounded-full border border-white/30 border-t-white animate-spin"></div>
											{/if}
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
									<p class="text-xs font-bold font-mono">@sena_kpop</p>
									<p class="text-[9px] text-white/80 mt-1">Our compatibility score with Lisa came out to 78%! Take the test at k-chemistry.com ✦ #kpop #chemistry</p>
								</div>
							</div>
						{/if}

						<!-- Twitter/X Post Preview -->
						{#if socialTab === 'twitter'}
							<div class="w-full h-full bg-[#000000] p-4 flex flex-col justify-between text-white font-sans">
								<div class="pt-6">
									<div class="flex items-center gap-2 mb-3">
										<div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold">S</div>
										<div>
											<p class="text-[11px] font-bold leading-tight">Sena <span class="text-white/40 text-[9px] font-normal">@sena_kpop</span></p>
											<p class="text-[8px] text-white/40">Just now</p>
										</div>
									</div>

									<p class="text-[10px] leading-relaxed text-white/90 mb-3">
										Our cosmic chemistry score with Lisa (BLACKPINK) came out to 78%! Zodiac compatibility is 89%, MBTI synergy is 74%. What's yours? <span class="text-blue-400">k-chemistry.com</span> ✦
									</p>

									<!-- Tweet card containing photocard + ticket details -->
									<div class="rounded-xl border border-white/10 overflow-hidden bg-gradient-to-b from-[#0d0d15] to-[#050508] p-3 text-left relative flex gap-3 items-center">
										<!-- Miniature Polaroid Photo -->
										<div class="w-16 rounded bg-white p-1 pb-1.5 shadow flex-shrink-0">
											<div class="w-full aspect-square rounded overflow-hidden">
												<img src="/images/cosmic_duo_card.jpg" alt="AI Duo" class="w-full h-full object-cover" />
											</div>
											<p class="text-[5px] text-slate-800 font-bold text-center mt-1">LISA & SENA</p>
										</div>

										<div class="flex-1 space-y-1">
											<div class="flex items-center justify-between border-b border-white/5 pb-1 text-[7px] font-mono text-purple-400">
												<span>✦ SYNERGY PASS</span>
												<span class="text-white/40">AST-09</span>
											</div>
											<div class="flex justify-between items-center text-[8px] font-mono">
												<div>
													<p class="text-white/30 text-[5px]">PASSENGER</p>
													<p class="font-bold text-white leading-none">SENA</p>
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
					Every compatibility test result is specifically customized for social media. 
					Instagram Stories, TikTok or Twitter format holographic Concert Ticket and AI Duo images 
					can be downloaded as you like and shared with your friends!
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
									<p class="text-xs font-black text-white font-mono truncate">SENA</p>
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

							<!-- Colored QR Code Image generated locally matching Purple -->
							<div class="w-16 h-16 bg-[#0a0a0f] border border-white/10 rounded-xl p-1 flex items-center justify-center overflow-hidden shadow-inner my-2">
								{#if landingQrCode}
									<img 
										src={landingQrCode} 
										alt="Verification QR Code" 
										class="w-full h-full object-contain filter brightness-110"
									/>
								{:else}
									<div class="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
								{/if}
							</div>

							<div class="text-[7px] font-mono text-white/30 uppercase tracking-wider">
								#F1091FE2
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ── WHAT YOU'LL DISCOVER ── -->
	<section class="relative py-28 px-6 z-10 bg-[#06060c] border-t border-white/5">
		<div class="w-full max-w-5xl mx-auto space-y-16">
			
			<div class="text-center space-y-4">
				<p class="text-pink-400 text-[10px] uppercase tracking-[0.3em]">✦ Unlock Your Reading</p>
				<h2 class="text-3xl sm:text-5xl font-['Playfair_Display'] text-white">
					Four dimensions of <span class="italic text-purple-300">alignment</span>
				</h2>
				<p class="text-white/40 text-sm max-w-lg mx-auto leading-relaxed">
					Every reading combines astrology, MBTI, and AI to give you a complete picture of your cosmic bond.
				</p>
			</div>

			<!-- 4 Feature Cards -->
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-6">

				<!-- Card 1 -->
				<div class="group relative rounded-3xl bg-white/[0.02] border border-white/8 p-8 hover:border-purple-500/30 hover:bg-[#0f0a22]/60 transition-all duration-500 overflow-hidden">
					<div class="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-purple-600/10 blur-[40px] group-hover:bg-purple-600/20 transition-all duration-500 pointer-events-none"></div>
					<div class="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center mb-5">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
					</div>
					<h3 class="text-white font-bold text-lg mb-2 font-['Playfair_Display']">Compatibility Score</h3>
					<p class="text-white/50 text-sm leading-relaxed">A precise numerical index calculated from your zodiac resonance, birth chart, and MBTI — revealing the exact gravitational pull you share.</p>
					<div class="mt-6 flex items-center gap-2">
						<div class="h-1.5 flex-1 rounded-full bg-white/5 overflow-hidden"><div class="h-full w-[78%] rounded-full bg-gradient-to-r from-purple-500 to-pink-500"></div></div>
						<span class="text-[10px] font-mono font-bold text-purple-400">78%</span>
					</div>
				</div>

				<!-- Card 2 -->
				<div class="group relative rounded-3xl bg-white/[0.02] border border-white/8 p-8 hover:border-indigo-500/30 hover:bg-[#0a0f22]/60 transition-all duration-500 overflow-hidden">
					<div class="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-indigo-600/10 blur-[40px] group-hover:bg-indigo-600/20 transition-all duration-500 pointer-events-none"></div>
					<div class="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center mb-5">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
					</div>
					<h3 class="text-white font-bold text-lg mb-2 font-['Playfair_Display']">How They See You</h3>
					<p class="text-white/50 text-sm leading-relaxed">The specific aura, visual energy, and personality traits your bias would notice the moment you walk into the same room.</p>
					<div class="mt-6 flex items-center gap-2 text-[10px] font-mono text-indigo-400/70">
						<span class="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">AURA SCAN</span>
						<span class="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">MBTI LINK</span>
					</div>
				</div>

				<!-- Card 3 -->
				<div class="group relative rounded-3xl bg-white/[0.02] border border-white/8 p-8 hover:border-pink-500/30 hover:bg-[#1a0a15]/60 transition-all duration-500 overflow-hidden">
					<div class="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-pink-600/10 blur-[40px] group-hover:bg-pink-600/20 transition-all duration-500 pointer-events-none"></div>
					<div class="w-10 h-10 rounded-2xl bg-pink-500/15 border border-pink-500/20 flex items-center justify-center mb-5">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
					</div>
					<h3 class="text-white font-bold text-lg mb-2 font-['Playfair_Display']">Your Dangerous Side</h3>
					<p class="text-white/50 text-sm leading-relaxed">The magnetic and intense energy that would make them nervous yet inexplicably drawn closer — a reveal of your shadow synergy.</p>
					<div class="mt-6 flex items-center gap-2 text-[10px] font-mono text-pink-400/70">
						<span class="px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/20">INTENSITY 9.4</span>
						<span class="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse"></span>
					</div>
				</div>

				<!-- Card 4 -->
				<div class="group relative rounded-3xl bg-white/[0.02] border border-white/8 p-8 hover:border-yellow-500/30 hover:bg-[#16140a]/60 transition-all duration-500 overflow-hidden">
					<div class="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-yellow-600/10 blur-[40px] group-hover:bg-yellow-600/20 transition-all duration-500 pointer-events-none"></div>
					<div class="w-10 h-10 rounded-2xl bg-yellow-500/15 border border-yellow-500/20 flex items-center justify-center mb-5">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
					</div>
					<h3 class="text-white font-bold text-lg mb-2 font-['Playfair_Display']">Their Message to You</h3>
					<p class="text-white/50 text-sm leading-relaxed">An AI-channeled personal letter capturing exactly what your bias would say if they could reach out through the stellar matrix right now.</p>
					<div class="mt-6 italic font-serif text-yellow-300/60 text-xs border-l-2 border-yellow-500/30 pl-3 leading-relaxed">
						"I've been watching you from the stage…"
					</div>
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
						<span class="text-sm font-bold text-white tracking-wide">How accurate is the compatibility analysis?</span>
						<span class="transition group-open:rotate-180 text-purple-400"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 9l-7 7-7-7"/></svg></span>
					</summary>
					<p class="text-xs text-white/50 leading-relaxed mt-4 pt-4 border-t border-white/5">
						K-Chemistry checks your birth chart astrology, MBTI personality types, and personal outlooks through modern artificial intelligence (AI) algorithms to calculate a compatibility score. Although these analyses are based on astrological and personality data, it is designed for entertainment purposes.
					</p>
				</details>

				<!-- Q2 -->
				<details class="group rounded-2xl bg-white/[0.02] border border-white/5 p-6 transition-colors duration-300 hover:bg-white/[0.04] [&_summary::-webkit-details-marker]:hidden">
					<summary class="flex justify-between items-center cursor-pointer list-none">
						<span class="text-sm font-bold text-white tracking-wide">What does Cosmic Access provide?</span>
						<span class="transition group-open:rotate-180 text-purple-400"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 9l-7 7-7-7"/></svg></span>
					</summary>
					<p class="text-xs text-white/50 leading-relaxed mt-4 pt-4 border-t border-white/5">
						With Cosmic Access, you fully unlock compatibility results (Compatibility Score, MBTI breakdown, Dangerous Side), receive a personal letter from your bias, download high-quality holographic VIP Concert Tickets, and get 4x credits for the AI Duo Studio.
					</p>
				</details>

				<!-- Q3 -->
				<details class="group rounded-2xl bg-white/[0.02] border border-white/5 p-6 transition-colors duration-300 hover:bg-white/[0.04] [&_summary::-webkit-details-marker]:hidden">
					<summary class="flex justify-between items-center cursor-pointer list-none">
						<span class="text-sm font-bold text-white tracking-wide">Can I request to add new K-Pop members?</span>
						<span class="transition group-open:rotate-180 text-purple-400"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 9l-7 7-7-7"/></svg></span>
					</summary>
					<p class="text-xs text-white/50 leading-relaxed mt-4 pt-4 border-t border-white/5">
						Absolutely! If your favorite bias is not in the list, you can submit a new member request through your personal Dashboard. We add new groups and members through weekly updates.
					</p>
				</details>
			</div>

		</div>
	</section>

	<!-- ── CONTACT FORM ── -->
	<section class="relative py-28 px-6 z-10 bg-[#040408] border-t border-white/5">
		<div class="w-full max-w-2xl mx-auto space-y-12">

			<div class="text-center space-y-4">
				<p class="text-purple-400 text-[10px] uppercase tracking-[0.3em]">Get in Touch</p>
				<h2 class="text-3xl sm:text-4xl font-['Playfair_Display'] text-white">
					Send us a <span class="italic text-purple-300">message</span>
				</h2>
				<p class="text-white/40 text-sm max-w-md mx-auto leading-relaxed">
					Have a question, feedback, or want to request a new idol? We read every message.
				</p>
			</div>

			<form
				onsubmit={(e) => {
					e.preventDefault();
					const form = e.currentTarget as HTMLFormElement;
					const fd = new FormData(form);
					const email = fd.get('email');
					const subject = fd.get('subject');
					const message = fd.get('message');
					window.location.href = `mailto:contact@k-chemistry.com?subject=${encodeURIComponent(String(subject))}&body=${encodeURIComponent('From: ' + email + '\n\n' + String(message))}`;
					form.reset();
				}}
				class="space-y-5"
			>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
					<div class="space-y-2">
						<label for="contact-name" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Your Name</label>
						<input
							id="contact-name"
							name="name"
							type="text"
							placeholder="e.g. Sena"
							required
							class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
						/>
					</div>
					<div class="space-y-2">
						<label for="contact-email" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Email Address</label>
						<input
							id="contact-email"
							name="email"
							type="email"
							placeholder="your@email.com"
							required
							class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
						/>
					</div>
				</div>

				<div class="space-y-2">
					<label for="contact-subject" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Subject</label>
					<select
						id="contact-subject"
						name="subject"
						class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white/80 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200"
					>
						<option value="General Question" class="bg-[#0c0c12]">General Question</option>
						<option value="Idol Request" class="bg-[#0c0c12]">Request a New Idol</option>
						<option value="Bug Report" class="bg-[#0c0c12]">Report a Bug</option>
						<option value="Feedback" class="bg-[#0c0c12]">Feedback & Suggestions</option>
						<option value="Payment Issue" class="bg-[#0c0c12]">Payment Issue</option>
					</select>
				</div>

				<div class="space-y-2">
					<label for="contact-message" class="text-[10px] font-bold uppercase tracking-widest text-white/40">Message</label>
					<textarea
						id="contact-message"
						name="message"
						rows="5"
						placeholder="Tell us anything — we're listening ✦"
						required
						class="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all duration-200 resize-none"
					></textarea>
				</div>

				<button
					type="submit"
					class="cursor-pointer w-full py-4 rounded-xl text-white font-bold text-sm hover:scale-[1.02] active:scale-100 transition-transform shadow-[0_0_20px_rgba(168,85,247,0.3)]"
					style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
				>
					Send Message ✦
				</button>
			</form>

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

	.group svg {
		filter: url(#void-tendrils-effect);
		transition: filter 0.3s ease;
	}
</style>
