import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit(),
		tailwindcss()
	],
	server: {
		// Webhook'ni lokal sinash uchun ngrok kerak; Vite notanish Host'ni 403 qiladi.
		// Faqat `vite dev` uchun — prod build'ga ta'siri yo'q.
		allowedHosts: ['.ngrok-free.app', '.ngrok.io', '.ngrok.app']
	},
	build: {
		target: 'es2022',
		rollupOptions: {
			output: {
				manualChunks: (id) => {
					if (id.includes('@supabase')) return 'vendor-supabase';
					if (id.includes('qrcode')) return 'vendor-qrcode';
					if (id.includes('html-to-image')) return 'vendor-html-to-image';
					if (id.includes('groq-sdk')) return 'vendor-groq';
				}
			}
		}
	}
});
