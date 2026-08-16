export const IDOL_COLORS: Record<string, { color: string; rgb: string }> = {
	default: { color: '#a855f7', rgb: '168,85,247' },
	purple: { color: '#7c3aed', rgb: '124,58,237' },
	blue: { color: '#2563eb', rgb: '37,99,235' },
	pink: { color: '#db2777', rgb: '219,39,119' },
	green: { color: '#059669', rgb: '5,150,105' },
	amber: { color: '#f59e0b', rgb: '245,158,11' },
	emerald: { color: '#10b981', rgb: '16,185,129' },
	violet: { color: '#8b5cf6', rgb: '139,92,246' },
	rose: { color: '#f43f5e', rgb: '244,63,94' },
	fuchsia: { color: '#ec4899', rgb: '236,72,153' },
	orange: { color: '#f97316', rgb: '249,115,22' },
	cyan: { color: '#06b6d4', rgb: '6,182,212' }
};

export const IDOL_IMAGES: Record<string, string> = {
	'bts-v-taehyung': 'https://i.imgur.com/dKx0o9q.jpeg',
	'bts-jungkook': 'https://i.imgur.com/PZc3d0m.jpeg',
	'bts-jimin': 'https://i.imgur.com/T0bXz9a.jpeg',
	'stray-kids-bang-chan': 'https://i.imgur.com/w4pB4c1.jpeg',
	'blackpink-jennie': 'https://i.imgur.com/FomVd5P.jpeg',
	'blackpink-lisa': 'https://i.imgur.com/vHqB37f.jpeg',
	'aespa-karina': 'https://i.imgur.com/rW642bZ.jpeg',
	'newjeans-minji': 'https://i.imgur.com/qU3g94h.jpeg',
	'ive-wonyoung': 'https://i.imgur.com/M6L50f4.jpeg',
	'exo-kai': 'https://i.imgur.com/90wYm5g.jpeg',
	'got7-bambam': 'https://i.imgur.com/c6f78fK.jpeg',
	'twice-nayeon': 'https://i.imgur.com/P34aV7Q.jpeg'
};

export function getIdolImage(name: string): string | null {
	const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
	return IDOL_IMAGES[key] ?? null;
}

export function getIdolColor(color: string): { color: string; rgb: string } {
	if (color.startsWith('#')) {
		return { color, rgb: hexToRgb(color) };
	}
	return IDOL_COLORS[color] ?? IDOL_COLORS.default;
}

function hexToRgb(hex: string): string {
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	return `${r},${g},${b}`;
}

export function getStageName(name: string, groupName: string | null): string {
	const base =
		groupName && name.startsWith(groupName)
			? name.slice(groupName.length).trim()
			: name.split(' ').slice(1).join(' ') || name;
	return base.split('(')[0].trim();
}

/**
 * Idol rangining QORONG'I FONDA O'QILADIGAN varianti.
 *
 * NEGA: idol ranglari haqiqiy guruh/a'zo ranglaridan olingan va ularning bir
 * qismi juda to'q — masalan BTS RM `#1e3a8a` (to'q ko'k), Suga `#4b5563`
 * (to'q kulrang). `#050507` fonda bunday rang matn sifatida deyarli
 * ko'rinmaydi: natija sahifasidagi ball raqami va idol ismi o'qilmay qolardi,
 * ya'ni "imzo energiya" g'oyasi aynan shu idollarda ishlamasdi.
 *
 * Yechim — OHANGNI SAQLAB yorqinlikni ko'tarish: hue va to'yinganlik o'zgarmaydi
 * (ya'ni idol o'ziga xosligi qoladi), faqat yorug'lik minimal darajaga
 * ko'tariladi. Kam to'yingan ranglar (Suga kulrangi) ataylab to'yintirilmaydi —
 * aks holda u boshqa idolga aylanib qolardi.
 */
export function readableOnDark(hex: string, minLightness = 0.62): string {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
	if (!m) return hex;

	const int = parseInt(m[1], 16);
	const r = ((int >> 16) & 255) / 255;
	const g = ((int >> 8) & 255) / 255;
	const b = (int & 255) / 255;

	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const l = (max + min) / 2;
	if (l >= minLightness) return hex;

	const d = max - min;
	let h = 0;
	if (d !== 0) {
		if (max === r) h = ((g - b) / d) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h *= 60;
		if (h < 0) h += 360;
	}
	const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

	// HSL → RGB
	const c = (1 - Math.abs(2 * minLightness - 1)) * s;
	const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
	const mm = minLightness - c / 2;
	const [r1, g1, b1] =
		h < 60 ? [c, x, 0] :
		h < 120 ? [x, c, 0] :
		h < 180 ? [0, c, x] :
		h < 240 ? [0, x, c] :
		h < 300 ? [x, 0, c] : [c, 0, x];

	const to = (v: number) =>
		Math.round((v + mm) * 255).toString(16).padStart(2, '0');
	return `#${to(r1)}${to(g1)}${to(b1)}`;
}

/** `readableOnDark` natijasining "R,G,B" ko'rinishi (rgba() uchun). */
export function readableOnDarkRgb(hex: string, minLightness = 0.62): string {
	const out = readableOnDark(hex, minLightness);
	const m = /^#([0-9a-f]{6})$/i.exec(out);
	if (!m) return '168,85,247';
	const int = parseInt(m[1], 16);
	return `${(int >> 16) & 255},${(int >> 8) & 255},${int & 255}`;
}

export function applyIdolColor(color: string, rgb: string): void {
	if (typeof document === 'undefined') return;
	const root = document.documentElement.style;
	root.setProperty('--idol-color', color);
	root.setProperty('--idol-color-rgb', rgb);
	// Matn va ingichka chiziqlar uchun — fon/porlash esa asl rangda qoladi.
	root.setProperty('--idol-ink', readableOnDark(color));
	root.setProperty('--idol-ink-rgb', readableOnDarkRgb(color));
}
