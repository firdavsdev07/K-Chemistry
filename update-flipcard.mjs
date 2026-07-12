import fs from 'fs';

// Update FlipCard.svelte
let flipCard = fs.readFileSync('src/lib/components/FlipCard.svelte', 'utf8');

// Replace min-h-[300px] with aspect-[3/4] max-w-[340px]
flipCard = flipCard.replace('h-full min-h-[300px]', 'aspect-[3/4] max-w-[340px] mx-auto');

fs.writeFileSync('src/lib/components/FlipCard.svelte', flipCard);

// Update +page.svelte layout
let page = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

// Change grid columns and remove col-span-2 from first card
page = page.replace('<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">', '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">');
page = page.replace('<div class="col-span-1 sm:col-span-2">\n\						<FlipCard', '<div class="w-full">\n\						<FlipCard');
page = page.replace('<div class="col-span-1 sm:col-span-2 bg-gradient-to-b', '<div class="col-span-1 sm:col-span-2 lg:col-span-3 bg-gradient-to-b');

fs.writeFileSync('src/routes/result/[id]/+page.svelte', page);
console.log('Updated FlipCard size and layout');
