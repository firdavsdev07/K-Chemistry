<script lang="ts">
	import { onMount } from 'svelte';
	import type * as THREE_NS from 'three';

	interface Props {
		color?: string;
		size?: number;
	}

	let { color = '#a855f7', size = 320 }: Props = $props();

	let canvasEl: HTMLCanvasElement;
	let ready = $state(false);

	onMount(() => {
		let cancelled = false;
		let cleanup: (() => void) | null = null;

		(async () => {
			const THREE = await import('three');
			if (cancelled) return;

			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
			camera.position.set(0, 0, 4.2);

			scene.add(new THREE.AmbientLight(0xffffff, 0.5));
			const key = new THREE.DirectionalLight(color as THREE_NS.ColorRepresentation, 2.4);
			key.position.set(2, 2, 3);
			scene.add(key);
			const rim = new THREE.DirectionalLight(0xffffff, 0.8);
			rim.position.set(-2, -1, -2);
			scene.add(rim);

			// Procedural low-poly crystal — no GLB asset needed, purely geometric so it's
			// essentially free (a few hundred bytes of JS, no network fetch at all).
			const geometry = new THREE.IcosahedronGeometry(1.15, 0);
			const material = new THREE.MeshStandardMaterial({
				color: color as THREE_NS.ColorRepresentation,
				metalness: 0.35,
				roughness: 0.25,
				flatShading: true
			});
			const crystal = new THREE.Mesh(geometry, material);
			scene.add(crystal);

			const wireframe = new THREE.LineSegments(
				new THREE.WireframeGeometry(geometry),
				new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 })
			);
			crystal.add(wireframe);

			const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
			renderer.setSize(size, size, false);

			// Gentle parallax toward the pointer, eased — never snaps, never distracts.
			let targetX = 0;
			let targetY = 0;
			const onPointerMove = (e: PointerEvent) => {
				targetX = (e.clientX / window.innerWidth - 0.5) * 2;
				targetY = (e.clientY / window.innerHeight - 0.5) * 2;
			};
			window.addEventListener('pointermove', onPointerMove);

			const clock = new THREE.Clock();
			let raf = 0;
			let running = true;
			const tick = () => {
				if (!running) return;
				raf = requestAnimationFrame(tick);
				const dt = clock.getDelta();
				crystal.rotation.y += dt * 0.18;
				crystal.rotation.x += dt * 0.07;
				camera.position.x += (targetX * 0.5 - camera.position.x) * 0.03;
				camera.position.y += (-targetY * 0.5 - camera.position.y) * 0.03;
				camera.lookAt(0, 0, 0);
				renderer.render(scene, camera);
			};
			tick();
			ready = true;

			const onVisibility = () => {
				running = document.visibilityState === 'visible';
				if (running) tick();
			};
			document.addEventListener('visibilitychange', onVisibility);

			cleanup = () => {
				running = false;
				cancelAnimationFrame(raf);
				window.removeEventListener('pointermove', onPointerMove);
				document.removeEventListener('visibilitychange', onVisibility);
				renderer.dispose();
				geometry.dispose();
				material.dispose();
				wireframe.geometry.dispose();
				(wireframe.material as THREE_NS.Material).dispose();
			};
		})();

		return () => {
			cancelled = true;
			cleanup?.();
		};
	});
</script>

<canvas
	bind:this={canvasEl}
	width={size}
	height={size}
	class="pointer-events-none transition-opacity duration-700"
	style="width:{size}px;height:{size}px;opacity:{ready ? 0.85 : 0}"
></canvas>
