<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Idol } from '$lib/types/idol';

	import PersonalInfo from './test-form/PersonalInfo.svelte';
	import InterestsSelection from './test-form/InterestsSelection.svelte';
	import IdolSelection from './test-form/IdolSelection.svelte';
	import ReviewSubmit from './test-form/ReviewSubmit.svelte';
	import { mbtiList, hobbiesList, dislikesList, colorsList, animalsList } from './test-form/icons';
	import { getStageName } from '$lib/utils/idol-colors';

	interface Props {
		idols: Idol[];
	}

	let { idols }: Props = $props();

	// Step control
	const LOADING_STEPS = [
		'Calibrating birth coordinate alignment',
		'Calculating MBTI compatibility matrix',
		'Analyzing shared passion fields',
		'Whispering cosmic prophecy script'
	];

	const STAGE_NAMES = [
		'Identity Alignment',
		'Resonant Passions',
		'Stellar Aversions',
		'Aesthetic Essence',
		'Final Destiny'
	];

	let currentStep = $state(1);

	// Form inputs state
	let userName = $state('');
	let userMbti = $state('');
	let birthYear = $state('');
	let birthMonth = $state('');
	let birthDay = $state('');
	let userVibeDescription = $state('');

	let selectedHobbies = $state<string[]>([]);
	let selectedDislikes = $state<string[]>([]);

	let selectedColor = $state('');
	let selectedAnimal = $state('');

	let selectedIdol = $state<Idol | null>(null);
	let searchQuery = $state('');
	let isDropdownOpen = $state(false);

	let loading = $state(false);
	let loadingStep = $state(0);
	let loadingInterval: any = null;
	let error = $state('');

	/** Tanlangan idol rangi — kutish ekranida ham shu "imzo energiya" ishlaydi. */
	const accentColor = $derived(selectedIdol?.color ?? '#a855f7');

	$effect(() => {
		if (loading) {
			loadingStep = 0;
			loadingInterval = setInterval(() => {
				if (loadingStep < 3) {
					loadingStep += 1;
				}
				// 2.6s — jonli o'lchovda AI javobi ~7–12s keladi, ya'ni oxirgi
				// bosqichga ~7.8s da yetiladi va u yerda haqiqiy javobni kutadi.
				// Avval 3.8s edi: ko'pincha javob 2-bosqichda kelib qolar va
				// ro'yxat yarim yo'lda g'oyib bo'lib, soxta ko'rinardi.
			}, 2600);
		} else {
			if (loadingInterval) {
				clearInterval(loadingInterval);
				loadingInterval = null;
			}
		}
		return () => {
			if (loadingInterval) {
				clearInterval(loadingInterval);
				loadingInterval = null;
			}
		};
	});

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		const idolId = params.get('idol');
		if (idolId) {
			const found = idols.find((id) => id.id === idolId);
			if (found) {
				selectedIdol = found;
				searchQuery = getStageName(found.name, found.group_name);
			}
		}
	});

	function nextStep() {
		error = '';
		if (currentStep === 1) {
			if (!userName.trim()) {
				error = 'Please enter your name';
				return;
			}
			if (!birthYear || !birthMonth || !birthDay) {
				error = 'Please select your birth date';
				return;
			}
		} else if (currentStep === 2) {
			if (selectedHobbies.length === 0) {
				error = 'Please select at least one passion';
				return;
			}
		} else if (currentStep === 3) {
			if (selectedDislikes.length === 0) {
				error = 'Please select at least one aversion';
				return;
			}
		} else if (currentStep === 4) {
			if (!selectedColor) {
				error = 'Please select your favorite color';
				return;
			}
			if (!selectedAnimal) {
				error = 'Please select your spirit animal';
				return;
			}
		}
		
		currentStep += 1;
	}

	function prevStep() {
		error = '';
		currentStep -= 1;
	}

	async function submitTest() {
		if (!selectedIdol) {
			error = 'Please select your bias';
			return;
		}

		error = '';
		loading = true;

		try {
			const res = await fetch('/api/ai', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					idolId: selectedIdol.id,
					userName: userName.trim(),
					userMbti: userMbti || undefined,
					userBirthYear: birthYear,
					userBirthMonth: birthMonth,
					userBirthDay: birthDay,
					userHobbies: selectedHobbies,
					userDislikes: selectedDislikes,
					userFavColors: [selectedColor],
					userFavAnimals: [selectedAnimal],
					userVibeDescription: userVibeDescription.trim()
				})
			});

			if (!res.ok) {
				// SvelteKit `error()` javobi { message } shaklida keladi — serverning
				// aniq xabarini ko'rsatamiz (limit tugadi / AI band va h.k.),
				// aks holda foydalanuvchi nima bo'lganini bilmaydi.
				const data = await res.json().catch(() => ({}));
				error =
					(data as { message?: string }).message ??
					(res.status === 429
						? 'Too many tests. Please wait a while.'
						: 'Something went wrong. Please try again.');
				loading = false;
				return;
			}

			const result = await res.json();
			if (typeof localStorage !== 'undefined') {
				localStorage.setItem('pending_test_id', result.id);
			}
			await goto(`/result/${result.id}`);
		} catch (err) {
			error = 'Something went wrong. Please try again.';
			loading = false;
		}
	}
