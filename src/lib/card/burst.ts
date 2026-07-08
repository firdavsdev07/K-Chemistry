// Literal SVG pie-wedge sunburst — server exports render through sharp/librsvg,
// which doesn't reliably support CSS conic-gradient or <foreignObject>, so the
// exported cards need real SVG paths rather than the CSS `.burst-bg` utility.
// ShareCard.svelte's live preview reuses this too, so preview and download match.

export interface BurstWedge {
	d: string;
	opacity: number;
}

export function radialBurstWedges(
	count: number,
	opts: {
		cx?: number;
		cy?: number;
		radius?: number;
		innerRadius?: number;
		opacityA?: number;
		opacityB?: number;
	} = {}
): BurstWedge[] {
	const { cx = 0, cy = 0, radius = 1, innerRadius = 0, opacityA = 0.14, opacityB = 0.03 } = opts;
	const wedges: BurstWedge[] = [];
	const step = (Math.PI * 2) / count;

	for (let i = 0; i < count; i++) {
		const a0 = i * step;
		const a1 = a0 + step;
		const x0 = cx + Math.cos(a0) * radius;
		const y0 = cy + Math.sin(a0) * radius;
		const x1 = cx + Math.cos(a1) * radius;
		const y1 = cy + Math.sin(a1) * radius;
		const ix0 = cx + Math.cos(a0) * innerRadius;
		const iy0 = cy + Math.sin(a0) * innerRadius;
		const ix1 = cx + Math.cos(a1) * innerRadius;
		const iy1 = cy + Math.sin(a1) * innerRadius;

		wedges.push({
			d: `M ${ix0} ${iy0} L ${x0} ${y0} A ${radius} ${radius} 0 0 1 ${x1} ${y1} L ${ix1} ${iy1} Z`,
			opacity: i % 2 === 0 ? opacityA : opacityB
		});
	}

	return wedges;
}
