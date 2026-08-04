import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit(),
		tailwindcss()
	],
	server: {
		// Vite notanish `Host` sarlavhasi bilan kelgan so'rovni 403 bilan rad
		// etadi (DNS rebinding himoyasi). Lemon Squeezy webhook'ini lokal
		// sinash uchun ngrok tunneli kerak, uning hosti esa har ishga
		// tushirishda o'zgaradi — shuning uchun butun domen ruxsat etiladi.
		// Bu FAQAT `vite dev` ga tegishli; prod build'da server bo'limi
		// umuman ishlatilmaydi, ya'ni deploy'ga hech qanday ta'siri yo'q.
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
