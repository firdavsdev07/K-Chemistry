import { seededStars } from '$lib/card/constellation';
import { radialBurstWedges } from '$lib/card/burst';
import { getScoreLabel } from '$lib/card/score-tiers';
import { CARD_EXPORT_SIZES } from '$lib/card/layout';

export interface CardData {
	userName: string;
	idolName: string;
	idolGroup: string;
	score: number;
	insight: string;
	color: string;
	platform: 'instagram' | 'tiktok';
}

export function generateCardSVG(data: CardData): string {
	const { userName, idolName, idolGroup, score, insight, color, platform } = data;
	const { width, height } = CARD_EXPORT_SIZES[platform];
	const scoreLabel = getScoreLabel(score).toUpperCase();

	const truncatedInsight =
		insight.length > 120 ? insight.substring(0, 117) + '...' : insight;

	const stars = seededStars(idolName, 24);
	const starDots = stars
		.map((s) => `<circle cx="${(s.x * width).toFixed(1)}" cy="${(s.y * height).toFixed(1)}" r="${(s.r * Math.min(width, height)).toFixed(2)}" fill="${color}" opacity="${s.op.toFixed(2)}"/>`)
		.join('\n    ');

	const burstCx = width / 2;
	const burstCy = height * 0.36;
	const burstRadius = Math.max(width, height) * 0.85;
	const wedges = radialBurstWedges(36, { cx: burstCx, cy: burstCy, radius: burstRadius, innerRadius: 30, opacityA: 0.08, opacityB: 0.015 })
		.map((w) => `<path d="${w.d}" fill="${color}" opacity="${w.opacity}"/>`)
		.join('\n    ');

	return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" font-family="Georgia, serif">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#1a0a2e"/>
      <stop offset="100%" stop-color="#080808"/>
    </radialGradient>
    <clipPath id="burst-clip">
      <rect width="${width}" height="${height}" rx="36"/>
    </clipPath>
  </defs>

  <!-- Background -->
  <rect width="${width}" height="${height}" fill="url(#bg)"/>

  <!-- Radial sunburst — trading-card signature backdrop -->
  <g clip-path="url(#burst-clip)">
    ${wedges}
  </g>

  <!-- Constellation, seeded from the idol's name -->
  <g>
    ${starDots}
  </g>

  <!-- Contour frame — thick dual outline -->
  <rect x="14" y="14" width="${width - 28}" height="${height - 28}" rx="36" fill="none" stroke="#080808" stroke-width="10"/>
  <rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="30" fill="none" stroke="${color}" stroke-opacity="0.55" stroke-width="3"/>

  <!-- Score circle -->
  <circle cx="${width / 2}" cy="${height * 0.36}" r="120" fill="rgba(255,255,255,0.04)" stroke="${color}" stroke-opacity="0.6" stroke-width="3"/>
  <text x="${width / 2}" y="${height * 0.36 + 20}" text-anchor="middle" font-size="72" font-weight="700" fill="${color}" font-family="Georgia, serif">${score}%</text>
  <text x="${width / 2}" y="${height * 0.36 + 54}" text-anchor="middle" font-size="18" letter-spacing="6" fill="rgba(255,255,255,0.5)" font-family="Arial, sans-serif">${scoreLabel}</text>

  <!-- Title -->
  <text x="${width / 2}" y="${height * 0.6}" text-anchor="middle" font-size="44" fill="white" font-family="Georgia, serif">${escapeXml(userName)}</text>
  <text
    x="${width / 2}" y="${height * 0.6 + 54}"
    text-anchor="middle" font-size="32" font-weight="700" fill="${color}" font-family="Georgia, serif"
    transform="rotate(-4 ${width / 2} ${height * 0.6 + 54})"
  >+ ${escapeXml(idolName)}</text>
  <text x="${width / 2}" y="${height * 0.6 + 88}" text-anchor="middle" font-size="20" fill="rgba(255,255,255,0.4)" font-family="Arial, sans-serif">${escapeXml(idolGroup)}</text>

  <!-- Divider -->
  <line x1="${width * 0.2}" y1="${height * 0.72}" x2="${width * 0.8}" y2="${height * 0.72}" stroke="${color}" stroke-opacity="0.3" stroke-width="1"/>

  <!-- Insight -->
  <text x="${width / 2}" y="${height * 0.78}" text-anchor="middle" font-size="22" fill="rgba(255,255,255,0.7)" font-family="Arial, sans-serif">
    ${wrapText(truncatedInsight, width - 160, 22)}
  </text>

  <!-- Branding -->
  <text x="${width / 2}" y="${height - 60}" text-anchor="middle" font-size="18" fill="rgba(255,255,255,0.25)" font-family="Arial, sans-serif" letter-spacing="4">K-CHEMISTRY.APP</text>
</svg>`;
}

function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function wrapText(text: string, maxWidth: number, fontSize: number): string {
	const charsPerLine = Math.floor(maxWidth / (fontSize * 0.6));
	const words = text.split(' ');
	const lines: string[] = [];
	let current = '';

	for (const word of words) {
		if ((current + ' ' + word).trim().length > charsPerLine) {
			if (current) lines.push(current.trim());
			current = word;
		} else {
			current = (current + ' ' + word).trim();
		}
	}
	if (current) lines.push(current.trim());

	return lines
		.slice(0, 3)
		.map((line, i) => `<tspan x="50%" dy="${i === 0 ? 0 : fontSize * 1.5}">${escapeXml(line)}</tspan>`)
		.join('');
}
