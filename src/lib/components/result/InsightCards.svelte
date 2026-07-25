<script lang="ts">
	import FlipCard from '$lib/components/FlipCard.svelte';

	interface PremiumData {
		howIdolSeesYou: string;
		dangerousSide: string;
		bestMatchInGroup: string;
		idolMessage: string;
		twinFlameKarma: string;
		loveLanguage: string;
		destinyProphecy: string;
	}

	interface Props {
		isPremium: boolean;
		premiumData: PremiumData | null;
		premiumTeaser: PremiumData | null;
		stageName: string;
		idolColor: string;
		idolColorRgb: string;
		onUnlock: () => void;
	}

	let { isPremium, premiumData, premiumTeaser, stageName, idolColor, idolColorRgb, onUnlock }: Props = $props();
</script>

<div class="border-t border-white/5 pt-16 mb-20 relative">
	<div class="flex flex-col md:flex-row md:items-center gap-4 mb-10 text-center md:text-left">
		<h2 class="text-2xl md:text-3xl font-serif text-white">Premium Cosmic Profile</h2>
		{#if !isPremium}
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

	{#if isPremium && premiumData}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			<FlipCard title="How They See You" subtitle="First Impression" color={idolColor} colorRgb={idolColorRgb}>
				<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{premiumData.howIdolSeesYou}</p>
			</FlipCard>

			<FlipCard title="Dangerous Side" subtitle="Your Magnetism" color={idolColor} colorRgb={idolColorRgb}>
				<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{premiumData.dangerousSide}</p>
			</FlipCard>

			<FlipCard title="Best Match" subtitle="Group Dynamics" color={idolColor} colorRgb={idolColorRgb}>
				<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{premiumData.bestMatchInGroup}</p>
			</FlipCard>

			<FlipCard title="Twin Flame & Karma" subtitle="Past Connection" color={idolColor} colorRgb={idolColorRgb}>
				<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{premiumData.twinFlameKarma}</p>
			</FlipCard>

			<FlipCard title="Love Language Synergy" subtitle="Affection Alignment" color={idolColor} colorRgb={idolColorRgb}>
				<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{premiumData.loveLanguage}</p>
			</FlipCard>

			<FlipCard title="Destiny Orbit Prophecy" subtitle="Timeline Sync" color={idolColor} colorRgb={idolColorRgb}>
				<p class="text-left italic font-serif text-white/90 leading-relaxed text-[15px]">{premiumData.destinyProphecy}</p>
			</FlipCard>

			<div class="md:col-span-2 lg:col-span-3">
				<FlipCard title="A Letter to You" subtitle="Secret Message" color={idolColor} colorRgb={idolColorRgb}>
					<div class="text-left italic font-serif relative pt-2">
						<span class="absolute -top-4 -left-2 text-4xl text-white/20">“</span>
						<p class="relative z-10 text-lg leading-relaxed text-white/90">{premiumData.idolMessage}</p>
						<p class="text-right mt-6 font-semibold text-xs tracking-wider not-italic uppercase text-white/50">— {stageName}</p>
					</div>
				</FlipCard>
			</div>
		</div>
	{:else}
		<div class="relative">
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-35 filter blur-[1.8px] pointer-events-none select-none">
				{#if premiumTeaser}
					<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
						<div>
							<span class="text-[9px] font-bold text-purple-400 uppercase tracking-widest">First Impression</span>
							<h4 class="font-serif text-lg text-white mb-2 mt-1">How They See You</h4>
							<p class="text-xs text-white/60 leading-relaxed">{premiumTeaser.howIdolSeesYou}</p>
						</div>
					</div>
					<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
						<div>
							<span class="text-[9px] font-bold text-pink-400 uppercase tracking-widest">Your Magnetism</span>
							<h4 class="font-serif text-lg text-white mb-2 mt-1">Dangerous Side</h4>
							<p class="text-xs text-white/60 leading-relaxed">{premiumTeaser.dangerousSide}</p>
						</div>
					</div>
					<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
						<div>
							<span class="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Group Dynamics</span>
							<h4 class="font-serif text-lg text-white mb-2 mt-1">Best Match</h4>
							<p class="text-xs text-white/60 leading-relaxed">{premiumTeaser.bestMatchInGroup}</p>
						</div>
					</div>
					<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
						<div>
							<span class="text-[9px] font-bold text-amber-400 uppercase tracking-widest">Past Connection</span>
							<h4 class="font-serif text-lg text-white mb-2 mt-1">Twin Flame & Karma</h4>
							<p class="text-xs text-white/60 leading-relaxed">{premiumTeaser.twinFlameKarma}</p>
						</div>
					</div>
					<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
						<div>
							<span class="text-[9px] font-bold text-teal-400 uppercase tracking-widest">Affection Alignment</span>
							<h4 class="font-serif text-lg text-white mb-2 mt-1">Love Language Synergy</h4>
							<p class="text-xs text-white/60 leading-relaxed">{premiumTeaser.loveLanguage}</p>
						</div>
					</div>
					<div class="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-between min-h-[150px]">
						<div>
							<span class="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Timeline Sync</span>
							<h4 class="font-serif text-lg text-white mb-2 mt-1">Destiny Orbit Prophecy</h4>
							<p class="text-xs text-white/60 leading-relaxed">{premiumTeaser.destinyProphecy}</p>
						</div>
					</div>
					<div class="md:col-span-2 lg:col-span-3 bg-white/5 border border-white/10 rounded-3xl p-6 min-h-[130px] flex flex-col justify-center">
						<div>
							<span class="text-[9px] font-bold text-purple-400 uppercase tracking-widest">Secret Message</span>
							<h4 class="font-serif text-lg text-white mb-2 mt-1">A Letter to You</h4>
							<p class="text-xs italic text-white/60 leading-relaxed font-serif">"{premiumTeaser.idolMessage}"</p>
						</div>
					</div>
				{/if}
			</div>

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
					
					<button onclick={onUnlock} class="cursor-pointer w-full md:w-auto px-8 py-3.5 rounded-xl bg-white text-black font-bold text-xs hover:scale-105 transition-transform shadow-[0_0_25px_rgba(255,255,255,0.25)] flex items-center justify-center gap-2.5 mx-auto">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
						Unlock Cosmic Profile ($3)
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>
