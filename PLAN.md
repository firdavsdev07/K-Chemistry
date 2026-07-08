# K-Chemistry — Katta Reja (2026-07-05)

> Maqsad: "oddiy web sayt" emas — **san'at asari** darajasidagi interaktiv tajriba.
> Referens estetika: `1.png`–`4.png` (chibi/illustratsiya K-pop trading-card uslubi,
> pushti-binafsha palitra, jirniy retro tipografiya, karta-format kompozitsiya).

---

## 0. Art Direction — referens rasmlardan xulosa

| Rasm | Nima beradi |
|---|---|
| `1.png` (Saja Boys "BABY" karta) | **Trading-card format**: vertikal karta, katta vertikal yozuv, diagonal fon nurlari, qalin kontur illustratsiya |
| `2.png` (chibi BLACKPINK / BACK PAIN) | **Chibi guruh kompozitsiyasi** + parodiya-yumor toni; logo-bar pastda |
| `3.png` (Jennie foto→vektor) | **Foto → stilizatsiya konversiya** — premium karta funksiyasining asosi: haqiqiy foto burchakda, katta stilizatsiya versiyasi markazda, takrorlanuvchi ism-tipografiya |
| `4.png` (illustratsiya guruh) | **Guruh sahnasi** — 4 figura dinamik pozada, bir tonli fon — test sahifasidagi "jamoa" sahnasi uchun kompozitsion referens |

**Umumiy til:** illustratsiya > fotorealizm. Bu bizning huquqiy strategiyamizga ham mos —
haqiqiy idol rasmlari ishlatilmaydi, hamma narsa stilizatsiya/3D/illustratsiya.

---

## 1. 3D qatlam (three.js + GLB)

### Asset tanlovi (hal qilindi)
- **Quaternius — Universal Base Characters** (CC0, bepul tier: 1 erkak + 1 ayol, ~13k tris, rigged, GLB).
  Manba: https://quaternius.itch.io/universal-base-characters
- Foydalanuvchi qo'lda yuklab `static/models/` ga qo'yadi (itch.io avtomatik yuklashga ruxsat bermaydi).
- Keyinroq xohlasak Kenney "Blocky Characters" (CC0) bilan almashtirish mumkin — pipeline bir xil.

### Qayerda nima ko'rinadi
1. **Landing (`/`)**: 1–2 dekorativ suzuvchi element (past-poly kristal/yulduz yoki
   idol siluet) — hero atmosferasini kuchaytiradi. Sekin aylanish + parallax mouse-follow.
2. **Test 1-qadam (`/test`)**: karta grid **butunlay olib tashlanadi**. O'rnida:
   - Markazda **bitta "jamoa" 3D sahnasi** — o'sha 2 bazaviy modelning 4–5 nusxasi
     turli pozada (4.png kompozitsiyasi kabi), har biri turli mashhur guruh rangida tint.
   - Ostida faqat **search input** — guruh tablari YO'Q, karta YO'Q.
   - Qidiruv natijalari oddiy matn ro'yxati (ism + guruh + MBTI badge) — dropdown/list.
   - **Reaksiya**: mos natija topilganda sahna porlashi kuchayadi, tanlanganda
     kamera bitta figuraga yaqinlashadi va u idol rangiga to'liq tint bo'ladi.
3. **Test 2-qadam**: tanlangan idol jinsiga qarab erkak/ayol modeli, idol rangida,
   sekin aylanadi (hozirgi orbit-orrery o'rnini oladi).
4. **Lottie to'liq o'chiriladi**: `lottie-web` dependency, `LottiePlayer.svelte`,
   `static/animations/*.json` — hammasi ketadi. 3-qadam (loading) sahnasi CSS orbit
   spheres'da qoladi (allaqachon chiroyli, Lottie heart o'rniga CSS/SVG puls yurak).

### Performance byudjeti (qattiq qoida)
- Bir vaqtda **faqat bitta WebGL context**. Sahifadan chiqishda `renderer.dispose()` +
  geometriya/material dispose — iOS Safari "too many contexts" oldini olish.
- three.js faqat `import()` dynamic — asosiy bundle'ga kirmaydi (~130KB gzip lazy chunk).
- GLB'lar: jami 2 fayl, Draco/Meshopt bilan siqish (`gltf-transform optimize`) —
  maqsad har biri < 500KB. Bir marta yuklanadi, brauzer keshida qoladi.
- `matchMedia('(prefers-reduced-motion)')` yoki `navigator.hardwareConcurrency <= 4`
  bo'lsa → 3D o'rniga hozirgi CSS fallback (StarField + gradient).
