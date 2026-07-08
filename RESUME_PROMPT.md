# K-Chemistry — Trading-Card Redesign: davom ettirish uchun prompt

Quyidagini keyingi Claude Code sessiyasida ishlatish uchun nusxalab yuboring.

---

## Kontekst

`/test` va `/result/[id]` sahifalarini eski glass-morphism uslubidan PLAN.md'dagi
trading-card/chibi K-pop estetikasiga (referens: repo root'dagi `1.png`–`4.png`)
to'liq qayta qurdik. To'liq reja fayli: `/home/firdavs/.claude/plans/giggly-skipping-crown.md`
(agar hali mavjud bo'lsa — o'qib chiqing, u yerda butun arxitektura tavsiflangan).

## Bajarilgan ishlar (barchasi `svelte-check` 0 xato bilan tasdiqlangan, brauzerda skrinshot qilingan)

**Yangi umumiy komponentlar/util'lar (Phase A):**
- `src/lib/components/trading-card/` — `BurstStage.svelte`, `TradingCard.svelte`,
  `VerticalNameStrip.svelte`, `LogoBar.svelte`
- `src/lib/card/` — `constellation.ts` (seeded star generator), `burst.ts` (SVG sunburst
  wedge generator), `score-tiers.ts`, `layout.ts`, `types.ts`
- `src/app.css`'ga qo'shildi: `.burst-bg`, `.diagonal-type`, `.ink-outline`,
  `.contour-frame`, `.vertical-strip`, `.logo-bar` + `Fredoka` shrifti (chibi/comic uslub)

**`/result/[id]` sahifasi (Phase B):** hero score-card endi `TradingCard` + `BurstStage` +
`VerticalNameStrip`, "Your Connection"/"Deep Analysis" bo'limlari `LogoBar` caption +
`contour-frame` panellar bilan.

**`/test` sahifasi (Phase C):** barcha 3 qadam qayta qurildi — 1-qadam (poster-karta +
GroupScene 3D, desktop'da 2-ustunli layout), 2-qadam (siqilgan tasdiqlash strip), 3-qadam
(contour-frame doiralar, yagona burst-bg fon). Eski orbit-ring/blob-soup kod va
`orbit-spin-a/b/c`/`orbit-pulse-glow` keyframe'lar `app.css`dan o'chirildi (Phase E).

**Karta generatsiya konsolidatsiyasi (Phase D):** `card-generator.ts`
(Instagram/TikTok export), `duo-card.ts` (Duo Card PNG) va `ShareCard.svelte`
(live preview, 3 frame: seal/photocard/poster) — barchasi endi `src/lib/card/`
umumiy modullaridan foydalanadi, bir xil sunburst+contour-frame ko'rinishda.

## Qolgan tasklar

1. **`/dashboard` sahifasini desktop uchun qayta dizayn qilish** — hali boshlanmagan.
   Hozirgi holat: mobil dizayn shunchaki kengaytirilgan, haqiqiy desktop composition yo'q.
   Trading-card tilini (`TradingCard`, `LogoBar`, `.contour-frame`) shu yerga ham
   qo'llash kerak — `/result` va `/test` bilan bir xil vizual tizim.
2. **GLB modellarni almashtirish** — foydalanuvchi (men) hali mos rigged low-poly
   chibi-uslubdagi CC0/CC-BY modellarni topmagan (`static/models/idol-male.glb`,
   `idol-female.glb` — hozirgi Quaternius placeholder'lar generic, chibi emas).
   Qidirish mezonlari: CC0 litsenziya, texturasiz/vertex-color (runtime tint uchun),
   past poly-count, rigged. Manba tavsiyalari: poly.pizza, Sketchfab, Kenney.nl.
   Topilgach: `gltf-transform optimize --compress draco` bilan siqib almashtiriladi.

## Diqqat qilinadigan narsalar (keyingi ishlovchiga)

- `.diagonal-type` klassini hech qachon `display:inline-block` qilmang — bu oldin
  `<h1>`ni yonidagi `inline-flex` elementga "bir qatorga" chiqarib, joylashuv buzilishiga
  sabab bo'lgan edi (tuzatilgan, lekin ehtiyot bo'ling).
- `.contour-frame`ni `rounded-full` bilan birga ishlatmang — ikkalasi ham global
  utility klass, `border-radius` specificity/cascade order tufayli to'qnashadi;
  doira kerak bo'lsa inline `style="border-radius:50%"` ishlating.
- Foto/Duo Card funksiyasi `supabase/migrations/004_photo_upload.sql`ga bog'liq —
  agar hali qo'llanilmagan bo'lsa, avval shuni tekshiring.
- Premium holatni (Deep Analysis, Duo Card) real brauzerda tekshirib bo'lmaydi
  (Google OAuth kerak) — faqat kod darajasida/skeleton holatda tasdiqlangan.
