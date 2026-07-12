import fs from 'fs';

let content = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

// Add import for FlipCard
if (!content.includes('FlipCard.svelte')) {
	content = content.replace("import TradingCard from '$lib/components/trading-card/TradingCard.svelte';", 
		"import TradingCard from '$lib/components/trading-card/TradingCard.svelte';\n\timport FlipCard from '$lib/components/FlipCard.svelte';");
}

const oldReadingSection = `				<!-- The Reading Section -->
				<div class="space-y-6">
					<!-- Free / Main Insight -->
					<div class="space-y-3">
						<h2 class="text-xs font-bold text-white/30 uppercase tracking-widest">Cosmic Analysis</h2>
						<div class="bg-white/5 border border-white/5 rounded-3xl p-6 leading-relaxed text-sm text-white/80">
							<span class="text-2xl text-white/20 font-serif block -mb-2">“</span>
							{#each data.test.freeInsights as insight}
								<p class="mb-4 last:mb-0">{insight}</p>
							{/each}
						</div>
					</div>

					<!-- Premium Insights -->
					{#if data.isPremium && data.test.premiumData}
						<div class="space-y-4">
							<div>
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">How {stageName} Sees You</h3>
								<p class="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-white/70 leading-relaxed">
									{data.test.premiumData.howIdolSeesYou}
								</p>
							</div>

							<div>
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">Your Dangerous Side</h3>
								<p class="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-white/70 leading-relaxed">
									{data.test.premiumData.dangerousSide}
								</p>
							</div>

							<div>
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">Best Match In Group</h3>
								<p class="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-white/70 leading-relaxed">
									{data.test.premiumData.bestMatchInGroup}
								</p>
							</div>

							<div class="border-t border-white/5 pt-6">
								<h3 class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2">A Letter from {stageName}</h3>
								<div class="bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 rounded-3xl p-6 italic font-serif text-white/95 text-base leading-relaxed relative">
									<span class="absolute top-2 left-4 text-4xl text-white/10">“</span>
									<p class="relative z-10">{data.test.premiumData.idolMessage}</p>
									<p class="text-right mt-4 font-semibold text-xs tracking-wider not-italic uppercase text-white/40">— {stageName}</p>
								</div>
							</div>
						</div>
					{:else if !data.isPremium}
						<!-- Locked Premium Teaser -->
						<div class="bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-3xl p-6 text-center relative overflow-hidden">
							<div class="absolute inset-0 bg-black/25 backdrop-blur-[2px] pointer-events-none"></div>
							<div class="relative z-10">
								<h3 class="font-bold text-base mb-1">Deep Chemistry Analysis</h3>
								<p class="text-xs text-white/50 leading-relaxed max-w-sm mx-auto mb-5">
									Unlock premium features to read how {stageName} truly perceives your character, discover your dangerous match traits, and receive a personal custom message.
								</p>
								<button onclick={handleUnlock} class="cursor-pointer px-6 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-white/90 transition-all shadow-md active:scale-95">
									Unlock Full Reading for $3
								</button>
							</div>
						</div>
					{/if}
				</div>`;

const newReadingSection = `				<!-- The Reading Section -->
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<!-- Free / Main Insight -->
					<div class="col-span-1 sm:col-span-2">
						<FlipCard title="Cosmic Analysis" subtitle="Deep Connection Details" color="var(--idol-color)">
							<div class="text-left space-y-4">
								<span class="text-3xl text-white/30 font-serif block -mb-4">“</span>
								{#each data.test.freeInsights as insight}
									<p>{insight}</p>
								{/each}
							</div>
						</FlipCard>
					</div>

					<!-- Premium Insights -->
					{#if data.isPremium && data.test.premiumData}
						<FlipCard title="How {stageName} Sees You" color="var(--idol-color)">
							<p class="text-left">{data.test.premiumData.howIdolSeesYou}</p>
						</FlipCard>

						<FlipCard title="Your Dangerous Side" color="var(--idol-color)">
							<p class="text-left">{data.test.premiumData.dangerousSide}</p>
						</FlipCard>

						<FlipCard title="Best Match In Group" color="var(--idol-color)">
							<p class="text-left">{data.test.premiumData.bestMatchInGroup}</p>
						</FlipCard>

						<FlipCard title="A Letter from {stageName}" color="var(--idol-color)">
							<div class="text-left italic font-serif relative pt-2">
								<span class="absolute -top-4 -left-2 text-4xl text-white/20">“</span>
								<p class="relative z-10">{data.test.premiumData.idolMessage}</p>
								<p class="text-right mt-4 font-semibold text-xs tracking-wider not-italic uppercase text-white/50">— {stageName}</p>
							</div>
						</FlipCard>
					{:else if !data.isPremium}
						<!-- Locked Premium Teaser -->
						<div class="col-span-1 sm:col-span-2 bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-3xl p-8 text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[300px]">
							<div class="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-none"></div>
							<div class="relative z-10 w-full max-w-md mx-auto">
								<div class="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
									<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
								</div>
								<h3 class="font-bold text-xl mb-3">Deep Chemistry Analysis</h3>
								<p class="text-sm text-white/60 leading-relaxed mb-8">
									Unlock premium features to read how {stageName} truly perceives your character, discover your dangerous match traits, and receive a personal custom message.
								</p>
								<button onclick={handleUnlock} class="cursor-pointer px-8 py-3.5 rounded-full bg-white text-black text-sm font-bold hover:bg-white/90 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] active:scale-95 w-full sm:w-auto">
									Unlock Full Reading for $3
								</button>
							</div>
						</div>
					{/if}
				</div>`;

if (content.includes('<!-- The Reading Section -->')) {
	const parts = content.split('<!-- The Reading Section -->');
	const endParts = parts[1].split('<!-- Bottom Section: AI Generated Cards -->');
	
	content = parts[0] + newReadingSection + '\n\n\t\t\t<!-- Bottom Section: AI Generated Cards -->' + endParts[1];
	fs.writeFileSync('src/routes/result/[id]/+page.svelte', content);
	console.log('Cards replaced successfully.');
} else {
	console.log('Could not find reading section');
}
