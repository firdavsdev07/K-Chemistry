<script lang="ts">
	import { enhance } from '$app/forms';

	interface Props {
		adminState: any;
	}

	let { adminState }: Props = $props();
</script>

<form action="?/updateSettings" method="POST" use:enhance class="space-y-8 w-full">
	<input type="hidden" name="ai_generation_enabled" value={adminState.aiGenerationEnabled ? 'true' : 'false'} />

	<div class="grid grid-cols-1 gap-8">
		
		<!-- Pass Configuration Tier Panel: COSMIC -->
		<div class="bg-surface-1/50 border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
				<div class="flex items-center gap-3">
					<div class="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse"></div>
					<h3 class="text-sm font-bold text-purple-300 tracking-wide">Cosmic Starter Pass</h3>
				</div>
			</div>

			<!-- Base Configuration -->
			<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div class="space-y-1.5">
					<label for="cosmic-price" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Base Price (USD)</label>
					<input id="cosmic-price" type="number" step="0.01" name="cosmic_price" bind:value={adminState.cosmicPrice} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" />
				</div>
				<div class="space-y-1.5">
					<label for="cosmic-credits" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI Photo Credits (Coins)</label>
					<input id="cosmic-credits" type="number" name="cosmic_credits" bind:value={adminState.cosmicCredits} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" />
				</div>
			</div>

			<!-- Separated Coupon Campaign Settings -->
			<div class="border-t border-white/5 pt-6 space-y-6">
				<div class="flex items-center justify-between">
					<h4 class="text-xs font-bold text-purple-300 tracking-wide uppercase">✦ Coupon Campaign Settings</h4>
					<div class="flex items-center gap-2">
						<span class="text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold">Campaign Enabled</span>
						<label class="relative inline-flex items-center cursor-pointer">
							<input type="checkbox" name="cosmic_discount_enabled" value="true" bind:checked={adminState.cosmicDiscountEnabled} class="sr-only peer" />
							<div class="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
						</label>
					</div>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-4 gap-6">
					<div class="space-y-1.5">
						<label for="cosmic-code" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Coupon Code</label>
						<input id="cosmic-code" type="text" name="cosmic_discount_code" bind:value={adminState.cosmicDiscountCode} placeholder="COSMIC20" disabled={!adminState.cosmicDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40" />
					</div>
					<div class="space-y-1.5">
						<label for="cosmic-pct" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Discount Percent (%)</label>
						<input id="cosmic-pct" type="number" name="cosmic_discount_percentage" bind:value={adminState.cosmicDiscountPercentage} max="100" min="0" disabled={!adminState.cosmicDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40" />
					</div>
					<div class="space-y-1.5">
						<label for="cosmic-expiry" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Expiration Date & Time (Optional)</label>
						<input id="cosmic-expiry" type="datetime-local" name="cosmic_discount_expires" bind:value={adminState.cosmicDiscountExpires} disabled={!adminState.cosmicDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40 text-slate-300" />
					</div>
					<div class="space-y-1.5">
						<label for="cosmic-max-uses" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Max Usage Limit (Optional)</label>
						<input id="cosmic-max-uses" type="number" name="cosmic_discount_max_uses" bind:value={adminState.cosmicDiscountMaxUses} placeholder="No Limit" disabled={!adminState.cosmicDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40 text-slate-300" />
					</div>
				</div>

				<div class="flex items-center gap-4 text-[11px] leading-relaxed text-slate-400 font-mono bg-purple-950/10 border border-purple-500/10 rounded-xl p-3">
					<span>Status: <strong>{adminState.cosmicDiscountEnabled ? 'ACTIVE' : 'INACTIVE'}</strong></span>
					<span>•</span>
					<span>Used: <strong>{adminState.cosmicDiscountUsesCount}</strong> times</span>
					{#if adminState.cosmicDiscountEnabled}
						<span>•</span>
						<span>Limit: <strong>{adminState.cosmicDiscountMaxUses || 'Unlimited'}</strong></span>
						<span>•</span>
						<span>Expires: <strong>{adminState.cosmicDiscountExpires ? new Date(adminState.cosmicDiscountExpires).toLocaleString() : 'Never'}</strong></span>
					{/if}
				</div>
			</div>
		</div>

		<!-- Pass Configuration Tier Panel: SUPERNOVA -->
		<div class="bg-surface-1/50 border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
				<div class="flex items-center gap-3">
					<div class="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse"></div>
					<h3 class="text-sm font-bold text-pink-300 tracking-wide">Supernova Pro Pass</h3>
				</div>
			</div>

			<!-- Base Configuration -->
			<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div class="space-y-1.5">
					<label for="supernova-price" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Base Price (USD)</label>
					<input id="supernova-price" type="number" step="0.01" name="supernova_price" bind:value={adminState.supernovaPrice} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" />
				</div>
				<div class="space-y-1.5">
					<label for="supernova-credits" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI Photo Credits (Coins)</label>
					<input id="supernova-credits" type="number" name="supernova_credits" bind:value={adminState.supernovaCredits} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" />
				</div>
			</div>

			<!-- Separated Coupon Campaign Settings -->
			<div class="border-t border-white/5 pt-6 space-y-6">
				<div class="flex items-center justify-between">
					<h4 class="text-xs font-bold text-pink-300 tracking-wide uppercase">✦ Coupon Campaign Settings</h4>
					<div class="flex items-center gap-2">
						<span class="text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold">Campaign Enabled</span>
						<label class="relative inline-flex items-center cursor-pointer">
							<input type="checkbox" name="supernova_discount_enabled" value="true" bind:checked={adminState.supernovaDiscountEnabled} class="sr-only peer" />
							<div class="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
						</label>
					</div>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-4 gap-6">
					<div class="space-y-1.5">
						<label for="supernova-code" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Coupon Code</label>
						<input id="supernova-code" type="text" name="supernova_discount_code" bind:value={adminState.supernovaDiscountCode} placeholder="SUPER30" disabled={!adminState.supernovaDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40" />
					</div>
					<div class="space-y-1.5">
						<label for="supernova-pct" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Discount Percent (%)</label>
						<input id="supernova-pct" type="number" name="supernova_discount_percentage" bind:value={adminState.supernovaDiscountPercentage} max="100" min="0" disabled={!adminState.supernovaDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40" />
					</div>
					<div class="space-y-1.5">
						<label for="supernova-expiry" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Expiration Date & Time (Optional)</label>
						<input id="supernova-expiry" type="datetime-local" name="supernova_discount_expires" bind:value={adminState.supernovaDiscountExpires} disabled={!adminState.supernovaDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40 text-slate-300" />
					</div>
					<div class="space-y-1.5">
						<label for="supernova-max-uses" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Max Usage Limit (Optional)</label>
						<input id="supernova-max-uses" type="number" name="supernova_discount_max_uses" bind:value={adminState.supernovaDiscountMaxUses} placeholder="No Limit" disabled={!adminState.supernovaDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40 text-slate-300" />
					</div>
				</div>

				<div class="flex items-center gap-4 text-[11px] leading-relaxed text-slate-400 font-mono bg-pink-950/10 border border-pink-500/10 rounded-xl p-3">
					<span>Status: <strong>{adminState.supernovaDiscountEnabled ? 'ACTIVE' : 'INACTIVE'}</strong></span>
					<span>•</span>
					<span>Used: <strong>{adminState.supernovaDiscountUsesCount}</strong> times</span>
					{#if adminState.supernovaDiscountEnabled}
						<span>•</span>
						<span>Limit: <strong>{adminState.supernovaDiscountMaxUses || 'Unlimited'}</strong></span>
						<span>•</span>
						<span>Expires: <strong>{adminState.supernovaDiscountExpires ? new Date(adminState.supernovaDiscountExpires).toLocaleString() : 'Never'}</strong></span>
					{/if}
				</div>
			</div>
		</div>

		<!-- Pass Configuration Tier Panel: GALAXY -->
		<div class="bg-surface-1/50 border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
				<div class="flex items-center gap-3">
					<div class="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></div>
					<h3 class="text-sm font-bold text-amber-300 font-mono">VIP Galaxy Pass</h3>
				</div>
			</div>

			<!-- Base Configuration -->
			<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div class="space-y-1.5">
					<label for="galaxy-price" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Base Price (USD)</label>
					<input id="galaxy-price" type="number" step="0.01" name="galaxy_price" bind:value={adminState.galaxyPrice} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" />
				</div>
				<div class="space-y-1.5">
					<label for="galaxy-credits" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI Photo Credits (Coins)</label>
					<input id="galaxy-credits" type="number" name="galaxy_credits" bind:value={adminState.galaxyCredits} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" />
				</div>
			</div>

			<!-- Separated Coupon Campaign Settings -->
			<div class="border-t border-white/5 pt-6 space-y-6">
				<div class="flex items-center justify-between">
					<h4 class="text-xs font-bold text-amber-300 tracking-wide uppercase">✦ Coupon Campaign Settings</h4>
					<div class="flex items-center gap-2">
						<span class="text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold">Campaign Enabled</span>
						<label class="relative inline-flex items-center cursor-pointer">
							<input type="checkbox" name="galaxy_discount_enabled" value="true" bind:checked={adminState.galaxyDiscountEnabled} class="sr-only peer" />
							<div class="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
						</label>
					</div>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-4 gap-6">
					<div class="space-y-1.5">
						<label for="galaxy-code" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Coupon Code</label>
						<input id="galaxy-code" type="text" name="galaxy_discount_code" bind:value={adminState.galaxyDiscountCode} placeholder="GALAXY50" disabled={!adminState.galaxyDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40" />
					</div>
					<div class="space-y-1.5">
						<label for="galaxy-pct" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Discount Percent (%)</label>
						<input id="galaxy-pct" type="number" name="galaxy_discount_percentage" bind:value={adminState.galaxyDiscountPercentage} max="100" min="0" disabled={!adminState.galaxyDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40" />
					</div>
					<div class="space-y-1.5">
						<label for="galaxy-expiry" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Expiration Date & Time (Optional)</label>
						<input id="galaxy-expiry" type="datetime-local" name="galaxy_discount_expires" bind:value={adminState.galaxyDiscountExpires} disabled={!adminState.galaxyDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40 text-slate-300" />
					</div>
					<div class="space-y-1.5">
						<label for="galaxy-max-uses" class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Max Usage Limit (Optional)</label>
						<input id="galaxy-max-uses" type="number" name="galaxy_discount_max_uses" bind:value={adminState.galaxyDiscountMaxUses} placeholder="No Limit" disabled={!adminState.galaxyDiscountEnabled} class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50 disabled:opacity-40 text-slate-300" />
					</div>
				</div>

				<div class="flex items-center gap-4 text-[11px] leading-relaxed text-slate-400 font-mono bg-amber-950/10 border border-amber-500/10 rounded-xl p-3">
					<span>Status: <strong>{adminState.galaxyDiscountEnabled ? 'ACTIVE' : 'INACTIVE'}</strong></span>
					<span>•</span>
					<span>Used: <strong>{adminState.galaxyDiscountUsesCount}</strong> times</span>
					{#if adminState.galaxyDiscountEnabled}
						<span>•</span>
						<span>Limit: <strong>{adminState.galaxyDiscountMaxUses || 'Unlimited'}</strong></span>
						<span>•</span>
						<span>Expires: <strong>{adminState.galaxyDiscountExpires ? new Date(adminState.galaxyDiscountExpires).toLocaleString() : 'Never'}</strong></span>
					{/if}
				</div>
			</div>
		</div>

	</div>

	<button type="submit" class="cursor-pointer w-full py-4 rounded-xl text-white font-bold text-xs hover:scale-[1.01] transition-transform shadow-[0_0_30px_rgba(168,85,247,0.2)]" style="background: linear-gradient(135deg, #7c3aed, #ec4899);">
		Save Configuration
	</button>
</form>
