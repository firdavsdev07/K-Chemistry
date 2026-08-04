-- ============================================================================
-- 016 — Ommaviy galereya (showcase feed) — audit P2-9
--
-- MUAMMO: /gallery faqat login qilgan foydalanuvchining SHAXSIY kartalarini
-- ko'rsatadi. Platforma ichida hech qanday viral halqa yo'q — o'sish 100%
-- tashqi ijtimoiy tarmoqlarga bog'liq. Bu janr uchun ("bir marta spike,
-- keyin o'lim") jiddiy risk.
--
-- YECHIM: foydalanuvchi O'Z XOHISHI bilan kartasini ommaviy qiladi.
--
-- MAXFIYLIK: bu ochiq rozilik (opt-in) — hech narsa avtomatik ommaviy
-- bo'lmaydi. Kartada foydalanuvchining stylize qilingan rasmi bor, shuning
-- uchun standart holat DOIM yopiq. Foydalanuvchi istalgan vaqtda qaytarib
-- oladi (delete). Ismi ixtiyoriy — ko'rsatiladigan nom alohida ustunda,
-- bo'sh bo'lsa "Anonymous" deb chiqadi.
-- ============================================================================

create table if not exists public.showcase_cards (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  -- user-photos bucket ichidagi yo'l: ai-cards/{user_id}/{fayl}.webp
  card_path    text not null,
  display_name text,
  idol_name    text,
  score        integer check (score is null or (score >= 0 and score <= 100)),
  created_at   timestamptz not null default now(),

  -- Bitta kartani ikki marta ulashib bo'lmaydi
  unique (card_path)
);

create index if not exists showcase_cards_created_at_idx
  on public.showcase_cards (created_at desc);
create index if not exists showcase_cards_user_id_idx
  on public.showcase_cards (user_id);

alter table public.showcase_cards enable row level security;

-- Ommaviy feed — hamma o'qiy oladi (login shart emas)
create policy "Anyone can read showcase" on public.showcase_cards
  for select using (true);

-- Yozish/o'chirish faqat server orqali (service_role). Mijoz to'g'ridan-to'g'ri
-- yoza olmasin: card_path boshqa odamning papkasiga ko'rsatilishi mumkin edi.
revoke insert, update, delete on table public.showcase_cards from anon, authenticated;
