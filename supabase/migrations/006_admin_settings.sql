-- Create system configuration table
create table if not exists app_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- Enable RLS
alter table app_config enable row level security;
create policy "Anyone can read app config" on app_config for select using (true);

-- Seed default configuration settings with 10 credits = 1 image ratio (250, 750, 2000 credits)
insert into app_config (key, value) values
  ('ai_generation_enabled', 'true'::jsonb),
  ('pricing_tiers', '[
    {"id": "cosmic", "name": "Cosmic Pass", "price": 3.99, "credits": 250, "badge": "Popular"},
    {"id": "supernova", "name": "Pro Fan Pass", "price": 7.99, "credits": 750, "badge": "Best Value"},
    {"id": "galaxy", "name": "VIP Galaxy Pass", "price": 14.99, "credits": 2000, "badge": "VIP"}
  ]'::jsonb),
  ('active_discount', '{
    "cosmic": {"code": "COSMIC20", "percentage": 20, "expires_at": "", "enabled": false},
    "supernova": {"code": "SUPER30", "percentage": 30, "expires_at": "", "enabled": false},
    "galaxy": {"code": "GALAXY50", "percentage": 50, "expires_at": "", "enabled": false}
  }'::jsonb)
on conflict (key) do nothing;
