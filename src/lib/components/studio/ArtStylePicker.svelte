<script lang="ts">
	interface Props {
		selectedStyle: string;
	}

	let { selectedStyle = $bindable() }: Props = $props();

	// Style selection with high-quality placeholder image examples
	const styles = [
		{ id: 'fantasy', label: 'Fantasy Duo', img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80', desc: 'Storybook 3D-cartoon style with a whimsical look' },
		{ id: 'anime', label: 'Anime Duo', img: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&auto=format&fit=crop&q=80', desc: 'Vivid Japanese 2D anime screenshot style' },
		{ id: 'webtoon', label: 'Webtoon Duo', img: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300&auto=format&fit=crop&q=80', desc: 'Romantic Korean manhwa webtoon digital art style' },
		{ id: 'concept_photo', label: 'Concept Photo', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&auto=format&fit=crop&q=80', desc: 'Dreamy Y2K aesthetic polaroid concept photo style' },
		{ id: 'cyberpunk', label: 'Cyberpunk Duo', img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=300&auto=format&fit=crop&q=80', desc: 'Playful futuristic cyberpunk with pastel-tech jacket' },
		{ id: 'chibi', label: 'Chibi Duo', img: 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=300&auto=format&fit=crop&q=80', desc: 'Adorable Popmart-style 3D miniature toy figurine rendering' },
		{ id: 'dark_gothic', label: 'Dark Gothic', img: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80', desc: 'Vampiric elegance with black lace, velvet, and candles' },
		{ id: 'crayon_sketch', label: 'Cozy Crayon', img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=300&auto=format&fit=crop&q=80', desc: 'Warm colored-pencil crayon drawing on textured paper' },
		{ id: 'watercolor', label: 'Watercolor', img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=300&auto=format&fit=crop&q=80', desc: 'Dreamy watercolor splashes and soft pastel washes' },
		{ id: 'claymation', label: 'Claymation', img: 'https://images.unsplash.com/photo-1560942485-b2a11cc13456?w=300&auto=format&fit=crop&q=80', desc: 'Playful 3D clay-molded doll miniature rendering' }
	];
</script>

<div class="space-y-4 border-t border-white/5 pt-10">
	<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
		<h3 class="text-xs font-bold uppercase tracking-wider text-white/50">3. Select Art Style</h3>
		<span class="text-[10px] text-white/30">Choose one of the 10 custom styles</span>
	</div>
	
	<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
		{#each styles as style}
			<button
				onclick={() => selectedStyle = style.id}
				class="cursor-pointer group relative rounded-2xl overflow-hidden aspect-[3/4] border transition-all text-left flex flex-col justify-end p-4 {selectedStyle === style.id ? 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.25)] ring-1 ring-purple-500' : 'border-white/5 hover:border-white/20'}"
			>
				<!-- Background Image Example -->
				<img src={style.img} alt={style.label} class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 transition-opacity duration-300" />
				<div class="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent"></div>

				<!-- Selection indicator -->
				{#if selectedStyle === style.id}
					<div class="absolute top-3 right-3 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white shadow-md">
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
					</div>
				{/if}
				
				<!-- Text details -->
				<div class="relative z-10 space-y-1">
					<h4 class="font-bold text-xs text-white group-hover:text-purple-300 transition-colors">{style.label}</h4>
					<p class="text-[9px] text-white/50 leading-normal line-clamp-2">{style.desc}</p>
				</div>
			</button>
		{/each}
	</div>
</div>
