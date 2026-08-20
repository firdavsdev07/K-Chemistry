<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let status = $state<'loading' | 'ready' | 'error'>('loading');
	let errorMessage = $state('');

	const PADDLE_SCRIPT_SRC = 'https://cdn.paddle.com/paddle/v2/paddle.js';

	function loadPaddleScript(): Promise<void> {
		return new Promise((resolve, reject) => {
			const existing = document.querySelector<HTMLScriptElement>(
				`script[src="${PADDLE_SCRIPT_SRC}"]`
			);
			if (existing) {
				if ((window as any).Paddle) {
					resolve();
				} else {
					existing.addEventListener('load', () => resolve());
					existing.addEventListener('error', () => reject(new Error("Paddle.js yuklanmadi")));
				}
				return;
			}

			const script = document.createElement('script');
			script.src = PADDLE_SCRIPT_SRC;
			script.async = true;
			script.onload = () => resolve();
			script.onerror = () => reject(new Error("Paddle.js yuklanmadi"));
			document.head.appendChild(script);
		});
	}

	onMount(() => {
		let cancelled = false;

		if (!data.clientToken) {
			status = 'error';
			errorMessage = "To'lov tizimi sozlanmagan (client token yo'q).";
			return;
		}

		// Bir sahifa tsiklida Paddle.Initialize faqat bir marta chaqirilishi kerak —
		// aks holda overlay ikki marta ochilishi yoki xato berishi mumkin.
		if ((window as any).__paddleInitialized) {
			status = 'ready';
			return;
		}

		loadPaddleScript()
			.then(() => {
				if (cancelled) return;
				const Paddle = (window as any).Paddle;
				if (!Paddle) throw new Error('Paddle.js yuklanmadi');

				if (data.environment === 'sandbox') {
					Paddle.Environment.set('sandbox');
				}

				Paddle.Initialize({
					token: data.clientToken,
					checkout: {
						settings: {
							successUrl: `${window.location.origin}/dashboard?checkout=success`
						}
					}
				});

				(window as any).__paddleInitialized = true;
				status = 'ready';
			})
			.catch((err: unknown) => {
				if (cancelled) return;
				status = 'error';
				errorMessage = err instanceof Error ? err.message : "Noma'lum xato";
			});

		return () => {
			cancelled = true;
		};
	});
</script>

<svelte:head>
	<title>To'lov — K-Chemistry</title>
</svelte:head>

<div class="min-h-dvh flex items-center justify-center px-4" style="background: #080808;">

	<!-- Background glow -->
	<div class="fixed inset-0 pointer-events-none" aria-hidden="true">
		<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full"
			style="background: radial-gradient(ellipse, rgba(168,85,247,0.15) 0%, transparent 70%); filter: blur(60px);">
		</div>
	</div>

	<div class="relative w-full max-w-sm text-center">
		{#if status === 'loading'}
			<div class="glass rounded-2xl p-8" style="border-color: rgba(168,85,247,0.2);">
				<span class="inline-block w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin mb-4"></span>
				<p class="text-ink-3 text-sm">To'lov oynasi yuklanmoqda...</p>
			</div>
		{:else if status === 'error'}
			<div class="glass rounded-2xl p-8" style="border-color: rgba(239,68,68,0.3);">
				<p class="text-red-400 text-sm mb-4">{errorMessage}</p>
				<a href="/pricing" class="cursor-pointer text-ink-3 text-xs hover:text-ink-2 transition-colors">← Tariflarga qaytish</a>
			</div>
		{:else}
			<div class="glass rounded-2xl p-8" style="border-color: rgba(168,85,247,0.2);">
				<p class="text-ink-3 text-sm">To'lov oynasi ochilmoqda...</p>
				<a href="/pricing" class="cursor-pointer text-ink-4 text-xs hover:text-ink-2 transition-colors mt-4 inline-block">← Bekor qilish</a>
			</div>
		{/if}
	</div>
</div>
