<script lang="ts">
	interface AdminPayment {
		id: string;
		user_name: string;
		order_id: string | null;
		paddle_transaction_id: string | null;
		paddle_subscription_id: string | null;
		lemon_squeezy_id: string | null;
		status: string;
		amount: number | null;
		currency: string;
		created_at: string;
	}

	interface Props {
		payments: AdminPayment[];
	}

	let { payments }: Props = $props();
</script>

<div class="bg-surface-1/50 border border-white/5 rounded-3xl p-6 space-y-4 w-full">
	<div class="border-b border-white/5 pb-2">
		<h3 class="text-sm font-bold">Transaction Audit Trail</h3>
		<p class="text-[10px] text-slate-500 mt-1">Record history of user invoice checkouts</p>
	</div>

	<div class="overflow-x-auto w-full">
		<table class="w-full text-left text-xs border-collapse">
			<thead>
				<tr class="border-b border-white/15 text-slate-500 font-mono">
					<th class="py-3 px-2 font-medium">User profile</th>
					<th class="py-3 px-2 font-medium">Transaction ID</th>
					<th class="py-3 px-2 text-center font-medium">Status</th>
					<th class="py-3 px-2 text-center font-medium">Amount</th>
					<th class="py-3 px-2 text-right font-medium">Timestamp</th>
				</tr>
			</thead>
			<tbody>
				{#each payments as payment}
					<tr class="border-b border-white/5 hover:bg-white/[0.01] transition-colors">
						<td class="py-3.5 px-2 font-semibold truncate max-w-[120px]">{payment.user_name}</td>
						<td class="py-3.5 px-2 text-slate-400 font-mono truncate max-w-[120px]">{payment.paddle_transaction_id || payment.lemon_squeezy_id || payment.order_id || 'N/A'}</td>
						<td class="py-3.5 px-2 text-center">
							<span class="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider {payment.status === 'paid' || payment.status === 'completed' || payment.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}">
								{payment.status}
							</span>
						</td>
						<td class="py-3.5 px-2 text-center font-mono font-bold text-slate-300">${payment.amount ? payment.amount.toFixed(2) : '0.00'}</td>
						<td class="py-3.5 px-2 text-right text-slate-500 text-[10px] font-mono">
							{new Date(payment.created_at).toLocaleDateString()} {new Date(payment.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="5" class="py-8 text-center text-slate-500 font-medium">No verified ledger entries found.</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
