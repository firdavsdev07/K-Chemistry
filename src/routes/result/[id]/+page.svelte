<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { toPng } from 'html-to-image';
	import { goto } from '$app/navigation';
	import QRCode from 'qrcode';
	import ShareCard from '$lib/components/ShareCard.svelte';
	import StarField from '$lib/components/StarField.svelte';
	import AuthModal from '$lib/components/AuthModal.svelte';
	import FlipCard from '$lib/components/FlipCard.svelte';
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
			twinFlameKarma: string;
			loveLanguage: string;
			destinyProphecy: string;
		} | null;
		premiumTeaser: {
			howIdolSeesYou: string;
			dangerousSide: string;
			bestMatchInGroup: string;
			idolMessage: string;
			twinFlameKarma: string;
			loveLanguage: string;
			destinyProphecy: string;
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

	// Dynamic compatibility subscores (deterministic based on test ID)
	const subScores = $derived.by(() => {
		const id = data.test.id;
		const charCodeSum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
		const zodiac = Math.round(72 + (charCodeSum % 24));
		const mbti = Math.round(68 + ((charCodeSum * 2) % 28));
		const passions = Math.round(65 + ((charCodeSum * 3) % 31));
		const aversions = Math.round(65 + ((charCodeSum * 4) % 31));
		const energy = Math.round(data.test.score);
		return { zodiac, mbti, passions, aversions, energy };
	});

	// SVG points generator for alignment pentagon
	const pointsString = $derived.by(() => {
		const center = 100;
		const maxR = 70;
		const angles = [-Math.PI/2, -Math.PI/2 + (2*Math.PI)/5, -Math.PI/2 + (4*Math.PI)/5, -Math.PI/2 + (6*Math.PI)/5, -Math.PI/2 + (8*Math.PI)/5];
		
		const coords = [
			subScores.zodiac,
			subScores.mbti,
			subScores.passions,
			subScores.aversions,
			subScores.energy
		].map((score, i) => {
			const r = (score / 100) * maxR;
			const x = center + r * Math.cos(angles[i]);
			const y = center + r * Math.sin(angles[i]);
			return `${x.toFixed(1)},${y.toFixed(1)}`;
		});
		
		return coords.join(' ');
	});

	const dots = $derived.by(() => {
		const center = 100;
		const maxR = 70;
		const angles = [-Math.PI/2, -Math.PI/2 + (2*Math.PI)/5, -Math.PI/2 + (4*Math.PI)/5, -Math.PI/2 + (6*Math.PI)/5, -Math.PI/2 + (8*Math.PI)/5];
		const scores = [subScores.zodiac, subScores.mbti, subScores.passions, subScores.aversions, subScores.energy];
		const colors = ['#a855f7', '#ec4899', '#f59e0b', '#14b8a6', '#3b82f6'];
		
		return angles.map((a, i) => {
			const r = (scores[i] / 100) * maxR;
			return {
				x: center + r * Math.cos(a),
				y: center + r * Math.sin(a),
				score: scores[i],
				label: ['Zodiac', 'MBTI', 'Passions', 'Aversions', 'Energy'][i],
				color: colors[i]
			};
		});
	});

	function getPentagonPoints(r: number) {
		const center = 100;
		const angles = [-Math.PI/2, -Math.PI/2 + (2*Math.PI)/5, -Math.PI/2 + (4*Math.PI)/5, -Math.PI/2 + (6*Math.PI)/5, -Math.PI/2 + (8*Math.PI)/5];
		return angles.map(a => `${(center + r * Math.cos(a)).toFixed(1)},${(center + r * Math.sin(a)).toFixed(1)}`).join(' ');
	}

	const axisPoints = $derived(getPentagonPoints(70).split(' ').map(pt => {
		const [x, y] = pt.split(',');
		return { x, y };
	}));

	const idolColorHex = $derived(data.test.idol.color.replace('#', ''));

	let qrCodeDataUrl = $state('');

	$effect(() => {
		const resultUrl = `${window.location.origin}/result/${data.test.id}`;
		QRCode.toDataURL(resultUrl, {
			margin: 1,
			width: 120,
			color: {
				dark: `#${idolColorHex}`,
				light: '#0a0a0f'
			}
		}).then(url => {
			qrCodeDataUrl = url;
		}).catch(err => {
			console.error('Failed to generate local QR Code:', err);
		});
	});

	// Animated score
	let displayScore = $state(0);
	let mounted = $state(false);
	let showAuthModal = $state(false);
	let copied = $state(false);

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

	onMount(() => {
		exportStory = data.isPremium;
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

	let downloading = $state(false);

	async function downloadTicket() {
		const node = document.getElementById('kpop-ticket-card');
		if (!node) return;
		downloading = true;
		try {
			await new Promise(resolve => setTimeout(resolve, 150));
			const dataUrl = await toPng(node, {
				cacheBust: true,
				pixelRatio: 2,
				style: {
					transform: 'scale(1)',
					borderRadius: '2rem'
				}
			});
			const link = document.createElement('a');
			link.download = `${stageName}_Synergy_Concert_Pass.png`;
			link.href = dataUrl;
			link.click();
		} catch (err) {
			console.error('Failed to generate image:', err);
			alert('Could not generate download image. Please screenshot it instead!');
		} finally {
			downloading = false;
		}
	}

	async function copyLink() {
		await navigator.clipboard.writeText(window.location.href);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	let downloadingCard = $state(false);
	let sharingCard = $state(false);

	async function downloadShareCard() {
		const node = document.getElementById('kpop-share-card');
		if (!node) return;
		downloadingCard = true;
		try {
			await new Promise(resolve => setTimeout(resolve, 150));
			const dataUrl = await toPng(node, {
				cacheBust: true,
				pixelRatio: 2,
				style: {
					transform: 'scale(1)',
					borderRadius: '1.5rem'
				}
			});
			const link = document.createElement('a');
			link.download = `${stageName}_Cosmic_Seal.png`;
			link.href = dataUrl;
			link.click();
		} catch (err) {
			console.error('Failed to generate card image:', err);
			alert('Could not generate card image. Please screenshot it instead!');
		} finally {
			downloadingCard = false;
		}
	}

	async function shareCardImage() {
		const node = document.getElementById('kpop-share-card');
		if (!node) return;
		sharingCard = true;
		try {
			await new Promise(resolve => setTimeout(resolve, 150));
			const dataUrl = await toPng(node, {
				cacheBust: true,
				pixelRatio: 2,
				style: {
					transform: 'scale(1)',
					borderRadius: '1.5rem'
				}
			});
			
			const response = await fetch(dataUrl);
			const blob = await response.blob();
			const file = new File([blob], `${stageName}_Cosmic_Seal.png`, { type: 'image/png' });
			
			if (navigator.canShare && navigator.canShare({ files: [file] })) {
				await navigator.share({
					files: [file],
					title: `My Cosmic Chemistry with ${stageName}`,
					text: `I got a ${data.test.score}% cosmic match with ${stageName} on K-Chemistry! ✦ Check yours now!`
				});
			} else {
				await copyLink();
				alert('Direct sharing not supported. Result link copied to clipboard so you can paste it anywhere!');
			}
		} catch (err) {
			console.error('Sharing failed:', err);
			await copyLink();
			alert('Failed to share directly. Result link copied to clipboard!');
		} finally {
			sharingCard = false;
		}
	}

	let sharingTicket = $state(false);

	async function shareTicketImage() {
		const node = document.getElementById('kpop-ticket-card');
		if (!node) return;
		sharingTicket = true;
		try {
			await new Promise(resolve => setTimeout(resolve, 150));
			const dataUrl = await toPng(node, {
				cacheBust: true,
				pixelRatio: 2,
				style: {
					transform: 'scale(1)',
					borderRadius: '2rem'
				}
			});
			
			const response = await fetch(dataUrl);
			const blob = await response.blob();
			const file = new File([blob], `${stageName}_Concert_Pass.png`, { type: 'image/png' });
			
			if (navigator.canShare && navigator.canShare({ files: [file] })) {
				await navigator.share({
					files: [file],
					title: `My Concert Pass with ${stageName}`,
					text: `I got a ${data.test.score}% cosmic match with ${stageName} on K-Chemistry! ✦ Check your resonance!`
				});
			} else {
				await copyLink();
				alert('Direct sharing not supported. Result link copied to clipboard!');
			}
		} catch (err) {
			console.error('Sharing ticket failed:', err);
			await copyLink();
			alert('Failed to share ticket directly. Result link copied to clipboard!');
		} finally {
			sharingTicket = false;
		}
	}

	let downloadingAll = $state(false);
	let sharingAll = $state(false);

	async function downloadAll() {
		downloadingAll = true;
		try {
			await downloadShareCard();
			// Short delay so browser doesn't block concurrent downloads
			await new Promise(resolve => setTimeout(resolve, 350));
			await downloadTicket();
		} catch (err) {
			console.error('Failed to download all:', err);
		} finally {
			downloadingAll = false;
		}
	}

	async function shareAll() {
		const cardNode = document.getElementById('kpop-share-card');
		const ticketNode = document.getElementById('kpop-ticket-card');
		if (!cardNode || !ticketNode) return;
		sharingAll = true;
		try {
			// Capture both nodes
			const [cardUrl, ticketUrl] = await Promise.all([
				toPng(cardNode, {
					cacheBust: true,
					pixelRatio: 2,
					style: { transform: 'scale(1)', borderRadius: '1.5rem' }
				}),
				toPng(ticketNode, {
					cacheBust: true,
					pixelRatio: 2,
					style: { transform: 'scale(1)', borderRadius: '2rem' }
				})
			]);

			const [cardRes, ticketRes] = await Promise.all([
				fetch(cardUrl),
				fetch(ticketUrl)
			]);

			const [cardBlob, ticketBlob] = await Promise.all([
				cardRes.blob(),
				ticketRes.blob()
			]);

			const cardFile = new File([cardBlob], `${stageName}_Cosmic_Seal.png`, { type: 'image/png' });
			const ticketFile = new File([ticketBlob], `${stageName}_Concert_Pass.png`, { type: 'image/png' });

			const filesArray = [cardFile, ticketFile];

			if (navigator.canShare && navigator.canShare({ files: filesArray })) {
				await navigator.share({
					files: filesArray,
					title: `My Cosmic Chemistry with ${stageName}`,
					text: `I got a ${data.test.score}% compatibility match with ${stageName}! Check yours on K-Chemistry!`
				});
			} else {
				await copyLink();
				alert('Multi-file sharing not supported on this browser. Share link copied to clipboard!');
			}
		} catch (err) {
			console.error('Failed to share all:', err);
			await copyLink();
			alert('Sharing failed. Share link copied to clipboard!');
		} finally {
			sharingAll = false;
		}
	}

	let showExportModal = $state(false);
	let exportCard = $state(true);
	let exportTicket = $state(true);
	let exportStory = $state(false);
	let exporting = $state(false);
	let sharing = $state(false);

	let downloadingStory = $state(false);
	async function downloadStoryCard() {
		const node = document.getElementById('kpop-premium-story-card');
		if (!node) return;
		downloadingStory = true;
		try {
			await new Promise(resolve => setTimeout(resolve, 150));
			const dataUrl = await toPng(node, {
				cacheBust: true,
				pixelRatio: 2,
				style: {
					transform: 'scale(1)',
					borderRadius: '1.5rem'
				}
			});
			const link = document.createElement('a');
			link.download = `${stageName}_Cosmic_Story.png`;
			link.href = dataUrl;
			link.click();
		} catch (err) {
			console.error('Failed to generate story card:', err);
		} finally {
			downloadingStory = false;
		}
	}

	async function handleExportDownload() {
		exporting = true;
		try {
			if (exportCard) {
				await downloadShareCard();
				await new Promise(r => setTimeout(r, 350));
			}
			if (exportTicket) {
				await downloadTicket();
				await new Promise(r => setTimeout(r, 350));
			}
			if (exportStory && data.isPremium) {
				await downloadStoryCard();
			}
		} catch (err) {
			console.error('Export download failed:', err);
		} finally {
			exporting = false;
		}
	}

	async function handleExportShare() {
		sharing = true;
		try {
			const files: File[] = [];
			
			if (exportCard) {
				const cardNode = document.getElementById('kpop-share-card');
				if (cardNode) {
					const url = await toPng(cardNode, { cacheBust: true, pixelRatio: 2, style: { transform: 'scale(1)', borderRadius: '1.5rem' } });
					const blob = await fetch(url).then(r => r.blob());
					files.push(new File([blob], `${stageName}_Cosmic_Seal.png`, { type: 'image/png' }));
				}
			}

			if (exportTicket) {
				const ticketNode = document.getElementById('kpop-ticket-card');
				if (ticketNode) {
					const url = await toPng(ticketNode, { cacheBust: true, pixelRatio: 2, style: { transform: 'scale(1)', borderRadius: '2rem' } });
					const blob = await fetch(url).then(r => r.blob());
					files.push(new File([blob], `${stageName}_Concert_Pass.png`, { type: 'image/png' }));
				}
			}

			if (exportStory && data.isPremium) {
				const storyNode = document.getElementById('kpop-premium-story-card');
				if (storyNode) {
					const url = await toPng(storyNode, { cacheBust: true, pixelRatio: 2, style: { transform: 'scale(1)', borderRadius: '1.5rem' } });
					const blob = await fetch(url).then(r => r.blob());
					files.push(new File([blob], `${stageName}_Cosmic_Story.png`, { type: 'image/png' }));
				}
			}

			if (files.length === 0) {
				alert('Please select at least one item to share.');
				sharing = false;
				return;
			}

			if (navigator.canShare && navigator.canShare({ files })) {
				await navigator.share({
					files,
					title: `My Cosmic Chemistry with ${stageName}`,
					text: `I got a ${data.test.score}% compatibility match with ${stageName}! Check yours on K-Chemistry!`
				});
			} else {
				await copyLink();
				alert('Direct multi-file sharing not supported. Result link copied to clipboard!');
			}
		} catch (err) {
			console.error('Export sharing failed:', err);
			await copyLink();
			alert('Sharing failed. Result link copied to clipboard!');
		} finally {
			sharing = false;
		}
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
			<a href="/dashboard" class="cursor-pointer inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm group">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="group-hover:-translate-x-1 transition-transform">
					<path d="M19 12H5M12 19l-7-7 7-7"/>
				</svg>
				Dashboard
			</a>
			<span class="text-xs font-semibold tracking-[0.2em] text-white/30 uppercase">✦ K-Chemistry</span>
			<button onclick={copyLink} class="cursor-pointer text-xs font-medium px-4 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-all text-white/70 hover:text-white">
				{copied ? 'Copied Link!' : 'Share Result'}
			</button>
		</header>

		<!-- Main Content: Desktop-friendly Hero Layout -->
		<div class="flex flex-col lg:flex-row items-center lg:items-start gap-12 mb-20">
			
			<!-- Left Column: The Share Card -->
			<div class="relative w-full max-w-[340px] aspect-[3/4] group shrink-0 mx-auto lg:mx-0">
				<div
					id="kpop-share-card"
					class="w-full h-full rounded-3xl overflow-hidden transition-transform duration-150 ease-out shadow-[0_0_40px_rgba(var(--idol-color-rgb),0.15)] relative z-10"
					style="transform: perspective(1000px) rotateX({tiltX}deg) rotateY({tiltY}deg); transform-style: preserve-3d;"
					onmousemove={onCardTilt}
					onmouseleave={resetCardTilt}
					role="presentation"
				>
					<ShareCard
						frame="seal"
						score={data.test.score}
						userName={data.test.userName}
						idolColor={data.test.idol.color}
						idolColorRgb={data.test.idol.color_rgb}
						insight={firstInsight}
						{stageName}
						idolGroup={data.test.idol.group_name}
						idolImageUrl={idolImageUrl}
					/>
				</div>
				<!-- Ambient Glow -->
				<div class="absolute -inset-4 -z-0 rounded-[36px] opacity-30 blur-[40px] transition-opacity group-hover:opacity-50"
					style="background: var(--idol-color)"></div>
			</div>

			<!-- Right Column: Cosmic Reading & Radar Chart -->
			<div class="flex-1 w-full space-y-8 flex flex-col justify-center">
				
				<div class="space-y-4">
					<div class="flex items-center gap-3">
						<div class="w-8 h-8 rounded-full flex items-center justify-center border border-white/10 bg-white/5" style="color: var(--idol-color)">
							<span class="text-xs">✦</span>
						</div>
						<h3 class="text-[10px] font-bold tracking-widest text-white/50 uppercase">Cosmic Analysis</h3>
					</div>
					
					<h2 class="text-2xl md:text-3xl font-serif text-white tracking-wide">Deep Connection Details</h2>
					
					<div class="space-y-4 text-white/80 leading-relaxed text-sm sm:text-base">
						{#each data.test.freeInsights as insight}
							<p>{insight}</p>
						{/each}
					</div>
				</div>



				<!-- Stellar Resonance Alignment Pentagon (Free Feature) -->
				<div class="p-6 md:p-8 rounded-3xl bg-white/[0.02] border border-white/5 relative overflow-hidden">
					<div class="absolute -top-24 -right-24 w-48 h-48 blur-[40px] opacity-10 pointer-events-none" style="background-color: var(--idol-color)"></div>
					
					<div class="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
						<div>
							<h4 class="text-sm font-bold text-white tracking-wide font-serif">Alignment Pentagon</h4>
							<p class="text-[10px] text-white/40">Interactive 5-dimensional compatibility shape</p>
						</div>
						<span class="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-[9px] text-purple-300 font-bold uppercase tracking-wider font-mono">Free Feature</span>
					</div>

					<div class="flex flex-col sm:flex-row items-center gap-8">
						<!-- SVG Radar Chart -->
						<div class="relative w-44 h-44 shrink-0 flex items-center justify-center bg-[#07070a] rounded-2xl border border-white/5 p-2">
							<svg class="w-full h-full text-white/10" viewBox="0 0 200 200">
								<defs>
									<!-- Cosmic multi-color glow for pentagon fill -->
									<radialGradient id="pentagon-nebula" cx="50%" cy="50%" r="50%">
										<stop offset="0%" stop-color="#ec4899" stop-opacity="0.25"/>
										<stop offset="60%" stop-color="#a855f7" stop-opacity="0.15"/>
										<stop offset="100%" stop-color="#3b82f6" stop-opacity="0.05"/>
									</radialGradient>
									
									<!-- Multi-color gradient for pentagon border stroke -->
									<linearGradient id="pentagon-rainbow" x1="0%" y1="0%" x2="100%" y2="100%">
										<stop offset="0%" stop-color="#a855f7"/>   <!-- Zodiac: purple -->
										<stop offset="25%" stop-color="#ec4899"/>  <!-- MBTI: pink -->
										<stop offset="50%" stop-color="#f59e0b"/>  <!-- Passions: amber -->
										<stop offset="75%" stop-color="#14b8a6"/>  <!-- Aversions: teal -->
										<stop offset="100%" stop-color="#3b82f6"/> <!-- Energy: blue -->
									</linearGradient>
								</defs>

								<!-- Grid Rings -->
								<polygon points={getPentagonPoints(70)} fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
								<polygon points={getPentagonPoints(52.5)} fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />
								<polygon points={getPentagonPoints(35)} fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />
								<polygon points={getPentagonPoints(17.5)} fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />

								<!-- Axis Lines -->
								{#each axisPoints as pt, i}
									<line x1="100" y1="100" x2={pt.x} y2={pt.y} stroke={['#a855f7', '#ec4899', '#f59e0b', '#14b8a6', '#3b82f6'][i]} stroke-opacity="0.25" stroke-width="1.5" />
								{/each}

								<!-- Main Compatibility Shape (Gradient Fill & Stroke) -->
								<polygon points={pointsString} fill="url(#pentagon-nebula)" stroke="url(#pentagon-rainbow)" stroke-width="2.5" class="transition-all duration-700" style="filter: drop-shadow(0 0 6px rgba(236, 72, 153, 0.3))" />

								<!-- Data Dots -->
								{#each dots as dot}
									<circle cx={dot.x} cy={dot.y} r="4.5" fill={dot.color} stroke="#fff" stroke-width="1.5" class="transition-all duration-500" />
								{/each}
							</svg>
						</div>

						<!-- Details list -->
						<div class="grid grid-cols-2 gap-x-6 gap-y-3.5 w-full text-xs">
							<div class="space-y-1">
								<div class="flex items-center justify-between text-white/50">
									<span>Zodiac Alignment</span>
									<span class="font-bold font-mono" style="color: #a855f7">{subScores.zodiac}%</span>
								</div>
								<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
									<div class="h-full bg-purple-500" style="width: {subScores.zodiac}%"></div>
								</div>
							</div>
							<div class="space-y-1">
								<div class="flex items-center justify-between text-white/50">
									<span>MBTI Synergy</span>
									<span class="font-bold font-mono" style="color: #ec4899">{subScores.mbti}%</span>
								</div>
								<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
									<div class="h-full bg-pink-500" style="width: {subScores.mbti}%"></div>
								</div>
							</div>
							<div class="space-y-1">
								<div class="flex items-center justify-between text-white/50">
									<span>Passion Resonance</span>
									<span class="font-bold font-mono" style="color: #f59e0b">{subScores.passions}%</span>
								</div>
								<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
									<div class="h-full bg-amber-500" style="width: {subScores.passions}%"></div>
								</div>
							</div>
							<div class="space-y-1">
								<div class="flex items-center justify-between text-white/50">
									<span>Aversion Sync</span>
									<span class="font-bold font-mono" style="color: #14b8a6">{subScores.aversions}%</span>
								</div>
								<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
									<div class="h-full bg-teal-500" style="width: {subScores.aversions}%"></div>
								</div>
							</div>
							<div class="col-span-2 space-y-1 pt-1">
								<div class="flex items-center justify-between text-white/50">
									<span>Total Energy Index</span>
									<span class="font-bold font-mono" style="color: #3b82f6">{subScores.energy}%</span>
								</div>
								<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
									<div class="h-full bg-blue-500" style="width: {subScores.energy}%"></div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Cosmic Credentials Section: K-Pop Concert Ticket (Free feature) -->
		<div class="border-t border-white/5 pt-16 mb-20">
			<div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 text-center md:text-left">
				<div>
					<h2 class="text-2xl md:text-3xl font-serif text-white">Stellar Concert Pass</h2>
					<p class="text-xs text-white/40 mt-1">Your official collectible K-Pop Synergy Concert Pass. Scan the QR code to verify your connection!</p>
				</div>
				<span class="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-white/50 uppercase tracking-widest mx-auto md:mx-0 w-fit font-mono">Free Souvenir</span>
			</div>

			<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
				<!-- Left 8 cols: K-Pop Ticket Card Wrapper -->
				<div class="lg:col-span-8 flex flex-col justify-between gap-4">
					<!-- K-Pop Ticket Card -->
					<div id="kpop-ticket-card" class="rounded-[2rem] bg-gradient-to-r from-[#0d0d15] via-[#10101c] to-[#0d0d15] relative overflow-hidden flex flex-col md:flex-row shadow-2xl min-h-[260px] group">
					
					<!-- Holographic Scan Overlay -->
					<div class="absolute inset-0 bg-gradient-to-tr from-purple-500/5 via-transparent to-pink-500/5 pointer-events-none z-15"></div>


					<!-- Left/Right Ticket Notch Cuts (No border, masks perfectly) -->
					<div class="hidden md:block absolute top-1/2 -translate-y-1/2 -left-3.5 w-7 h-7 bg-[#050507] rounded-full z-20"></div>
					<div class="hidden md:block absolute top-1/2 -translate-y-1/2 -right-3.5 w-7 h-7 bg-[#050507] rounded-full z-20"></div>
					
					<!-- Stub divider notch cuts (No border, masks perfectly) -->
					<div class="hidden md:block absolute top-0 left-[72%] -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-[#050507] rounded-full z-20"></div>
					<div class="hidden md:block absolute bottom-0 left-[72%] translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-[#050507] rounded-full z-20"></div>

					<!-- MAIN CONCERT TICKET BODY -->
					<div class="flex-1 p-6 md:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-dashed border-white/10 md:max-w-[72%] relative z-10">
						<!-- Header -->
						<div class="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
							<div class="flex items-center gap-2">
								<!-- K-Pop Stage Icon -->
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--idol-color)" stroke-width="2" class="animate-pulse"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
								<span class="text-white text-xs font-mono font-black tracking-widest">K-CHEMISTRY SYNERGY PASS</span>
							</div>
							<span class="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/15 text-white/50 tracking-wider">CONCERT TICKET</span>
						</div>

						<!-- Details grid -->
						<div class="grid grid-cols-2 gap-y-4 gap-x-2 my-4">
							<div class="space-y-0.5">
								<span class="text-[8px] font-bold uppercase tracking-widest text-white/30 font-mono">PASSENGER NAME</span>
								<p class="text-base font-black text-white font-mono truncate">{userName.toUpperCase()}</p>
							</div>

							<div class="space-y-0.5 text-right">
								<span class="text-[8px] font-bold uppercase tracking-widest text-white/30 font-mono">ACCESS ORBIT</span>
								<p class="text-base font-black font-mono truncate" style="color: var(--idol-color)">{stageName.toUpperCase()}</p>
							</div>

							<div class="space-y-0.5">
								<span class="text-[8px] font-bold uppercase tracking-widest text-white/30 font-mono">SECTOR ZONING</span>
								<p class="text-[11px] font-black text-white font-mono uppercase tracking-wider">{idolGroup || 'GLOBAL'} ZONE / AST-09</p>
							</div>

							<div class="space-y-0.5 text-right">
								<span class="text-[8px] font-bold uppercase tracking-widest text-white/30 font-mono">CALIBRATION DATE</span>
								<p class="text-[11px] font-black text-white font-mono">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
							</div>
						</div>

						<!-- Ticket details footer -->
						<div class="grid grid-cols-3 gap-2 text-[9px] font-mono text-white/40 uppercase pt-3 border-t border-white/5">
							<div>
								<span class="block text-[7px] text-white/20 font-bold">SEAT</span>
								<span class="text-white font-bold">11F</span>
							</div>
							<div>
								<span class="block text-[7px] text-white/20 font-bold">CLASS</span>
								<span class="text-white font-bold" style="color: var(--idol-color)">VIP SYNERGY</span>
							</div>
							<div>
								<span class="block text-[7px] text-white/20 font-bold">RESONANCE</span>
								<span class="text-white font-bold">{data.test.score}% MATCH</span>
							</div>
						</div>
					</div>

					<!-- VERTICAL TEAR DIVIDER HOLOGRAPHIC FOIL STAMP -->
					<div class="absolute top-1/2 left-[72%] -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full z-20 flex items-center justify-center border border-white/20 shadow-2xl transition-transform duration-1000 group-hover:rotate-180" style="background: radial-gradient(circle, var(--idol-color) 0%, #111119 120%); box-shadow: 0 0 15px rgba(var(--idol-color-rgb), 0.4)">
						<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="text-white"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
					</div>

					<!-- TICKET STUB PORTION (Right 28%) with Dynamic Colored QR Code -->
					<div class="flex-[0_0_28%] p-6 md:p-8 flex flex-col justify-between items-center text-center relative z-10 bg-white/[0.01]">
						<div class="space-y-0.5">
							<span class="text-[7px] font-mono text-white/25 uppercase tracking-widest">SCAN TO VERIFY</span>
							<p class="text-xs font-mono font-bold text-white">STAGE TICKET</p>
						</div>

						<!-- Colored QR Code Image generated locally matching Idol Color -->
						<div class="w-24 h-24 bg-[#0a0a0f] border border-white/10 rounded-xl p-1.5 flex items-center justify-center overflow-hidden shadow-inner my-2">
							{#if qrCodeDataUrl}
								<img 
									src={qrCodeDataUrl} 
									alt="Result Verification QR Code" 
									class="w-full h-full object-contain filter brightness-110"
								/>
							{:else}
								<div class="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
							{/if}
						</div>

						<div class="text-[7px] font-mono text-white/30 uppercase tracking-wider">
							#{data.test.id.slice(0, 8).toUpperCase()}
						</div>
					</div>
				</div>


			</div>

				<!-- Right 4 cols: Stamp & Daily Advice -->
				<div class="lg:col-span-4 flex flex-col gap-6">
					<!-- Cosmic Chemistry Stamp -->
					<div class="rounded-[2rem] bg-white/[0.02] border border-white/10 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[140px] shadow-xl group">
						<!-- Ambient hover rotate effect on stamp -->
						<div class="w-22 h-22 rounded-full border-2 border-dashed flex flex-col items-center justify-center p-2 relative transition-transform duration-1000 group-hover:rotate-45" style="border-color: var(--idol-color); background-color: rgba(var(--idol-color-rgb), 0.03)">
							<!-- Inner stamp (Svelte Vector Star instead of star emoji) -->
							<div class="w-full h-full rounded-full border border-solid flex flex-col items-center justify-center text-[7px] font-bold text-white/60 uppercase tracking-widest font-mono" style="border-color: var(--idol-color)">
								<span class="text-[9px] flex items-center gap-1" style="color: var(--idol-color)">
									<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" class="shrink-0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
									CALIBRATED
									<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" class="shrink-0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
								</span>
								<span class="my-0.5 text-white">{data.test.score}% MATCH</span>
								<span class="text-[5px] text-white/30">{data.test.id.slice(0, 6).toUpperCase()}</span>
							</div>
						</div>
						<span class="text-[9px] font-bold uppercase tracking-widest text-white/30 mt-4 font-mono">Astral Chemistry Seal</span>
					</div>

					<!-- Daily Stellar Advice -->
					<div class="rounded-[2rem] bg-white/[0.02] border border-white/5 p-6 space-y-3 relative overflow-hidden flex-1 shadow-xl">
						<div class="flex items-center gap-2">
							<!-- Vector Star Icon instead of emoji -->
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-amber-400 shrink-0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
							<h4 class="text-xs font-bold text-white uppercase tracking-wider font-mono">Daily Stellar Advice</h4>
						</div>
						<p class="text-white/60 leading-relaxed text-xs">
							Today, {stageName}'s planetary coordinate is experiencing heightened emotional resonance. Check your synastry chart for specific daily aspects to unlock deeper insights into this cosmic connection.
						</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Premium Section -->
		<div class="border-t border-white/5 pt-16 mb-20 relative">
			<!-- Section Header -->
			<div class="flex flex-col md:flex-row md:items-center gap-4 mb-10 text-center md:text-left">
				<h2 class="text-2xl md:text-3xl font-serif text-white">Premium Cosmic Profile</h2>
				{#if !data.isPremium}
					<div class="inline-flex items-center justify-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-white/50 uppercase tracking-widest mx-auto md:mx-0 w-fit">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
						Locked
					</div>
				{:else}
					<div class="inline-flex items-center justify-center gap-2 px-3 py-1.5 bg-purple-500/20 border border-purple-500/30 rounded-full text-[10px] font-bold text-purple-300 uppercase tracking-widest mx-auto md:mx-0 w-fit">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
						Unlocked
					</div>
				{/if}
			</div>

			{#if data.isPremium && data.test.premiumData}
				<!-- Premium Content Grid -->
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					<FlipCard title="How They See You" subtitle="First Impression" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{data.test.premiumData.howIdolSeesYou}</p>
					</FlipCard>

					<FlipCard title="Dangerous Side" subtitle="Your Magnetism" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{data.test.premiumData.dangerousSide}</p>
					</FlipCard>

					<FlipCard title="Best Match" subtitle="Group Dynamics" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{data.test.premiumData.bestMatchInGroup}</p>
					</FlipCard>

					<FlipCard title="Twin Flame & Karma" subtitle="Past Connection" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{data.test.premiumData.twinFlameKarma}</p>
					</FlipCard>

					<FlipCard title="Love Language Synergy" subtitle="Affection Alignment" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{data.test.premiumData.loveLanguage}</p>
					</FlipCard>

					<FlipCard title="Destiny Orbit Prophecy" subtitle="Timeline Sync" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{data.test.premiumData.destinyProphecy}</p>
					</FlipCard>

					<!-- Letter Card -->
					<div class="md:col-span-2 lg:col-span-3">
						<FlipCard title="A Letter to You" subtitle="Secret Message" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
							<div class="text-left italic font-serif relative pt-2">
								<span class="absolute -top-4 -left-2 text-4xl text-white/20">“</span>
								<p class="relative z-10 text-lg leading-relaxed text-white/90">{data.test.premiumData.idolMessage}</p>
								<p class="text-right mt-6 font-semibold text-xs tracking-wider not-italic uppercase text-white/50">— {stageName}</p>
							</div>
						</FlipCard>
					</div>
				</div>
			{:else}
				<!-- Locked State: Genuine blurred teaser cards + overlay banner -->
				<div class="relative">
					<!-- Teaser Grid showing personalized blurred data -->
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-35 filter blur-[1.8px] pointer-events-none select-none">
						{#if data.test.premiumTeaser}
							<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
								<div>
									<span class="text-[9px] font-bold text-purple-400 uppercase tracking-widest">First Impression</span>
									<h4 class="font-serif text-lg text-white mb-2 mt-1">How They See You</h4>
									<p class="text-xs text-white/60 leading-relaxed">{data.test.premiumTeaser.howIdolSeesYou}</p>
								</div>
							</div>
							<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
								<div>
									<span class="text-[9px] font-bold text-pink-400 uppercase tracking-widest">Your Magnetism</span>
									<h4 class="font-serif text-lg text-white mb-2 mt-1">Dangerous Side</h4>
									<p class="text-xs text-white/60 leading-relaxed">{data.test.premiumTeaser.dangerousSide}</p>
								</div>
							</div>
							<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
								<div>
									<span class="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Group Dynamics</span>
									<h4 class="font-serif text-lg text-white mb-2 mt-1">Best Match</h4>
									<p class="text-xs text-white/60 leading-relaxed">{data.test.premiumTeaser.bestMatchInGroup}</p>
								</div>
							</div>
							<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
								<div>
									<span class="text-[9px] font-bold text-amber-400 uppercase tracking-widest">Past Connection</span>
									<h4 class="font-serif text-lg text-white mb-2 mt-1">Twin Flame & Karma</h4>
									<p class="text-xs text-white/60 leading-relaxed">{data.test.premiumTeaser.twinFlameKarma}</p>
								</div>
							</div>
							<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
								<div>
									<span class="text-[9px] font-bold text-teal-400 uppercase tracking-widest">Affection Alignment</span>
									<h4 class="font-serif text-lg text-white mb-2 mt-1">Love Language Synergy</h4>
									<p class="text-xs text-white/60 leading-relaxed">{data.test.premiumTeaser.loveLanguage}</p>
								</div>
							</div>
							<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
								<div>
									<span class="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Timeline Sync</span>
									<h4 class="font-serif text-lg text-white mb-2 mt-1">Destiny Orbit Prophecy</h4>
									<p class="text-xs text-white/60 leading-relaxed">{data.test.premiumTeaser.destinyProphecy}</p>
								</div>
							</div>
							<div class="md:col-span-2 lg:col-span-3 bg-white/5 border border-white/10 rounded-3xl p-6 min-h-[130px] flex flex-col justify-center">
								<div>
									<span class="text-[9px] font-bold text-purple-400 uppercase tracking-widest">Secret Message</span>
									<h4 class="font-serif text-lg text-white mb-2 mt-1">A Letter to You</h4>
									<p class="text-xs italic text-white/60 leading-relaxed font-serif">"{data.test.premiumTeaser.idolMessage}"</p>
								</div>
							</div>
						{/if}
					</div>

					<!-- Clear Overlay Banner -->
					<div class="absolute inset-0 flex items-center justify-center z-10 px-4">
						<div class="bg-black/75 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12 w-full max-w-xl text-center shadow-2xl relative overflow-hidden group">
							<div class="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 opacity-20 pointer-events-none" style="background: radial-gradient(ellipse, var(--idol-color) 0%, transparent 70%)"></div>
							
							<div class="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6 shadow-inner">
								<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white/60"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
							</div>
							
							<h3 class="font-serif text-2xl md:text-3xl text-white mb-3">Unlock Premium Cosmic Profile</h3>
							<p class="text-xs md:text-sm text-white/50 leading-relaxed mb-8 max-w-sm mx-auto">
								Discover how {stageName} reacts to your vibe, your dangerous chemistry, and a personalized secret letter written directly to you!
							</p>
							
							<button onclick={handleUnlock} class="cursor-pointer w-full md:w-auto px-8 py-3.5 rounded-xl bg-white text-black font-bold text-xs hover:scale-105 transition-transform shadow-[0_0_25px_rgba(255,255,255,0.25)] flex items-center justify-center gap-2.5 mx-auto">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
								Unlock Cosmic Profile ($3)
							</button>
						</div>
					</div>
				</div>
			{/if}
		</div>
		
		<!-- Bottom Section: Redirect to Studio for Card Gen -->
		<div class="border-t border-white/5 pt-12">
			<div class="rounded-3xl bg-gradient-to-r from-purple-900/20 via-[#0a0a0f] to-pink-900/20 border border-white/10 p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
				<div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(168,85,247,0.1)_0%,transparent_50%)] pointer-events-none"></div>
				
				<div class="space-y-2 relative z-10 text-center md:text-left">
					<h2 class="text-2xl font-bold text-white tracking-wide">✦ AI Photo Trading Cards</h2>
					<p class="text-sm text-white/50 max-w-xl">
						Take this compatibility test to the next level. Go to the AI Studio to generate 4 high-resolution, custom styled Duo cards of you and {stageName} together.
					</p>
				</div>
				
				<div class="shrink-0 relative z-10">
					{#if data.isPremium}
						<a href="/studio?testId={data.test.id}" class="cursor-pointer px-8 py-4 rounded-xl text-white font-bold text-sm transition-transform hover:scale-[1.02] shadow-[0_0_20px_rgba(168,85,247,0.4)] flex items-center gap-2" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
							Open AI Studio
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
						</a>
					{:else}
						<button onclick={handleUnlock} class="cursor-pointer px-8 py-4 rounded-xl text-white font-bold text-sm transition-transform hover:scale-[1.02] shadow-[0_0_20px_rgba(255,255,255,0.15)] flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/10">
							Unlock AI Studio
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
						</button>
					{/if}
				</div>
			</div>
		</div>
	</div>
</div>
	
<!-- Auth Modal -->
<AuthModal bind:open={showAuthModal} onclose={() => (showAuthModal = false)} description="Please sign in to unlock and associate your tests and save your premium Duo Cards." />

<!-- Floating Export Trigger Button -->
{#if mounted}
	<div class="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-fit shrink-0">
		<button 
			onclick={() => showExportModal = true}
			class="cursor-pointer px-7 py-4 rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:brightness-110 text-white font-mono text-xs font-black transition-all hover:scale-105 active:scale-95 shadow-[0_8px_32px_rgba(168,85,247,0.4)] flex items-center gap-2.5 border border-white/20"
		>
			<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>
			EXPORT & SHARE STUDIO ✦
		</button>
	</div>
{/if}

<!-- Export Studio Modal -->
{#if showExportModal}
	<div class="fixed inset-0 z-50 bg-[#050507]/80 backdrop-blur-md flex items-center justify-center p-4" transition:fade={{ duration: 200 }}>
		<div class="bg-[#0a0a0f] border border-white/10 rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl relative p-6 md:p-8 space-y-6 text-left">
			<div class="space-y-1">
				<h3 class="text-xl font-bold font-serif text-white flex items-center gap-2">
					<span>Export & Share Studio</span>
					<span class="text-xs px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono">v1.2</span>
				</h3>
				<p class="text-xs text-white/50">Select the assets you want to download or share directly to your stories.</p>
			</div>

			<div class="space-y-3">
				<!-- Option 1: Cosmic Match Card -->
				<label class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all select-none">
					<input type="checkbox" bind:checked={exportCard} class="w-4 h-4 rounded border-white/10 text-purple-600 focus:ring-0 focus:ring-offset-0 bg-black/40" />
					<div class="space-y-0.5">
						<span class="block text-xs font-bold text-white uppercase tracking-wider font-mono">✦ Cosmic Match Card</span>
						<span class="block text-[10px] text-white/40">The 3:4 holographic compatibility card</span>
					</div>
				</label>

				<!-- Option 2: Concert Ticket Pass -->
				<label class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all select-none">
					<input type="checkbox" bind:checked={exportTicket} class="w-4 h-4 rounded border-white/10 text-purple-600 focus:ring-0 focus:ring-offset-0 bg-black/40" />
					<div class="space-y-0.5">
						<span class="block text-xs font-bold text-white uppercase tracking-wider font-mono">✦ Stellar Concert Ticket</span>
						<span class="block text-[10px] text-white/40">Your official souvenir VIP Synergy Ticket</span>
					</div>
				</label>

				<!-- Option 3: Premium Story Card -->
				{#if data.isPremium}
					<label class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all select-none">
						<input type="checkbox" bind:checked={exportStory} class="w-4 h-4 rounded border-white/10 text-purple-600 focus:ring-0 focus:ring-offset-0 bg-black/40" />
						<div class="space-y-0.5">
							<span class="block text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
								✦ Cosmic Story Card
								<span class="text-[7px] px-1.5 py-0.5 rounded bg-pink-500/10 border border-pink-500/20 text-pink-400 font-bold uppercase tracking-widest font-mono">9:16 Story</span>
							</span>
							<span class="block text-[10px] text-white/40">Your premium readings rendered as a Story Card</span>
						</div>
					</label>
				{:else}
					<div 
						onclick={handleUnlock}
						class="cursor-pointer flex items-center gap-4 p-4 rounded-2xl bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 border-dashed transition-all select-none opacity-60"
						role="presentation"
					>
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="text-white/30"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
						<div class="space-y-0.5">
							<span class="block text-xs font-bold text-white/50 uppercase tracking-wider font-mono flex items-center gap-1.5">
								✦ Cosmic Story Card (Locked)
								<span class="text-[7px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/30 font-bold uppercase tracking-widest font-mono">Premium</span>
							</span>
							<span class="block text-[10px] text-white/30">Unlock Premium Cosmic Profile to share this vertical card</span>
						</div>
					</div>
				{/if}
			</div>

			<div class="space-y-2 pt-2">
				<div class="flex gap-3">
					<button 
						onclick={handleExportShare}
						disabled={sharing || exporting}
						class="cursor-pointer flex-1 py-3.5 rounded-xl bg-gradient-to-r from-[#e1306c] to-[#c13584] text-white font-mono text-xs font-black transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
					>
						{#if sharing}
							<div class="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
							SHARING...
						{:else}
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
							SHARE SELECTED
						{/if}
					</button>

					<button 
						onclick={handleExportDownload}
						disabled={sharing || exporting}
						class="cursor-pointer py-3.5 px-5 rounded-xl bg-white text-black font-mono text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
					>
						{#if exporting}
							<div class="w-4 h-4 rounded-full border-2 border-black/30 border-t-black animate-spin"></div>
						{:else}
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
							DOWNLOAD
						{/if}
					</button>
				</div>

				<button 
					onclick={() => showExportModal = false}
					class="cursor-pointer w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-mono text-[10px] font-bold transition-all"
				>
					CLOSE STUDIO
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Hidden Premium Story Card (Rendered off-screen for html-to-image capture) -->
{#if data.isPremium && data.test.premiumData}
	<div 
		id="kpop-premium-story-card" 
		class="fixed -left-[9999px] top-0 w-[360px] h-[640px] bg-[#050507] text-white p-6 flex flex-col justify-between rounded-3xl overflow-hidden font-sans border border-white/10" 
		style="background: radial-gradient(circle at 50% 50%, rgba(var(--idol-color-rgb), 0.15) 0%, #050507 100%)"
	>
		<!-- Stars backdrop effect -->
		<div class="absolute inset-0 opacity-40 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(var(--idol-color-rgb),0.2)_0%,transparent_60%)]"></div>
		
		<!-- Header -->
		<div class="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
			<span class="text-[8px] font-mono tracking-widest text-purple-400 font-bold">K-CHEMISTRY COSMIC PROFILE</span>
			<span class="text-[8px] font-mono text-white/30 uppercase">✦ PREMIUM</span>
		</div>

		<!-- Body content -->
		<div class="relative z-10 space-y-4 my-auto">
			<!-- Header / Score -->
			<div class="text-center space-y-0.5">
				<div class="text-[8px] text-white/40 uppercase tracking-widest font-mono">Resonance Score</div>
				<div class="text-4xl font-black font-mono tracking-tight" style="color: var(--idol-color)">{data.test.score}%</div>
				<div class="text-[10px] font-serif font-bold text-white/95 uppercase tracking-wide">{userName} & {stageName}</div>
			</div>

			<!-- 2x2 Grid of Insights -->
			<div class="grid grid-cols-2 gap-2.5">
				<!-- How They See You -->
				<div class="space-y-1 bg-white/[0.02] border border-white/5 rounded-xl p-3 flex flex-col justify-between h-[105px]">
					<span class="text-[7px] font-bold uppercase tracking-wider text-pink-400 font-mono block">How They See You</span>
					<p class="text-[8px] italic font-serif text-white/80 leading-normal flex-1 overflow-hidden line-clamp-5">{data.test.premiumData.howIdolSeesYou}</p>
				</div>

				<!-- Dangerous Side -->
				<div class="space-y-1 bg-white/[0.02] border border-white/5 rounded-xl p-3 flex flex-col justify-between h-[105px]">
					<span class="text-[7px] font-bold uppercase tracking-wider text-red-400 font-mono block">Dangerous Side</span>
					<p class="text-[8px] italic font-serif text-white/80 leading-normal flex-1 overflow-hidden line-clamp-5">{data.test.premiumData.dangerousSide}</p>
				</div>

				<!-- Love Language -->
				<div class="space-y-1 bg-white/[0.02] border border-white/5 rounded-xl p-3 flex flex-col justify-between h-[105px]">
					<span class="text-[7px] font-bold uppercase tracking-wider text-purple-400 font-mono block">Love Language</span>
					<p class="text-[8px] italic font-serif text-white/80 leading-normal flex-1 overflow-hidden line-clamp-5">{data.test.premiumData.loveLanguage}</p>
				</div>

				<!-- Destiny Prophecy -->
				<div class="space-y-1 bg-white/[0.02] border border-white/5 rounded-xl p-3 flex flex-col justify-between h-[105px]">
					<span class="text-[7px] font-bold uppercase tracking-wider text-yellow-400 font-mono block">Destiny Prophecy</span>
					<p class="text-[8px] italic font-serif text-white/80 leading-normal flex-1 overflow-hidden line-clamp-5">{data.test.premiumData.destinyProphecy}</p>
				</div>
			</div>

			<!-- Secret Message (Full Width) -->
			<div class="space-y-1 bg-white/[0.02] border border-white/5 rounded-xl p-3">
				<span class="text-[7px] font-bold uppercase tracking-wider text-cyan-400 font-mono block">Secret Message</span>
				<p class="text-[9px] italic text-white/80 leading-relaxed font-serif line-clamp-3">"{data.test.premiumData.idolMessage}"</p>
			</div>
		</div>

		<!-- Footer -->
		<div class="relative z-10 border-t border-white/5 pt-3 flex items-center justify-between font-mono text-[8px] text-white/30 uppercase">
			<span>SECTOR: {idolGroup || 'GLOBAL'}</span>
			<span class="text-purple-400">K-CHEMISTRY.COM</span>
		</div>
	</div>
{/if}
