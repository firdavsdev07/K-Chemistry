<script lang="ts">
	interface SubScores {
		zodiac: number;
		mbti: number;
		passions: number;
		aversions: number;
		energy: number;
	}
	interface Props {
		subScores: SubScores;
	}
	let { subScores }: Props = $props();

	function getPentagonPoints(r: number) {
		const center = 100;
		const angles = [-Math.PI/2, -Math.PI/2 + (2*Math.PI)/5, -Math.PI/2 + (4*Math.PI)/5, -Math.PI/2 + (6*Math.PI)/5, -Math.PI/2 + (8*Math.PI)/5];
		return angles.map(a => `${(center + r * Math.cos(a)).toFixed(1)},${(center + r * Math.sin(a)).toFixed(1)}`).join(' ');
	}

	const pointsString = $derived.by(() => {
		const center = 100;
		const maxR = 70;
		const angles = [-Math.PI/2, -Math.PI/2 + (2*Math.PI)/5, -Math.PI/2 + (4*Math.PI)/5, -Math.PI/2 + (6*Math.PI)/5, -Math.PI/2 + (8*Math.PI)/5];
		
		const coords = [
			subScores.zodiac,
			subScores.mbti,
			subScores.passions,
			subScores.aversions,
			subScores.energy
		].map((score, i) => {
			const r = (score / 100) * maxR;
			const x = center + r * Math.cos(angles[i]);
			const y = center + r * Math.sin(angles[i]);
			return `${x.toFixed(1)},${y.toFixed(1)}`;
		});
		
		return coords.join(' ');
	});

	const dots = $derived.by(() => {
		const center = 100;
		const maxR = 70;
		const angles = [-Math.PI/2, -Math.PI/2 + (2*Math.PI)/5, -Math.PI/2 + (4*Math.PI)/5, -Math.PI/2 + (6*Math.PI)/5, -Math.PI/2 + (8*Math.PI)/5];
		const scores = [subScores.zodiac, subScores.mbti, subScores.passions, subScores.aversions, subScores.energy];
		const colors = ['#a855f7', '#ec4899', '#f59e0b', '#14b8a6', '#3b82f6'];
		
		return angles.map((a, i) => {
			const r = (scores[i] / 100) * maxR;
			return {
				x: center + r * Math.cos(a),
				y: center + r * Math.sin(a),
				score: scores[i],
				label: ['Zodiac', 'MBTI', 'Passions', 'Aversions', 'Energy'][i],
				color: colors[i]
			};
		});
	});

	const axisPoints = $derived(getPentagonPoints(70).split(' ').map(pt => {
		const [x, y] = pt.split(',');
		return { x, y };
	}));
</script>

<div class="relative w-44 h-44 shrink-0 flex items-center justify-center bg-[#07070a] rounded-2xl border border-white/5 p-2">
	<svg class="w-full h-full text-white/10" viewBox="0 0 200 200">
		<defs>
			<radialGradient id="pentagon-nebula" cx="50%" cy="50%" r="50%">
				<stop offset="0%" stop-color="#ec4899" stop-opacity="0.25"/>
				<stop offset="60%" stop-color="#a855f7" stop-opacity="0.15"/>
				<stop offset="100%" stop-color="#3b82f6" stop-opacity="0.05"/>
			</radialGradient>
			
			<linearGradient id="pentagon-rainbow" x1="0%" y1="0%" x2="100%" y2="100%">
				<stop offset="0%" stop-color="#a855f7"/>
				<stop offset="25%" stop-color="#ec4899"/>
				<stop offset="50%" stop-color="#f59e0b"/>
				<stop offset="75%" stop-color="#14b8a6"/>
				<stop offset="100%" stop-color="#3b82f6"/>
			</linearGradient>
		</defs>

		<polygon points={getPentagonPoints(70)} fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
		<polygon points={getPentagonPoints(52.5)} fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />
		<polygon points={getPentagonPoints(35)} fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />
		<polygon points={getPentagonPoints(17.5)} fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />

		{#each axisPoints as pt, i}
			<line x1="100" y1="100" x2={pt.x} y2={pt.y} stroke={['#a855f7', '#ec4899', '#f59e0b', '#14b8a6', '#3b82f6'][i]} stroke-opacity="0.25" stroke-width="1.5" />
		{/each}

		<polygon points={pointsString} fill="url(#pentagon-nebula)" stroke="url(#pentagon-rainbow)" stroke-width="2.5" class="transition-all duration-700" style="filter: drop-shadow(0 0 6px rgba(236, 72, 153, 0.3))" />

		{#each dots as dot}
			<circle cx={dot.x} cy={dot.y} r="4.5" fill={dot.color} stroke="#fff" stroke-width="1.5" class="transition-all duration-500" />
		{/each}
	</svg>
</div>
