<script lang="ts">
	interface Props {
		title: string;
		subtitle?: string;
		color?: string;
		colorRgb?: string; // we need RGB for the ring
		children: import('svelte').Snippet;
	}

	let { title, subtitle, color = "#a855f7", colorRgb = "168,85,247", children }: Props = $props();
	let flipped = $state(false);

	function toggle() {
		flipped = !flipped;
	}
</script>

<!--
	O'LCHAM: barcha kartalar BIR XIL, qat'iy nisbatda.

	NEGA aynan shunday: bu kolleksion kartalar to'plami — yonma-yon turgan 7 ta
	karta turli balandlikda bo'lsa, tartib buzilib "sinib qolgandek" ko'rinadi.
	Shuning uchun karta matnga moslashmaydi, aksincha MATN kartaga moslashtiriladi:
	prompt har bir premium maydondan AYNAN 3 gap (~42 so'z) so'raydi va
	`validate.ts` uni serverda qat'iy chegaraga qirqadi — LLM gap/so'z sanashga
	ishonchsiz, shuning uchun kafolat kodda bo'lishi kerak.

	Nisbat asl 3:4 da qoladi — o'zgartirilmaydi. `overflow-y-auto` faqat
	kutilmagan holat uchun zaxira: normal ish rejimida skroll chiqmaydi.
-->
<div
	class="perspective-1000 w-full max-w-[340px] mx-auto aspect-[3/4] cursor-pointer select-none"
	onclick={toggle}
	role="button"
	aria-expanded={flipped}
	aria-label="{title} — {flipped ? 'hide' : 'reveal'}"
	tabindex="0"
	onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle())}
>
	<div class="relative w-full h-full transition-transform duration-700 preserve-3d" class:rotate-y-180={flipped} style="--c:{color};--rgb:{colorRgb}">
		
		<!-- FRONT -->
		<div class="absolute inset-0 backface-hidden card seal" style="transform: translateZ(1px); z-index: 2;">
			<div class="card-burst" aria-hidden="true"></div>
			<div class="seal-glow" aria-hidden="true"></div>
			<div class="seal-inner-border" aria-hidden="true"></div>

			<div class="seal-header">
				<p class="seal-eyebrow">✦ &nbsp; K - C H E M I S T R Y &nbsp; ✦</p>
			</div>

			<div class="seal-center">
				<div class="seal-ring-wrap">
					<svg class="seal-ring-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">
						<circle cx="100" cy="100" r="92" stroke="rgba(var(--rgb),0.12)" stroke-width="1.5"/>
						<circle cx="100" cy="100" r="82" stroke="rgba(var(--rgb),0.28)" stroke-width="1.5"/>
						<circle cx="100" cy="100" r="72" stroke="rgba(var(--rgb),0.18)" stroke-width="0.8" stroke-dasharray="4 6"/>
					</svg>
					<div class="flex flex-col items-center justify-center relative z-10 px-6 text-center w-full h-full">
						<h3 class="font-['Playfair_Display'] font-bold text-[1.45rem] leading-tight text-white mb-2" style="color: var(--c); text-shadow: 0 0 10px rgba(var(--rgb), 0.5)">{title}</h3>
						{#if subtitle}
							<p class="text-[8px] uppercase tracking-widest text-ink-3 mt-2">{subtitle}</p>
						{/if}
					</div>
				</div>
			</div>

			<div class="seal-footer text-center pb-4">
				<p class="text-[9px] uppercase tracking-widest text-ink-3">Click to reveal</p>
			</div>
		</div>

		<!-- BACK -->
		<div class="absolute inset-0 backface-hidden rotate-y-180 card seal" style="z-index: 1;">
			<div class="card-burst" aria-hidden="true" style="opacity: 0.3"></div>
			<div class="seal-glow" aria-hidden="true"></div>
			<div class="seal-inner-border" aria-hidden="true"></div>

			<!-- `justify-center`: matn uzunligi 45–62 so'z oralig'ida tebranadi
			     (LLM aniq gap sanay olmaydi). Yuqoridan tekislansa qisqa kartada
			     pastda katta bo'shliq qolib, "yarim to'ldirilgandek" ko'rinardi;
			     markazlashtirilganda qisqa ham, uzun ham bir xil ataylab qilingandek. -->
			<div class="absolute inset-5 flex flex-col justify-center px-2 py-4 text-[0.9rem] text-white/85 leading-relaxed z-10 overflow-y-auto">
				{@render children()}
				<p class="eyebrow mt-4 text-center opacity-60">Click to close</p>
			</div>
		</div>

	</div>
</div>

<style>
	.perspective-1000 {
		perspective: 1000px;
		-webkit-perspective: 1000px;
	}
	.preserve-3d {
		transform-style: preserve-3d;
		-webkit-transform-style: preserve-3d;
	}
	.backface-hidden {
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.rotate-y-180 {
		transform: rotateY(180deg);
		-webkit-transform: rotateY(180deg);
	}
	
	/* Seal Card CSS */
	.card {
		width: 100%;
		height: 100%;
		border-radius: 20px;
		overflow: hidden;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	.card-burst {
		position: absolute;
		inset: -20%;
		pointer-events: none;
		z-index: 0;
		background-image: repeating-conic-gradient(
			from 0deg,
			rgba(var(--rgb), 0.08) 0deg 10deg,
			transparent 10deg 20deg
		);
	}
	.seal {
		background: #09090f;
		border: 3px solid rgba(8,8,8,0.9);
		box-shadow: 0 0 0 2px rgba(var(--rgb),0.4), 0 8px 24px rgba(0, 0, 0, 0.4);
		padding: 24px 20px;
	}
	.seal-glow {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at 50% 28%, rgba(var(--rgb),0.16) 0%, transparent 65%);
		pointer-events: none;
	}
	.seal-inner-border {
		position: absolute;
		inset: 8px;
		border: 1px solid rgba(var(--rgb),0.18);
		border-radius: 14px;
		pointer-events: none;
	}
	.seal-header {
		position: relative;
		z-index: 2;
		width: 100%;
		text-align: center;
	}
	.seal-eyebrow {
		font-size: 8px;
		font-weight: 700;
		letter-spacing: 0.28em;
		color: rgba(var(--rgb),0.5);
		text-transform: uppercase;
	}
	.seal-center {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		flex-grow: 1;
	}
	.seal-ring-wrap {
		position: relative;
		width: 160px;
		height: 160px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.seal-ring-svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.seal-footer {
		position: relative;
		z-index: 2;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
</style>