- Tab background → `requestAnimationFrame` to'xtaydi (visibilitychange).
- Yangi komponent: `src/lib/components/three/Scene3D.svelte` (umumiy wrapper:
  lazy init, resize, dispose) + `IdolAvatar.svelte`, `GroupScene.svelte`.

---

## 2. Test sahifasi qayta qurilishi (search-first UX)

**Nega:** karta grid 12 ta idol borligini oshkor qiladi. Search-first UX katalog
hajmini yashiradi (Spotify qidiruvi kabi — hech kim "nechta qo'shiq bor" deb his qilmaydi).

- 1-qadam: 3D jamoa sahnasi + search input + natija ro'yxati (yuqorida).
- `IdolCard.svelte` grid'dan olib tashlanadi (komponent hozircha qoladi — dashboard
  tarixida ishlatilishi mumkin).
- Search flow: yozganda debounce (250ms) → avval lokal DB'dan qidiradi →
  **topilmasa** "✦ Yulduzlardan so'raymiz..." tugmasi chiqadi → Researcher pipeline
  (3-bo'lim) ishga tushadi.

---

## 3. AI pipeline — multi-agent Groq

### Arxitektura (3 bosqich)
```
[Researcher] → (faqat DB'da yo'q idol uchun) idol ma'lumotini topadi
     ↓ idols jadvaliga saqlanadi (bir marta — keyin kesh)
[Thinker]    → reasoning model: moslik tahlili, "nima uchun" mantiqi
     ↓ tahlil xulosasi (ichki, foydalanuvchiga ko'rinmaydi)
[Writer]     → ijodiy model: yakuniy JSON (score, insights, premiumData)
                Thinker xulosasini chiroyli, she'riy tilga o'giradi
```

- **Researcher**: Groq `compound-beta` (built-in web search bor) — idol ismi →
  guruh, MBTI, zodiac, tug'ilgan sana, personality keywords, jins (3D model tanlash
  uchun!), rang (fan community rangi). Natija `idols` jadvaliga `is_featured=false`
  bilan insert. Validatsiya: haqiqatan K-pop idolmi tekshirish (prompt guard) —
  bo'lmasa rad etish. Bir idol faqat BIR marta research qilinadi.
