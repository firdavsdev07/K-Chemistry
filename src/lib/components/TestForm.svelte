<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Idol } from '$lib/stores/test';

	interface Props {
		idols: Idol[];
	}

	let { idols }: Props = $props();

	// Step control
	let currentStep = $state(1);

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		const idolId = params.get('idol');
		if (idolId) {
			const found = idols.find(id => id.id === idolId);
			if (found) {
				selectedIdol = found;
				// Skip to step 5 or let them start test with pre-selected
			}
		}
	});
	
	// Form inputs state
	let userName = $state('');
	let userMbti = $state('');
	let birthYear = $state('');
	let birthMonth = $state('');
	let birthDay = $state('');
	let userVibeDescription = $state('');

	const mbtiList = [
		'INTJ', 'INTP', 'ENTJ', 'ENTP',
		'INFJ', 'INFP', 'ENFJ', 'ENFP',
		'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
		'ISTP', 'ISFP', 'ESTP', 'ESFP'
	];
	
	// Step 2: Hobbies (allow multi-select, custom SVGs for theme coherence)
	const hobbiesList = [
		{ 
			name: 'Music', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-purple-400"><path stroke-linecap="round" stroke-linejoin="round" d="M9 9l10.5-3m0 0v11.25m0-11.25L9 9m10.5-3v11.25M9 9v11.25m0 0A3.375 3.375 0 115.625 18 3.375 3.375 0 019 20.25zM19.5 16.5A3.375 3.375 0 116.125 13.5 3.375 3.375 0 0119.5 16.5z" /></svg>` 
		},
		{ 
			name: 'Dancing', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-pink-400"><path stroke-linecap="round" stroke-linejoin="round" d="M15.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2s-2 .9-2 2s.9 2 2 2zM7.5 12.5l3-3l3 3.5l4.5-4.5M10.5 9.5v8.5m0 0l-3 4m3-4l3.5 4M4.5 15.5c-1 0-1.5.5-1.5 1s.5 1 1.5 1h15c1 0 1.5-.5 1.5-1s-.5-1-1.5-1H4.5z" /></svg>` 
		},
		{ 
			name: 'Reading', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-blue-400"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg>` 
		},
		{ 
			name: 'Travel', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-teal-400"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>` 
		},
		{ 
			name: 'Gaming', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-red-400"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12h-6m6 0a3 3 0 11-6 0m6 0v-3.5a3.375 3.375 0 00-3.375-3.375h-1.5A3.375 3.375 0 008.25 8.5V12m0 0v3.5m0 0A3.375 3.375 0 0011.625 19h1.5A3.375 3.375 0 0016.5 15.5V12m-6 3.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm0-7a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm7.5 7a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm0-7a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /></svg>` 
		},
		{ 
			name: 'Sports', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-yellow-400"><path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" /><path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" /></svg>` 
		},
		{ 
			name: 'Art', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-indigo-400"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122l9.39-9.39m-9.39 9.39l-3.11-3.11m3.11 3.11h-3.11l-2.22 2.22a.9.9 0 00.636 1.537h10.414a.9.9 0 00.636-1.537l-2.22-2.22m-4.53 0V13.01m7.41-7.41a2.222 2.222 0 10-3.142-3.142L6 13.01v3.11h3.11l10.428-10.428z" /></svg>` 
		},
		{ 
			name: 'Cooking', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-orange-400"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v3M9 5v2M15 5v2M4 11h16a1 1 0 011 1v4a7 7 0 01-14 0v-4a1 1 0 011-1zM2 11h20" /></svg>` 
		},
		{ 
			name: 'Fashion', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-rose-400"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4a3 3 0 00-3 3c0 1.2.7 2.2 1.7 2.7L2.5 17.2A1 1 0 003.3 19h17.4a1 1 0 00.8-1.8l-8.2-7.5c1-.5 1.7-1.5 1.7-2.7a3 3 0 00-3-3z" /></svg>` 
		},
		{ 
			name: 'Photography', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-emerald-400"><path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" /><circle cx="12" cy="13.5" r="3" stroke-linecap="round" stroke-linejoin="round" /></svg>` 
		}
	];
	let selectedHobbies = $state<string[]>([]);
	
	// Step 3: Dislikes (allow multi-select, custom SVGs)
	const dislikesList = [
		{ 
			name: 'Crowds', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-red-400"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.109A11.386 11.386 0 0110.089 20c-2.257 0-4.37-.652-6.152-1.777M14.214 16.058A3.9 3.9 0 0012 15c-1.007 0-1.925.38-2.618 1.002M12 10a3 3 0 100-6 3 3 0 000 6zm7.25 1.5a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" /></svg>` 
		},
		{ 
			name: 'Liars', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-orange-400"><path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75s-.375-.336-.375-.75s.168-.75.375-.75s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75s.168-.75.375-.75s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" /><path d="M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" /></svg>` 
		},
		{ 
			name: 'Early Mornings', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-yellow-500"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m11.314 11.314l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" /><line x1="4" y1="4" x2="20" y2="20" stroke="currentColor" stroke-width="2"/></svg>` 
		},
		{ 
			name: 'Spicy Food', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-red-500"><path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" /></svg>` 
		},
		{ 
			name: 'Silence', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-blue-300"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6L4.5 9H1.5v6h3l4.5 3.75V5.25z" /></svg>` 
		},
		{ 
			name: 'Messiness', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-purple-400"><path stroke-linecap="round" stroke-linejoin="round" d="M12 14c2-2 4-2 4-4s-2-4-4-4s-4 2-4 4s2 4 4 4zm0 0c-2 2-4 2-4 4s2 4 4 4s4-2 4-4s-2-4-4-4z" /><path stroke-linecap="round" stroke-linejoin="round" d="M4 4c2 2 4 0 6 2M20 20c-2-2-4 0-6-2" /></svg>` 
		},
		{ 
			name: 'Small Talk', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-amber-400"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 8.511c.083.293.125.6.125.912 0 2.21-2.687 4-6 4a6.967 6.967 0 01-1.245-.113L10.5 15.5l-.25-2.75C7.57 12.35 6 10.45 6 8.25c0-3.314 3.582-6 8-6s8 2.686 8 6z" /><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 14.25c-4.142 0-7.5 2.015-7.5 4.5 0 1.223.97 2.33 2.545 3.038L2.25 24.5l3.25-1.5c.62.13 1.272.2 1.942.2 4.142 0 7.5-2.015 7.5-4.5s-3.358-4.5-7.5-4.5z" /></svg>` 
		},
		{ 
			name: 'Rain', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-cyan-400"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" /><path stroke-linecap="round" stroke-linejoin="round" d="M8 20l-1 2M12 20l-1 2M16 20l-1 2" /></svg>` 
		},
		{ 
			name: 'Rude People', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-rose-500"><path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75s-.375-.336-.375-.75s.168-.75.375-.75s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75s.168-.75.375-.75s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" /><line x1="8" y1="15" x2="16" y2="15" stroke="currentColor" stroke-width="2"/></svg>` 
		},
		{ 
			name: 'Cold Weather', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-8 h-8 text-sky-200"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v18M3 12h18m-3-6L6 18M6 6l12 12M12 3l3 3M12 3L9 6M12 21l3-3m-3 3l-3-3M3 12l3 3m-3-3l3-3M21 12l-3 3m3-3l-3-3" /></svg>` 
		}
	];
	let selectedDislikes = $state<string[]>([]);
	
	// Step 4: Favorites (neon colored spheres & line art animal tarot cards)
	const colorsList = [
		{ name: 'Red', hex: '#ef4444' },
		{ name: 'Blue', hex: '#3b82f6' },
		{ name: 'Purple', hex: '#8b5cf6' },
		{ name: 'Pink', hex: '#ec4899' },
		{ name: 'Black', hex: '#1e293b' },
		{ name: 'Green', hex: '#10b981' },
		{ name: 'White', hex: '#ffffff' },
		{ name: 'Orange', hex: '#f97316' }
	];
	const animalsList = [
		{ 
			name: 'Cat', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-amber-300"><path stroke-linecap="round" stroke-linejoin="round" d="M12 19c-4.4 0-8-3.6-8-8c0-3.3 2-6.2 5-7.4L9 2l3 2l3-2l0 1.6c3 1.2 5 4.1 5 7.4c0 4.4-3.6 8-8 8zm-3-8c.6 0 1-.4 1-1s-.4-1-1-1s-1 .4-1 1s.4 1 1 1zm6 0c.6 0 1-.4 1-1s-.4-1-1-1s-1 .4-1 1s.4 1 1 1z" /></svg>` 
		},
		{ 
			name: 'Dog', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-orange-300"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21c4.4 0 8-3.6 8-8c0-2.2-.9-4.2-2.3-5.7L19 3l-4 3c-1-.5-2.1-.8-3-8c-.9 0-2 .3-3 .8L5 3l1.3 4.3C4.9 8.8 4 10.8 4 13c0 4.4 3.6 8 8 8zm0-6c-1 0-2-.5-2-1.5s1-1.5 2-1.5s2 .5 2 1.5s-1 1.5-2 1.5z" /></svg>` 
		},
		{ 
			name: 'Rabbit', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-pink-300"><path stroke-linecap="round" stroke-linejoin="round" d="M9 20c-3 0-5-2-5-5c0-1.8 1-3.5 2.5-4.3L6 2h2v6c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V2h2v8.7c1.5.8 2.5 2.5 2.5 4.3c0 3-2 5-5 5H9z" /></svg>` 
		},
		{ 
			name: 'Fox', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-orange-400"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21c-4.5 0-8-3.5-8-8c0-2.8.8-3.8 2-5.2L4 3l5 3c.9-.5 1.9-.8 3-.8s2.1.3 3 .8l5-3l-2 4.8c1.2 1.4 2 3.2 2 5.2c0 4.5-3.5 8-8 8zm-2-8l2 2l2-2" /></svg>` 
		},
		{ 
			name: 'Panda', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-slate-300"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21c4.5 0 8-3.5 8-8c0-4.5-3.5-8-8-8s-8 3.5-8 8c0 4.5 3.5 8 8 8zm-4.5-16a2.5 2.5 0 110-5 2.5 2.5 0 010 5zm9 0a2.5 2.5 0 110-5 2.5 2.5 0 010 5zm-6.75 10c0-1 .8-1.75 1.75-1.75s1.75.75 1.75 1.75s-.8 1.75-1.75 1.75s-1.75-.75-1.75-1.75z" /></svg>` 
		},
		{ 
			name: 'Bear', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-amber-400"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21c4.5 0 8-3.5 8-8c0-4.5-3.5-8-8-8s-8 3.5-8 8c0 4.5 3.5 8 8 8zm-4.5-16a2.5 2.5 0 110-5 2.5 2.5 0 010 5zm9 0a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" /><circle cx="10.5" cy="13.5" r="1.5" fill="currentColor"/></svg>` 
		},
		{ 
			name: 'Koala', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-slate-400"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21c4.5 0 8-3.5 8-8c0-4.5-3.5-8-8-8s-8 3.5-8 8c0 4.5 3.5 8 8 8zm-6.5-14a3 3 0 110-6 3 3 0 010 6zm13 0a3 3 0 110-6 3 3 0 010 6z" /></svg>` 
		},
		{ 
			name: 'Lion', 
			svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-6 h-6 text-yellow-500"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21c4.97 0 9-4.03 9-9s-4.03-9-9-9s-9 4.03-9 9s4.03 9 9 9zM12 6a3 3 0 110 6 3 3 0 010-6zm0 9c2.5 0 4.5-1.5 4.5-3s-2-3-4.5-3s-4.5 1.5-4.5 3s2 3 4.5 3z" /></svg>` 
		}
	];
	let selectedColor = $state('');
	let selectedAnimal = $state('');

	// Step 5: Bias select
	let selectedIdol = $state<Idol | null>(null);
	let searchQuery = $state('');
	let isDropdownOpen = $state(false);

	let loading = $state(false);
	let error = $state('');

	// Dynamic Years list up to current year
	const currentYear = new Date().getFullYear();
	const years = Array.from({ length: 50 }, (_, i) => (currentYear - i).toString());
	
	// Months list
	const months = [
		{ value: '01', label: 'January' },
		{ value: '02', label: 'February' },
		{ value: '03', label: 'March' },
		{ value: '04', label: 'April' },
		{ value: '05', label: 'May' },
		{ value: '06', label: 'June' },
		{ value: '07', label: 'July' },
		{ value: '08', label: 'August' },
		{ value: '09', label: 'September' },
		{ value: '10', label: 'October' },
		{ value: '11', label: 'November' },
		{ value: '12', label: 'December' }
	];

	// Days list (01 to 31)
	const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));

	const searchResults = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (q.length === 0) return idols.slice(0, 10);
		return idols
			.filter(
				(idol) =>
					idol.name.toLowerCase().includes(q) ||
					(idol.group_name?.toLowerCase() || '').includes(q)
			)
			.slice(0, 8);
	});

	function toggleHobby(hobby: string) {
		error = '';
		if (selectedHobbies.includes(hobby)) {
			selectedHobbies = selectedHobbies.filter((h) => h !== hobby);
		} else {
			if (selectedHobbies.length < 4) {
				selectedHobbies = [...selectedHobbies, hobby];
			} else {
				error = 'Select up to 4 hobbies';
			}
		}
	}

	function toggleDislike(dislike: string) {
		error = '';
		if (selectedDislikes.includes(dislike)) {
			selectedDislikes = selectedDislikes.filter((d) => d !== dislike);
		} else {
			if (selectedDislikes.length < 4) {
				selectedDislikes = [...selectedDislikes, dislike];
			} else {
				error = 'Select up to 4 dislikes';
			}
		}
	}

	function selectIdol(idol: Idol) {
		selectedIdol = idol;
		searchQuery = idol.name;
		isDropdownOpen = false;
		error = '';
	}

	function getHighestAllowedStep(): number {
		if (!userName.trim() || !birthYear || !birthMonth || !birthDay) return 1;
		if (selectedHobbies.length === 0) return 2;
		if (selectedDislikes.length === 0) return 3;
		if (!selectedColor || !selectedAnimal) return 4;
		return 5;
	}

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

			if (res.status === 429) {
				const data = await res.json().catch(() => ({}));
				error = (data as { message?: string }).message ?? 'Too many tests. Please wait a while.';
				loading = false;
				return;
			}

			if (!res.ok) throw new Error('Analysis failed');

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
					<!-- ─── STEP 1: IDENTITY & VIBE ─── -->
					{#if currentStep === 1}
						<div class="space-y-6">
							<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
								<div class="md:col-span-2 space-y-2">
									<label for="name" class="block text-xs font-bold uppercase tracking-wider text-white/50 ml-1">What is your earthly name?</label>
									<input
										id="name"
										type="text"
										bind:value={userName}
										placeholder="Type your name..."
										class="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
									/>
								</div>
								
								<div class="space-y-2">
									<label for="mbti" class="block text-xs font-bold uppercase tracking-wider text-white/50 ml-1">Your MBTI (Optional)</label>
									<div class="relative">
										<select
											id="mbti"
											bind:value={userMbti}
											class="w-full h-12 px-4 bg-[#0c0c12] border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
										>
											<option value="" class="bg-[#0c0c12] text-white/30">Skip / Unknown</option>
											{#each mbtiList as m}
												<option value={m} class="bg-[#0c0c12] text-white">{m}</option>
											{/each}
										</select>
										<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-white/40">
											<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
										</div>
									</div>
								</div>
							</div>

							<div class="space-y-2">
								<span class="block text-xs font-bold uppercase tracking-wider text-white/50 ml-1">When did your stars align? (Birth Date)</span>
								<div class="grid grid-cols-3 gap-3">
									<div class="relative">
										<select
											id="birth-year"
											bind:value={birthYear}
											class="w-full h-12 px-3 bg-[#0c0c12] border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
										>
											<option value="" class="bg-[#0c0c12] text-white/30">Year</option>
											{#each years as yr}
												<option value={yr} class="bg-[#0c0c12] text-white">{yr}</option>
											{/each}
										</select>
										<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-white/40">
											<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
										</div>
									</div>

									<div class="relative">
										<select
											id="birth-month"
											bind:value={birthMonth}
											class="w-full h-12 px-3 bg-[#0c0c12] border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
										>
											<option value="" class="bg-[#0c0c12] text-white/30">Month</option>
											{#each months as m}
												<option value={m.value} class="bg-[#0c0c12] text-white">{m.label}</option>
											{/each}
										</select>
										<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-white/40">
											<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
										</div>
									</div>

									<div class="relative">
										<select
											id="birth-day"
											bind:value={birthDay}
											class="w-full h-12 px-3 bg-[#0c0c12] border border-white/10 rounded-xl text-sm font-medium text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer appearance-none"
										>
											<option value="" class="bg-[#0c0c12] text-white/30">Day</option>
											{#each days as d}
												<option value={d} class="bg-[#0c0c12] text-white">{d}</option>
											{/each}
										</select>
										<div class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-white/40">
											<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
										</div>
									</div>
								</div>
							</div>

							<div class="space-y-2">
								<label for="vibe" class="block text-xs font-bold uppercase tracking-wider text-white/50 ml-1">Describe your inner vibe (Optional)</label>
								<textarea
									id="vibe"
									bind:value={userVibeDescription}
									placeholder="E.g. 'I enjoy warm tea, quiet bookstores, vinyl records, and rainy Sunday afternoons. I value honesty and simple quiet talks'."
									class="w-full h-28 p-4 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all resize-none leading-relaxed"
								></textarea>
							</div>
						</div>
					{/if}

					<!-- ─── STEP 2: RESONANCE (PASSIONS) ─── -->
					{#if currentStep === 2}
						<div class="space-y-4">
							<div class="border-b border-white/5 pb-2 mb-4">
								<span class="block text-xs font-bold uppercase tracking-wider text-purple-400">Select Your Passions</span>
								<p class="text-[10px] text-white/40 mt-0.5">Select 1 to 4 elements that resonate with your spirit. Choose what really makes you tick.</p>
							</div>

							<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
								{#each hobbiesList as hobby}
									{@const selected = selectedHobbies.includes(hobby.name)}
									<button
										type="button"
										onclick={() => toggleHobby(hobby.name)}
										class="relative h-24 rounded-xl bg-white/[0.01] hover:bg-white/[0.03] border transition-all duration-300 cursor-pointer select-none flex flex-col items-center justify-center p-3 gap-2 group {selected ? 'border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.2)] bg-purple-950/10' : 'border-white/10 hover:border-white/20'}"
									>
										{#if selected}
											<div class="absolute inset-0 rounded-xl bg-purple-500/5 blur-sm"></div>
										{/if}
										
										<div class="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-0.5">
											{@html hobby.svg}
										</div>

										<span class="text-[9px] font-bold text-white/50 tracking-widest uppercase group-hover:text-white transition-colors">{hobby.name}</span>
										
										{#if selected}
											<span class="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-purple-500 text-white text-[8px] flex items-center justify-center font-bold">✓</span>
										{/if}
									</button>
								{/each}
							</div>
						</div>
					{/if}

					<!-- ─── STEP 3: AVERSION (DISLIKES) ─── -->
					{#if currentStep === 3}
						<div class="space-y-4">
							<div class="border-b border-white/5 pb-2 mb-4">
								<span class="block text-xs font-bold uppercase tracking-wider text-pink-400">Select Your Aversions</span>
								<p class="text-[10px] text-white/40 mt-0.5">Select 1 to 4 factors that instantly drain your cosmic energy. Be honest!</p>
							</div>

							<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
								{#each dislikesList as dislike}
									{@const selected = selectedDislikes.includes(dislike.name)}
									<button
										type="button"
										onclick={() => toggleDislike(dislike.name)}
										class="relative h-24 rounded-xl bg-white/[0.01] hover:bg-white/[0.03] border transition-all duration-300 cursor-pointer select-none flex flex-col items-center justify-center p-3 gap-2 group {selected ? 'border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.2)] bg-pink-950/10' : 'border-white/10 hover:border-white/20'}"
									>
										{#if selected}
											<div class="absolute inset-0 rounded-xl bg-pink-500/5 blur-sm"></div>
										{/if}

										<div class="transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-0.5">
											{@html dislike.svg}
										</div>

										<span class="text-[9px] font-bold text-white/50 tracking-widest uppercase group-hover:text-white transition-colors">{dislike.name}</span>
										
										{#if selected}
											<span class="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-pink-500 text-white text-[8px] flex items-center justify-center font-bold">✕</span>
										{/if}
									</button>
								{/each}
							</div>
						</div>
					{/if}

					<!-- ─── STEP 4: ESSENCE (FAVORITES) ─── -->
					{#if currentStep === 4}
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
					{/if}

					<!-- ─── STEP 5: DESTINY (SELECT BIAS) ─── -->
					{#if currentStep === 5}
						<div class="space-y-6">
							<div class="border-b border-white/5 pb-2 mb-4">
								<span class="block text-xs font-bold uppercase tracking-wider text-purple-400">Search Your Bias</span>
								<p class="text-[10px] text-white/40 mt-0.5">Select the K-Pop idol you want to calculate your final chemistry with.</p>
							</div>

							<div class="relative group max-w-xl">
								<div class="absolute inset-y-0 left-4 flex items-center pointer-events-none text-white/30 group-focus-within:text-purple-400 transition-colors">
									<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
									</svg>
								</div>
								<input
									id="bias"
									type="text"
									bind:value={searchQuery}
									onfocus={() => (isDropdownOpen = true)}
									placeholder="Search bias name or group..."
									class="w-full h-12 pl-12 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
								/>
								<div class="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-purple-500 to-pink-500 w-0 group-focus-within:w-full transition-all duration-300"></div>

								{#if isDropdownOpen && searchResults.length > 0}
									<div class="fixed inset-0 z-40" onclick={() => (isDropdownOpen = false)} role="presentation"></div>
									
									<div class="absolute top-full left-0 right-0 mt-2 bg-[#0d0d12]/95 backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 max-h-52 overflow-y-auto">
										{#each searchResults as idol}
											<button 
												type="button"
												class="cursor-pointer w-full text-left px-4 py-3.5 hover:bg-white/5 flex items-center justify-between group transition-colors border-b border-white/5 last:border-0"
												onclick={() => selectIdol(idol)}
											>
												<div>
													<p class="text-white text-sm font-semibold group-hover:text-purple-300 transition-colors">{idol.name}</p>
													{#if idol.group_name}
														<p class="text-white/40 text-[10px] mt-0.5">{idol.group_name}</p>
													{/if}
												</div>
												<div class="w-3.5 h-3.5 rounded-full opacity-60 group-hover:opacity-100 transition-all border border-white/25 shadow-sm" style="background: {idol.color}; box-shadow: 0 0 10px {idol.color}88"></div>
											</button>
										{/each}
									</div>
								{/if}
							</div>

							<!-- Visual Selected Idol Card -->
							{#if selectedIdol}
								<div class="w-full max-w-[280px] mt-6 relative">
									<!-- Glowing backdrop -->
									<div class="absolute -inset-2 rounded-2xl opacity-20 blur-lg pointer-events-none transition-all duration-500 animate-pulse" style="background-color: {selectedIdol.color}"></div>
									
									<div class="relative rounded-2xl bg-gradient-to-b from-[#111119] via-[#08080c] to-[#040406] border border-white/10 p-5 overflow-hidden shadow-2xl">
										<!-- Top banner -->
										<div class="flex justify-between items-center mb-4">
											<span class="text-[8px] uppercase font-bold tracking-widest text-purple-400/80">Destiny Aligned</span>
											<div class="w-3.5 h-3.5 rounded-full border border-white/20 shadow-md" style="background-color: {selectedIdol.color}; box-shadow: 0 0 10px {selectedIdol.color}"></div>
										</div>

										<!-- Icon background backdrop -->
										<div class="absolute -top-8 -right-8 w-32 h-32 opacity-[0.03] pointer-events-none" style="color: {selectedIdol.color}">
											<svg viewBox="0 0 100 100" fill="currentColor">
												<polygon points="50,6 93,29 93,71 50,94 7,71 7,29"/>
											</svg>
										</div>

										<div class="text-center py-2 relative z-10">
											<!-- Zodiac & MBTI Badges -->
											<div class="flex justify-center gap-2 mb-3">
												<span class="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-bold text-white/50 uppercase tracking-widest">{selectedIdol.mbti || '????'}</span>
												<span class="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-bold text-white/50 uppercase tracking-widest">{selectedIdol.zodiac || 'Astral'}</span>
											</div>

											<h3 class="text-2xl font-bold font-serif text-white tracking-wide">{selectedIdol.name}</h3>
											{#if selectedIdol.group_name}
												<p class="text-[10px] text-white/40 font-semibold uppercase tracking-wider mt-0.5">{selectedIdol.group_name}</p>
											{/if}

											<!-- Keywords/Vibe tags -->
											{#if selectedIdol.keywords && selectedIdol.keywords.length > 0}
												<div class="flex flex-wrap justify-center gap-1 mt-4">
													{#each selectedIdol.keywords as kw}
														<span class="px-2 py-0.5 rounded bg-purple-950/20 border border-purple-500/10 text-[8.5px] font-semibold text-purple-300 lowercase">#{kw}</span>
													{/each}
												</div>
											{/if}
										</div>

										<!-- Decorative divider -->
										<div class="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-3"></div>

										<div class="text-center text-[9px] text-white/20 italic tracking-wider">
											Click below to calculate compatibility coordinates...
										</div>
									</div>
								</div>
							{/if}
						</div>
					{/if}
				</div>
			{/key}
		</div>

		<!-- Navigation Controls -->
		<div class="flex items-center gap-4 pt-5 mt-6 border-t border-white/5 max-w-xl">
			{#if currentStep > 1}
				<button 
					type="button"
					onclick={prevStep}
					class="cursor-pointer w-1/3 h-12 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/10 active:scale-[0.98] uppercase tracking-wider font-sans"
				>
					Back
				</button>
			{/if}
			
			{#if currentStep < 5}
				<button 
					type="button"
					onclick={nextStep}
					class="cursor-pointer flex-1 h-12 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98] shadow-[0_2px_10px_rgba(168,85,247,0.15)] uppercase tracking-wider font-sans"
				>
					Next
				</button>
			{/if}
			
			{#if currentStep === 5}
				<button 
					type="button"
					onclick={submitTest}
					disabled={loading || !selectedIdol}
					class="cursor-pointer flex-1 h-12 rounded-xl text-white font-bold text-xs flex justify-center items-center gap-2 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.98] shadow-[0_0_20px_rgba(168,85,247,0.3)] uppercase tracking-wider font-sans"
					style="background: linear-gradient(135deg, #7c3aed, #ec4899);"
				>
					{#if loading}
						<span class="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
						Analyzing Stars...
					{:else}
						<span>Reveal Chemistry</span>
						<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
					{/if}
				</button>
			{/if}
		</div>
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
					<!-- Dynamic Astrolabe / Zodiac alignment -->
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
					<!-- Passion Constellation -->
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
					<!-- Aversion Energy Vortex -->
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
					<!-- Colorful Nebula essence -->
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
					<!-- Destiny Alignment -->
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
