-- ============================================================================
-- 009 — profiles jadvalidagi billing ustunlarini himoyalash (P0-2)
--
-- MUAMMO: 001_initial.sql:75-76 dagi policy
--     create policy "Users can update own profile" on profiles
--       for update using (auth.uid() = id);
-- faqat "bu qator seniki'mi" deb tekshiradi. WITH CHECK yo'q, ustun cheklovi
-- yo'q. Ammo is_premium / premium_until / ai_credits / plan_tier ustunlari ham
-- aynan shu jadvalda. PUBLIC_SUPABASE_ANON_KEY brauzerga ochiq bo'lgani uchun
-- istalgan ro'yxatdan o'tgan foydalanuvchi to'g'ridan-to'g'ri PostgREST'ga:
--     PATCH /rest/v1/profiles?id=eq.<o'z-id>
--     { "ai_credits": 999999, "plan_tier": "galaxy", "is_premium": true }
-- yuborib butun paywall'ni chetlab o'tardi.
--
-- YECHIM — uch qatlam (defense in depth):
--   1) Ustun darajasidagi GRANT: anon/authenticated faqat "zararsiz" profil
--      ustunlarini yangilay oladi. Bu Postgres'ning o'zi darajasida ushlaydi.
--   2) RLS policy'ga WITH CHECK qo'shish (qator boshqa userga o'tkazilmasin).
--   3) BEFORE UPDATE trigger: agar bilning ustunlari o'zgargan bo'lsa va rol
--      service_role bo'lmasa — xato. GRANT'lar kelajakda tasodifan qayta
--      berilib ketsa ham (masalan `grant all on all tables`) himoya qoladi.
--
-- Ilova kodi profillarni FAQAT service-role client orqali yozadi
-- (getSupabaseAdmin), shuning uchun bu o'zgarish hech qanday mavjud oqimni
-- buzmaydi — tekshirildi: src/ da mijoz tomonidan profiles'ga yozish yo'q.
-- ============================================================================

-- ─── 1. Ustun darajasidagi huquqlar ─────────────────────────────────────────
revoke update on table public.profiles from anon, authenticated;

-- Foydalanuvchi o'zgartira oladigan (pul bilan bog'liq bo'lmagan) ustunlar:
grant update (name, mbti, zodiac, birth_date, photo_url)
  on table public.profiles to authenticated;

-- ─── 2. RLS policy'ni WITH CHECK bilan qayta yaratish ───────────────────────
drop policy if exists "Users can update own profile" on public.profiles;

create policy "Users can update own profile" on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ─── 3. Bilning ustunlarini qo'riqlovchi trigger ────────────────────────────
create or replace function public.guard_profile_billing_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- service_role (bizning server kodimiz) va postgres uchun cheklov yo'q.
  if current_setting('request.jwt.claims', true) is not null
     and coalesce(
           (current_setting('request.jwt.claims', true)::json ->> 'role'),
           ''
         ) = 'service_role' then
    return new;
  end if;

  if current_user in ('postgres', 'supabase_admin', 'service_role') then
    return new;
  end if;

  if new.is_premium    is distinct from old.is_premium
     or new.premium_until is distinct from old.premium_until
     or new.ai_credits    is distinct from old.ai_credits
     or new.plan_tier     is distinct from old.plan_tier then
    raise exception
      'Billing ustunlarini (is_premium, premium_until, ai_credits, plan_tier) faqat server o''zgartira oladi'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_guard_billing on public.profiles;
create trigger profiles_guard_billing
  before update on public.profiles
  for each row execute function public.guard_profile_billing_columns();

-- ============================================================================
-- ATOMIK KREDIT OPERATSIYALARI
--
-- Avval /api/generate-ai-card kreditni JS'da hisoblardi:
--     .update({ ai_credits: Math.max(0, profile.ai_credits - 10) })
-- Bu read-modify-write — parallel ikkita so'rov bir xil boshlang'ich qiymatni
-- o'qib, ikkalasi ham bitta yechimni yozadi => foydalanuvchi bitta kredit
-- evaziga ikkita rasm oladi. Quyidagi funksiyalar bitta SQL bayonotida
-- bajariladi, shuning uchun poyga (race) mumkin emas.
-- ============================================================================

-- Kredit yechish. Yetarli bo'lmasa NULL qaytaradi va hech nima o'zgarmaydi.
create or replace function public.consume_ai_credits(p_user_id uuid, p_amount integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_remaining integer;
begin
  if p_amount <= 0 then
    raise exception 'p_amount musbat bo''lishi kerak';
  end if;

  update public.profiles
     set ai_credits = ai_credits - p_amount
   where id = p_user_id
     and ai_credits >= p_amount
  returning ai_credits into v_remaining;

  return v_remaining; -- yetarli kredit bo'lmasa NULL
end;
$$;

-- Kredit qo'shish + tarifni belgilash (legacy payment webhook uchun).
create or replace function public.grant_ai_credits(
  p_user_id uuid,
  p_amount integer,
  p_tier text,
  p_premium_until timestamptz
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total integer;
begin
  update public.profiles
     set ai_credits    = ai_credits + greatest(p_amount, 0),
         plan_tier     = coalesce(p_tier, plan_tier),
         is_premium    = true,
         premium_until = p_premium_until
   where id = p_user_id
  returning ai_credits into v_total;

  return v_total;
end;
$$;

-- Kreditni qaytarish — generatsiya muvaffaqiyatsiz tugaganda.
-- Kredit generatsiyadan OLDIN atomik ravishda band qilinadi (poyga bo'lmasin),
-- Replicate xato bersa esa shu funksiya orqali qaytariladi — natijada mijoz
-- muvaffaqiyatsiz urinish uchun pul yo'qotmaydi.
create or replace function public.refund_ai_credits(p_user_id uuid, p_amount integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total integer;
begin
  update public.profiles
     set ai_credits = ai_credits + greatest(p_amount, 0)
   where id = p_user_id
  returning ai_credits into v_total;

  return v_total;
end;
$$;

-- Bu funksiyalarni FAQAT server (service_role) chaqira oladi.
revoke all on function public.refund_ai_credits(uuid, integer) from public, anon, authenticated;
grant execute on function public.refund_ai_credits(uuid, integer) to service_role;
revoke all on function public.consume_ai_credits(uuid, integer) from public, anon, authenticated;
revoke all on function public.grant_ai_credits(uuid, integer, text, timestamptz) from public, anon, authenticated;
grant execute on function public.consume_ai_credits(uuid, integer) to service_role;
grant execute on function public.grant_ai_credits(uuid, integer, text, timestamptz) to service_role;
