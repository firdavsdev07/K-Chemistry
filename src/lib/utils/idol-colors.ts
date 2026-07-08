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

export function applyIdolColor(color: string, rgb: string): void {
	if (typeof document === 'undefined') return;
	document.documentElement.style.setProperty('--idol-color', color);
	document.documentElement.style.setProperty('--idol-color-rgb', rgb);
}
