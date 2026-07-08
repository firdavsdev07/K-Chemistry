<script lang="ts">
	interface Star {
		x: number;
		y: number;
		size: number;
		duration: number;
		delay: number;
		opacity: number;
	}

	interface Particle {
		x: number;
		y: number;
		size: number;
		duration: number;
		delay: number;
		driftX: number;
		opacity: number;
		color: string;
	}

	const COLORS = ['#a855f7', '#7c3aed', '#ec4899', '#818cf8', '#c084fc'];

	function rand(min: number, max: number) {
		return Math.random() * (max - min) + min;
	}

	const stars: Star[] = Array.from({ length: 60 }, () => ({
		x: rand(0, 100),
		y: rand(0, 100),
		size: rand(1, 2.5),
		duration: rand(2, 5),
		delay: rand(0, 5),
		opacity: rand(0.3, 0.8)
	}));

	const particles: Particle[] = Array.from({ length: 18 }, () => ({
		x: rand(0, 100),
		y: rand(20, 90),
		size: rand(2, 5),
		duration: rand(7, 14),
		delay: rand(0, 8),
		driftX: rand(-30, 30),
		opacity: rand(0.25, 0.55),
		color: COLORS[Math.floor(Math.random() * COLORS.length)]
	}));
</script>

<div class="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
	{#each stars as s}
		<div
			class="star"
			style="
				left: {s.x}%;
				top: {s.y}%;
				width: {s.size}px;
				height: {s.size}px;
				--duration: {s.duration}s;
				--delay: -{s.delay}s;
				--opacity: {s.opacity};
			"
		></div>
	{/each}

	{#each particles as p}
		<div
			class="particle"
			style="
				left: {p.x}%;
				top: {p.y}%;
				width: {p.size}px;
				height: {p.size}px;
				background: {p.color};
				box-shadow: 0 0 {p.size * 3}px {p.color};
				--duration: {p.duration}s;
				--delay: -{p.delay}s;
				--drift-x: {p.driftX}px;
				--opacity: {p.opacity};
			"
		></div>
	{/each}
</div>
