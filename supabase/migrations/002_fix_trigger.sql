-- Fix handle_new_user trigger to be resilient against failures.
-- If profile creation fails for any reason, user creation still succeeds.
-- Also handles duplicate inserts (ON CONFLICT DO NOTHING).

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, name)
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
  -- Never block user creation even if profile insert fails
  return new;
end;
$$ language plpgsql security definer;
