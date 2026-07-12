import fs from 'fs';

let page = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

const startMarker = '<!-- Main Dual Column Layout -->';
const endMarker = '<!-- Bottom Section: AI Generated Cards -->';

if (page.includes(startMarker) && page.includes(endMarker)) {
	const parts = page.split(startMarker);
	const subparts = parts[1].split(endMarker);
	
	const idealCenteredLayout = `
		<!-- Centered Hero Section -->
		<div class="flex flex-col items-center justify-center mb-20">
			<div class="relative w-full max-w-[340px] aspect-[3/4] group mb-8">
				<div
					class="w-full h-full rounded-3xl overflow-hidden transition-transform duration-150 ease-out shadow-2xl relative"
					style="transform: perspective(1000px) rotateX({tiltX}deg) rotateY({tiltY}deg); transform-style: preserve-3d;"
					onmousemove={onCardTilt}
					onmouseleave={resetCardTilt}
					role="presentation"
				>
					<!-- Score card layout -->
					<ShareCard
						frame="seal"
						score={data.test.score}
						userName={data.test.userName}
						idolColor={data.test.idol.color}
						idolColorRgb={data.test.idol.color_rgb}
						insight={firstInsight}
						{stageName}
						idolGroup={data.test.idol.group_name}
					/>
				</div>
				<!-- Ambient Back Glow -->
				<div class="absolute -inset-4 -z-10 rounded-[36px] opacity-30 blur-3xl transition-opacity group-hover:opacity-45"
					style="background: radial-gradient(circle, var(--idol-color) 0%, transparent 70%)"></div>
			</div>
		</div>

		<!-- Detailed Readings Section -->
		<div class="border-t border-white/5 pt-16 mb-20">
			<div class="text-center mb-12">
				<h2 class="text-xs font-bold uppercase tracking-[0.25em]" style="color: var(--idol-color)">✦ &nbsp; Cosmic Analysis Readings &nbsp; ✦</h2>
				<p class="text-xs text-white/40 mt-2">Click cards to flip and read details</p>
			</div>

			<!-- Grid Layout for Desktop, clean Stack for Mobile -->
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center max-w-5xl mx-auto">
				<!-- Cosmic Analysis Card -->
				<FlipCard title="Cosmic Analysis" subtitle="Deep Connection Details" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
					<div class="text-left space-y-4">
						<span class="text-3xl text-white/30 font-serif block -mb-4">“</span>
						{#each data.test.freeInsights as insight}
							<p>{insight}</p>
						{/each}
					</div>
				</FlipCard>

				<!-- Premium Insights -->
				{#if data.isPremium && data.test.premiumData}
					<FlipCard title="How {stageName} Sees You" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left">{data.test.premiumData.howIdolSeesYou}</p>
					</FlipCard>

					<FlipCard title="Your Dangerous Side" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left">{data.test.premiumData.dangerousSide}</p>
					</FlipCard>

					<FlipCard title="Best Match In Group" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<p class="text-left">{data.test.premiumData.bestMatchInGroup}</p>
					</FlipCard>

					<FlipCard title="A Letter from {stageName}" color="var(--idol-color)" colorRgb={data.test.idol.color_rgb}>
						<div class="text-left italic font-serif relative pt-2">
							<span class="absolute -top-4 -left-2 text-4xl text-white/20">“</span>
							<p class="relative z-10">{data.test.premiumData.idolMessage}</p>
							<p class="text-right mt-4 font-semibold text-xs tracking-wider not-italic uppercase text-white/50">— {stageName}</p>
						</div>
					</FlipCard>
				{:else if !data.isPremium}
					<!-- Locked Premium Teaser Card (looks like a FlipCard) -->
					<div class="w-full max-w-[340px] aspect-[3/4] bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-3xl p-6 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[300px] shadow-xl">
						<div class="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-none"></div>
						<div class="relative z-10 w-full">
							<div class="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
							</div>
							<h3 class="font-bold text-lg mb-2">Deep Chemistry Analysis</h3>
							<p class="text-[11px] text-white/50 leading-relaxed mb-6">
								Unlock premium to read how {stageName} perceives you, dangerous traits, and a custom message.
							</p>
							<button onclick={handleUnlock} class="cursor-pointer px-6 py-2.5 rounded-full bg-white text-black text-xs font-bold hover:bg-white/90 transition-all shadow-[0_0_15px_rgba(255,255,255,0.25)] active:scale-95">
								Unlock for $3
							</button>
						</div>
					</div>
				{/if}
			</div>
		</div>
		
		`;

	const newPage = parts[0] + startMarker + idealCenteredLayout + endMarker + subparts[1];
	fs.writeFileSync('src/routes/result/[id]/+page.svelte', newPage);
	console.log('Successfully replaced layout via split-replace');
} else {
	console.log('Error: Could not find start or end marker');
}
