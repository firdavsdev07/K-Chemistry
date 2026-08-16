<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { enteredByGesture } from '$lib/stores/portal';

	const MV_POOL = [
		{ id: 'ioNng23DkIM', title: 'BLACKPINK — How You Like That' },
		{ id: 'pSudEWBAYRE', title: 'aespa — Black Mamba' },
		{ id: 'ArmDp-zijuc', title: 'BTS — FAKE LOVE' },
		{ id: 'uR8Mrt1IpXg', title: 'Red Velvet — Psycho' },
		{ id: 'ePpPVE-GGJw', title: 'EXO — Monster' },
		{ id: '4vbDFu0PUew', title: 'LE SSERAFIM — FEARLESS' },
		{ id: 'WyiIGEHQP8o', title: 'TWICE — Fancy' },
		{ id: 'kTlv5_Bs8aw', title: 'BTS — MIC Drop (Steve Aoki Remix)', start: 31 }
	];

	interface YTPlayer {
		playVideo(): void;
		mute(): void;
		unMute(): void;
		destroy(): void;
		loadVideoById(opts: string | { videoId: string; startSeconds?: number }): void;
	}

	const PLAYER_ID = 'yt-bg-player';

	let soundOn      = $state(false);
	let player       : YTPlayer | null = null;
	let videoFailed  = $state(false);
	let currentTitle = $state('');

	let hasAutoUnmuted = false;
	$effect(() => {
		if ($enteredByGesture && player && !hasAutoUnmuted) {
			hasAutoUnmuted = true;
			setTimeout(() => {
				try {
					player?.unMute();
					soundOn = true;
				} catch (e) {
					console.warn('Auto unmute failed:', e);
				}
			}, 500);
		}
	});

	function shuffle<T>(arr: T[]): T[] {
		const a = [...arr];
		for (let i = a.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[a[i], a[j]] = [a[j], a[i]];
		}
		return a;
	}

	const shuffled = shuffle(MV_POOL);
	let currentIndex = 0;

	function loadTrack(index: number) {
		const track = shuffled[index];
		player?.loadVideoById(
			track.start ? { videoId: track.id, startSeconds: track.start } : track.id
		);
		currentTitle = track.title;
	}

	function playNext() {
		currentIndex = (currentIndex + 1) % shuffled.length;
		loadTrack(currentIndex);
		soundOn = false;
	}

	onMount(() => {
		currentTitle = shuffled[0].title;

		type Win = typeof window & {
			onYouTubeIframeAPIReady?: () => void;
			YT?: { Player: new (id: string, opts: unknown) => YTPlayer };
		};
		const win = window as Win;

		const initPlayer = () => {
			if (!win.YT?.Player) return;
			const first = shuffled[0];
			player = new win.YT.Player(PLAYER_ID, {
				width: '100%',
				height: '100%',
				videoId: first.id,
				playerVars: {
					autoplay: 1,
					mute: 1,
					controls: 0,
					showinfo: 0,
					rel: 0,
					modestbranding: 1,
					playsinline: 1,
					iv_load_policy: 3,
					fs: 0,
					start: first.start ?? 0,
					origin: window.location.origin
				},
				events: {
					onReady: (e: { target: YTPlayer }) => {
						e.target.playVideo();
						const iframe = document.getElementById(PLAYER_ID)?.querySelector('iframe');
						if (iframe) {
							iframe.setAttribute('disablepictureinpicture', '');
							// Remove picture-in-picture from allow list so browser won't show PiP button
							const allow = iframe.getAttribute('allow') ?? '';
							iframe.setAttribute('allow', allow.replace(/picture-in-picture[;\s]*/g, '').trim());
							(iframe as HTMLElement).style.pointerEvents = 'none';
						}
					},
					onStateChange: (e: { data: number }) => {
						if (e.data === 0) playNext();
					},
					onError: () => {
						playNext();
						if (currentIndex === 0) videoFailed = true;
					}
				}
			});
		};

		if (win.YT?.Player) {
			initPlayer();
		} else {
			const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
			if (!existing) {
				const tag = document.createElement('script');
				tag.src = 'https://www.youtube.com/iframe_api';
				document.head.appendChild(tag);
			}
			win.onYouTubeIframeAPIReady = initPlayer;
		}
	});

	onDestroy(() => {
		player?.destroy();
	});

	function toggle() {
		if (!player) return;
		if (soundOn) {
			player.mute();
		} else {
			player.unMute();
		}
		soundOn = !soundOn;
	}
</script>

