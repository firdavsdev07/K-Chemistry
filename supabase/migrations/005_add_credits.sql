-- Add credit system columns to profiles table with 10 free credits by default (1 image = 10 credits)
alter table profiles add column if not exists ai_credits integer not null default 10;
alter table profiles add column if not exists plan_tier text not null default 'free';

-- Set default to 10 just in case it was already created with another value
alter table profiles alter column ai_credits set default 10;