- **Thinker**: reasoning model (masalan `deepseek-r1-distill-llama-70b` yoki
  `qwen-qwq-32b` — Groq'da tez) — MBTI dinamikasi, zodiac mosligi bo'yicha mantiqiy tahlil.
- **Writer**: `llama-3.3-70b-versatile` (hozirgi) — yakuniy javob, JSON format.
- Fayl tuzilishi: `src/lib/server/ai/` papka — `pipeline.ts`, `researcher.ts`,
  `thinker.ts`, `writer.ts`, `keys.ts`. Eski `groq.ts`/`claude.ts` shu ichiga ko'chadi.

### API key pool (bir nechta token)
- `GROQ_API_KEYS=key1,key2,key3` (vergul bilan) — `keys.ts` round-robin +
  429 kelganda avtomatik keyingi keyga o'tish (failover), har key uchun cooldown tracking.
- ⚠️ **Ochiq aytish kerak:** bir kishining bir nechta bepul account ochishi Groq
  Terms of Service'ga zid bo'lishi ehtimoli katta — account'lar ban bo'lishi mumkin.
  Xavfsizroq yo'llar: (a) Groq Dev Tier (arzon, credit-based), (b) key pool'ni
  **turli provayderlar** bilan aralashtirish: Groq + Cerebras (bepul tier) +
  Mistral (bepul tier) — bitta provider qiynalsa boshqasiga failover. Kod bunga
  tayyor qilinadi (provider-agnostic interface), qarorni siz qilasiz.
- Rate-limit himoyamiz (`rate-limit.ts`) allaqachon bor — foydalanuvchi tomonda
  5/soat anon, 15/soat auth qoladi.

---

## 4. Foto upload + Premium "Duo Card" (eng kuchli yangi funksiya)

### Flow
1. Foydalanuvchi test paytida (2-qadam, ixtiyoriy) yoki natija sahifasida
   **o'z rasmini yuklaydi**.
2. Natija chiqqach, **premium foydalanuvchi** uchun: uning rasmi + idol
   stilizatsiyasi bitta kartaga birlashtiriladi (3.png uslubi — foto burchakda
   kichik, stilizatsiya versiya markazda katta, ismlar takror-tipografiya,
   score + insight yozuvlari bilan) — 1.png trading-card formatida ham variant.

### Texnik yo'l — 2 bosqichli
- **Bosqich A (tez, deterministik, bepul):** `sharp` + `canvas` (ikkalasi allaqachon
  package.json'da!) bilan server-side kompozitsiya: foydalanuvchi fotosi duotone/
  posterize filtr bilan (idol rangi palitrasiga), idol tomoni — 3D render yoki
  konstellyatsiya-illustratsiya, tipografiya SVG qatlam. Har doim ishlaydi, pul yo'q.
- **Bosqich B (AI stilizatsiya, keyinroq):** foto → chibi/vektor illustratsiya
  konversiya (3.png dagi kabi) — bu **image-generation model** talab qiladi
  (Groq buni qilolmaydi). Variantlar: Gemini image (arzon), Flux via fal.ai/Replicate
  (~$0.01–0.04/rasm). Faqat premium uchun bo'lgani uchun narx oqlanadi
  ($3/oy obuna ichida ~5-10 karta limit). Qaror keyin.

### Idol tomoni — huquqiy chegara (muhim)
Kartada idolning **haqiqiy fotosi ishlatilmaydi** (yuqoridagi strategiya).
Idol tomoni: 3D avatar render (idol rangida) yoki generik illustratsiya + ism.
Eslatma: hatto stilizatsiya qilingan real shaxs tasviri ham likeness-risk —
shuning uchun idol tomonini abstrakt/generik saqlash eng xavfsizi.

### Infratuzilma
- Supabase Storage bucket `user-photos` (private, RLS: faqat egasi o'qiydi).
- Upload cheklovi: max 5MB, jpg/png/webp, server-side `sharp` bilan resize (1024px).
- `profiles` jadvaliga `photo_url` ustuni (migration 003).
- Maxfiylik: profil sozlamasida "rasmni o'chirish" tugmasi; foto faqat karta
  generatsiyasi uchun ishlatiladi degan izoh.
- Yangi endpoint: `POST /api/upload-photo`, `POST /api/duo-card`.

---

## 5. Result sahifasi — san'at darajasiga ko'tarish

Hozirgi holat: toza, lekin "oddiy web sayt". Qo'shiladigan qatlamlar:
- Score reveal momenti: raqam chiqishidan oldin qisqa "kosmik" kutish sahnasi
  (yulduzlar yaqinlashadi → portlash → raqam) — bu **moment** ilovaning eng
  ko'p share qilinadigan nuqtasi, unga teatr kerak.
- Premium bo'lsa: Duo Card preview to'g'ridan-to'g'ri natija sahifasida
  (karta 3D tilt hover effekti bilan — perspective transform).
- Trading-card tipografiya aksentlari (1.png dagi vertikal yozuv uslubi
  seksiya sarlavhalarida).

---

## 6. Ishlar tartibi (fazalar)

| Faza | Ish | Bog'liqlik |
|---|---|---|
| **F1** | Lottie olib tashlash + test sahifa search-first qayta qurish (3D siz, CSS placeholder bilan) | — |
| **F2** | three.js pipeline (`Scene3D.svelte`) + GLB modellar integratsiyasi (jamoa sahnasi + 2-qadam avatar) | GLB fayllar qo'lda yuklanishi kerak |
| **F3** | AI pipeline: `ai/` papka, key pool + failover, Researcher (compound-beta) → dynamic idol qo'shish | Qo'shimcha API keylar |
| **F4** | Foto upload (Storage + endpoint + profil UI) | Migration 003 |
| **F5** | Duo Card Bosqich A (sharp/canvas kompozitsiya) + result sahifada preview | F4 |
| **F6** | Landing 3D dekor + result sahifa "teatr" qatlami | F2 |
| **F7** | (keyin) Duo Card Bosqich B — AI stilizatsiya provayderi tanlash | F5, byudjet qarori |

Har faza alohida deploy qilinadigan, orqaga qaytariladigan bo'lak.

---

## 7. Sizdan kerak bo'ladigan narsalar (blockerlar)

1. **GLB modellar**: Quaternius Universal Base Characters (bepul tier) yuklab,
   `static/models/` ga qo'yish — F2 uchun.
2. **Groq qo'shimcha keylar** (yoki Cerebras/Mistral keylari — tavsiyam aralash
   pool) — F3 uchun. `.env` ga `GROQ_API_KEYS=...` formatida.
3. **Qaror (F7 uchun, shoshilinch emas):** AI rasm stilizatsiyasiga oyiga
   qancha byudjet ajratiladi.
