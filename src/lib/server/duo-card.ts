import sharp from 'sharp';
import { seededStars } from '$lib/card/constellation';
import { radialBurstWedges } from '$lib/card/burst';
import { getScoreLabel } from '$lib/card/score-tiers';

export type CardStyle = 'seal' | 'photocard' | 'poster' | 'polaroid';
export type ArtStyle = 'classic' | 'anime' | 'chibi' | 'cyberpunk';

export interface DuoCardInput {
	userName: string;
	stageName: string;
	idolGroup: string;
	score: number;
	insight: string;
	color: string;
	colorRgb: string;
	userPhoto?: Buffer;
	style?: CardStyle;
	artStyle?: ArtStyle;
}

const WIDTH = 1080;
const HEIGHT = 1350;

function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
	const words = text.split(' ');
	const lines: string[] = [];
	let current = '';
	for (const word of words) {
		if ((current + ' ' + word).trim().length > maxChars) {
			if (current) lines.push(current.trim());
			current = word;
		} else {
			current = (current + ' ' + word).trim();
		}
	}
	if (current) lines.push(current.trim());
	return lines.slice(0, maxLines);
}

function buildSVG(input: DuoCardInput, hasPhoto: boolean): string {
	const { userName, stageName, idolGroup, score, insight, color, colorRgb, style = 'seal', artStyle = 'classic' } = input;
	const normStars = seededStars(stageName, 40);
	const stars = normStars.map((s) => ({
		x: s.x * WIDTH,
		y: s.y * (HEIGHT * 0.62),
		r: s.r * Math.min(WIDTH, HEIGHT) * 1.5,
		op: s.op
	}));
	const wedges = radialBurstWedges(36, {
		cx: WIDTH / 2,
		cy: 330,
		radius: Math.max(WIDTH, HEIGHT) * 0.85,
		innerRadius: 40,
		opacityA: 0.1,
		opacityB: 0.02
	});
	const scoreLabel = getScoreLabel(score).toUpperCase();
	const repeatedName = Array(6).fill(escapeXml(stageName.toUpperCase())).join('   ✦   ');
	const insightLines = wrapLines(insight, 42, 4);

	if (style === 'photocard') {
		return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg" font-family="Arial, sans-serif">
			<rect width="${WIDTH}" height="${HEIGHT}" fill="#07070e"/>
			<!-- radial sunburst -->
			<g>
				${wedges.map((w) => `<path d="${w.d}" fill="${color}" opacity="${w.opacity}"/>`).join('\n')}
			</g>
			<!-- constellation -->
			${stars.map((s) => `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(2)}" fill="${color}" opacity="${s.op.toFixed(2)}"/>`).join('\n')}
			
			<!-- split layout placeholder for idol on right -->
			<rect x="${WIDTH / 2}" y="0" width="${WIDTH / 2}" height="${HEIGHT * 0.6}" fill="none" stroke="${color}" stroke-opacity="0.35" stroke-width="2"/>
			<text x="${(WIDTH * 3) / 4}" y="${HEIGHT * 0.3}" text-anchor="middle" font-size="72" font-weight="bold" fill="${color}" opacity="0.3">${escapeXml(stageName[0])}</text>
			<text x="${(WIDTH * 3) / 4}" y="${HEIGHT * 0.6 - 40}" text-anchor="middle" font-size="28" letter-spacing="4" fill="${color}">${escapeXml(stageName.toUpperCase())}</text>

			<!-- photo frame boundary -->
			<rect x="0" y="0" width="${WIDTH}" height="${HEIGHT * 0.6}" fill="none" stroke="${color}" stroke-opacity="0.3" stroke-width="4"/>

			<!-- text and badge details -->
			<text x="${WIDTH / 2}" y="70" text-anchor="middle" font-size="28" letter-spacing="8" fill="rgba(255,255,255,0.4)">✦   BIAS CHECK   ✦</text>
			
			<!-- score badge -->
			<rect x="${WIDTH - 240}" y="${HEIGHT * 0.6 - 120}" width="180" height="80" rx="16" fill="rgba(0,0,0,0.8)" stroke="${color}" stroke-width="3"/>
			<text x="${WIDTH - 150}" y="${HEIGHT * 0.6 - 66}" text-anchor="middle" font-size="44" font-weight="bold" fill="${color}">${score}%</text>

			<!-- bottom container info -->
			<rect x="0" y="${HEIGHT * 0.6}" width="${WIDTH}" height="${HEIGHT * 0.4}" fill="#09090f"/>
			<text x="80" y="${HEIGHT * 0.6 + 120}" font-size="48" font-weight="bold" fill="white">${escapeXml(userName)} <tspan fill="${color}">×</tspan> ${escapeXml(stageName)}</text>
			<text x="80" y="${HEIGHT * 0.6 + 190}" font-size="28" letter-spacing="4" fill="rgba(255,255,255,0.3)">${escapeXml(idolGroup.toUpperCase())} · ${artStyle.toUpperCase()} STYLE</text>
			
			<text x="80" y="${HEIGHT - 80}" font-size="24" letter-spacing="3" fill="${color}">${scoreLabel}</text>
			<text x="${WIDTH - 360}" y="${HEIGHT - 80}" font-size="24" letter-spacing="4" fill="rgba(255,255,255,0.15)">K-CHEMISTRY.APP</text>
		</svg>`;
	}

	if (style === 'poster') {
		const posterInsight = wrapLines(insight, 36, 3);
		return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg" font-family="Georgia, serif">
			<rect width="${WIDTH}" height="${HEIGHT}" fill="#060609"/>
			<rect x="0" y="0" width="16" height="${HEIGHT}" fill="${color}"/>
			
			<!-- Right photo slot placeholder for Idol -->
			<rect x="${WIDTH / 2 + 36}" y="72" width="460" height="420" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-opacity="0.3" stroke-width="2" rx="10"/>
			<text x="${WIDTH - 266}" y="260" text-anchor="middle" font-size="44" font-weight="bold" fill="${color}">${escapeXml(stageName)}</text>
			<text x="${WIDTH - 266}" y="320" text-anchor="middle" font-size="20" fill="rgba(255,255,255,0.3)">${escapeXml(idolGroup)}</text>

			<!-- score -->
			<text x="120" y="650" font-size="160" font-weight="bold" fill="${color}">${score}%</text>
			<line x1="120" y1="690" x2="${WIDTH - 120}" y2="690" stroke="${color}" stroke-opacity="0.3" stroke-width="6"/>
			<text x="120" y="740" font-size="26" letter-spacing="8" fill="rgba(255,255,255,0.3)">PERCENT COMPATIBILITY</text>

			<!-- Names -->
			<text x="120" y="870" font-size="64" fill="white">${escapeXml(userName)} <tspan fill="${color}">×</tspan> ${escapeXml(stageName)}</text>
			<text x="120" y="930" font-size="28" letter-spacing="4" fill="rgba(255,255,255,0.25)" font-family="Arial, sans-serif">${escapeXml(idolGroup.toUpperCase())}</text>
			
			<!-- Divider -->
			<line x1="120" y1="990" x2="${WIDTH - 120}" y2="990" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>
			
			<!-- Insight quote -->
			<text x="120" y="1060" font-size="34" font-style="italic" fill="rgba(255,255,255,0.5)">
				${posterInsight.map((line, i) => `<tspan x="120" dy="${i === 0 ? 0 : 50}">"${escapeXml(line)}"</tspan>`).join('')}
			</text>

			<text x="120" y="${HEIGHT - 80}" font-size="22" letter-spacing="6" fill="rgba(255,255,255,0.15)" font-family="Arial, sans-serif">K-CHEMISTRY.APP</text>
		</svg>`;
	}

	if (style === 'polaroid') {
		return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg" font-family="Arial, sans-serif">
			<!-- white polaroid card body -->
			<rect width="${WIDTH}" height="${HEIGHT}" fill="#fdfdfd" rx="20"/>
			
			<!-- Right Slot: Idol -->
			<rect x="${WIDTH / 2 + 8}" y="72" width="460" height="690" fill="#1e1e24" rx="10"/>
			<text x="${(WIDTH * 3) / 4 + 4}" y="380" text-anchor="middle" font-size="44" font-weight="bold" fill="${color}">${escapeXml(stageName)}</text>
			<text x="${(WIDTH * 3) / 4 + 4}" y="440" text-anchor="middle" font-size="24" fill="rgba(255,255,255,0.3)" letter-spacing="2">${escapeXml(idolGroup)}</text>
			
			<!-- score badge -->
			<rect x="${WIDTH / 2 - 100}" y="92" width="200" height="60" rx="30" fill="${color}"/>
			<text x="${WIDTH / 2}" y="130" text-anchor="middle" font-size="24" font-weight="bold" fill="white">${score}% MATCH</text>

			<!-- caption -->
			<text x="${WIDTH / 2}" y="${HEIGHT - 220}" text-anchor="middle" font-size="48" font-weight="bold" fill="#111">${escapeXml(userName)} ✦ ${escapeXml(stageName)}</text>
			<text x="${WIDTH / 2}" y="${HEIGHT - 160}" text-anchor="middle" font-size="26" fill="#666" letter-spacing="4">${escapeXml(idolGroup.toUpperCase())} · ${artStyle.toUpperCase()} DUO</text>
			<text x="${WIDTH / 2}" y="${HEIGHT - 100}" text-anchor="middle" font-size="22" fill="#999">${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()}</text>
		</svg>`;
	}

	// Default Style: 'seal'
	return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg" font-family="Georgia, serif">
	<defs>
		<radialGradient id="bg" cx="50%" cy="30%" r="75%">
			<stop offset="0%" stop-color="#160a24"/>
			<stop offset="100%" stop-color="#07070c"/>
		</radialGradient>
		<radialGradient id="glow" cx="50%" cy="18%" r="55%">
			<stop offset="0%" stop-color="${color}" stop-opacity="0.35"/>
			<stop offset="100%" stop-color="${color}" stop-opacity="0"/>
		</radialGradient>
		<clipPath id="burst-clip">
			<rect width="${WIDTH}" height="${HEIGHT}" rx="40"/>
		</clipPath>
	</defs>

	<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
	<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>

	<!-- radial sunburst -->
	<g clip-path="url(#burst-clip)">
		${wedges.map((w) => `<path d="${w.d}" fill="${color}" opacity="${w.opacity}"/>`).join('\n\t\t')}
	</g>

	<!-- constellation -->
	${stars.map((s) => `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(2)}" fill="${color}" opacity="${s.op.toFixed(2)}"/>`).join('\n\t')}

	<!-- contour frame -->
	<rect x="16" y="16" width="${WIDTH - 32}" height="${HEIGHT - 32}" rx="40" fill="none" stroke="#07070c" stroke-width="12"/>
	<rect x="28" y="28" width="${WIDTH - 56}" height="${HEIGHT - 56}" rx="30" fill="none" stroke="${color}" stroke-opacity="0.55" stroke-width="3"/>

	<!-- eyebrow -->
	<text x="${WIDTH / 2}" y="128" text-anchor="middle" font-size="26" letter-spacing="10" fill="rgba(255,255,255,0.35)" font-family="Arial, sans-serif">✦ &#160; COSMIC COMPATIBILITY &#160; ✦</text>

	<!-- vertical repeated strip -->
	<text x="${WIDTH - 46}" y="${HEIGHT / 2}" text-anchor="middle" font-size="17" letter-spacing="4" fill="rgba(${colorRgb},0.4)" font-family="Arial, sans-serif" transform="rotate(90 ${WIDTH - 46} ${HEIGHT / 2})">${repeatedName}</text>

	<!-- score -->
	<circle cx="${WIDTH / 2}" cy="330" r="150" fill="rgba(255,255,255,0.03)" stroke="${color}" stroke-opacity="0.55" stroke-width="2.5"/>
	<text x="${WIDTH / 2}" y="358" text-anchor="middle" font-size="104" font-weight="700" fill="${color}" font-family="Georgia, serif">${score}%</text>
	<text x="${WIDTH / 2}" y="404" text-anchor="middle" font-size="22" letter-spacing="6" fill="rgba(255,255,255,0.4)" font-family="Arial, sans-serif">MATCH &#160;·&#160; ${scoreLabel}</text>

	<!-- names -->
	<text x="${WIDTH / 2}" y="640" text-anchor="middle" font-size="56" fill="white" font-family="Georgia, serif">${escapeXml(userName)}</text>
	<text x="${WIDTH / 2}" y="696" text-anchor="middle" font-size="34" fill="rgba(255,255,255,0.35)" font-family="Georgia, serif">&#215;</text>
	<text x="${WIDTH / 2}" y="756" text-anchor="middle" font-size="60" font-weight="700" fill="${color}" font-family="Georgia, serif">${escapeXml(stageName)}</text>
	<text x="${WIDTH / 2}" y="794" text-anchor="middle" font-size="22" letter-spacing="4" fill="rgba(255,255,255,0.32)" font-family="Arial, sans-serif">${escapeXml(idolGroup.toUpperCase())}</text>

	<!-- divider -->
	<line x1="${WIDTH * 0.28}" y1="850" x2="${WIDTH * 0.72}" y2="850" stroke="${color}" stroke-opacity="0.3" stroke-width="1.5"/>

	<!-- insight -->
	<text x="${WIDTH / 2}" y="908" text-anchor="middle" font-size="30" font-style="italic" fill="rgba(255,255,255,0.72)" font-family="Georgia, serif">
		${insightLines.map((line, i) => {
			const open = i === 0 ? '"' : '';
			const close = i === insightLines.length - 1 ? '"' : '';
			return `<tspan x="${WIDTH / 2}" dy="${i === 0 ? 0 : 42}">${open}${escapeXml(line)}${close}</tspan>`;
		}).join('')}
	</text>

	<!-- Right-hand side circle placeholder for Idol Avatar inside seal -->
	<circle cx="${WIDTH / 2 + 100}" cy="${HEIGHT - 180}" r="70" fill="none" stroke="${color}" stroke-width="3" stroke-opacity="0.6"/>
	<text x="${WIDTH / 2 + 100}" y="${HEIGHT - 165}" text-anchor="middle" font-size="44" font-weight="bold" fill="${color}">${escapeXml(stageName[0])}</text>

	<!-- brand -->
	<text x="${WIDTH / 2}" y="${HEIGHT - 56}" text-anchor="middle" font-size="20" letter-spacing="5" fill="rgba(255,255,255,0.22)" font-family="Arial, sans-serif">K-CHEMISTRY.APP</text>
</svg>`;
}

export async function generateDuoCardBuffer(input: DuoCardInput): Promise<Buffer> {
	const svg = buildSVG(input, !!input.userPhoto);
	let base = sharp(Buffer.from(svg)).png();

	const style = input.style ?? 'seal';
	const artStyle = input.artStyle ?? 'classic';

	if (input.userPhoto) {
		const [r, g, b] = input.colorRgb.split(',').map((n) => parseInt(n.trim(), 10));

		// Apply art style transforms in sharp
		let photoTransform = sharp(input.userPhoto);
		if (artStyle === 'cyberpunk') {
			photoTransform = photoTransform.tint({ r: 255, g: 0, b: 180 }).modulate({ brightness: 1.2, saturation: 1.6 });
		} else if (artStyle === 'anime') {
			photoTransform = photoTransform.tint({ r: 255, g: 200, b: 50 }).modulate({ brightness: 1.1, saturation: 1.8 });
		} else if (artStyle === 'chibi') {
			photoTransform = photoTransform.tint({ r, g, b }).blur(0.4).modulate({ brightness: 1.2, saturation: 1.3 });
		} else {
			// Classic
			photoTransform = photoTransform.tint({ r, g, b });
		}

		if (style === 'photocard') {
			const photoW = WIDTH / 2;
			const photoH = Math.round(HEIGHT * 0.6);
			const processedPhoto = await photoTransform
				.resize(photoW, photoH, { fit: 'cover' })
				.png()
				.toBuffer();
			
			base = sharp(await base.toBuffer()).composite([
				{ input: processedPhoto, left: 0, top: 0 }
			]);
		} else if (style === 'poster') {
			const photoW = 460;
			const photoH = 420;
			const processedPhoto = await photoTransform
				.resize(photoW, photoH, { fit: 'cover' })
				.png()
				.toBuffer();
			
			base = sharp(await base.toBuffer()).composite([
				{ input: processedPhoto, left: 72, top: 72 }
			]);
		} else if (style === 'polaroid') {
			const photoW = 460;
			const photoH = 690;
			const processedPhoto = await photoTransform
				.resize(photoW, photoH, { fit: 'cover' })
				.png()
				.toBuffer();
			
			base = sharp(await base.toBuffer()).composite([
				{ input: processedPhoto, left: 72, top: 72 }
			]);
		} else {
			// 'seal'
			const photoSize = 120;
			const photoX = WIDTH / 2 - 120;
			const photoY = HEIGHT - 240;
			
			const circularAvatar = await photoTransform
				.resize(photoSize, photoSize, { fit: 'cover' })
				.png()
				.toBuffer();

			const circleMask = Buffer.from(
				`<svg width="${photoSize}" height="${photoSize}"><circle cx="${photoSize / 2}" cy="${photoSize / 2}" r="${photoSize / 2}" fill="white"/></svg>`
			);
			const circularPhoto = await sharp(circularAvatar)
				.composite([{ input: circleMask, blend: 'dest-in' }])
				.png()
				.toBuffer();

			base = sharp(await base.toBuffer()).composite([
				{ input: circularPhoto, left: photoX, top: photoY }
			]);
		}
	}

	return base.png().toBuffer();
}
