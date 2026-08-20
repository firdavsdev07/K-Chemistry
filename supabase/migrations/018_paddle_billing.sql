-- ============================================================================
-- 018 — Lemon Squeezy'dan Paddle Billing'ga o'tish: `payments` jadvaliga
-- Paddle ID ustunlari
--
-- `lemon_squeezy_id` SILJITILMAYDI — eski to'lovlar tarixi shu ustunga
-- bog'langan. Yangi to'lovlar `paddle_transaction_id` orqali yoziladi;
-- webhook'dagi DB-darajasidagi idempotentlik shu unique partial index'ga
-- tayanadi (bitta transaction ikki marta kredit yozib qo'ymasligi uchun).
-- ============================================================================

alter table public.payments
  add column if not exists paddle_transaction_id text,
  add column if not exists paddle_subscription_id text;

comment on column public.payments.paddle_transaction_id is
  'Paddle transaction ID (txn_...) — webhook idempotentligi shunga tayanadi.';
comment on column public.payments.paddle_subscription_id is
  'Paddle subscription ID (sub_...) — takrorlanuvchi to''lovni obunaga bog''lash uchun, majburiy emas.';

-- PostgreSQL UNIQUE index NULL qiymatlarni o'zaro teng deb hisoblamaydi, shu
-- sabab eski (NULL) qatorlar saqlanadi. Index partial emas: shunda RPC ichidagi
-- `on conflict (paddle_transaction_id)` uni ishonchli inference qila oladi.
create unique index if not exists payments_paddle_transaction_id_key
  on public.payments (paddle_transaction_id);

-- Unique emas — bitta subscription bir necha marta to'lov qiladi (har oy yangi
-- transaction), lekin obuna bo'yicha tezkor qidiruv (masalan bekor qilish
-- webhook'ida) uchun index kerak.
create index if not exists payments_paddle_subscription_id_idx
  on public.payments (paddle_subscription_id)
  where paddle_subscription_id is not null;

-- ============================================================================
-- Atomik fulfillment: bitta `transaction.completed` bir marta kredit yozsin
--
-- MUAMMO: agar webhook route avval "shu transaction allaqachon yozilganmi"
-- deb SELECT qilib, keyin INSERT+RPC chaqirsa — ikkita concurrent yetkazib
-- berish (Paddle webhook'ni bir necha marta qayta yuborishi odatiy holat)
-- ikkalasi ham SELECT'da "yo'q" ko'radi va ikkalasi ham kredit yozadi.
--
-- YECHIM: bitta SECURITY DEFINER funksiya ichida INSERT ... ON CONFLICT DO
-- NOTHING ni `payments_paddle_transaction_id_key` unique index'iga qarshi
-- bajaramiz va ROW_COUNT'ni tekshiramiz. Postgres shu unique index orqali
-- concurrent insertlardan faqat bittasiga ruxsat beradi (ikkinchisi bloklanib,
-- keyin conflict qilib 0 qator qaytaradi) — shuning uchun "kim yozdi" savoli
-- ilova kodida emas, DB darajasida hal bo'ladi. Kredit yangilanishi FAQAT shu
-- yutgan chaqiruv ichida, bitta funksiya bajarilishida (bitta transaction)
-- sodir bo'ladi.
-- ============================================================================

create or replace function public.fulfill_paddle_transaction(
  p_user_id uuid,
  p_transaction_id text,
  p_subscription_id text,
  p_amount numeric,
  p_currency text,
  p_tier text,
  p_credits integer,
  p_premium_until timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rows integer;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required';
  end if;

  if p_transaction_id is null or length(trim(p_transaction_id)) = 0 then
    raise exception 'p_transaction_id is required';
  end if;

  if p_subscription_id is not null and length(trim(p_subscription_id)) = 0 then
    raise exception 'p_subscription_id must not be empty when provided';
  end if;

  if p_credits is null or p_credits <= 0 then
    raise exception 'p_credits must be positive';
  end if;

  if p_tier is null or length(trim(p_tier)) = 0 then
    raise exception 'p_tier is required';
  end if;

  insert into public.payments
    (user_id, paddle_transaction_id, paddle_subscription_id, order_id, status, amount, currency)
  values
    (p_user_id, p_transaction_id, p_subscription_id, p_transaction_id, 'completed', p_amount, p_currency)
  on conflict (paddle_transaction_id) do nothing;

  get diagnostics v_rows = row_count;

  -- Boshqa (concurrent yoki qayta yuborilgan) chaqiruv bu transaction'ni
  -- allaqachon yozib bo'lgan — profil takror mutatsiya qilinmasin.
  if v_rows = 0 then
    return false;
  end if;

  update public.profiles
     set ai_credits    = p_credits,
         plan_tier     = p_tier,
         is_premium    = true,
         premium_until = p_premium_until
   where id = p_user_id;

  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    raise exception 'profile not found for user %', p_user_id;
  end if;

  return true;
end;
$$;

revoke all on function public.fulfill_paddle_transaction(uuid, text, text, numeric, text, text, integer, timestamptz)
  from public, anon, authenticated;
grant execute on function public.fulfill_paddle_transaction(uuid, text, text, numeric, text, text, integer, timestamptz)
  to service_role;
