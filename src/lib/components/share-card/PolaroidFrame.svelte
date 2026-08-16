<script lang="ts">
	import { readableOnDark, readableOnDarkRgb } from '$lib/utils/idol-colors';
	interface Props {
		score: number;
		userName: string;
		idolColor: string;
		idolColorRgb: string;
		stageName: string;
		idolGroup: string;
		photoUrl?: string | null;
		idolImageUrl?: string | null;
		filterClass: string;
		artStyle: string;
	}

	let {
		score,
		userName,
		idolColor,
		idolColorRgb,
		stageName,
		idolGroup,
		photoUrl,
		idolImageUrl,
		filterClass,
		artStyle
	}: Props = $props();

	// Tashqi idol rasmi yuklanmasa (havola o'lik yoki tarmoq bloklagan)
	// buzuq rasm belgisi o'rniga pastdagi chiroyli zaxira ko'rinadi.
	let imgFailed = $state(false);
</script>

<div class="card polaroid" style="--c:{idolColor};--rgb:{idolColorRgb};--c-ink:{readableOnDark(idolColor)};--ink-rgb:{readableOnDarkRgb(idolColor)}">
	<div class="polaroid-inner">
		<!-- Duo Polaroid Photo Slots -->
		<div class="polaroid-double-frame">
			<!-- Left Slot: User -->
			<div class="polaroid-slot">
				{#if photoUrl}
					<img src={photoUrl} alt="You" class="polaroid-img {filterClass}" />
				{:else}
					<div class="polaroid-no-photo">
						<span>Upload Photo</span>
					</div>
				{/if}
				<div class="polaroid-slot-label">YOU</div>
			</div>
			
			<!-- Right Slot: Idol -->
			<div class="polaroid-slot" style="background: radial-gradient(circle, rgba(var(--rgb), 0.2) 0%, #1e1e24 100%)">
				{#if idolImageUrl && !imgFailed}
					<img src={idolImageUrl} alt={stageName} onerror={() => (imgFailed = true)} class="polaroid-img" />
				{:else}
					<div class="polaroid-idol-graphics">
						<span class="font-bold text-lg block" style="color: var(--c-ink)">{stageName}</span>
						<span class="text-[8px] text-ink-3 tracking-wider block mt-0.5">{idolGroup}</span>
					</div>
				{/if}
				<div class="polaroid-slot-label" style="color: var(--c-ink)">BIAS</div>
			</div>

			<!-- Score Badge overlay -->
			<div class="polaroid-badge" style="background: var(--c)">
				{score}% Match
			</div>
		</div>

		<!-- Polaroid Caption Area -->
		<div class="polaroid-caption">
			<h3 class="polaroid-title">{userName} ✦ {stageName}</h3>
			<p class="polaroid-subtitle">{idolGroup} · {artStyle.toUpperCase()} DUO</p>
			<p class="polaroid-date">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
		</div>
	</div>
</div>

<style>
	.card {
		position: relative;
		width: 100%;
		aspect-ratio: 3 / 4;
		border-radius: 20px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.polaroid {
		background: #fdfdfd;
		color: #111;
		padding: 14px 14px 20px;
		box-shadow: 0 10px 30px rgba(0,0,0,0.5);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	.polaroid-inner {
		display: flex;
		flex-direction: column;
		height: 100%;
		justify-content: space-between;
	}
	.polaroid-double-frame {
		position: relative;
		width: 100%;
		aspect-ratio: 1.5;
		display: flex;
		gap: 8px;
	}
	.polaroid-slot {
		flex: 1;
		height: 100%;
		background: #efefef;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid rgba(0,0,0,0.06);
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}
	.polaroid-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.polaroid-no-photo {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 9px;
		color: #999;
	}
	.polaroid-slot-label {
		position: relative;
		z-index: 3;
		text-align: center;
		font-size: 8px;
		font-weight: bold;
		letter-spacing: 0.05em;
		color: white;
		background: rgba(0,0,0,0.6);
		padding: 1px 0;
	}
	.polaroid-idol-graphics {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}
	.polaroid-badge {
		position: absolute;
		top: 8px;
		left: 50%;
		transform: translateX(-50%);
		color: white;
		font-weight: 800;
		font-size: 9px;
		padding: 2px 8px;
		border-radius: 999px;
		box-shadow: 0 2px 8px rgba(0,0,0,0.25);
		font-family: 'Fredoka', sans-serif;
		z-index: 5;
	}
	.polaroid-caption {
		text-align: center;
		margin-top: 10px;
	}
	.polaroid-title {
		font-family: 'Fredoka', sans-serif;
		font-weight: 800;
		font-size: 0.95rem;
		color: #111;
		letter-spacing: -0.01em;
	}
	.polaroid-subtitle {
		font-size: 8px;
		color: #666;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		margin-top: 1px;
	}
	.polaroid-date {
		font-size: 8px;
		color: #aaa;
		margin-top: 6px;
		letter-spacing: 0.05em;
	}
</style>
