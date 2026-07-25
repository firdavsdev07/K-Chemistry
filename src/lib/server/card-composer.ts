import sharp from "sharp";
import { CARD_WIDTH, CARD_HEIGHT, CARD_HALF_WIDTH } from "$lib/server/idol-refs";
import { applyColorGrade, type ColorGrade } from "./card-stylize";

/**
 * Creates the decorative SVG overlay with a gold/purple gradient border,
 * corner star clusters, sparkles, and a score badge if provided.
 */
export function createCardOverlaySvg(width: number, height: number, score: number | null): Buffer {
  const borderGradient = `
    <linearGradient id="goldPurpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff007f" />
      <stop offset="35%" stop-color="#a855f7" />
      <stop offset="70%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#fbbf24" />
    </linearGradient>
    
    <linearGradient id="glossyShine" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.25" />
      <stop offset="20%" stop-color="#ffffff" stop-opacity="0.1" />
      <stop offset="40%" stop-color="#ffffff" stop-opacity="0.0" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.0" />
    </linearGradient>

    <g id="sparkleStar">
      <path d="M 0 -8 L 2 -2 L 8 0 L 2 2 L 0 8 L -2 2 L -8 0 L -2 -2 Z" fill="#ffffff" />
      <circle cx="0" cy="0" r="1.5" fill="#ffd700" />
    </g>
  `;

  let scoreBadge = '';
  if (score !== null && score !== undefined) {
    scoreBadge = `
      <!-- Glowing Score Badge -->
      <g transform="translate(${width / 2}, 65)">
        <rect x="-75" y="-22" width="150" height="44" rx="22" fill="#a855f7" opacity="0.3" filter="blur(6px)" />
        <rect x="-72" y="-20" width="144" height="40" rx="20" fill="rgba(12, 8, 24, 0.95)" stroke="#ec4899" stroke-width="2" />
        <text x="0" y="5" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="bold" letter-spacing="1">
          ${score}% MATCH
        </text>
      </g>
    `;
  }

  const svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${borderGradient}
      </defs>

      <!-- Diagonal Glossy Shine Overlays -->
      <path d="M -100 -100 L 400 -100 L -100 900 Z" fill="url(#glossyShine)" pointer-events="none" />
      <path d="M 150 -100 L 500 -100 L 950 800 L 600 800 Z" fill="url(#glossyShine)" opacity="0.6" pointer-events="none" />

      <!-- Outer Holographic Frame Border -->
      <rect x="18" y="18" width="${width - 36}" height="${height - 36}" rx="26" fill="none" stroke="url(#goldPurpleGrad)" stroke-width="5" opacity="0.95" />
      <!-- Inner White Accent Line -->
      <rect x="23" y="23" width="${width - 46}" height="${height - 46}" rx="21" fill="none" stroke="rgba(255, 255, 255, 0.25)" stroke-width="1.5" />
      <!-- Inner Dark Shadow Border -->
      <rect x="25" y="25" width="${width - 50}" height="${height - 50}" rx="19" fill="none" stroke="rgba(0, 0, 0, 0.4)" stroke-width="3" />

      <!-- Decorative Corner Star Clusters -->
      <use href="#sparkleStar" x="42" y="42" transform="scale(1.2)" />
      <use href="#sparkleStar" x="${width - 42}" y="42" transform="scale(1.2)" />
      <use href="#sparkleStar" x="42" y="${height - 42}" transform="scale(1.2)" />
      <use href="#sparkleStar" x="${width - 42}" y="${height - 42}" transform="scale(1.2)" />

      <!-- Tiny Sparkles scattered near the borders for a holographic look -->
      <use href="#sparkleStar" x="120" y="32" transform="scale(0.6)" opacity="0.8" />
      <use href="#sparkleStar" x="520" y="32" transform="scale(0.8)" opacity="0.9" />
      <use href="#sparkleStar" x="32" y="300" transform="scale(0.7)" opacity="0.75" />
      <use href="#sparkleStar" x="${width - 32}" y="550" transform="scale(0.6)" opacity="0.8" />
      <use href="#sparkleStar" x="90" y="${height - 32}" transform="scale(0.7)" opacity="0.9" />
      <use href="#sparkleStar" x="550" y="${height - 32}" transform="scale(0.8)" opacity="0.85" />

      <!-- Score Badge -->
      ${scoreBadge}

      <!-- Bottom Premium Brand Badge -->
      <g transform="translate(${width / 2}, ${height - 45})">
        <!-- Glow behind watermark badge -->
        <rect x="-95" y="-19" width="190" height="38" rx="19" fill="#a855f7" opacity="0.25" filter="blur(6px)" />
        <!-- Badge Container -->
        <rect x="-90" y="-17" width="180" height="34" rx="17" fill="rgba(12, 8, 24, 0.95)" stroke="url(#goldPurpleGrad)" stroke-width="1.5" />
        <text x="0" y="4" text-anchor="middle" fill="#ffd700" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="900" letter-spacing="2.5">
          ✦ K-CHEMISTRY ✦
        </text>
      </g>
    </svg>
  `;
  return Buffer.from(svg);
}

/**
 * Combines fan photo (blurred on the left) and idol photo (clear on the right),
 * overlays a lock icon and standard card border/overlay, and applies style color grading.
 */
export async function composeMockupCard(
  userPhotoBuffer: Buffer,
  idolPhotoBuffer: Buffer,
  score: number | null,
  grade: ColorGrade
): Promise<Buffer> {
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  const half = CARD_HALF_WIDTH;

  const [leftR, rightR] = await Promise.all([
    sharp(userPhotoBuffer).resize(half, H, { fit: "cover" }).blur(22).toBuffer(),
    sharp(idolPhotoBuffer).resize(W - half, H, { fit: "cover" }).toBuffer(),
  ]);

  // Lock icon overlay for the blurred user side
  const lockSvg = Buffer.from(`
    <svg width="${W}" height="${H}">
      <!-- Lock icon in the center of the left side (x=160, y=427) -->
      <g transform="translate(124, 391)">
        <circle cx="36" cy="36" r="32" fill="rgba(15, 10, 25, 0.85)" stroke="#a855f7" stroke-width="2.5" />
        <path d="M26 32V25c0-5.5 4.5-10 10-10s10 4.5 10 10v7m-18 0h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2V34a2 2 0 0 1 2-2z" 
              fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <!-- Cosmic Upgrade Badge diagonally at the bottom -->
      <g transform="rotate(-15, ${half/2}, ${H - 120})">
        <rect x="${half/2 - 90}" y="${H - 135}" width="180" height="28" rx="6" fill="#a855f7" />
        <text x="${half/2}" y="${H - 117}" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="1.5">
          COSMIC PREVIEW
        </text>
      </g>
    </svg>
  `);

  const cardOverlaySvg = createCardOverlaySvg(W, H, score);

  const composite = sharp({
    create: { width: W, height: H, channels: 3, background: "#000" },
  }).composite([
    { input: leftR, left: 0, top: 0 },
    { input: rightR, left: half, top: 0 },
    { input: lockSvg, left: 0, top: 0 },
    { input: cardOverlaySvg, left: 0, top: 0 }
  ]);

  return applyColorGrade(composite, grade)
    .jpeg({ quality: 85 })
    .toBuffer();
}

/**
 * Combines stylized fan photo (left) and stylized idol photo (right),
 * overlays standard card border/overlay, and applies style color grading.
 */
export async function composePremiumCard(
  userPhotoBuffer: Buffer,
  idolPhotoBuffer: Buffer,
  score: number | null,
  grade: ColorGrade
): Promise<Buffer> {
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  const half = CARD_HALF_WIDTH;

  const [leftR, rightR] = await Promise.all([
    sharp(userPhotoBuffer).resize(half, H, { fit: "cover" }).toBuffer(),
    sharp(idolPhotoBuffer).resize(W - half, H, { fit: "cover" }).toBuffer(),
  ]);

  const cardOverlaySvg = createCardOverlaySvg(W, H, score);

  const composite = sharp({
    create: { width: W, height: H, channels: 3, background: "#000" },
  }).composite([
    { input: leftR, left: 0, top: 0 },
    { input: rightR, left: half, top: 0 },
    { input: cardOverlaySvg, left: 0, top: 0 }
  ]);

  return applyColorGrade(composite, grade)
    .jpeg({ quality: 90 })
    .toBuffer();
}
