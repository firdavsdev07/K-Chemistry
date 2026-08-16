<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { onMount, onDestroy } from 'svelte';
	import AudioPlayer from '$lib/components/AudioPlayer.svelte';
	import StarField from '$lib/components/StarField.svelte';
	import type { Idol } from '$lib/types/idol';
	import { userStore } from '$lib/stores/user';

	import HeroSection from '$lib/components/landing/HeroSection.svelte';
	import SocialShowcase from '$lib/components/landing/SocialShowcase.svelte';
	import DiscoverSection from '$lib/components/landing/DiscoverSection.svelte';
	import PricingSection from '$lib/components/landing/PricingSection.svelte';
	import FaqSection from '$lib/components/landing/FaqSection.svelte';
	import ContactSection from '$lib/components/landing/ContactSection.svelte';
	import BottomCta from '$lib/components/landing/BottomCta.svelte';

	interface Props {
		data: {
			featuredIdols: Idol[];
			config: {
				pricing_tiers: Array<{ id: string; name: string; price: number; credits: number; badge: string }>;
				active_discount: Record<string, { code: string; percentage: number; expires_at: string; enabled: boolean }>;
			} | null;
		};
	}

	let { data }: Props = $props();

	// `$page.data` SSR'da ham mavjud — Sidebar.svelte dagi izohga qarang.
	const user = $derived($page.data.user ?? $userStore.user);
	const isPremium = $derived($page.data.isPremium ?? $userStore.isPremium);

	function startTest() {
		goto('/test');
	}

	async function handlePricingClick(tierId: string = 'cosmic') {
		if (!user) {
			goto(`/auth?next=/pricing`);
			return;
		}
		if (isPremium) {
			goto('/dashboard');
			return;
		}
		try {
			const res = await fetch(`/api/checkout?tierId=${tierId}`, { method: 'POST' });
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
				// 420ms → 240ms: bu oraliqda sarlavha ko'rinmaydi, ya'ni u qancha
				// uzun bo'lsa hero shuncha uzoq "bo'sh" turadi.
			}, 240);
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
		import('qrcode').then(({ default: QRCode }) => {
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
				<a href="/dashboard" class="cursor-pointer text-[13px] font-bold px-5 min-h-[40px] inline-flex items-center rounded-full bg-white/5 border border-line-strong hover:bg-white/10 text-white transition-colors">
					Dashboard
				</a>
			{:else}
				<a href="/auth" class="cursor-pointer text-[13px] font-bold px-5 min-h-[40px] inline-flex items-center rounded-full bg-purple-600 hover:bg-purple-500 text-white transition-colors">
					Sign In
				</a>
			{/if}
		</div>
	</header>

	<HeroSection {visible} {isKo} {lines} {subLine} {startTest} {barHeights} {barDurations} {barDelays} />
	
	<SocialShowcase {landingQrCode} />
	
	<DiscoverSection />
	
	<PricingSection {data} {startTest} {handlePricingClick} />
	
	<FaqSection />
	
	<ContactSection />
	
	<BottomCta {startTest} />

	<!-- Footer -->
	<footer class="py-10 text-center border-t border-line relative z-10 px-6">
		<nav class="flex items-center justify-center gap-4 mb-3 text-[13px]" aria-label="Legal">
			<a href="/privacy" class="text-ink-3 hover:text-white transition-colors py-1">Privacy Policy</a>
			<span class="text-white/15" aria-hidden="true">·</span>
			<a href="/terms" class="text-ink-3 hover:text-white transition-colors py-1">Terms of Service</a>
		</nav>
		<p class="text-ink-4 text-xs tracking-wide max-w-md mx-auto leading-relaxed">
			K-Chemistry · For entertainment purposes only. Not affiliated with or endorsed by any
			artist, group, or agency.
		</p>
	</footer>
</main>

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

	:global(.group svg) {
		filter: url(#void-tendrils-effect);
		transition: filter 0.3s ease;
	}
</style>
