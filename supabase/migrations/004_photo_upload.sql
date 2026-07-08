-- User-uploaded photo for the premium Duo Card (F5). Bucket "user-photos" is created
-- separately via the Storage API (already done programmatically), private, 5MB limit,
-- jpeg/png/webp only.
alter table profiles add column if not exists photo_url text;

-- Path convention: {user_id}/photo.jpg — RLS restricts each user to their own folder.
-- Our /api/upload-photo endpoint uses the service-role client (bypasses RLS), but these
-- policies matter if the app ever adds direct client-side upload/signed-URL flows.
create policy "Users can read their own photo" on storage.objects
  for select using (bucket_id = 'user-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can upload their own photo" on storage.objects
  for insert with check (bucket_id = 'user-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can update their own photo" on storage.objects
  for update using (bucket_id = 'user-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete their own photo" on storage.objects
  for delete using (bucket_id = 'user-photos' and (storage.foldername(name))[1] = auth.uid()::text);
