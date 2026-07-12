import fs from 'fs';

let page = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

// 1. Remove the "Match Score & Bio Header" block
const headerStart = '<!-- Match Score & Bio Header -->';
const readingSectionStart = '<!-- The Reading Section -->';

if (page.includes(headerStart) && page.includes(readingSectionStart)) {
	const beforeHeader = page.split(headerStart)[0];
	const afterHeader = page.substring(page.indexOf(readingSectionStart));
	page = beforeHeader + afterHeader;
}

// 2. Change the layout of FlipCards
// Instead of grid, use flex column with big cards
page = page.replace('<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">', 
	'<div class="flex flex-col gap-16 items-center w-full pb-10">');

// We also need to fix the "Locked Premium Teaser" which has col-span-3
page = page.replace('<div class="col-span-1 sm:col-span-2 lg:col-span-3 bg-gradient-to-b', 
	'<div class="w-full max-w-[420px] bg-gradient-to-b');

fs.writeFileSync('src/routes/result/[id]/+page.svelte', page);

// 3. Update FlipCard.svelte to be larger and more premium
let flipCard = fs.readFileSync('src/lib/components/FlipCard.svelte', 'utf8');

// Increase max width
flipCard = flipCard.replace('max-w-[340px]', 'max-w-[420px]');
// Increase text sizes for the larger card
flipCard = flipCard.replace('text-[1.35rem]', 'text-[1.8rem]');
flipCard = flipCard.replace('text-[0.8rem]', 'text-[0.95rem] sm:text-[1.05rem]');
flipCard = flipCard.replace('px-2 py-4', 'px-4 py-6 sm:px-6 sm:py-8');

fs.writeFileSync('src/lib/components/FlipCard.svelte', flipCard);

console.log('Layout fixed');
