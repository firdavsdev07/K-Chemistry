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
	let error = $state('');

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
			<div class="mb-10">
				<div class="flex items-end gap-3 mb-4">
					<span class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 font-mono tracking-tight leading-none">0{currentStep}</span>
					<span class="text-white/20 text-sm font-semibold tracking-widest pb-0.5 font-mono">/ 05</span>
					<span class="h-4 w-px bg-white/10 mx-1 pb-0.5"></span>
					<span class="text-white font-serif text-lg font-bold tracking-wide leading-none">{['Identity Alignment', 'Resonant Passions', 'Stellar Aversions', 'Aesthetic Essence', 'Final Destiny'][currentStep - 1]}</span>
				</div>
				<!-- Progress bar -->
				<div class="w-full h-1 bg-white/5 rounded-full overflow-hidden relative">
					<div class="h-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 transition-all duration-500 rounded-full" style="width: {(currentStep / 5) * 100}%"></div>
					<!-- Glowing dot at progress end -->
					<div class="absolute top-0 w-2 h-2 rounded-full bg-pink-400 blur-[2px] transition-all duration-500" style="left: calc({(currentStep / 5) * 100}% - 4px)"></div>
				</div>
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
								<div class="border-b border-white/5 pb-2 mb-4">
									<span class="block text-xs font-bold uppercase tracking-wider text-purple-400">Aesthetic Tone</span>
									<p class="text-[10px] text-white/40 mt-0.5">Select the nebula sphere that aligns with your current vibrational frequency.</p>
								</div>

								<div class="grid grid-cols-4 sm:grid-cols-8 gap-4 justify-items-center">
									{#each colorsList as color}
										{@const selected = selectedColor === color.name}
										<button 
											type="button"
											onclick={() => (selectedColor = color.name)}
											class="w-10 h-10 rounded-full cursor-pointer transition-all duration-300 relative flex items-center justify-center hover:scale-110 border"
											style="background: radial-gradient(circle at 35% 35%, {color.hex} 0%, #000 120%); border-color: {selected ? '#ffffff' : 'rgba(255,255,255,0.1)'}; box-shadow: {selected ? `0 0 15px ${color.hex}` : `0 2px 5px rgba(0,0,0,0.5)`}"
											title={color.name}
										>
											{#if selected}
												<span class="text-[10px] font-black" style="color: {color.name === 'White' ? '#000000' : '#ffffff'}; text-shadow: 0 0 5px rgba(255,255,255,0.5)">✓</span>
											{/if}
										</button>
									{/each}
								</div>
							</div>

							<!-- Animal Selection -->
							<div>
								<div class="border-b border-white/5 pb-2 mb-4">
									<span class="block text-xs font-bold uppercase tracking-wider text-pink-400">Spirit Animal</span>
									<p class="text-[10px] text-white/40 mt-0.5">Which cosmic archetype mirrors your true instinct?</p>
								</div>

								<div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
									{#each animalsList as animal}
										{@const selected = selectedAnimal === animal.name}
										<button
											type="button"
											onclick={() => (selectedAnimal = animal.name)}
											class="relative h-22 rounded-xl bg-gradient-to-b from-[#111119] to-[#08080c] border transition-all duration-300 cursor-pointer select-none flex flex-col items-center justify-center p-2.5 gap-1.5 group {selected ? 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.2)] scale-[1.02]' : 'border-white/10 hover:border-white/20 hover:scale-[1.01]'}"
										>
											{#if selected}
												<div class="absolute inset-0.5 border border-amber-500/20 rounded-lg pointer-events-none"></div>
											{/if}
											
											<div class="transition-transform duration-300 group-hover:scale-110">
												{@html animal.svg}
											</div>
											
											<span class="text-[8px] font-bold text-white/50 uppercase tracking-widest group-hover:text-white transition-colors">{animal.name}</span>
											
											{#if selected}
												<span class="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-amber-500 text-black text-[8px] flex items-center justify-center font-bold">✓</span>
											{/if}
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
				<div class="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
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
						<p class="text-[11px] text-white/40 leading-relaxed">Enter your name and birth coordinate details to calculate your cosmic position in the K-Pop constellation.</p>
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
						<p class="text-[11px] text-white/40 leading-relaxed">Select your core passions. Every hobby represents an active energy node, forming your unique resonance constellation.</p>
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
						<p class="text-[11px] text-white/40 leading-relaxed">Choose what drains you. The stars evaluate which dissonant frequencies must be averted to protect your compatibility orbit.</p>
					</div>

				{:else if currentStep === 4}
					{@const activeColorHex = colorsList.find(c => c.name === selectedColor)?.hex ?? 'rgba(168,85,247,0.8)'}
					<div class="relative w-40 h-40 flex items-center justify-center">
						<div class="absolute w-28 h-28 rounded-full blur-[30px] opacity-35 transition-all duration-700 animate-pulse" style="background-color: {activeColorHex}"></div>
						<svg class="w-full h-full text-white/5 animate-spin" style="animation-duration: 20s" viewBox="0 0 100 100">
							<circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" stroke-width="0.5"/>
							<circle cx="50" cy="50" r="26" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 10"/>
						</svg>
						<div class="absolute text-white/40 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] animate-bounce" style="animation-duration: 4s">
							{#if selectedAnimal}
								{@html animalsList.find(a => a.name === selectedAnimal)?.svg}
							{:else}
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21c-4.97 0-9-4.03-9-9s4.03-9 9-9s9 4.03 9 9s-4.03 9-9 9z"/></svg>
							{/if}
						</div>
					</div>
					<div>
						<h4 class="font-serif text-base text-amber-300 font-bold mb-1.5">Essence Signature</h4>
						<p class="text-[11px] text-white/40 leading-relaxed">Select your tone and spirit guide. Your color aesthetic and animal archetype represent the raw frequency of your soul.</p>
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
						<p class="text-[11px] text-white/40 leading-relaxed">Choose your target bias. The cosmos will fuse both astral signatures and reveal the exact compatibility coordinate of your union.</p>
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
		class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050507]/92 backdrop-blur-md px-6"
		role="status"
		aria-live="polite"
	>
		<div class="relative w-24 h-24 mb-8">
			<div class="absolute inset-0 rounded-full border border-white/10"></div>
			<div
				class="absolute inset-0 rounded-full border-2 border-transparent animate-spin"
				style="border-top-color: {selectedIdol?.color ?? '#ec4899'}; animation-duration: 1.2s"
			></div>
			<div
				class="absolute inset-0 flex items-center justify-center text-2xl"
				style="color: {selectedIdol?.color ?? '#ec4899'}"
			>
				✦
			</div>
		</div>

		<h3 class="font-serif text-xl text-white font-bold mb-2 text-center">Analyzing the stars…</h3>
		<p class="text-xs text-white/40 text-center max-w-xs leading-relaxed">
			Aligning your chart with {selectedIdol?.name ?? 'your bias'}. This usually takes 10–20 seconds —
			please don't close this page.
		</p>
	</div>
{/if}
