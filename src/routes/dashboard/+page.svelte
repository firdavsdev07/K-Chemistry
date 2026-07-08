<script lang="ts">
	import { goto } from '$app/navigation';
	import { userStore } from '$lib/stores/user';

	interface Test {
		id: string;
		score: number;
		created_at: string;
		idols: {
			name: string;
			group_name: string;
			color: string;
			color_rgb: string;
		};
	}

	interface Profile {
		name: string | null;
		is_premium: boolean;
		premium_until: string | null;
	}

	interface Props {
		data: {
			profile: Profile | null;
			tests: Test[];
			photoSignedUrl: string | null;
		};
	}

	let { data }: Props = $props();

	const profile = $derived(data.profile);
	const tests = $derived(data.tests);

	// Writable derived — upload/remove'da qayta-assign qilinadi
	let photoUrl = $derived(data.photoSignedUrl);
	let uploading = $state(false);
	let photoError = $state('');
	let fileInput: HTMLInputElement;

	async function onPhotoChosen(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		photoError = '';
		uploading = true;
		try {
			const form = new FormData();
			form.append('photo', file);
			const res = await fetch('/api/upload-photo', { method: 'POST', body: form });
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				photoError = (body as { message?: string }).message ?? 'Upload failed';
				return;
			}
			const { photoUrl: url } = (await res.json()) as { photoUrl: string | null };
			photoUrl = url;
		} catch {
			photoError = 'Something went wrong. Please try again.';
		} finally {
			uploading = false;
			input.value = '';
		}
	}

	async function removePhoto() {
		uploading = true;
		try {
			await fetch('/api/upload-photo', { method: 'DELETE' });
			photoUrl = null;
		} finally {
			uploading = false;
		}
	}

	const avgScore = $derived(
		tests.length
			? Math.round(tests.reduce((s, t) => s + (t.score ?? 0), 0) / tests.length)
			: 0
	);

	const bestTest = $derived(
		tests.reduce((best, t) => (!best || t.score > best.score ? t : best), null as Test | null)
	);

	const displayName = $derived(profile?.name ?? 'You');
	const initials = $derived(
		displayName
			.split(' ')
			.map((w) => w[0])
			.join('')
			.toUpperCase()
			.slice(0, 2)
	);

	async function initiateCheckout() {
		const res = await fetch('/api/checkout', { method: 'POST' });
		const { url } = await res.json();
		window.location.href = url;
	}

	function formatDate(dateStr: string) {
		return new Date(dateStr).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	const R = 16;
	const C = 2 * Math.PI * R;
</script>

<svelte:head>
	<title>Dashboard — K-Chemistry</title>
</svelte:head>

<div class="relative min-h-dvh bg-[var(--bg-primary)] overflow-hidden">

	<!-- Atmospheric background -->
	<div class="fixed inset-0 pointer-events-none" aria-hidden="true">
		<div
			class="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.12]"
			style="background: radial-gradient(circle, #7c3aed 0%, transparent 70%); filter: blur(90px); animation: bg-drift-a 20s ease-in-out infinite"
		></div>
		<div
			class="absolute -bottom-40 -right-20 w-[450px] h-[450px] rounded-full opacity-[0.10]"
			style="background: radial-gradient(circle, #a855f7 0%, transparent 70%); filter: blur(90px); animation: bg-drift-b 24s ease-in-out infinite"
		></div>
		<div
			class="absolute top-1/3 left-1/2 w-[350px] h-[350px] rounded-full opacity-[0.07]"
			style="background: radial-gradient(circle, #ec4899 0%, transparent 70%); filter: blur(80px); animation: bg-drift-c 28s ease-in-out infinite"
		></div>
		<div
			class="absolute inset-0 opacity-[0.025]"
			style="background-image: radial-gradient(rgba(255,255,255,1) 1px, transparent 1px); background-size: 32px 32px"
		></div>
	</div>

	<div class="relative max-w-lg mx-auto px-4 py-8 pb-16">

		<!-- Header -->
		<div class="flex items-center gap-3 mb-8">
			<a
				href="/"
				aria-label="Go home"
				class="w-9 h-9 glass rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M19 12H5M12 19l-7-7 7-7"/>
				</svg>
			</a>

			<div class="flex-1">
				<h1 class="text-lg font-['Playfair_Display'] text-white leading-tight">Dashboard</h1>
				<p class="text-white/35 text-xs">{displayName}</p>
			</div>

			<!-- Sign out -->
			<form method="POST" action="/auth/logout">
				<button
					type="submit"
					aria-label="Sign out"
					class="w-9 h-9 glass rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
					title="Sign out"
				>
					<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
						<polyline points="16 17 21 12 16 7"/>
						<line x1="21" y1="12" x2="9" y2="12"/>
					</svg>
				</button>
			</form>

			<!-- User avatar / photo upload -->
			<input
				bind:this={fileInput}
				type="file"
				accept="image/jpeg,image/png,image/webp"
				class="hidden"
				onchange={onPhotoChosen}
			/>
			<button
				onclick={() => fileInput.click()}
				disabled={uploading}
				aria-label="Upload your photo"
				title="Upload your photo — used for your premium Duo Card"
				class="relative w-10 h-10 rounded-xl flex items-center justify-center font-['Playfair_Display'] font-bold text-sm flex-shrink-0 overflow-hidden group disabled:opacity-60"
				style={photoUrl
					? ''
					: 'background: linear-gradient(135deg, #7c3aed33, #a855f722); border: 1px solid #a855f740; color: #a855f7; text-shadow: 0 0 12px #a855f799'}
			>
				{#if photoUrl}
					<img src={photoUrl} alt="" class="w-full h-full object-cover" />
					<div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
					</div>
				{:else if uploading}
					<span class="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white/80 animate-spin"></span>
				{:else}
					{initials}
				{/if}
			</button>
		</div>

		{#if photoUrl}
			<div class="flex justify-end -mt-4 mb-2">
				<button onclick={removePhoto} disabled={uploading} class="text-white/25 hover:text-white/50 text-[11px] transition-colors disabled:opacity-40">
					Remove photo
				</button>
			</div>
		{/if}
		{#if photoError}
			<p class="text-red-400 text-xs text-right -mt-4 mb-2">{photoError}</p>
		{/if}

		<!-- Stats row -->
		{#if tests.length > 0}
			<div class="grid grid-cols-3 gap-3 mb-6 fade-in">
				<div class="glass rounded-2xl p-4 text-center">
					<p class="text-2xl font-bold font-['Playfair_Display'] text-white">{tests.length}</p>
					<p class="text-white/35 text-[11px] mt-0.5">Tests</p>
				</div>
				<div class="glass rounded-2xl p-4 text-center">
					<p class="text-2xl font-bold font-['Playfair_Display']" style="color: #a855f7; text-shadow: 0 0 16px #a855f766">{avgScore}%</p>
					<p class="text-white/35 text-[11px] mt-0.5">Avg Score</p>
				</div>
				<div class="glass rounded-2xl p-4 text-center">
					<p class="text-2xl font-bold font-['Playfair_Display'] text-white">{bestTest?.score ?? 0}%</p>
					<p class="text-white/35 text-[11px] mt-0.5">Best</p>
				</div>
			</div>
		{/if}

		<!-- Premium status -->
		{#if profile?.is_premium}
			<div
				class="glass rounded-2xl p-5 mb-6 relative overflow-hidden fade-in"
				style="border-color: #a855f740; box-shadow: 0 0 40px #a855f718"
			>
				<div class="absolute inset-0 opacity-10 pointer-events-none"
					style="background: radial-gradient(ellipse at 0% 50%, #a855f7 0%, transparent 70%)"></div>
				<div class="absolute top-0 left-0 right-0 h-px"
					style="background: linear-gradient(90deg, transparent, #a855f7, transparent)"></div>

				<div class="relative flex items-center gap-4">
					<div
						class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
						style="background: #a855f722; border: 1px solid #a855f740; box-shadow: 0 0 20px #a855f733"
					>
						<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/>
							<line x1="5" y1="20" x2="19" y2="20"/>
						</svg>
					</div>
					<div>
						<div class="flex items-center gap-2">
							<p class="text-white font-semibold text-sm">Premium Active</p>
							<span class="text-[10px] px-2 py-0.5 rounded-full font-medium"
								style="background: #a855f722; color: #a855f7; border: 1px solid #a855f740">PRO</span>
						</div>
						{#if profile.premium_until}
							<p class="text-white/40 text-xs mt-0.5">Renews {formatDate(profile.premium_until)}</p>
						{/if}
					</div>
				</div>
			</div>
		{:else}
			<div class="glass rounded-2xl p-5 mb-6 relative overflow-hidden fade-in">
				<div class="absolute inset-0 pointer-events-none"
					style="background: radial-gradient(ellipse at -10% 50%, #7c3aed20 0%, transparent 65%)"></div>
				<div class="absolute top-0 left-0 right-0 h-px"
					style="background: linear-gradient(90deg, transparent, #7c3aed80, #a855f780, transparent)"></div>

				<div class="relative">
					<div class="flex items-start gap-3 mb-4">
						<div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
							style="background: linear-gradient(135deg, #7c3aed22, #a855f711)">
							<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
								<defs>
									<linearGradient id="crown-g" x1="0" y1="0" x2="1" y2="1">
										<stop offset="0%" stop-color="#7c3aed"/>
										<stop offset="100%" stop-color="#a855f7"/>
									</linearGradient>
								</defs>
								<path stroke="url(#crown-g)" d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/>
								<line stroke="url(#crown-g)" x1="5" y1="20" x2="19" y2="20"/>
							</svg>
						</div>
						<div>
							<p class="text-white font-semibold text-sm">Unlock Full Analysis</p>
							<p class="text-white/40 text-xs mt-0.5 leading-relaxed">
								See how your idol truly feels — their message, your dangerous side, and more.
							</p>
						</div>
					</div>
					<button
						onclick={initiateCheckout}
						class="w-full py-3 rounded-xl text-white text-sm font-semibold transition-all active:scale-95 hover:scale-[1.02]"
						style="background: linear-gradient(135deg, #7c3aed, #a855f7); box-shadow: 0 0 30px #a855f738, 0 4px 16px rgba(0,0,0,0.4)"
					>
						Upgrade for $3/mo
					</button>
				</div>
			</div>
		{/if}

		<!-- Test history -->
		<div class="fade-in" style="animation-delay: 120ms">
			<p class="text-white/30 text-[11px] uppercase tracking-[0.18em] mb-4 px-1">Your Tests</p>

			{#if tests.length === 0}
				<div class="glass rounded-2xl p-10 text-center">
					<div class="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
						style="background: linear-gradient(135deg, #7c3aed18, #a855f710)">
						<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
							<defs>
								<linearGradient id="heart-g" x1="0" y1="0" x2="1" y2="1">
									<stop offset="0%" stop-color="#7c3aed"/>
									<stop offset="100%" stop-color="#ec4899"/>
								</linearGradient>
							</defs>
							<path stroke="url(#heart-g)" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
						</svg>
					</div>
					<p class="text-white/60 font-medium text-sm mb-1">No tests yet</p>
					<p class="text-white/25 text-xs mb-6">Find out your connection with your K-pop idol</p>
					<a
						href="/test"
						class="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-semibold transition-all active:scale-95 hover:scale-[1.02]"
						style="background: linear-gradient(135deg, #7c3aed, #a855f7); box-shadow: 0 0 24px #a855f730"
					>
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
							<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
						</svg>
						Take your first test
					</a>
				</div>
			{:else}
				<div class="space-y-2.5">
					{#each tests as test, i}
						<a
							href="/result/{test.id}"
							class="glass glass-hover rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden group block"
							style="--idol-color: {test.idols.color}"
						>
							<!-- Hover glow -->
							<div
								class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
								style="background: radial-gradient(ellipse at 0% 50%, {test.idols.color}12 0%, transparent 60%)"
							></div>

							<!-- Mini circular score -->
							<div class="relative w-12 h-12 flex-shrink-0">
								<svg class="w-full h-full -rotate-90" viewBox="0 0 40 40">
									<circle cx="20" cy="20" r={R} fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="3.5"/>
									<circle
										cx="20" cy="20" r={R}
										fill="none"
										stroke={test.idols.color}
										stroke-width="3.5"
										stroke-linecap="round"
										stroke-dasharray={C}
										stroke-dashoffset={C * (1 - (test.score ?? 0) / 100)}
										style="filter: drop-shadow(0 0 3px {test.idols.color})"
									/>
								</svg>
								<div class="absolute inset-0 flex items-center justify-center">
									<span class="text-[11px] font-bold font-['Playfair_Display']" style="color: {test.idols.color}">
										{test.score ?? '—'}
									</span>
								</div>
							</div>

							<!-- Info -->
							<div class="flex-1 min-w-0 relative">
								<p class="text-white font-semibold text-sm truncate leading-tight">
									{test.idols.name.split('(')[0].trim()}
								</p>
								<p class="text-white/35 text-xs mt-0.5">
									{test.idols.group_name} · {formatDate(test.created_at)}
								</p>
							</div>

							<!-- Arrow -->
							<div
								class="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5"
								style="background: {test.idols.color}15"
							>
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={test.idols.color} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
									<path d="M5 12h14M12 5l7 7-7 7"/>
								</svg>
							</div>
						</a>
					{/each}
				</div>

				<div class="mt-6 text-center">
					<a
						href="/test"
						class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white/50 hover:text-white/80 glass hover:bg-white/8 text-sm transition-all duration-200"
					>
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
							<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
						</svg>
						New Test
					</a>
				</div>
			{/if}
		</div>
	</div>
</div>
