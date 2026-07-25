<script lang="ts">
	import { tilt } from '$lib/utils/tilt';

	let { landingQrCode }: { landingQrCode: string } = $props();

	let socialTab = $state<'instagram' | 'tiktok' | 'twitter'>('instagram');
</script>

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
										<img src="/images/cosmic_duo_card.webp" alt="AI Duo Card" class="w-full h-full object-cover" />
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
										<img src="/images/cosmic_duo_card.webp" alt="AI Duo Card" class="w-full h-full object-cover" />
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
											<img src="/images/cosmic_duo_card.webp" alt="AI Duo" class="w-full h-full object-cover" />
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
