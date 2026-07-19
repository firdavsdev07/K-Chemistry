<script lang="ts">
	interface Props {
		url: string;
		date: string;
		onDownload: () => void;
		onDelete: () => void;
		deleting: boolean;
	}

	let { url, date, onDownload, onDelete, deleting }: Props = $props();

	let el = $state<HTMLDivElement>();
	let rotateX = $state(0);
	let rotateY = $state(0);
	let shineX = $state(50);
	let shineY = $state(50);
	let isHovered = $state(false);

	function handleMouseMove(e: MouseEvent) {
		if (!el) return;
		isHovered = true;
		const rect = el.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;
		
		const px = x / rect.width;
		const py = y / rect.height;
		
		// 3D Tilt calculation (max 15 degrees)
		rotateX = (py - 0.5) * -15;
		rotateY = (px - 0.5) * 15;
		
		// Shine reflection percentage
		shineX = px * 100;
		shineY = py * 100;
	}

	function handleMouseLeave() {
		isHovered = false;
		rotateX = 0;
		rotateY = 0;
		shineX = 50;
		shineY = 50;
	}

	let isImageLoaded = $state(false);
	let sharing = $state(false);

	async function shareCard() {
		sharing = true;
		try {
			const res = await fetch(url);
			const blob = await res.blob();
			const file = new File([blob], `kpop-duo-card.png`, { type: blob.type });

			if (navigator.canShare && navigator.canShare({ files: [file] })) {
				await navigator.share({
					files: [file],
					title: 'My AI Duo Card',
					text: 'Check out my K-Pop AI Duo Card on K-Chemistry! ✦'
				});
			} else {
				await navigator.clipboard.writeText(url);
				alert('Direct card link copied to clipboard! Share it anywhere.');
			}
		} catch (err) {
			console.error('Sharing failed:', err);
			await navigator.clipboard.writeText(url);
			alert('Card link copied to clipboard!');
		} finally {
			sharing = false;
		}
	}
</script>

<div 
	bind:this={el}
	onmousemove={handleMouseMove}
	onmouseleave={handleMouseLeave}
	role="presentation"
	class="relative rounded-2xl overflow-hidden aspect-[3/4] border border-white/10 bg-black/60 shadow-xl transition-all duration-300 select-none group"
	style:transform={isHovered && isImageLoaded ? `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.025)` : 'none'}
	style:box-shadow={isHovered && isImageLoaded ? '0 15px 30px rgba(0, 0, 0, 0.4), 0 0 20px rgba(168, 85, 247, 0.25)' : 'none'}
>
	<!-- Holographic Foil Shine Glare -->
	{#if isHovered && isImageLoaded}
		<div 
			class="absolute inset-0 z-10 pointer-events-none transition-opacity duration-300 opacity-60 mix-blend-color-dodge"
			style="background: radial-gradient(circle at {shineX}% {shineY}%, rgba(255, 255, 255, 0.5) 0%, rgba(168, 85, 247, 0.3) 40%, transparent 70%), linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(59, 130, 246, 0.15));"
		></div>
	{/if}

	<!-- Skeleton Loading Placeholder -->
	{#if !isImageLoaded}
		<div class="absolute inset-0 z-0 bg-white/[0.02] flex flex-col items-center justify-center animate-pulse">
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255, 255, 255, 0.15)" stroke-width="2" class="animate-bounce">
				<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
			</svg>
			<span class="text-[8px] text-white/20 mt-3 font-semibold uppercase tracking-wider">Loading...</span>
		</div>
	{/if}

	<!-- Image -->
	<img 
		src={url} 
		alt="AI Duo Card" 
		class="w-full h-full object-cover transition-opacity duration-500 {isImageLoaded ? 'opacity-100' : 'opacity-0'}" 
		loading="lazy" 
		onload={() => isImageLoaded = true}
	/>
	
	<!-- Bottom Action Bar (frosted glass layout) -->
	{#if isImageLoaded}
		<div class="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-between gap-3 z-20">
			<span class="text-[9px] text-white/50 font-medium">{date}</span>
			<div class="flex items-center gap-1.5">
				<button 
					onclick={onDownload}
					class="cursor-pointer p-2 bg-white text-black rounded-lg hover:scale-105 transition-transform flex items-center justify-center"
					title="Download Card"
				>
					<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
				</button>
				<button 
					onclick={shareCard}
					disabled={sharing}
					class="cursor-pointer p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg hover:scale-105 transition-transform flex items-center justify-center disabled:opacity-50"
					title="Share Card"
				>
					{#if sharing}
						<span class="w-2.5 h-2.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
					{:else}
						<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
					{/if}
				</button>
				<button 
					onclick={onDelete}
					disabled={deleting}
					class="cursor-pointer p-2 bg-red-500/10 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors border border-red-500/20 disabled:opacity-40"
					title="Delete Card"
				>
					{#if deleting}
						<span class="w-2.5 h-2.5 rounded-full border-2 border-red-400/30 border-t-red-400 animate-spin"></span>
					{:else}
						<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
					{/if}
				</button>
			</div>
		</div>
	{/if}
</div>
