import fs from 'fs';

let content = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

// Fix button 1 (L477)
content = content.replace(/<button onclick=\{generateAllAICards\} disabled=\{generatingCards \|\| uploading\}([^>]+)>[\s\S]*?<\/button>/m, `<button onclick={generateAllAICards} disabled={generatingCards || uploading} class="cursor-pointer px-5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg active:scale-95">
								{#if generatingCards}
									<span class="flex items-center justify-center gap-2">
										<svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating...
									</span>
								{:else if cardsGenerated}
									<span class="flex items-center justify-center gap-2">
										<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 22v-6h6"/></svg> Regenerate
									</span>
								{:else}
									✦ Generate 4 AI Cards
								{/if}
							</button>`);

// Fix button 2 (L543)
content = content.replace(/<button onclick=\{generateAllAICards\} disabled=\{generatingCards\} class="cursor-pointer px-8 py-3 rounded-full bg-indigo-600([^>]+)>[\s\S]*?<\/button>/m, `<button onclick={generateAllAICards} disabled={generatingCards} class="cursor-pointer px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-all shadow-lg active:scale-95">
							{#if generatingCards}
								<span class="flex items-center justify-center gap-2">
									<svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating AI photos...
								</span>
							{:else}
								✦ Generate 4 AI Cards
							{/if}
						</button>`);

// Fix button 3 (L620)
content = content.replace(/<button onclick=\{generateAllAICards\} disabled=\{generatingCards\} class="cursor-pointer px-6 py-2.5 rounded-full bg-white\/5([^>]+)>[\s\S]*?<\/button>/m, `<button onclick={generateAllAICards} disabled={generatingCards} class="cursor-pointer px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white/70 transition-all">
							{#if generatingCards}
								<span class="flex items-center justify-center gap-2">
									<svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating...
								</span>
							{:else}
								<span class="flex items-center justify-center gap-2">
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 22v-6h6"/></svg> Regenerate All
								</span>
							{/if}
						</button>`);

// Also fix the upload photo button at L516! Oh wait, I see L508 button has 'Premium ga O'tish' but I previously replaced it? Let's check if it needs fixing.
content = content.replace("Premium ga O'tish", "Upgrade to Premium");

fs.writeFileSync('src/routes/result/[id]/+page.svelte', content);
console.log('buttons fixed');
