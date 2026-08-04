-- ============================================================================
-- 012 — Refund bo'lganda kreditni qaytarib olish
--
-- MUAMMO (webhook testida topildi): `order_refunded` hodisasi premiumni
-- o'chirar, lekin ai_credits ga tegmasdi. Ya'ni:
--     $7.99 to'la -> 750 kredit ol -> refund so'ra -> pul qaytdi, kredit qoldi.
-- Bu bepul kredit olishning ochiq yo'li edi.
--
-- `consume_ai_credits` bu yerga to'g'ri kelmaydi — u kredit YETARLI bo'lmasa
-- umuman ishlamaydi (NULL qaytaradi). Refundda esa foydalanuvchi kreditning
-- bir qismini allaqachon sarflagan bo'lishi mumkin: shunda bor qanchasini
-- olamiz va nolda to'xtaymiz (minusga tushirmaymiz).
-- ============================================================================

create or replace function public.revoke_ai_credits(p_user_id uuid, p_amount integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_remaining integer;
begin
  update public.profiles
     set ai_credits = greatest(0, ai_credits - greatest(p_amount, 0))
   where id = p_user_id
  returning ai_credits into v_remaining;

  return v_remaining;
end;
$$;

revoke all on function public.revoke_ai_credits(uuid, integer) from public, anon, authenticated;
grant execute on function public.revoke_ai_credits(uuid, integer) to service_role;
