<script lang="ts">
	import { enhance } from '$app/forms';

	interface AdminUser {
		id: string;
		name: string;
		email: string;
		is_premium: boolean;
		ai_credits: number;
		plan_tier: string;
		created_at: string;
	}

	interface Props {
		users: AdminUser[];
		form: {
			success?: boolean;
			error?: string;
			giftedTo?: string;
			newBalance?: number;
		} | null;
	}

	let { users, form }: Props = $props();

	// Search logic
	let userSearchQuery = $state('');
	const filteredUsers = $derived(
		users.filter(u => 
			u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
			u.name.toLowerCase().includes(userSearchQuery.toLowerCase())
		)
	);

	// Gifting local state
	let giftEmail = $state('');
	let giftAmount = $state(5);

	$effect(() => {
		if (form && form.success && form.giftedTo) {
			giftEmail = '';
		}
	});

	function prepGift(email: string) {
		giftEmail = email;
		setTimeout(() => {
			document.getElementById('gift-email-input')?.focus();
		}, 100);
	}
</script>

<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
	<!-- User list Directory table (lg:col-span-8) -->
	<div class="lg:col-span-8 bg-[#0b0b14]/50 border border-white/5 rounded-3xl p-6 space-y-4">
		<div class="flex items-center justify-between gap-4 flex-wrap pb-2 border-b border-white/5">
			<h3 class="text-sm font-bold tracking-tight">Active Profiles Directory</h3>
			<div class="relative w-full sm:w-60">
				<input 
					type="text" 
					bind:value={userSearchQuery} 
					placeholder="Filter email or name..." 
					class="w-full h-9 bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 text-xs focus:outline-none focus:border-purple-500/50" 
				/>
				<svg class="absolute left-2.5 top-2.5 text-slate-500" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
			</div>
		</div>

		<div class="overflow-x-auto w-full">
			<table class="w-full text-left text-xs border-collapse">
				<thead>
					<tr class="border-b border-white/15 text-slate-500 font-mono">
						<th class="py-3 px-2 font-medium">Name</th>
						<th class="py-3 px-2 font-medium">Email</th>
						<th class="py-3 px-2 text-center font-medium">Premium Status</th>
						<th class="py-3 px-2 text-center font-medium">Credits</th>
						<th class="py-3 px-2 text-right font-medium">Operations</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredUsers as user}
						<tr class="border-b border-white/5 hover:bg-white/[0.01] transition-colors">
							<td class="py-3.5 px-2 font-semibold truncate max-w-[120px]">{user.name}</td>
							<td class="py-3.5 px-2 text-slate-400 truncate max-w-[150px]">{user.email}</td>
							<td class="py-3.5 px-2 text-center">
								<span class="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide {user.is_premium ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20' : 'bg-slate-800 text-slate-500'}">
									{user.is_premium ? 'Premium' : 'Free tier'}
								</span>
							</td>
							<td class="py-3.5 px-2 text-center font-mono font-bold">{user.ai_credits}</td>
							<td class="py-3.5 px-2 text-right">
								<button 
									onclick={() => prepGift(user.email)} 
									class="cursor-pointer text-[10px] font-bold text-purple-400 hover:text-purple-300 transition-colors"
								>
									Gift Credits
								</button>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="5" class="py-8 text-center text-slate-500 font-medium">No subscriber profiles match queries.</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	<!-- Gift Credits Manager (lg:col-span-4) -->
	<div id="gift-form-card" class="lg:col-span-4 bg-[#0b0b14]/50 border border-white/5 rounded-3xl p-6 space-y-4">
		<div class="border-b border-white/5 pb-2">
			<h4 class="text-sm font-bold">Manual Credit Dispenser</h4>
			<p class="text-[10px] text-slate-500 mt-1">Dispense credits directly to any verified user account.</p>
		</div>

		<form action="?/giftCredits" method="POST" use:enhance class="space-y-4">
			<div class="space-y-1.5">
				<label for="gift-email-input" class="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Recipient Email</label>
				<input 
					id="gift-email-input"
					name="email" 
					type="email" 
					required 
					bind:value={giftEmail} 
					placeholder="user@example.com" 
					class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" 
				/>
			</div>

			<div class="space-y-1.5">
				<label for="gift-amount-input" class="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Credits Count</label>
				<input 
					id="gift-amount-input"
					name="amount" 
					type="number" 
					required 
					bind:value={giftAmount} 
					min="1" 
					class="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-3 text-xs focus:outline-none focus:border-purple-500/50" 
				/>
			</div>

			<button type="submit" class="cursor-pointer w-full py-3 rounded-xl bg-slate-100 hover:bg-white text-slate-900 font-bold text-xs hover:scale-[1.01] transition-transform">
				Execute Gift Transaction
			</button>
		</form>
	</div>
</div>
