# K-Chemistry

K-pop muxlislari uchun "kosmik moslik" ilovasi. Foydalanuvchi o'z bias'ini
tanlaydi, ism/MBTI/tug'ilgan sana va qiziqishlarini kiritadi — AI esa 45–98
oralig'ida moslik ballini va she'riy o'qishni generatsiya qiladi. Premium
tarifda foydalanuvchi o'z fotosini yuklab, idol bilan birga "duo karta"
yaratishi mumkin.

> Ilova ko'ngilochar mahsulot. Ballar va matnlar — badiiy, AI tomonidan
> yaratilgan kontent. Hech qanday artist, guruh yoki agentlik bilan
> aloqador emas.

## Stack

| Qatlam | Texnologiya |
|---|---|
| Framework | SvelteKit 2 + Svelte 5 (runes) |
| Styling | Tailwind CSS v4, glass-morphism, dark theme |
| DB / Auth / Storage | Supabase (Postgres + RLS + Auth) |
| Matnli AI | Azure OpenAI — `gpt-4o` |
| Rasm AI | Replicate — `fofr/face-to-many` (InstantID) |
| Rasm ishlash | sharp (SVG → PNG/WebP, kompozitsiya) |
| To'lov | Paddle Billing (merchant of record) |
| Deploy | Vercel (`adapter-vercel`) |

## Boshlash

Loyihada **pnpm** ishlatiladi.

```sh
pnpm install
cp .env.example .env    # keyin haqiqiy qiymatlarni to'ldiring
pnpm run dev
```

`.env.example` dagi barcha o'zgaruvchilar kerak. `TELEGRAM_*` sozlanmasa ilova
ishlayveradi (contact forma va alertlar o'chiq bo'ladi), qolganlari majburiy.

Matnli AI uchun `AZURE_OPENAI_API_KEY` va `AZURE_OPENAI_ENDPOINT` majburiy;
`AZURE_OPENAI_DEPLOYMENT_NAME` (default `gpt-4o`) va `AZURE_OPENAI_API_VERSION`
sozlanmasa default qiymat ishlatiladi. Azure'da model nomi emas, **deployment**
nomi uzatiladi — shuning uchun kodda model tanlash parametri yo'q.

```sh
pnpm run check    # svelte-check (tiplar)
pnpm run build    # prod build
pnpm run preview  # build'ni lokal ko'rish
```

## Migratsiyalar

`supabase/migrations/` dagi SQL fayllar **qo'lda**, tartib bo'yicha Supabase
Dashboard → SQL Editor orqali qo'llanadi (loyihada to'g'ridan-to'g'ri Postgres
ulanishi yo'q, faqat REST kalitlari).

| Fayl | Nima qiladi |
|---|---|
| `001_initial.sql` | Asosiy sxema: idols, profiles, tests, payments + RLS |
| `002_fix_trigger.sql` | Signup trigger tuzatishi |
| `003_add_gender.sql` | `idols.gender` |
| `004_photo_upload.sql` | `profiles.photo_url` + storage RLS |
| `005_add_credits.sql` | `ai_credits`, `plan_tier` |
| `006_admin_settings.sql` | `app_config` (narxlar, chegirmalar) |
| `007_database_optimization.sql` | Indekslar, autovacuum |
| `008_seed_100_idols.sql` | 96 ta idol seed |
| `009_fix_profiles_rls.sql` | **Billing ustunlarini himoyalash + atomik kredit RPC** |
| `010_rate_limits.sql` | Serverless'da ishlaydigan rate limit |
| `011_verify_mv_ids.sql` | Soxta `youtube_mv_id` larni tozalash |
| `012_revoke_credits_on_refund.sql` | Legacy refund kredit himoyasi |
| `013_fix_signup_trigger.sql` | Signup profil triggerini tiklash |
| `014_ai_cards_storage_rls.sql` | AI kartalar uchun Storage RLS |
| `015_close_anon_test_insert.sql` | Anonim test insertini yopish |
| `016_showcase.sql` | Ommaviy showcase sxemasi |
| `017_monthly_subscription_credits.sql` | Oylik kreditni jamlamasdan yangilash |
| `018_paddle_billing.sql` | Paddle ID'lari va atomik transaction fulfillment |

Migratsiyalarni raqam tartibida qo'llang. Paddle checkout/webhook'ni yoqishdan
oldin `018_paddle_billing.sql` qo'llangan bo'lishi shart.

## Paddle Billing

