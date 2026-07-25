<script lang="ts">
	interface Props {
		score: number;
		testId: string;
		userName: string;
		stageName: string;
		idolGroup: string;
		qrCodeDataUrl: string;
		ticketCardImgUrl: string;
		isInAppBrowser: boolean;
	}

	let { score, testId, userName, stageName, idolGroup, qrCodeDataUrl, ticketCardImgUrl, isInAppBrowser }: Props = $props();
</script>

<div class="border-t border-white/5 pt-16 mb-20">
	<div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 text-center md:text-left">
		<div>
			<h2 class="text-2xl md:text-3xl font-serif text-white">Stellar Concert Pass</h2>
			<p class="text-xs text-white/40 mt-1">Your official collectible K-Pop Synergy Concert Pass. Scan the QR code to verify your connection!</p>
		</div>
		<span class="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-white/50 uppercase tracking-widest mx-auto md:mx-0 w-fit font-mono">Free Souvenir</span>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
		<div class="lg:col-span-8 flex flex-col justify-between gap-4">
			<div class="relative w-full h-full">
				<div id="kpop-ticket-card" class="rounded-[2rem] bg-gradient-to-r from-[#0d0d15] via-[#10101c] to-[#0d0d15] relative overflow-hidden flex flex-col md:flex-row shadow-2xl min-h-[260px] group">
					
					<div class="absolute inset-0 bg-gradient-to-tr from-purple-500/5 via-transparent to-pink-500/5 pointer-events-none z-15"></div>

					<div class="hidden md:block absolute top-1/2 -translate-y-1/2 -left-3.5 w-7 h-7 bg-[#050507] rounded-full z-20"></div>
					<div class="hidden md:block absolute top-1/2 -translate-y-1/2 -right-3.5 w-7 h-7 bg-[#050507] rounded-full z-20"></div>
					
					<div class="hidden md:block absolute top-0 left-[72%] -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-[#050507] rounded-full z-20"></div>
					<div class="hidden md:block absolute bottom-0 left-[72%] translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-[#050507] rounded-full z-20"></div>

					<div class="flex-1 p-6 md:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-dashed border-white/10 md:max-w-[72%] relative z-10">
						<div class="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
							<div class="flex items-center gap-2">
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--idol-color)" stroke-width="2" class="animate-pulse"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
								<span class="text-white text-xs font-mono font-black tracking-widest">K-CHEMISTRY SYNERGY PASS</span>
							</div>
							<span class="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/15 text-white/50 tracking-wider">CONCERT TICKET</span>
						</div>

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
								<span class="text-white font-bold">{score}% MATCH</span>
							</div>
						</div>
					</div>

					<div class="absolute top-1/2 left-[72%] -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full z-20 flex items-center justify-center border border-white/20 shadow-2xl transition-transform duration-1000 group-hover:rotate-180" style="background: radial-gradient(circle, var(--idol-color) 0%, #111119 120%); box-shadow: 0 0 15px rgba(var(--idol-color-rgb), 0.4)">
						<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="text-white"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
					</div>

					<div class="flex-[0_0_28%] p-6 md:p-8 flex flex-col justify-between items-center text-center relative z-10 bg-white/[0.01]">
						<div class="space-y-0.5">
							<span class="text-[7px] font-mono text-white/25 uppercase tracking-widest">SCAN TO VERIFY</span>
							<p class="text-xs font-mono font-bold text-white">STAGE TICKET</p>
						</div>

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
							#{testId.slice(0, 8).toUpperCase()}
						</div>
					</div>

					{#if ticketCardImgUrl}
						<img 
							src={ticketCardImgUrl} 
							alt="Stellar Concert Pass" 
							class="absolute inset-0 w-full h-full object-cover z-30 opacity-0 cursor-pointer rounded-[2rem] md:pointer-events-none pointer-events-auto"
							style="-webkit-touch-callout: default; -webkit-user-select: none;"
						/>
					{/if}
				</div>
				{#if ticketCardImgUrl && isInAppBrowser}
					<p class="text-center text-[11px] text-purple-400 font-mono animate-pulse">
						🎫 Chiptani saqlash uchun ustiga bosib turing!
					</p>
				{/if}
			</div>
		</div>

		<div class="lg:col-span-4 flex flex-col gap-6">
			<div class="rounded-[2rem] bg-white/[0.02] border border-white/10 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[140px] shadow-xl group">
				<div class="w-22 h-22 rounded-full border-2 border-dashed flex flex-col items-center justify-center p-2 relative transition-transform duration-1000 group-hover:rotate-45" style="border-color: var(--idol-color); background-color: rgba(var(--idol-color-rgb), 0.03)">
					<div class="w-full h-full rounded-full border border-solid flex flex-col items-center justify-center text-[7px] font-bold text-white/60 uppercase tracking-widest font-mono" style="border-color: var(--idol-color)">
						<span class="text-[9px] flex items-center gap-1" style="color: var(--idol-color)">
							<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" class="shrink-0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
							CALIBRATED
							<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" class="shrink-0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
						</span>
						<span class="my-0.5 text-white">{score}% MATCH</span>
						<span class="text-[5px] text-white/30">{testId.slice(0, 6).toUpperCase()}</span>
					</div>
				</div>
				<span class="text-[9px] font-bold uppercase tracking-widest text-white/30 mt-4 font-mono">Astral Chemistry Seal</span>
			</div>

			<div class="rounded-[2rem] bg-white/[0.02] border border-white/5 p-6 space-y-3 relative overflow-hidden flex-1 shadow-xl">
				<div class="flex items-center gap-2">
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
