-- ============================================================================
-- 017 — Oylik obuna: kreditni QO'SHISH emas, YANGILASH (reset)
--
-- 009 dagi `grant_ai_credits()` kreditni jamlardi (ai_credits + p_amount). Oylik
-- obunada bu noto'g'ri: ishlatilmagan kredit to'planib borsa, mijoz bir necha oy
-- to'lab zaxira yig'gach obunani bekor qilib uni uzoq ishlatib yurardi. Kredit —
-- oylik ruxsat, jamg'arma emas. `grant_ai_credits()` qoldirildi (admin qo'lda
-- kredit berishi uchun), faqat webhook endi uni chaqirmaydi.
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

-- Faqat service_role chaqira oladi — aks holda 009 da yopilgan teshik qaytadi.
revoke all on function public.reset_ai_credits(uuid, integer, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.reset_ai_credits(uuid, integer, text, timestamptz)
  to service_role;
