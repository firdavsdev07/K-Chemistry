-- ============================================================================
-- 015 — Anonim cheklovsiz test insertini yopish (audit P2-4)
--
-- MUAMMO: 001_initial.sql:88 —
--     create policy "Anyone can insert tests" on tests
--       for insert with check (true);
-- PUBLIC_SUPABASE_ANON_KEY brauzerga ochiq bo'lgani uchun istalgan odam
-- to'g'ridan-to'g'ri PostgREST'ga POST /rest/v1/tests yuborib, jadvalni
-- cheksiz spam bilan to'ldira olardi. Ilovadagi rate limit bu yo'lni umuman
-- ko'rmaydi — u faqat /api/ai endpointini qo'riqlaydi.
--
-- YECHIM: mijozdan insert huquqini butunlay olib tashlaymiz.
--
-- Bu HECH NARSANI buzmaydi: tekshirildi — `tests` jadvaliga yozadigan yagona
-- joy `src/routes/api/ai/+server.ts` va u service-role client ishlatadi
-- (getSupabaseAdmin), ya'ni RLS'ga umuman tegmaydi. Anonim foydalanuvchilar
-- avvalgidek test topshiraveradi — faqat endi majburan /api/ai orqali, ya'ni
-- rate limit (010) ostida.
--
-- O'qish o'zgarmaydi: "Anyone can read public tests" va "Users can read own
-- tests" policy'lari joyida qoladi, natija havolalari ishlayveradi.
-- ============================================================================

drop policy if exists "Anyone can insert tests" on public.tests;

revoke insert on table public.tests from anon, authenticated;

-- Yangilash ham faqat server orqali bo'lsin — /api/claim-test service-role
-- ishlatadi, mijozdan to'g'ridan-to'g'ri yangilash zarurati yo'q.
drop policy if exists "Users can update own tests" on public.tests;

revoke update on table public.tests from anon, authenticated;
