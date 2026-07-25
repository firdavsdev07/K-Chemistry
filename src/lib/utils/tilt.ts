export function tilt(node: HTMLElement, options = { max: 15, scale: 1.05 }) {
	const onMouseMove = (e: MouseEvent) => {
		const rect = node.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;
		
		const xc = rect.width / 2;
		const yc = rect.height / 2;
		
		const dx = x - xc;
		const dy = y - yc;
		
		const tiltX = (dy / yc) * -options.max;
		const tiltY = (dx / xc) * options.max;
		
		node.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(${options.scale}, ${options.scale}, ${options.scale})`;
	};

	const onMouseLeave = () => {
		node.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
	};

	node.addEventListener('mousemove', onMouseMove);
	node.addEventListener('mouseleave', onMouseLeave);

	return {
		destroy() {
			node.removeEventListener('mousemove', onMouseMove);
			node.removeEventListener('mouseleave', onMouseLeave);
		}
	};
}