⚠️ Kod faqat **live** Paddle bilan ishlaydi — sandbox tarmog'i (`sandbox-api.paddle.com`,
`sandbox-vendors.paddle.com`) kodda umuman ishlatilmaydi. Hamma sozlash
[Paddle Live dashboard](https://vendors.paddle.com/)da qilinadi. Live hisob
Paddle tomonidan biznes sifatida tasdiqlangan bo'lishi shart — aks holda live
API so'rovlari xato qaytaradi.

1. Paddle → **Catalog → Products** da har bir tarif uchun product yarating.
2. Har product ichida USD monthly recurring price yarating.
3. Price ID'larini (`pri_...`) `PADDLE_PRICE_COSMIC`,
   `PADDLE_PRICE_SUPERNOVA`, `PADDLE_PRICE_GALAXY` ga yozing.
4. To'lov oqimini tekshirish uchun alohida **Payment Test** product va `$1/month`
   price yarating; ID'ni `PADDLE_PRICE_TEST` ga yozing.
5. Test tarifini `/pricing` sahifasida vaqtincha ko'rsatish uchun
   `PADDLE_TEST_TIER_ENABLED=true` qiling. Sinov tugagach `false` ga qaytaring.
6. **Developer tools → Authentication → Client-side tokens** da live
   client-side token yarating; qiymatni `PUBLIC_PADDLE_CLIENT_TOKEN` ga yozing
   (bu token brauzerga ochiq bo'lishi mumkin — API key emas).
7. **Checkout → Checkout settings** da default payment link sifatida
   `<PUBLIC_APP_URL>/pay` ni belgilang — bu Paddle.js'ni yuklab overlay
   checkout'ni ochadigan sahifa (`src/routes/pay`). Live uchun production
   domain approval talab qilinadi.
8. **Developer tools → Notifications** da destination URL'ni
   `https://<domain>/api/payment` qilib yarating va secret'ni
   `PADDLE_WEBHOOK_SECRET` da saqlang.

Kerakli webhook eventlari:

- `transaction.completed` — to'lovni tasdiqlaydi va kreditni atomik yangilaydi;
- `subscription.created`, `subscription.activated`, `subscription.updated` —
  obuna muddatini sinxronlaydi;
- `subscription.canceled` — to'langan davr oxirigacha kirishni saqlaydi;
- `subscription.past_due` — dunning holatini ogohlantiradi, kredit bermaydi.

Live konfiguratsiyasi:

```sh
PADDLE_API_KEY=pdl_live_apikey_...
PADDLE_WEBHOOK_SECRET=pdl_ntfset_...
PUBLIC_PADDLE_CLIENT_TOKEN=live_...
PADDLE_PRICE_COSMIC=pri_...
PADDLE_PRICE_SUPERNOVA=pri_...
PADDLE_PRICE_GALAXY=pri_...
```

`PADDLE_PRICE_TEST` va `PADDLE_TEST_TIER_ENABLED=true` faqat `$1` to'lov
oqimini live'da sinash uchun vaqtincha qo'yiladi — bu haqiqiy moliyaviy
transaction hisoblanadi, sinov tugagach ikkalasini ham o'chiring.

## Arxitektura eslatmalari

- **Kredit = 10 birlik bitta AI karta.** Kredit generatsiyadan OLDIN atomik
  ravishda band qilinadi (`consume_ai_credits`), xato bo'lsa qaytariladi
  (`refund_ai_credits`) — poyga ham, muvaffaqiyatsiz urinish uchun to'lov ham yo'q.
- **Paddle fulfillment** faqat `transaction.completed` da bajariladi.
  `fulfill_paddle_transaction` RPC payment yozuvi va oylik kredit resetini bitta
  DB transaction ichida bajaradi; takroriy webhook kreditni ikki marta bermaydi.
- **Billing ustunlari** (`is_premium`, `premium_until`, `ai_credits`,
  `plan_tier`) faqat `service_role` orqali yoziladi. Ustun darajasidagi GRANT +
  trigger bilan qo'riqlangan (009).
- **Idol yarmining stylize keshi** — `idol-refs/stylized/<slug>_<style>.webp`.
  Idol portreti hamma uchun bir xil, shuning uchun bir marta generatsiya
  qilinadi; bu Replicate xarajatining ~yarmini tejaydi.
- **Rate limit** Postgres'da (`010`), in-memory faqat DB ishlamay qolgandagi zaxira.
- **OG rasmi** `/api/og/[id]` da sharp orqali runtime'da chiziladi.
- **`$env/static/private` diqqat bilan** — u build vaqtida hal bo'ladi, ya'ni
  `.env` da yo'q o'zgaruvchini import qilish butun build'ni sindiradi. Ixtiyoriy
  o'zgaruvchilar uchun `$env/dynamic/private` ishlating.

## Xavfsizlik

- `.env` hech qachon commit qilinmaydi. `.env.example` **tracked** — u yerga
  faqat placeholder yoziladi (CI'da gitleaks tekshiradi).
- `/api/dev/activate-premium` va `/test-checkout` faqat `dev` rejimda ochiq.
- Admin sessiyasi — HMAC bilan imzolangan, 12 soatlik muddatli token.
