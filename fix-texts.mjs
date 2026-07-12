import fs from 'fs';

let content = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

// 1. Translations
content = content.replace('Rasmingizni yuklang — AI ikkalangizning yuzi birga tushgan 4 xil uslubdagi Duo karta yasaydi', 'Upload your photo — AI will generate 4 unique Duo cards featuring both of your faces together');
content = content.replace('>Rasm yuklangan<', '>Photo uploaded<');
content = content.replace('>Almashtirish<', '>Replace<');
content = content.replace(">O'chirish<", ">Remove<");
content = content.replace(/'⏳ Generatsiya...' : cardsGenerated \? '🔄 Qayta Generatsiya' : '✦ 4 ta AI Card Yaratish'/g, `generatingCards ? (
									'<span class="flex items-center gap-2"><svg class="animate-spin -ml-1 mr-1 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating...</span>'
								) : cardsGenerated ? (
									'<span class="flex items-center gap-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 22v-6h6"/></svg> Regenerate</span>'
								) : '✦ Generate 4 AI Cards'`);
content = content.replace(/\{uploading \? 'Yuklanmoqda\.\.\.' : '📷 Rasm Yuklash'\}/g, 
	`{uploading ? 'Uploading...' : 'Upload Photo'}`);
content = content.replace(/'Yuklanmoqda\.\.\.' : '📷 Rasm Yuklash'/g, `'Uploading...' : 'Upload Photo'`);
// Fix the icon for photo upload inside the button manually next
content = content.replace(/\{uploading \? 'Uploading\.\.\.' : 'Upload Photo'\}/g, 
	`{#if uploading}
									<span class="flex items-center gap-2"><svg class="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Uploading...</span>
								{:else}
									<span class="flex items-center gap-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> Upload Photo</span>
								{/if}`);

content = content.replace('>AI Card Generatorni Ochish<', '>Unlock AI Card Generator<');
content = content.replace('Rasmingizni yuklang va AI {stageName} bilan 2 ta yuzi bor va 3 ta yulduzli kartalar generatsiya qilsin.', 'Upload your photo and let AI generate 2-face and 3-star cards with {stageName}.');
content = content.replace(">Premium ga O'tish<", '>Upgrade to Premium<');
content = content.replace('>Avval rasmingizni yuklang<', '>Upload your photo first<');
content = content.replace('AI rasmingiz asosida {stageName} bilan chiroyli kartalar generatsiya qiladi', 'AI will generate beautiful cards with {stageName} based on your photo');
content = content.replace('🎨', '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>');
content = content.replace('AI kartalar generatsiya qilishga tayyor!', 'AI cards are ready to be generated!');
content = content.replace('Tugmani bosing — AI siz bilan {stageName}ning 4 xil uslubdagi Duo rasmini birga generatsiya qiladi.', 'Click the button — AI will generate 4 different styles of Duo photos of you and {stageName} together.');
content = content.replace(/'⏳ AI rasmlar generatsiya qilinmoqda\.\.\.' : '✦ 4 ta AI Card Yaratish'/g, `generatingCards ? (
							'<span class="flex items-center gap-2"><svg class="animate-spin -ml-1 mr-1 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating AI photos...</span>'
						) : '✦ Generate 4 AI Cards'`);
content = content.replace('>AI generatsiya...<', '>AI generating...<');
content = content.replace('>Xatolik yuz berdi<', '>An error occurred<');
content = content.replace('>Qayta urinish<', '>Retry<');
content = content.replace('>Yuklash<', '>Download<');
content = content.replace('>🔄<', '><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 22v-6h6"/></svg><');
content = content.replace(/'⏳ Generatsiya\.\.\.' : '🔄 Hammasini Qayta Generatsiya'/g, `generatingCards ? (
							'<span class="flex items-center gap-2"><svg class="animate-spin -ml-1 mr-1 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating...</span>'
						) : (
							'<span class="flex items-center gap-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 22v-6h6"/></svg> Regenerate All</span>'
						)`);

// 2. Add cursor-pointer
content = content.replace(/class="([^"]*)"/g, (match, classList) => {
	// check if the tag is button or a
	// actually we just do this on the element level
	return match;
});

// A better way for cursor pointer:
content = content.replace(/<button([^>]*)class="([^"]*)"/g, (match, prefix, classList) => {
	if (!classList.includes('cursor-pointer')) {
		return `<button${prefix}class="cursor-pointer ${classList}"`;
	}
	return match;
});

content = content.replace(/<a([^>]*)class="([^"]*)"/g, (match, prefix, classList) => {
	if (!classList.includes('cursor-pointer')) {
		return `<a${prefix}class="cursor-pointer ${classList}"`;
	}
	return match;
});

fs.writeFileSync('src/routes/result/[id]/+page.svelte', content);
console.log('done');
