<script lang="ts">
	import { onMount } from 'svelte';
	import { loadGLTF, groundAndCenter, fitCameraTo } from '$lib/three/setup';
	import type * as THREE_NS from 'three';

	interface Props {
		colors: string[];
		active?: boolean;
		size?: number;
	}

	let { colors, active = false, size = 220 }: Props = $props();

	let canvasEl: HTMLCanvasElement;
	let ready = $state(false);
	let setActive: ((v: boolean) => void) | null = null;

	$effect(() => {
		setActive?.(active);
	});

	onMount(() => {
		let cancelled = false;
		let cleanup: (() => void) | null = null;

		// 5-member formation: alternating gender, gentle depth stagger
		const slots = [
			{ x: -1.35, z: -0.15, gender: 'female' as const },
			{ x: -0.66, z: 0.1, gender: 'male' as const },
			{ x: 0, z: 0.22, gender: 'female' as const },
			{ x: 0.66, z: 0.1, gender: 'male' as const },
			{ x: 1.35, z: -0.15, gender: 'female' as const }
		];

		(async () => {
			const THREE = await import('three');

			// Each slot loads its own GLTF instance rather than cloning a shared one —
			// three.js's skeleton clone utility distorted bind poses for these rigs
			// (bounding box came out ~50x too large), so an independent parse per
			// instance sidesteps that entirely. The files are tiny (35-92KB) and the
			// browser HTTP cache makes the repeat fetches for the same URL near-free.
			const loads = await Promise.all(slots.map((slot) => loadGLTF(
				slot.gender === 'female' ? '/models/idol-female.glb' : '/models/idol-male.glb'
			)));
			if (cancelled) return;

			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);

			const ambient = new THREE.AmbientLight(0xffffff, 0.85);
			const key = new THREE.DirectionalLight(0xffffff, 1.7);
			key.position.set(1.4, 3, 2.4);
			scene.add(ambient, key);

			const group = new THREE.Group();
			const mixers: THREE_NS.AnimationMixer[] = [];

			for (let i = 0; i < slots.length; i++) {
				const slot = slots[i];
				const gltf = loads[i];
				const model = gltf.scene;

				// Ground+center each figure on its own footprint first, then place it in formation —
				// otherwise the per-model centering would undo the intentional x/z spread.
				await groundAndCenter(model);
				model.position.x += slot.x;
				model.position.z += slot.z;

				const color = colors[i % colors.length] ?? '#a855f7';
				model.traverse((obj) => {
					const mesh = obj as THREE_NS.Mesh;
					if (!mesh.isMesh) return;
					const mat = (mesh.material as THREE_NS.MeshStandardMaterial).clone();
					mat.color.set(color);
					mesh.material = mat;
				});

				group.add(model);

				const clip = gltf.animations[0];
				if (clip) {
					const mixer = new THREE.AnimationMixer(model);
					mixer.clipAction(clip).play();
					mixers.push(mixer);
				}
			}

			scene.add(group);
			await fitCameraTo(group, camera, { padding: 1.15 });

			const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
			renderer.setSize(size, size, false);

			let targetIntensity = active ? 2.4 : 1.7;
			setActive = (v: boolean) => { targetIntensity = v ? 2.4 : 1.7; };

			const clock = new THREE.Clock();
			let raf = 0;
			let running = true;
			const tick = () => {
				if (!running) return;
				raf = requestAnimationFrame(tick);
				const dt = clock.getDelta();
				for (const mixer of mixers) mixer.update(dt);
				key.intensity += (targetIntensity - key.intensity) * 0.05;
				scene.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.08;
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
				document.removeEventListener('visibilitychange', onVisibility);
				renderer.dispose();
				scene.traverse((obj) => {
					const mesh = obj as THREE_NS.Mesh;
					if (mesh.geometry) mesh.geometry.dispose();
					const mat = mesh.material as THREE_NS.Material | THREE_NS.Material[] | undefined;
					if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
					else mat?.dispose();
				});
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
	class="pointer-events-none transition-opacity duration-500"
	style="width:{size}px;height:{size}px;opacity:{ready ? 1 : 0}"
></canvas>
