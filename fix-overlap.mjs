import fs from 'fs';

let flipCard = fs.readFileSync('src/lib/components/FlipCard.svelte', 'utf8');
// Remove position: relative from .card
flipCard = flipCard.replace(/position: relative;\s*width: 100%;\s*height: 100%;/g, 'width: 100%;\n\t\theight: 100%;');

// Ensure absolute wins
flipCard = flipCard.replace('<div class="absolute inset-0 backface-hidden card seal">', '<div class="!absolute inset-0 backface-hidden card seal">');
flipCard = flipCard.replace('<div class="absolute inset-0 backface-hidden rotate-y-180 card seal">', '<div class="!absolute inset-0 backface-hidden rotate-y-180 card seal">');
// Change max-w-[420px] to max-w-[340px] and shrink-0 snap-center for carousel support
flipCard = flipCard.replace('max-w-[420px] mx-auto cursor-pointer aspect-[3/4]', 'w-[320px] sm:w-[340px] shrink-0 snap-center mx-auto cursor-pointer aspect-[3/4]');

fs.writeFileSync('src/lib/components/FlipCard.svelte', flipCard);


let page = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');
// change flex flex-col to horizontal carousel
page = page.replace('<div class="flex flex-col gap-16 items-center w-full pb-10">', '<div class="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-12 w-full custom-scrollbar items-center px-4" style="scroll-padding-left: 1rem;">');
page = page.replace('<div class="w-full">', '<div class="shrink-0">'); // For the first free insight wrapper
page = page.replace('<div class="w-full max-w-[420px] bg-gradient-to-b', '<div class="w-[320px] sm:w-[340px] shrink-0 snap-center bg-gradient-to-b'); // for the premium teaser

fs.writeFileSync('src/routes/result/[id]/+page.svelte', page);

console.log('Fixed overlap and changed to carousel');
