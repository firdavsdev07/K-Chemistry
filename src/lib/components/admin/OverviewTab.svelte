<script lang="ts">
	import { enhance } from '$app/forms';

	interface Props {
		adminState: any;
		totalUsers: number;
		totalPremium: number;
		totalRevenue: number;
	}

	let { adminState, totalUsers, totalPremium, totalRevenue }: Props = $props();
</script>

<div class="space-y-8 w-full">
	<!-- Analytics Summary Cards -->
	<div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
		<!-- Card -->
		<div class="bg-[#0b0b14]/40 border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
			<div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-purple-500/5 blur-xl group-hover:bg-purple-500/10 transition-all pointer-events-none"></div>
			<span class="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold block mb-1">Total Users</span>
			<h3 class="text-4xl font-extrabold tracking-tight font-mono">{totalUsers}</h3>
			<p class="text-[10px] text-slate-500 mt-2">Registered accounts in database</p>
		</div>

		<!-- Card -->
		<div class="bg-[#0b0b14]/40 border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-purple-500/10 transition-all duration-300">
			<div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-purple-600/5 blur-xl group-hover:bg-purple-600/15 transition-all pointer-events-none"></div>
			<span class="text-[10px] text-purple-400 uppercase tracking-widest font-mono font-bold block mb-1">Active Premium</span>
			<h3 class="text-4xl font-extrabold tracking-tight font-mono text-purple-400">{totalPremium}</h3>
			<p class="text-[10px] text-purple-400/50 mt-2">Paid cosmic pass memberships</p>
		</div>

		<!-- Card -->
		<div class="bg-[#0b0b14]/40 border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-emerald-500/10 transition-all duration-300">
			<div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-emerald-600/5 blur-xl group-hover:bg-emerald-600/15 transition-all pointer-events-none"></div>
			<span class="text-[10px] text-emerald-400 uppercase tracking-widest font-mono font-bold block mb-1">Gross Sales</span>
			<h3 class="text-4xl font-extrabold tracking-tight font-mono text-emerald-400">${totalRevenue.toFixed(2)}</h3>
			<p class="text-[10px] text-emerald-400/50 mt-2">Processed Lemon Squeezy volume</p>
		</div>
	</div>

	<!-- Core controls and settings toggles -->
	<div class="bg-[#0a0a14]/60 border border-white/8 rounded-3xl p-6 backdrop-blur-xl space-y-6">
		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
			<div class="space-y-1">
				<h3 class="text-base font-bold">Starlight AI Generation Status</h3>
				<p class="text-xs text-slate-400">Deactivating AI immediately shuts down Replicate requests, saving cost during viral loads.</p>
			</div>
			
			<form action="?/updateSettings" method="POST" use:enhance class="shrink-0">
				<!-- Hidden values to preserve form state -->
				<input type="hidden" name="cosmic_price" value={adminState.cosmicPrice} />
				<input type="hidden" name="cosmic_credits" value={adminState.cosmicCredits} />
				<input type="hidden" name="supernova_price" value={adminState.supernovaPrice} />
				<input type="hidden" name="supernova_credits" value={adminState.supernovaCredits} />
				<input type="hidden" name="galaxy_price" value={adminState.galaxyPrice} />
				<input type="hidden" name="galaxy_credits" value={adminState.galaxyCredits} />
				
				<input type="hidden" name="cosmic_discount_code" value={adminState.cosmicDiscountCode} />
				<input type="hidden" name="cosmic_discount_percentage" value={adminState.cosmicDiscountPercentage} />
				<input type="hidden" name="cosmic_discount_expires" value={adminState.cosmicDiscountExpires} />
				<input type="hidden" name="cosmic_discount_max_uses" value={adminState.cosmicDiscountMaxUses} />
				<input type="hidden" name="cosmic_discount_enabled" value={adminState.cosmicDiscountEnabled ? 'true' : 'false'} />

				<input type="hidden" name="supernova_discount_code" value={adminState.supernovaDiscountCode} />
				<input type="hidden" name="supernova_discount_percentage" value={adminState.supernovaDiscountPercentage} />
				<input type="hidden" name="supernova_discount_expires" value={adminState.supernovaDiscountExpires} />
				<input type="hidden" name="supernova_discount_max_uses" value={adminState.supernovaDiscountMaxUses} />
				<input type="hidden" name="supernova_discount_enabled" value={adminState.supernovaDiscountEnabled ? 'true' : 'false'} />

				<input type="hidden" name="galaxy_discount_code" value={adminState.galaxyDiscountCode} />
				<input type="hidden" name="galaxy_discount_percentage" value={adminState.galaxyDiscountPercentage} />
				<input type="hidden" name="galaxy_discount_expires" value={adminState.galaxyDiscountExpires} />
				<input type="hidden" name="galaxy_discount_max_uses" value={adminState.galaxyDiscountMaxUses} />
				<input type="hidden" name="galaxy_discount_enabled" value={adminState.galaxyDiscountEnabled ? 'true' : 'false'} />

				<label class="relative inline-flex items-center cursor-pointer">
					<input 
						type="checkbox" 
						name="ai_generation_enabled" 
						value="true" 
						bind:checked={adminState.aiGenerationEnabled} 
						onchange={(e) => e.currentTarget.form?.requestSubmit()}
						class="sr-only peer" 
					/>
					<div class="w-12 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
				</label>
			</form>
		</div>

		<div class="p-4 rounded-2xl border text-xs leading-relaxed transition-all {adminState.aiGenerationEnabled ? 'bg-purple-500/10 border-purple-500/20 text-purple-300' : 'bg-amber-500/10 border-amber-500/20 text-amber-300'}">
			{#if adminState.aiGenerationEnabled}
				<strong>Active Status: Enabled</strong> - High-resolution face swaps are active. Replicate costs are being charged.
			{:else}
				<strong>Active Status: Disabled</strong> - All generations are locked to blurred mockup cards locally. Replicate usage is 0.
			{/if}
		</div>
	</div>
</div>
