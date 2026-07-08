<script lang="ts">
	import { onMount } from 'svelte';
	import { loadGLTF, groundAndCenter, fitCameraTo } from '$lib/three/setup';
	import type * as THREE_NS from 'three';

	interface Props {
		gender: 'male' | 'female' | null;
		color: string;
		size?: number;
	}

	let { gender, color, size = 200 }: Props = $props();

	let canvasEl: HTMLCanvasElement;
	let ready = $state(false);

	onMount(() => {
		let cancelled = false;
		let cleanup: (() => void) | null = null;

		(async () => {
			const THREE = await import('three');
			const url = gender === 'female' ? '/models/idol-female.glb' : '/models/idol-male.glb';
			const gltf = await loadGLTF(url);
			if (cancelled) return;

			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);

			scene.add(new THREE.AmbientLight(0xffffff, 0.95));
			const key = new THREE.DirectionalLight(0xffffff, 2.1);
			key.position.set(1.4, 3, 2);
			scene.add(key);

			const model = gltf.scene as THREE_NS.Object3D;
			model.traverse((obj) => {
				const mesh = obj as THREE_NS.Mesh;
				if (!mesh.isMesh) return;
				const src = mesh.material as THREE_NS.MeshStandardMaterial;
				const mat = src.clone();
				mat.color.set(color);
				mesh.material = mat;
			});
			scene.add(model);

			await groundAndCenter(model);
			await fitCameraTo(model, camera);

			const mixer = new THREE.AnimationMixer(model);
			const clip = gltf.animations[0];
			if (clip) mixer.clipAction(clip).play();

			const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, alpha: true, antialias: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
			renderer.setSize(size, size, false);

			const clock = new THREE.Clock();
			let raf = 0;
			let running = true;
			const tick = () => {
				if (!running) return;
				raf = requestAnimationFrame(tick);
				mixer.update(clock.getDelta());
				model.rotation.y += 0.0035;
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
