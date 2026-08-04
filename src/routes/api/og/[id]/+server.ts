import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import sharp from 'sharp';

/**
 * Natija uchun dinamik Open Graph rasmi (P1-1).
 *
 * NEGA: butun mahsulot "ulashiladigan chiroyli karta" g'oyasiga qurilgan —
 * 4 xil frame, QR kod, ConcertTicketPass, Web Share API. Lekin natija havolasi
 * Telegram / Instagram DM / KakaoTalk / Twitter'ga tashlanganda QURUQ MATN
 * ko'rinardi: og:image umuman yo'q edi. Ya'ni "bitta odam sinaydi, lekin
 * tarqalmaydi" — K-pop fandomdagi organik o'sish aynan shu halqaga bog'liq.
 *
 * Implementatsiya: @vercel/og yoki satori qo'shilmadi — loyihada `sharp`
 * allaqachon bor va u SVG'ni rasterlaydi (duo-card.ts / card-composer.ts da
 * shu usul ishlatilgan). Qo'shimcha dependency'siz 1200x630 PNG chiqadi.
 */

const W = 1200;
const H = 630;

/** XML'da xavfli belgilarni almashtiradi — idol/foydalanuvchi nomi uchun. */
function esc(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function truncate(text: string, max: number): string {
	return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/**
 * Idol rangini qorong'i fonda o'qilarli darajaga ko'taradi.
 *
 * Ba'zi idollarning brend rangi juda to'q (masalan BTS RM — #1e3a8a, ya'ni
 * 30,58,138). Qora fonda bunday rangdagi ism deyarli ko'rinmaydi — OG rasmi
 * esa aynan uzoqdan, kichik ko'rinishda o'qilishi kerak. Yorqinligi past
 * bo'lsa rangni oq tomon aralashtiramiz, ohangini saqlagan holda.
 */
function ensureReadable(colorRgb: string): string {
	const parts = colorRgb.split(',').map((n) => Number(n.trim()));
	if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return '168,85,247';

	let [r, g, b] = parts;
	// Idrok etiladigan yorqinlik (0-255)
	const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
	const MIN_LUMINANCE = 150;

	if (luminance < MIN_LUMINANCE) {
		const mix = Math.min(0.75, (MIN_LUMINANCE - luminance) / 255 + 0.25);
		r = Math.round(r + (255 - r) * mix);
		g = Math.round(g + (255 - g) * mix);
		b = Math.round(b + (255 - b) * mix);
	}

	return `${r},${g},${b}`;
}

function buildSvg(opts: {
	score: number;
	idolName: string;
	idolGroup: string;
	userName: string;
	colorRgb: string;
}): string {
	const { score, idolName, idolGroup, userName } = opts;
	const colorRgb = ensureReadable(opts.colorRgb);

	// Ball halqasi
	const radius = 118;
	const circumference = 2 * Math.PI * radius;
	const progress = circumference * (Math.min(100, Math.max(0, score)) / 100);

	const stars = Array.from({ length: 60 }, (_, i) => {
		// Deterministik "tasodifiy" joylashuv — har chaqiruvda bir xil rasm
		// chiqishi kerak (ijtimoiy tarmoqlar keshlaydi).
		const x = (i * 977) % W;
		const y = (i * 613) % H;
		const r = (i % 3) * 0.6 + 0.7;
		const o = 0.15 + ((i % 5) * 0.12);
		return `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="${o}"/>`;
	}).join('');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#08080c"/>
      <stop offset="100%" stop-color="#12101c"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="50%">
      <stop offset="0%" stop-color="rgb(${colorRgb})" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="rgb(${colorRgb})" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${stars}
  <ellipse cx="${W / 2}" cy="${H / 2}" rx="520" ry="330" fill="url(#glow)"/>

  <!-- Ball halqasi -->
  <g transform="translate(250, ${H / 2})">
    <circle r="${radius}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="16"/>
    <circle r="${radius}" fill="none" stroke="rgb(${colorRgb})" stroke-width="16"
      stroke-linecap="round"
      stroke-dasharray="${progress} ${circumference}"
      transform="rotate(-90)"/>
    <text x="0" y="14" text-anchor="middle"
      font-family="Georgia, 'Times New Roman', serif" font-size="86" font-weight="700"
      fill="#ffffff">${score}%</text>
    <text x="0" y="58" text-anchor="middle"
      font-family="Helvetica, Arial, sans-serif" font-size="20" letter-spacing="4"
      fill="rgba(255,255,255,0.55)">CHEMISTRY</text>
  </g>

  <!-- Matn -->
  <g transform="translate(440, 0)">
    <text x="0" y="228" font-family="Helvetica, Arial, sans-serif" font-size="22"
      letter-spacing="6" fill="rgb(${colorRgb})">K-CHEMISTRY</text>

    <text x="0" y="310" font-family="Georgia, 'Times New Roman', serif" font-size="60"
      font-weight="700" fill="#ffffff">${esc(truncate(userName, 20))}</text>

    <text x="0" y="360" font-family="Helvetica, Arial, sans-serif" font-size="26"
      fill="rgba(255,255,255,0.55)">×</text>

    <text x="0" y="424" font-family="Georgia, 'Times New Roman', serif" font-size="60"
      font-weight="700" fill="rgb(${colorRgb})">${esc(truncate(idolName, 20))}</text>

    <text x="0" y="470" font-family="Helvetica, Arial, sans-serif" font-size="24"
      fill="rgba(255,255,255,0.45)">${esc(truncate(idolGroup, 30))}</text>

    <text x="0" y="546" font-family="Helvetica, Arial, sans-serif" font-size="22"
      fill="rgba(255,255,255,0.38)">Find your cosmic match →</text>
  </g>
</svg>`;
}

export const GET: RequestHandler = async ({ params, locals }) => {
	// ATAYLAB service-role EMAS, RLS client (locals.supabase).
	//
	// OG rasmi autentifikatsiyasiz ochiladi — havolani bilgan har kim ko'radi.
	// Service-role bilan bu MAXFIY (is_public = false) natijaning ballini va
	// foydalanuvchi ismini ham chizib berardi. RLS client'da esa
	// "Anyone can read public tests" policy'si o'z-o'zidan cheklab qo'yadi:
	// ommaviy bo'lmagan natija uchun so'rov bo'sh qaytadi -> 404.
	const db = locals.supabase;
	if (!db) throw error(503, 'Database not configured');

	const { data: test } = await db
		.from('tests')
		.select('score, user_name, idol_id')
		.eq('id', params.id)
		.maybeSingle();

	if (!test) throw error(404, 'Not found');

	const { data: idol } = await db
		.from('idols')
		.select('name, group_name, color_rgb')
		.eq('id', test.idol_id)
		.maybeSingle();

	const svg = buildSvg({
		score: test.score ?? 0,
		idolName: idol?.name ?? 'Your bias',
		idolGroup: idol?.group_name ?? '',
		userName: test.user_name ?? 'Fan',
		colorRgb: idol?.color_rgb ?? '168,85,247'
	});

	const png = await sharp(Buffer.from(svg)).png().toBuffer();

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			// Natija hech qachon o'zgarmaydi — uzoq keshlaymiz. Ijtimoiy
			// tarmoq crawler'lari ham shu javobni keshlab qo'yadi.
			'Cache-Control': 'public, max-age=31536000, immutable'
		}
	});
};