</script>

<div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch w-full">
	<!-- Left Side: Interactive Cosmic Form (col-span-7) -->
	<div class="lg:col-span-7 flex flex-col justify-between">
		<div>
			<!-- Stepper: 1/5, 2/5, 3/5 with name & progress line -->
			<div class="mb-9">
				<div class="flex items-end gap-3 mb-4 flex-wrap">
					<span class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 font-mono tracking-tight leading-none">0{currentStep}</span>
					<span class="text-ink-3 text-sm font-semibold tracking-widest pb-0.5 font-mono">/ 05</span>
					<span class="h-4 w-px bg-line-strong mx-1 pb-0.5" aria-hidden="true"></span>
					<h2 class="text-white font-serif text-xl font-bold tracking-wide leading-none">{STAGE_NAMES[currentStep - 1]}</h2>
				</div>

				<!-- Progress bar -->
				<div
					class="w-full h-1.5 bg-white/6 rounded-full overflow-hidden relative"
					role="progressbar"
					aria-valuenow={currentStep}
					aria-valuemin={1}
					aria-valuemax={5}
					aria-label="Test progress"
				>
					<div class="h-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 transition-all duration-500 rounded-full" style="width: {(currentStep / 5) * 100}%"></div>
					<!-- Glowing dot at progress end -->
					<div class="absolute top-0 w-2 h-2 rounded-full bg-pink-400 blur-[2px] transition-all duration-500" style="left: calc({(currentStep / 5) * 100}% - 4px)"></div>
				</div>

				<!-- Bosqich o'zgarganini skrinriderga e'lon qilamiz — vizual
				     stepper ko'rmayotgan foydalanuvchi ham qayerdaligini biladi. -->
				<p class="sr-only" aria-live="polite">
					Stage {currentStep} of 5: {STAGE_NAMES[currentStep - 1]}
				</p>
			</div>

			<!-- Step content inside Svelte transition key -->
			{#key currentStep}
				<div class="fade-in">
					{#if currentStep === 1}
						<PersonalInfo
							bind:userName
							bind:userMbti
							bind:birthYear
							bind:birthMonth
							bind:birthDay
							bind:userVibeDescription
							{mbtiList}
						/>
					{:else if currentStep === 2}
						<InterestsSelection
							title="Select Your Passions"
							titleClass="text-purple-400"
							description="Select 1 to 4 elements that resonate with your spirit. Choose what really makes you tick."
							options={hobbiesList}
							bind:selectedValues={selectedHobbies}
							bind:error
							activeBorderClass="border-purple-500"
							activeShadowClass="shadow-[0_0_15px_rgba(168,85,247,0.2)]"
							activeBgClass="bg-purple-950/10"
							activeBlurClass="bg-purple-500/5"
							checkBgClass="bg-purple-500"
							checkText="✓"
						/>
					{:else if currentStep === 3}
						<InterestsSelection
							title="Select Your Aversions"
							titleClass="text-pink-400"
							description="Select 1 to 4 factors that instantly drain your cosmic energy. Be honest!"
							options={dislikesList}
							bind:selectedValues={selectedDislikes}
							bind:error
							activeBorderClass="border-pink-500"
							activeShadowClass="shadow-[0_0_15px_rgba(236,72,153,0.2)]"
							activeBgClass="bg-pink-950/10"
							activeBlurClass="bg-pink-500/5"
							checkBgClass="bg-pink-500"
							checkText="✕"
						/>
					{:else if currentStep === 4}
						<div class="space-y-6">
							<!-- Color Selection -->
							<div>
								<div class="border-b border-line pb-3 mb-5">
									<span class="block text-[13px] font-bold uppercase tracking-[0.14em] text-purple-400">Aesthetic Tone</span>
									<p class="meta mt-1">Select the nebula sphere that aligns with your current vibrational frequency.</p>
								</div>

								<div class="grid grid-cols-4 sm:grid-cols-8 gap-3 justify-items-center">
									{#each colorsList as color}
										{@const selected = selectedColor === color.name}
										<button
											type="button"
											onclick={() => (selectedColor = color.name)}
											aria-pressed={selected}
											aria-label={color.name}
											class="w-11 h-11 rounded-full cursor-pointer transition-all duration-200 relative flex items-center justify-center hover:scale-110 active:scale-95 border-2"
											style="background: radial-gradient(circle at 35% 35%, {color.hex} 0%, #000 120%); border-color: {selected ? '#ffffff' : 'rgba(255,255,255,0.12)'}; box-shadow: {selected ? `0 0 18px ${color.hex}` : `0 2px 5px rgba(0,0,0,0.5)`}"
											title={color.name}
										>
											{#if selected}
												<span class="text-xs font-black" style="color: {color.name === 'White' ? '#000000' : '#ffffff'}; text-shadow: 0 0 5px rgba(0,0,0,0.6)" aria-hidden="true">✓</span>
											{/if}
										</button>
									{/each}
								</div>
								<p class="meta mt-3 min-h-[1.2em]">
									{selectedColor ? selectedColor : 'No tone selected yet'}
								</p>
							</div>

							<!-- Animal Selection -->
							<div>
								<div class="border-b border-line pb-3 mb-5">
									<span class="block text-[13px] font-bold uppercase tracking-[0.14em] text-pink-400">Spirit Animal</span>
									<p class="meta mt-1">Which cosmic archetype mirrors your true instinct?</p>
								</div>

								<div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
									{#each animalsList as animal}
										{@const selected = selectedAnimal === animal.name}
										<button
											type="button"
											onclick={() => (selectedAnimal = animal.name)}
											aria-pressed={selected}
											class="relative h-28 rounded-2xl bg-gradient-to-b from-surface-2 to-space border transition-all duration-200 cursor-pointer select-none flex flex-col justify-between p-3.5 group {selected ? 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.2)] scale-[1.02]' : 'border-line hover:border-line-strong active:scale-[0.98]'} overflow-hidden"
										>
											<!-- Background Cover Image -->
											{#if animal.img}
												<img src={animal.img} alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 pointer-events-none {selected ? 'opacity-60' : 'opacity-30 group-hover:opacity-50'}" />
												<div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10"></div>
											{:else}
												<!-- Rasmsiz variant uchun zaxira — ikonka -->
												<div class="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">{@html animal.svg}</div>
											{/if}

											{#if selected}
												<div class="absolute inset-0.5 border border-amber-500/20 rounded-xl pointer-events-none z-10"></div>
											{/if}

											<!-- Top Bar -->
											<div class="relative z-10 w-full flex items-center justify-end">
												{#if selected}
													<span class="w-5 h-5 rounded-full bg-amber-500 text-black text-[11px] flex items-center justify-center font-bold z-10 shadow-lg" aria-hidden="true">✓</span>
												{/if}
											</div>

											<!-- Bottom Label -->
											<span class="relative z-10 text-xs font-extrabold uppercase tracking-[0.1em] text-left transition-colors {selected ? 'text-white' : 'text-white/85 group-hover:text-white'}">{animal.name}</span>
										</button>
									{/each}
								</div>
							</div>
						</div>
					{:else if currentStep === 5}
						<IdolSelection {idols} bind:selectedIdol bind:searchQuery bind:isDropdownOpen />
					{/if}
				</div>
			{/key}
			
			{#if error}
				<div class="mt-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm max-w-xl" role="alert">
					{error}
				</div>
			{/if}
		</div>

		<ReviewSubmit
			{currentStep}
			{loading}
			{selectedIdol}
			onPrev={prevStep}
			onNext={nextStep}
			onSubmit={submitTest}
		/>
	</div>

	<!-- Right Side: Dynamic Cosmic Visual (col-span-5) -->
	<div class="lg:col-span-5 hidden lg:flex flex-col items-center justify-center p-8 relative rounded-3xl bg-white/[0.02] border border-white/5 min-h-[460px] overflow-hidden shadow-inner self-center">
		<!-- Glow orbits background -->
		<div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.04)_0%,transparent_70%)] pointer-events-none"></div>
		
		<!-- Large orbital rings (rotating CSS animations) -->
		<div class="absolute w-72 h-72 rounded-full border border-white/[0.02] animate-spin" style="animation-duration: 40s"></div>
		<div class="absolute w-52 h-52 rounded-full border border-dashed border-white/[0.03] animate-spin" style="animation-duration: 25s; animation-direction: reverse"></div>
		<div class="absolute w-36 h-36 rounded-full border border-white/[0.04] animate-spin" style="animation-duration: 15s"></div>

		{#key currentStep}
			<div class="relative z-10 flex flex-col items-center text-center space-y-6 fade-in max-w-[260px]">
				{#if currentStep === 1}
					<div class="relative w-40 h-40 flex items-center justify-center">
						<div class="absolute w-10 h-10 rounded-full bg-purple-500/10 border border-purple-400/20 flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(168,85,247,0.3)]">
							<span class="text-purple-300 text-sm">✦</span>
						</div>
						<svg class="w-full h-full text-purple-400/10 animate-spin" style="animation-duration: 30s" viewBox="0 0 100 100">
							<circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4"/>
							<circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" stroke-width="0.5"/>
							<line x1="50" y1="5" x2="50" y2="95" stroke="currentColor" stroke-width="0.5"/>
							<line x1="5" y1="50" x2="95" y2="50" stroke="currentColor" stroke-width="0.5"/>
							<circle cx="50" cy="15" r="2" fill="currentColor"/>
							<circle cx="50" cy="85" r="2" fill="currentColor"/>
						</svg>
					</div>
					<div>
						<h4 class="font-serif text-base text-white font-bold mb-1.5">Astral Calibration</h4>
						<p class="text-[11px] text-ink-3 leading-relaxed">Enter your name and birth coordinate details to calculate your cosmic position in the K-Pop constellation.</p>
					</div>

				{:else if currentStep === 2}
					<div class="relative w-40 h-40 flex items-center justify-center">
						<svg class="w-full h-full text-purple-500/20" viewBox="0 0 100 100">
							{#if selectedHobbies.length >= 2}
								<line x1="25" y1="25" x2="75" y2="35" stroke="rgba(168,85,247,0.5)" stroke-width="1.5"/>
							{/if}
							{#if selectedHobbies.length >= 3}
								<line x1="75" y1="35" x2="50" y2="80" stroke="rgba(168,85,247,0.5)" stroke-width="1.5"/>
							{/if}
							{#if selectedHobbies.length >= 4}
								<line x1="50" y1="80" x2="25" y2="25" stroke="rgba(168,85,247,0.5)" stroke-width="1.5"/>
							{/if}
							<polygon points="50,10 90,40 70,85 30,85 10,40" fill="none" stroke="currentColor" stroke-dasharray="3 3" stroke-width="0.5" opacity="0.5"/>
						</svg>
						<div class="absolute top-6 left-6 w-2.5 h-2.5 rounded-full bg-purple-400 shadow-[0_0_10px_#a855f7] {selectedHobbies.length >= 1 ? 'scale-100 opacity-100' : 'scale-50 opacity-20'} transition-all duration-300"></div>
						<div class="absolute top-10 right-6 w-2.5 h-2.5 rounded-full bg-pink-400 shadow-[0_0_10px_#f472b6] {selectedHobbies.length >= 2 ? 'scale-100 opacity-100' : 'scale-50 opacity-20'} transition-all duration-300"></div>
						<div class="absolute bottom-6 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-blue-400 shadow-[0_0_10px_#60a5fa] {selectedHobbies.length >= 3 ? 'scale-100 opacity-100' : 'scale-50 opacity-20'} transition-all duration-300"></div>
						<div class="absolute top-1/2 -translate-y-1/2 left-2 w-2.5 h-2.5 rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf] {selectedHobbies.length >= 4 ? 'scale-100 opacity-100' : 'scale-50 opacity-20'} transition-all duration-300"></div>
					</div>
					<div>
						<h4 class="font-serif text-base text-purple-400 font-bold mb-1.5">Resonance Map</h4>
						<p class="text-[11px] text-ink-3 leading-relaxed">Select your core passions. Every hobby represents an active energy node, forming your unique resonance constellation.</p>
					</div>

				{:else if currentStep === 3}
					<div class="relative w-40 h-40 flex items-center justify-center">
						<div class="absolute w-8 h-8 rounded-full bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.2)] animate-ping" style="animation-duration: 3s"></div>
						<svg class="w-full h-full text-pink-500/10 animate-spin" style="animation-duration: 10s" viewBox="0 0 100 100">
							<path d="M50 15A35 35 0 0 1 85 50A35 35 0 0 1 50 85A35 35 0 0 1 15 50A35 35 0 0 1 50 15Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="10 15"/>
							<path d="M50 25A25 25 0 0 1 75 50A25 25 0 0 1 50 75A25 25 0 0 1 25 50A25 25 0 0 1 50 25Z" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="5 10"/>
						</svg>
					</div>
					<div>
						<h4 class="font-serif text-base text-pink-400 font-bold mb-1.5">Vibrational Discord</h4>
						<p class="text-[11px] text-ink-3 leading-relaxed">Choose what drains you. The stars evaluate which dissonant frequencies must be averted to protect your compatibility orbit.</p>
					</div>

				{:else if currentStep === 4}
					{@const activeColorHex = colorsList.find(c => c.name === selectedColor)?.hex ?? 'rgba(168,85,247,0.8)'}
					<div class="relative w-40 h-40 flex items-center justify-center">
						<div class="absolute w-28 h-28 rounded-full blur-[30px] opacity-35 transition-all duration-700 animate-pulse" style="background-color: {activeColorHex}"></div>
						<svg class="w-full h-full text-white/5 animate-spin" style="animation-duration: 20s" viewBox="0 0 100 100">
							<circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" stroke-width="0.5"/>
							<circle cx="50" cy="50" r="26" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 10"/>
						</svg>
						<div class="absolute text-ink-3 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] animate-bounce" style="animation-duration: 4s">
							{#if selectedAnimal}
								{@html animalsList.find(a => a.name === selectedAnimal)?.svg}
							{:else}
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21c-4.97 0-9-4.03-9-9s4.03-9 9-9s9 4.03 9 9s-4.03 9-9 9z"/></svg>
							{/if}
						</div>
					</div>
					<div>
						<h4 class="font-serif text-base text-amber-300 font-bold mb-1.5">Essence Signature</h4>
						<p class="text-[11px] text-ink-3 leading-relaxed">Select your tone and spirit guide. Your color aesthetic and animal archetype represent the raw frequency of your soul.</p>
					</div>

				{:else if currentStep === 5}
					{@const idolColor = selectedIdol?.color ?? '#ec4899'}
					<div class="relative w-40 h-40 flex items-center justify-center">
						<svg class="w-full h-full text-white/5" viewBox="0 0 100 100">
							<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="1"/>
						</svg>
						<div class="absolute w-full h-full animate-spin" style="animation-duration: 8s">
							<div class="absolute top-[10px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-purple-400 border border-white/40 shadow-[0_0_10px_#a855f7] flex items-center justify-center">
								<span class="text-[7px] text-white">✦</span>
							</div>
						</div>
						<div class="absolute w-full h-full animate-spin" style="animation-duration: 8s; animation-direction: reverse">
							<div class="absolute bottom-[10px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border border-white/40 shadow-[0_0_10px_currentColor] flex items-center justify-center" style="background-color: {idolColor}; color: {idolColor}">
								<span class="text-[7px] text-white">✦</span>
							</div>
						</div>
						<div class="absolute w-5 h-5 rounded-full bg-white/90 shadow-[0_0_20px_#fff] animate-ping" style="animation-duration: 2s"></div>
					</div>
					<div>
						<h4 class="font-serif text-base text-white font-bold mb-1.5">Gravitational Pull</h4>
						<p class="text-[11px] text-ink-3 leading-relaxed">Choose your target bias. The cosmos will fuse both astral signatures and reveal the exact compatibility coordinate of your union.</p>
					</div>
				{/if}
			</div>
		{/key}
	</div>
</div>


<!--
	To'liq ekran yuklanish holati (P2-7). Avval faqat tugma ichida kichik
	spinner bor edi, forma orqa fonda o'zgarmay turardi — AI javobi 10-20 soniya
	davom etgani uchun foydalanuvchi "muzlab qoldimi?" deb sahifani yangilardi
	va tayyor natijani yo'qotardi.
-->
{#if loading}
	<div
		class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-space/98 backdrop-blur-xl px-6 py-10 overflow-y-auto"
		role="status"
	>
		<!-- Cosmic background noise -->
		<div class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.06)_0%,transparent_75%)] pointer-events-none"></div>

		<!-- Holographic Scanner. Aylanuvchi halqa idol rangida — kutish paytida
		     ham tanlangan idolning "imzo energiyasi" seziladi. -->
		<div class="relative w-40 h-40 sm:w-48 sm:h-48 mb-7 flex items-center justify-center shrink-0" aria-hidden="true">
			<!-- Rotating outer ring -->
			<div class="absolute inset-0 rounded-full border border-dashed border-white/10 animate-spin" style="animation-duration: 20s"></div>
			<!-- Rotating inner ring -->
			<div class="absolute inset-4 rounded-full border border-white/5 animate-spin" style="animation-duration: 10s; animation-direction: reverse"></div>

			<!-- Glowing neon ring -->
			<div
				class="absolute inset-2 rounded-full border-2 border-transparent animate-spin"
				style="border-top-color: {accentColor}; border-bottom-color: {accentColor}40; animation-duration: 2s"
			></div>

			<!-- Center Icon -->
			<div class="relative flex flex-col items-center justify-center text-center">
				<span class="text-4xl animate-pulse" style="color: {accentColor}">✦</span>
			</div>
		</div>

		<!-- Core Info -->
		<div class="text-center w-full max-w-sm space-y-5 z-10">
			<div>
				<h3 class="font-serif text-2xl sm:text-3xl text-white font-extrabold tracking-wide mb-1.5">Cosmic Synchronization</h3>
				<p class="text-sm text-ink-2">
					Aligning {userName || 'you'} with
					<span class="font-semibold" style="color: {accentColor}">
						{selectedIdol ? getStageName(selectedIdol.name, selectedIdol.group_name) : 'your bias'}
					</span>
				</p>
			</div>

			<!-- Bosqichlar ro'yxati. Avval to'rt blok qo'lda takrorlangan edi;
			     endi bitta massiv — matnni o'zgartirish bir joyda bo'ladi. -->
			<ol class="bg-white/[0.03] border border-line rounded-2xl p-4 text-left space-y-3 font-mono text-xs">
				{#each LOADING_STEPS as label, i}
					{@const done = loadingStep > i}
					{@const active = loadingStep === i}
					<li class="flex items-center gap-3 transition-colors duration-300 {done || active ? 'text-white' : 'text-ink-4'}">
						{#if done}
							<span class="w-3 h-3 flex items-center justify-center text-emerald-400 shrink-0" aria-hidden="true">✓</span>
						{:else if active}
							<span
								class="w-3 h-3 rounded-full border-2 border-t-transparent animate-spin shrink-0"
								style="border-color: {accentColor}; border-top-color: transparent"
								aria-hidden="true"
							></span>
						{:else}
							<span class="w-3 h-3 flex items-center justify-center text-white/15 shrink-0" aria-hidden="true">○</span>
						{/if}
						<span class="leading-snug">{label}</span>
					</li>
				{/each}
			</ol>

			<p class="text-[11px] text-ink-3 tracking-[0.15em] uppercase">Please keep this portal open</p>
		</div>

		<!-- Faqat joriy bosqich e'lon qilinadi. Butun overlay live bo'lsa
		     skrinrider har o'zgarishda ro'yxatni boshidan o'qib chiqardi. -->
		<p class="sr-only" aria-live="polite">{LOADING_STEPS[loadingStep] ?? ''}</p>
	</div>
{/if}
