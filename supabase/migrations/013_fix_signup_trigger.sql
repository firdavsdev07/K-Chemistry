-- ============================================================================
-- 013 — Ro'yxatdan o'tishda profil yaratilmayotgani (tekshiruvda topildi)
--
-- MUAMMO: Admin API orqali yangi foydalanuvchi yaratilganda `profiles` jadvalida
-- unga mos qator PAYDO BO'LMADI. Tekshirildi: auth'da 2 ta foydalanuvchi,
-- profiles'da 1 ta qator.
--
-- Nega ko'rinmagan: 002_fix_trigger.sql dagi funksiya har qanday xatoni
-- jimgina yutadi —
--     exception when others then return new;
-- Bu ro'yxatdan o'tishni bloklamaslik uchun qilingan (to'g'ri niyat), lekin
-- natijada nosozlik butunlay ko'rinmas bo'lib qolgan.
--
-- Ehtimoliy sabab: `security definer` funksiyada `search_path` o'rnatilmagan.
-- Supabase bunday funksiyalarni cheklangan search_path bilan bajarganda
-- `insert into profiles` "relation does not exist" xatosini beradi, xato esa
-- yuqoridagi handler tomonidan yutiladi.
--
-- YECHIM:
--   1) `set search_path = public` + jadval nomini to'liq yozish (public.profiles)
--   2) Xatoni yutishda davom etamiz (ro'yxatdan o'tish buzilmasin), LEKIN
--      endi u `raise warning` bilan Postgres loglariga tushadi — ya'ni
--      nosozlik keyingi safar ko'rinadi.
--   3) Trigger'ni qayta yaratamiz (u umuman yo'q bo'lib qolgan bo'lishi mumkin).
--   4) Profilsiz qolgan mavjud foydalanuvchilar uchun qatorlarni to'ldiramiz.
--
-- Eslatma: ilovada zaxira yo'l ham bor — `+layout.server.ts` profil topilmasa
-- (PGRST116) uni o'zi yaratadi. Shu sabab mavjud foydalanuvchilar ishlab
-- turgan. Bu migration asosiy yo'lni tiklaydi, zaxira esa zaxira bo'lib qoladi.
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      ''
    )
  )
  on conflict (id) do nothing;
  return new;
exception when others then
  -- Ro'yxatdan o'tish hech qachon to'xtamasin, lekin nosozlik JIM qolmasin.
  raise warning 'handle_new_user: profil yaratilmadi (user %): %', new.id, sqlerrm;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profilsiz qolgan mavjud foydalanuvchilarni to'ldirish
insert into public.profiles (id, name)
select u.id,
       coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', '')
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;
