<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { toPng } from 'html-to-image';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { PUBLIC_APP_URL } from '$env/static/public';
	import QRCode from 'qrcode';
	import ShareCard from '$lib/components/ShareCard.svelte';
	import StarField from '$lib/components/StarField.svelte';
	import { applyIdolColor, getStageName, getIdolImage } from '$lib/utils/idol-colors';
	import { getScoreLabel } from '$lib/card/score-tiers';
	import { userStore } from '$lib/stores/user';
	import RadarPentagon from '$lib/components/result/RadarPentagon.svelte';
	import ScoreDisplay from '$lib/components/result/ScoreDisplay.svelte';
	import InsightCards from '$lib/components/result/InsightCards.svelte';
	import ConcertTicketPass from '$lib/components/result/ConcertTicketPass.svelte';
	import ResultExportModal from '$lib/components/result/ResultExportModal.svelte';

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
	const scoreLabel = $derived(getScoreLabel(data.test.score));

	/**
	 * Sahifani KIM ko'ryapti. Ulashilgan havola orqali kelgan mehmon uchun
	 * "Dashboard" havolasi ham, premium upsell ham mantiqsiz — unga kerakli
	 * yagona narsa o'z testini topshirish.
	 */
	const isViewerSignedIn = $derived(Boolean(data.user ?? $userStore.user));
	const idolGroup = $derived(data.test.idol.group_name === '(G)I-DLE' ? 'G-Idle' : data.test.idol.group_name);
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

	/**
	 * Suzuvchi "Export & share" tugmasi darhol emas, biroz skrolldan keyin chiqadi.
	 *
	 * NEGA: u `fixed bottom` — ya'ni doim biror narsani yopib turadi. Mobil
	 * skrinshotda u aynan ochilish lahzasi ustiga (ball va "{ism} × {idol}"
	 * sarlavhasi) tushib qolardi. Endi avval natija toza ko'rinadi, ulashish
	 * taklifi esa o'qish boshlangach paydo bo'ladi.
	 */
	let scrolledPastReveal = $state(false);
	let copied = $state(false);

	// 3D tilt-on-hover for the card preview
	let tiltX = $state(0);
	let tiltY = $state(0);

	// Ulashish uchun ABSOLYUT URL'lar. Crawler'lar sahifani JS'siz o'qiydi,
	// shuning uchun bu qiymatlar server-render paytida ham to'g'ri bo'lishi
	// kerak — window.location'ga tayanib bo'lmaydi.
	const shareUrl = $derived(`${PUBLIC_APP_URL}/result/${data.test.id}`);
	const shareDescription = $derived(
		`I got ${data.test.score}% compatibility with ${data.test.idol.name}! Find out yours on K-Chemistry.`
	);

	let ticketCardImgUrl = $state('');
	let shareCardImgUrl = $state('');
	let storyCardImgUrl = $state('');
	let isGeneratingImages = $state(true);

	function isInAppBrowser(): boolean {
		if (typeof window === 'undefined') return false;
		const ua = window.navigator.userAgent || window.navigator.vendor || (window as any).opera;
		return (
			ua.indexOf('Instagram') > -1 ||
			ua.indexOf('FBAV') > -1 ||
			ua.indexOf('FBAN') > -1 ||
			ua.indexOf('Line') > -1 ||
			ua.indexOf('Telegram') > -1 ||
			ua.indexOf('Twitter') > -1 ||
			ua.indexOf('TikTok') > -1
		);
	}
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

		const onScroll = () => {
			scrolledPastReveal = window.scrollY > 260;
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });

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

		return () => window.removeEventListener('scroll', onScroll);
	});

	async function handleUnlock() {
		if (!data.user && !$userStore.user) {
			goto(`/auth?next=${encodeURIComponent($page.url.pathname)}`);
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
		// window.location.href emas, shareUrl — natija havolasi query
		// parametrlarsiz, canonical ko'rinishda ulashilsin.
		await navigator.clipboard.writeText(shareUrl);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	async function copyImageToClipboard(file: File): Promise<boolean> {
		try {
			if (navigator.clipboard && window.ClipboardItem) {
				await navigator.clipboard.write([
					new ClipboardItem({
						[file.type]: file
					})
				]);
				return true;
			}
		} catch (e) {
			console.warn('Image clipboard write failed:', e);
		}
		return false;
	}

	async function desktopFallbackShare(files: File[]) {
		// 1. Copy link
		await copyLink();

		// 2. Download all files
		for (const file of files) {
			const url = URL.createObjectURL(file);
			const a = document.createElement('a');
			a.href = url;
			a.download = file.name;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			URL.revokeObjectURL(url);
			if (files.length > 1) {
				await new Promise(r => setTimeout(r, 250));
			}
		}

		// 3. Try copying the first image to clipboard
		let imageCopied = false;
		if (files.length > 0) {
			imageCopied = await copyImageToClipboard(files[0]);
		}

		// 4. Alert user with helpful message
		let msg = "Direct sharing is not supported on desktop. We have:\n";
		msg += "1. Downloaded the card image(s) to your computer.\n";
		if (imageCopied) {
			msg += "2. Copied the card image to your clipboard (you can paste/Ctrl+V it directly to Instagram, Telegram, etc.).\n";
		}
		msg += "3. Copied your result link to clipboard.\n\n";
		msg += "Noutbukda to'g'ridan-to'g'ri ulashish imkoni yo'q. Shuning uchun:\n";
		msg += "1. Rasmlar kompyuteringizga yuklandi.\n";
		if (imageCopied) {
			msg += "2. Rasm buferga nusxalandi (Instagram yoki Telegramga Ctrl+V orqali joylashingiz mumkin).\n";
		}
		msg += "3. Natija havolasi nusxalandi.";
		alert(msg);
	}

	// To'g'ridan-to'g'ri ulashish havolalari. Web Share API ko'p desktop
	// brauzerlarda umuman yo'q — avval faqat o'sha bor edi, ya'ni ulashishning
	// yagona yo'li mavjud bo'lmagan tugma edi.
	const shareTargets = $derived([
		{
			label: 'X',
			href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareDescription)}&url=${encodeURIComponent(shareUrl)}`
		},
		{
			label: 'Telegram',
			href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareDescription)}`
		},
		{
			label: 'WhatsApp',
			href: `https://wa.me/?text=${encodeURIComponent(`${shareDescription} ${shareUrl}`)}`
		},
		{
			label: 'Facebook',
			href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
		}
	]);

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
				await desktopFallbackShare([file]);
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
				await desktopFallbackShare([file]);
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
				await desktopFallbackShare(filesArray);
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
				await desktopFallbackShare(files);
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
	<!--
		og:* teglari BU YERDA emas — ular +layout.svelte da, load'dan kelgan
		`data.meta` asosida chiqariladi. Bir xil teg ikki marta chiqsa
		crawler'lar birinchisini (umumiy variantni) olib, natijaga xos
		rasmni e'tiborsiz qoldirardi. Rasmning o'zi /api/og/[id] da
		sharp orqali generatsiya qilinadi.
	-->
