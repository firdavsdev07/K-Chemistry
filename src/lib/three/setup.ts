// Shared gate + loader plumbing for every 3D scene in the app.
// Keeping this in one place is what lets us guarantee the "one WebGL context at a time,
// cheap fallback everywhere else" rule from PLAN.md instead of re-deriving it per component.

export function prefersLite3D(): boolean {
	if (typeof window === 'undefined') return true;
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const lowCores = (navigator.hardwareConcurrency ?? 8) <= 4;
	return reducedMotion || lowCores;
}

// Quaternius exports don't share a common pivot/scale convention — measure the
// real bounding box instead of hardcoding camera numbers that only fit one model.

/** Re-anchors an object so its feet sit on y=0 and it's centered on x/z. */
export async function groundAndCenter(object: import('three').Object3D) {
	const THREE = await import('three');
	const box = new THREE.Box3().setFromObject(object);
	const size = new THREE.Vector3();
	const center = new THREE.Vector3();
	box.getSize(size);
	box.getCenter(center);
	object.position.x -= center.x;
	object.position.z -= center.z;
	object.position.y -= box.min.y;
	return size;
}

/** Points the camera to fit the object's full (measured) bounding box in frame. */
export async function fitCameraTo(
	object: import('three').Object3D,
	camera: import('three').PerspectiveCamera,
	opts: { padding?: number } = {}
) {
	const THREE = await import('three');
	const box = new THREE.Box3().setFromObject(object);
	const size = new THREE.Vector3();
	box.getSize(size);

	const height = size.y || 1.8;
	const width = size.x || height;
	const padding = opts.padding ?? 1.3;
	const vFov = (camera.fov * Math.PI) / 180;
	const distanceForHeight = (height / 2 / Math.tan(vFov / 2)) * padding;
	const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
	const distanceForWidth = (width / 2 / Math.tan(hFov / 2)) * padding;
	const distance = Math.max(distanceForHeight, distanceForWidth);

	camera.position.set(0, height * 0.52, distance);
	camera.lookAt(0, height * 0.5, 0);
	camera.near = distance / 100;
	camera.far = distance * 10;
	camera.updateProjectionMatrix();

	return { height, distance };
}

export async function loadGLTF(url: string) {
	const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
		import('three/examples/jsm/loaders/GLTFLoader.js'),
		import('three/examples/jsm/loaders/DRACOLoader.js')
	]);

	const draco = new DRACOLoader();
	draco.setDecoderPath('/draco/');

	const loader = new GLTFLoader();
	loader.setDRACOLoader(draco);

	try {
		return await loader.loadAsync(url);
	} finally {
		draco.dispose();
	}
}
