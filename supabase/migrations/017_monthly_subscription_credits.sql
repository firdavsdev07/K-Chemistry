-- ============================================================================
-- 017 — Oylik obuna: kreditni QO'SHISH emas, YANGILASH (reset)
--
-- MUAMMO: 009 dagi `grant_ai_credits()` kreditni jamlab borardi:
--     ai_credits = ai_credits + p_amount
-- Bu bir martalik xarid modeli uchun to'g'ri edi. Oylik obunada esa noto'g'ri:
-- mijoz 250 kreditning 40 tasini ishlatsa, keyingi oy 460 ta bo'lardi. Bir
-- necha oy to'lab zaxira to'plagach obunani bekor qilib, o'sha zaxirani uzoq
-- vaqt ishlatib yurish mumkin edi — ya'ni "obuna" amalda chegirmali bir
-- martalik xaridga aylanardi.
--
-- YECHIM: kredit — oylik RUXSAT, jamg'arma emas. Har to'lovda qiymat aynan
-- tarif miqdoriga tenglashtiriladi.
--
-- `grant_ai_credits()` O'CHIRILMAYDI — u hali ham kerak bo'lishi mumkin
-- (masalan admin panelidan qo'lda kredit sovg'a qilish yoki kelajakda
-- bir martalik "kredit paketi" sotish). Faqat webhook endi uni chaqirmaydi.
-- ============================================================================

create or replace function public.reset_ai_credits(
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
     set ai_credits    = greatest(p_amount, 0),   -- QO'SHISH emas, TENGLASHTIRISH
         plan_tier     = coalesce(p_tier, plan_tier),
         is_premium    = true,
         premium_until = p_premium_until
   where id = p_user_id
  returning ai_credits into v_total;

  return v_total;
end;
$$;

-- Bu funksiyani FAQAT server (service_role) chaqira oladi. Aks holda
-- foydalanuvchi o'ziga to'g'ridan-to'g'ri kredit yozib olardi — aynan 009 da
-- yopilgan teshikning takrori bo'lardi.
revoke all on function public.reset_ai_credits(uuid, integer, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.reset_ai_credits(uuid, integer, text, timestamptz)
  to service_role;
