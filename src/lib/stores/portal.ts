import { writable } from 'svelte/store';
import { browser } from '$app/environment';

/**
 * Oracle kirish ekrani ko'rsatilganmi (sessiya davomida bir marta).
 *
 * Landingdan boshqa sahifaga to'g'ridan-to'g'ri kirilganda ham `true` qilinadi —
 * ulashilgan natija havolasi hech qanday to'siqsiz ochilishi kerak.
 */
const initial = browser ? sessionStorage.getItem('k_chemistry_entered') === 'true' : false;
export const hasEnteredPortal = writable(initial);

if (browser) {
	hasEnteredPortal.subscribe((val) => {
		sessionStorage.setItem('k_chemistry_entered', String(val));
	});
}

/**
 * Foydalanuvchi "Enter The Oracle" tugmasini HAQIQATAN bosdimi.
 *
 * NEGA alohida: `hasEnteredPortal` endi to'siq o'tkazib yuborilganda ham
 * `true` bo'ladi, ya'ni u foydalanuvchi harakatini anglatmaydi. Brauzerlar
 * ovozli avto-ijroga faqat haqiqiy klikdan keyin ruxsat beradi, shuning uchun
 * AudioPlayer aynan shu bayroqni kutadi — aks holda `/auth` sahifasini ochgan
 * odamga kutilmaganda musiqa yonib ketardi.
 */
export const enteredByGesture = writable(false);