</svelte:head>

<div class="min-h-dvh relative pb-24 text-white bg-space overflow-x-hidden font-sans">
	<!-- Background Space Aesthetics -->
	<div class="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
		<StarField />
		<div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-[0.2]"
			style="background: radial-gradient(ellipse, rgba(var(--idol-color-rgb), 0.25) 0%, transparent 70%); filter: blur(100px)"></div>
	</div>

	<div class="max-w-6xl mx-auto px-6">
		<!-- Header. Havola orqali kelgan mehmonda "Dashboard" bo'lmaydi —
		     unga bosh sahifa ko'rsatiladi, aks holda begona sahifaga tashlanardi. -->
		<header class="py-5 flex items-center justify-between gap-3 border-b border-line mb-10">
			{#if isViewerSignedIn}
				<a href="/dashboard" class="cursor-pointer inline-flex items-center gap-2 text-ink-3 hover:text-white transition-colors text-sm group min-h-[40px]">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="group-hover:-translate-x-1 transition-transform" aria-hidden="true">
						<path d="M19 12H5M12 19l-7-7 7-7"/>
					</svg>
					Dashboard
				</a>
			{:else}
				<a href="/" class="cursor-pointer inline-flex items-center gap-1.5 min-h-[40px]">
					<span class="text-cosmic text-sm opacity-80" aria-hidden="true">✦</span>
					<span class="font-['Playfair_Display'] font-bold tracking-wide text-[15px]">
						<span class="text-cosmic">K</span><span class="text-white/90">-Chemistry</span>
					</span>
				</a>
			{/if}

			{#if isViewerSignedIn}
				<span class="hidden sm:block eyebrow" aria-hidden="true">✦ K-Chemistry</span>
			{/if}

			<button onclick={copyLink} class="cursor-pointer text-[13px] font-semibold px-4 min-h-[40px] rounded-full border border-line-strong hover:bg-white/5 transition-all text-ink-2 hover:text-white">
				{copied ? '✓ Link copied' : 'Share'}
			</button>
		</header>

		<!-- REVEAL → IDENTITY. Ulashish havolalari ataylab PASTGA ko'chirildi:
		     avval ular natijadan OLDIN turardi, ya'ni odamdan hali ko'rmagan
		     narsasini ulashish so'ralardi. -->
		<div class="flex flex-col lg:flex-row items-center lg:items-start gap-12 mb-16">
			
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

			<!-- Right Column: Identity → Why → Details -->
			<div class="flex-1 w-full space-y-8 flex flex-col justify-center">

				<!-- IDENTITY: kim bilan kim, va qanchaga. Avval bu ustun
				     "Deep Connection Details" degan umumiy sarlavha bilan
				     boshlanardi — natija kimniki ekani sahifa darajasida
				     umuman aytilmasdi. -->
				<div class="space-y-4 reveal" style="--ri: 1">
					<p class="eyebrow eyebrow-accent">✦ Cosmic reading</p>

					<h1 class="font-serif text-3xl md:text-4xl text-white leading-tight tracking-wide">
						{userName}
						<span class="text-ink-3 font-light mx-1">×</span>
						<span style="color: var(--idol-ink)">{stageName}</span>
					</h1>

					<div class="flex items-baseline gap-3 flex-wrap">
						<span class="font-mono text-4xl font-black tabular-nums" style="color: var(--idol-ink)">
							{data.test.score}<span class="text-2xl opacity-70">%</span>
						</span>
						<span class="text-lg font-serif text-white/90">{scoreLabel}</span>
						<span class="meta">{idolGroup}</span>
					</div>
				</div>

				<!-- WHY: birinchi insight yetakchi abzats sifatida kattaroq,
				     qolganlari oddiy o'lchamda — o'qish tartibi shundan tug'iladi. -->
				<div class="space-y-4 reveal" style="--ri: 2">
					{#if data.test.freeInsights[0]}
						<p class="text-white/90 leading-relaxed text-base sm:text-lg border-l-2 pl-4" style="border-color: var(--idol-color)">
							{data.test.freeInsights[0]}
						</p>
					{/if}

					{#each data.test.freeInsights.slice(1) as insight}
						<p class="text-ink-2 leading-relaxed text-[15px]">{insight}</p>
					{/each}
				</div>

				<!-- DETAILS: Stellar Resonance Alignment Pentagon (Free Feature) -->
				<div class="p-6 md:p-8 rounded-3xl bg-white/[0.02] border border-line relative overflow-hidden reveal" style="--ri: 3">
					<div class="absolute -top-24 -right-24 w-48 h-48 blur-[40px] opacity-10 pointer-events-none" style="background-color: var(--idol-color)"></div>

					<div class="flex items-center justify-between gap-3 border-b border-line pb-4 mb-6">
						<div>
							<h2 class="text-[15px] font-bold text-white tracking-wide font-serif">Alignment Pentagon</h2>
							<p class="meta mt-0.5">Your 5-dimensional compatibility shape</p>
						</div>
						<span class="shrink-0 px-2.5 py-1 rounded bg-purple-500/10 border border-purple-500/25 text-[10px] text-purple-200 font-bold uppercase tracking-wider font-mono">Free</span>
					</div>

					<div class="flex flex-col sm:flex-row items-center gap-8">
						<RadarPentagon {subScores} />
						<ScoreDisplay {subScores} />
					</div>
				</div>
			</div>
		</div>

		<!-- SHARE: endi — natija ko'rilgandan keyin. -->
		<section class="mb-20" aria-labelledby="share-heading">
			<div class="rounded-3xl border border-line bg-white/[0.02] p-6 md:p-8 text-center">
				<h2 id="share-heading" class="font-serif text-xl md:text-2xl text-white mb-1.5">
					Show the universe your match
				</h2>
				<p class="meta mb-6 max-w-md mx-auto">
					Send your card to the people who would get it.
				</p>

				<div class="flex items-center justify-center gap-2.5 flex-wrap">
					{#each shareTargets as target (target.label)}
						<a
							href={target.href}
							target="_blank"
							rel="noopener noreferrer"
							class="cursor-pointer text-[13px] font-semibold px-4 min-h-[42px] inline-flex items-center rounded-full border border-line-strong hover:bg-white/8 hover:border-white/30 transition-all text-ink-2 hover:text-white"
						>
							{target.label}
						</a>
					{/each}

					<button
						onclick={copyLink}
						class="cursor-pointer text-[13px] font-semibold px-4 min-h-[42px] inline-flex items-center rounded-full border border-line-strong hover:bg-white/8 transition-all text-ink-2 hover:text-white"
					>
						{copied ? '✓ Copied' : 'Copy link'}
					</button>
				</div>
			</div>
		</section>

		<!-- DISCOVER MORE — faqat mehmon uchun. Ulashilgan havoladan kelgan
		     odam uchun bu sahifadagi ENG muhim harakat: o'z natijasini olish.
		     Avval pastda faqat premium AI Studio taklifi bor edi. -->
		{#if !isViewerSignedIn}
			<section class="mb-20">
				<div class="rounded-3xl border p-8 md:p-10 text-center relative overflow-hidden"
					style="border-color: rgba(var(--idol-color-rgb), 0.25); background: linear-gradient(160deg, rgba(var(--idol-color-rgb), 0.10), rgba(255,255,255,0.02))">
					<p class="eyebrow eyebrow-accent mb-3">✦ Your turn</p>
					<h2 class="font-serif text-2xl md:text-3xl text-white mb-3 leading-snug">
						What's your chemistry with {stageName}?
					</h2>
					<p class="text-ink-2 text-[15px] max-w-md mx-auto mb-7 leading-relaxed">
						Two minutes, five cosmic stages, and a card of your own.
					</p>
					<a
						href="/test?idol={data.test.idol.id}"
						class="cursor-pointer inline-flex items-center gap-2.5 min-h-[54px] px-8 rounded-full text-white font-bold text-[15px] transition-transform hover:scale-[1.03] active:scale-[0.98] shadow-[0_0_30px_rgba(var(--idol-color-rgb),0.35)]"
						style="background: linear-gradient(135deg, var(--color-cosmic-deep), var(--color-flare))"
					>
						Take the test
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
					</a>
				</div>
			</section>
		{/if}

		<!-- Cosmic Credentials Section: K-Pop Concert Ticket (Free feature) -->
		<ConcertTicketPass
			score={data.test.score}
			testId={data.test.id}
			{userName}
			{stageName}
			{idolGroup}
			{qrCodeDataUrl}
			{ticketCardImgUrl}
			isInAppBrowser={isInAppBrowser()}
		/>

		<!-- Premium Section -->
		<InsightCards
			isPremium={data.isPremium}
			premiumData={data.test.premiumData}
			premiumTeaser={data.test.premiumTeaser}
			{stageName}
			idolColor={data.test.idol.color}
			idolColorRgb={data.test.idol.color_rgb}
			onUnlock={handleUnlock}
		/>

		<!-- Bottom Section: Redirect to Studio for Card Gen.
		     Faqat tizimga kirgan foydalanuvchiga — mehmonga yuqorida allaqachon
		     "Take the test" taklifi bor, ikkita raqobatlashuvchi CTA chalkashtiradi. -->
		{#if isViewerSignedIn}
		<div class="border-t border-line pt-12">
			<div class="rounded-3xl bg-gradient-to-r from-purple-900/20 via-surface-1 to-pink-900/20 border border-white/10 p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
				<div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(168,85,247,0.1)_0%,transparent_50%)] pointer-events-none"></div>
				
				<div class="space-y-2 relative z-10 text-center md:text-left">
					<h2 class="text-2xl font-bold text-white tracking-wide">✦ AI Photo Trading Cards</h2>
					<p class="text-sm text-ink-2 max-w-xl">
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
		{/if}
	</div>
</div>

<!-- Floating Export Trigger Button.
     MOBIL: pastki navigatsiya paneli ham `fixed bottom-0 z-40` — avval bu tugma
     aynan uning ustiga tushib, ikkalasi ham qisman bosilmas holga kelardi.
     Shuning uchun mobilda panel balandligicha ko'tariladi. -->
{#if mounted && scrolledPastReveal}
	<div class="fixed bottom-[88px] md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-fit shrink-0 px-4 fade-in">
		<button
			onclick={() => (showExportModal = true)}
			class="cursor-pointer px-6 sm:px-7 min-h-[52px] rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:brightness-110 text-white text-[13px] font-bold tracking-wide transition-all hover:scale-105 active:scale-95 shadow-[0_8px_32px_rgba(168,85,247,0.4)] flex items-center gap-2.5 border border-white/20 whitespace-nowrap"
		>
			<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>
			Export &amp; share card
		</button>
	</div>
{/if}

<!-- Export Studio Modal -->
<ResultExportModal
	{showExportModal}
	isPremium={data.isPremium}
	bind:exportCard
	bind:exportTicket
	bind:exportStory
	{sharing}
	{exporting}
	onclose={() => showExportModal = false}
	onUnlock={handleUnlock}
	onExportShare={handleExportShare}
	onExportDownload={handleExportDownload}
/>

<!-- Hidden Premium Story Card (Rendered off-screen for html-to-image capture) -->
{#if data.isPremium && data.test.premiumData}
	<div 
		id="kpop-premium-story-card" 
		class="fixed -left-[9999px] top-0 w-[360px] h-[640px] bg-space text-white p-6 flex flex-col justify-between rounded-3xl overflow-hidden font-sans border border-white/10" 
		style="background: radial-gradient(circle at 50% 50%, rgba(var(--idol-color-rgb), 0.15) 0%, #050507 100%)"
	>
		<!-- Stars backdrop effect -->
		<div class="absolute inset-0 opacity-40 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(var(--idol-color-rgb),0.2)_0%,transparent_60%)]"></div>
		
		<!-- Header -->
		<div class="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
			<span class="text-[8px] font-mono tracking-widest text-purple-400 font-bold">K-CHEMISTRY COSMIC PROFILE</span>
			<span class="text-[8px] font-mono text-ink-3 uppercase">✦ PREMIUM</span>
		</div>

		<!-- Body content -->
		<div class="relative z-10 space-y-4 my-auto">
			<!-- Header / Score -->
			<div class="text-center space-y-0.5">
				<div class="text-[8px] text-ink-3 uppercase tracking-widest font-mono">Resonance Score</div>
				<div class="text-4xl font-black font-mono tracking-tight" style="color: var(--idol-ink)">{data.test.score}%</div>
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
		<div class="relative z-10 border-t border-white/5 pt-3 flex items-center justify-between font-mono text-[8px] text-ink-3 uppercase">
			<span>SECTOR: {idolGroup || 'GLOBAL'}</span>
			<span class="text-purple-400">K-CHEMISTRY.COM</span>
		</div>
	</div>
{/if}