<div class="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
	<img
		src="/images/bg-hero.svg"
		alt=""
		class="absolute inset-0 w-full h-full object-cover opacity-70"
		loading="eager"
		aria-hidden="true"
	/>
	<div class="mesh-bg absolute inset-0 opacity-60"></div>

	<div class="orb orb-1 absolute rounded-full"></div>
	<div class="orb orb-2 absolute rounded-full"></div>
	<div class="orb orb-3 absolute rounded-full"></div>

	{#if !videoFailed}
		<div class="absolute w-[200%] h-[200%] -top-1/2 -left-1/2 opacity-50">
			<div id={PLAYER_ID} style="width:100%;height:100%"></div>
		</div>
	{/if}

	<div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-space"></div>
	<div class="absolute inset-0 bg-gradient-to-r from-space/80 via-transparent to-space/80"></div>
</div>

<style>
	.mesh-bg {
		background:
			radial-gradient(ellipse 80% 60% at 20% 40%, rgba(120, 40, 200, 0.45) 0%, transparent 60%),
			radial-gradient(ellipse 60% 50% at 80% 15%, rgba(168, 85, 247, 0.3) 0%, transparent 55%),
			radial-gradient(ellipse 70% 60% at 60% 85%, rgba(236, 72, 153, 0.2) 0%, transparent 55%),
			radial-gradient(ellipse 50% 40% at 90% 70%, rgba(99, 102, 241, 0.25) 0%, transparent 50%),
			radial-gradient(ellipse 40% 50% at 5% 90%, rgba(139, 92, 246, 0.2) 0%, transparent 50%),
			#080808;
	}

	.orb { filter: blur(80px); animation: float 12s ease-in-out infinite; pointer-events: none; }
	.orb-1 { width:500px; height:500px; left:-100px; top:-100px; background:radial-gradient(circle,rgba(124,58,237,.35) 0%,transparent 70%); animation-duration:14s; }
	.orb-2 { width:400px; height:400px; right:-80px; top:20%; background:radial-gradient(circle,rgba(168,85,247,.25) 0%,transparent 70%); animation-duration:18s; animation-delay:-4s; }
	.orb-3 { width:350px; height:350px; left:30%; bottom:-50px; background:radial-gradient(circle,rgba(236,72,153,.2) 0%,transparent 70%); animation-duration:16s; animation-delay:-8s; }

	@keyframes float {
		0%,100% { transform:translate(0,0) scale(1); }
		33%      { transform:translate(30px,-40px) scale(1.05); }
		66%      { transform:translate(-20px,20px) scale(.97); }
	}

	.bar { width:3px; border-radius:2px; background:white; animation:music-bar var(--dur,.8s) ease-in-out infinite alternate; animation-delay:var(--delay,0s); }
	@keyframes music-bar { 0%{transform:scaleY(.2)} 100%{transform:scaleY(1)} }

	/* Prevent browser PiP button and all hover controls on background video */
	:global(#yt-bg-player iframe) {
		pointer-events: none !important;
	}
</style>

{#if !videoFailed}
	<div class="fixed bottom-6 right-6 z-50 flex items-center gap-2">
		<div class="glass rounded-xl overflow-hidden">
			<div class="flex items-center gap-2.5 px-3 py-2.5">
				<div class="flex items-end gap-[3px] h-4 flex-shrink-0">
					{#if soundOn}
						<div class="bar opacity-90" style="height:100%;--dur:.6s;--delay:0s"></div>
						<div class="bar opacity-80" style="height:100%;--dur:.9s;--delay:.15s"></div>
						<div class="bar opacity-90" style="height:100%;--dur:.7s;--delay:.05s"></div>
						<div class="bar opacity-75" style="height:100%;--dur:1s;--delay:.25s"></div>
					{:else}
						<div class="w-[3px] rounded-sm bg-white/30" style="height:5px"></div>
						<div class="w-[3px] rounded-sm bg-white/30" style="height:10px"></div>
						<div class="w-[3px] rounded-sm bg-white/30" style="height:7px"></div>
						<div class="w-[3px] rounded-sm bg-white/30" style="height:4px"></div>
					{/if}
				</div>
				<div class="min-w-0">
					<p class="text-ink-3 text-[9px] uppercase tracking-widest leading-none mb-0.5">Now Playing</p>
					<p class="text-white text-[11px] font-medium truncate max-w-[140px] leading-tight">{currentTitle}</p>
				</div>
			</div>
		</div>

		<button onclick={toggle} class="cursor-pointer w-9 h-9 glass rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors" aria-label={soundOn ? 'Mute' : 'Unmute'}>
			{#if soundOn}
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
					<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
					<path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
				</svg>
			{:else}
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2">
					<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
					<line x1="23" y1="9" x2="17" y2="15"></line>
					<line x1="17" y1="9" x2="23" y2="15"></line>
				</svg>
			{/if}
		</button>

		<button onclick={playNext} class="cursor-pointer w-9 h-9 glass rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors" aria-label="Next track">
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<polygon points="5 4 15 12 5 20 5 4"></polygon>
				<line x1="19" y1="5" x2="19" y2="19"></line>
			</svg>
		</button>
	</div>
{/if}
