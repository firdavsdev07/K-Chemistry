-- ============================================================================
-- 010 — Serverless'da ishlaydigan rate limit (P1-2)
--
-- MUAMMO: src/lib/server/rate-limit.ts in-memory `Map` edi. Vercel'da har bir
-- invocation / cold-start alohida jarayon — hisoblagich saqlanmaydi. Ya'ni
-- e'lon qilingan "anon 5/soat, user 15/soat" amalda CHEKSIZ edi.
--
-- YECHIM: hisoblagichni Postgres'ga ko'chirish. Fixed-window counter — bitta
-- qator, bitta atomik funksiya chaqiruvi. Redis'ga qaraganda sekinroq, lekin
-- qo'shimcha infratuzilma talab qilmaydi va bu yerdagi hajm uchun yetarli.
-- ============================================================================

create table if not exists public.rate_limits (
  bucket       text primary key,
  window_start timestamptz not null default now(),
  hits         integer not null default 0
);

alter table public.rate_limits enable row level security;
-- Hech qanday policy yo'q => anon/authenticated umuman ko'ra olmaydi.
-- Faqat service_role (RLS'ni chetlab o'tadi) ishlaydi.

create index if not exists rate_limits_window_start_idx
  on public.rate_limits (window_start);

-- Atomik tekshir-va-oshir. `allowed=false` bo'lsa `retry_after_seconds` beradi.
create or replace function public.check_rate_limit(
  p_bucket text,
  p_limit integer,
  p_window_seconds integer
)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now          timestamptz := now();
  v_window_start timestamptz;
  v_hits         integer;
begin
  -- Qatorni yaratamiz yoki bloklaymiz. ON CONFLICT DO UPDATE qatorni
  -- qulflaydi, shuning uchun parallel chaqiruvlar navbatma-navbat o'tadi.
  insert into public.rate_limits as rl (bucket, window_start, hits)
  values (p_bucket, v_now, 0)
  on conflict (bucket) do update
    set window_start = case
          when v_now - rl.window_start >= make_interval(secs => p_window_seconds)
            then v_now
          else rl.window_start
        end,
        hits = case
          when v_now - rl.window_start >= make_interval(secs => p_window_seconds)
            then 0
          else rl.hits
        end
  returning rl.window_start, rl.hits into v_window_start, v_hits;

  if v_hits >= p_limit then
    return query select
      false,
      greatest(
        1,
        ceil(extract(epoch from (
          v_window_start + make_interval(secs => p_window_seconds) - v_now
        )))::integer
      );
    return;
  end if;

  update public.rate_limits
     set hits = hits + 1
   where bucket = p_bucket;

  return query select true, 0;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

-- Eskirgan qatorlarni tozalash. Cron bo'lmasa ham jadval kichik qoladi —
-- ilova buni vaqti-vaqti bilan (~0.5% so'rovda) chaqiradi.
create or replace function public.prune_rate_limits()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.rate_limits where window_start < now() - interval '1 day';
$$;

revoke all on function public.prune_rate_limits() from public, anon, authenticated;
grant execute on function public.prune_rate_limits() to service_role;
