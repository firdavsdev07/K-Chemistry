import fs from 'fs';

let content = fs.readFileSync('src/routes/result/[id]/+page.svelte', 'utf8');

content = content.replace('<!-- Bottom Section: AI Generated Cards -->', 
`			</div>
		</div>

			<!-- Bottom Section: AI Generated Cards -->`);

fs.writeFileSync('src/routes/result/[id]/+page.svelte', content);
console.log('Fixed divs');
