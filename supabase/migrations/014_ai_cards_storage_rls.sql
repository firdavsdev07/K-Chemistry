-- ============================================================================
-- 014 — AI kartalar uchun storage RLS (himoyaning ikkinchi qatori)
--
-- MUAMMO: 004_photo_upload.sql dagi policy'lar `{user_id}/photo.jpg` yo'liga
-- mo'ljallangan:
--     (storage.foldername(name))[1] = auth.uid()::text
-- AI kartalar esa BOSHQA yo'lda yotadi: `ai-cards/{user_id}/<fayl>.webp`.
-- U yerda foldername[1] = 'ai-cards', ya'ni policy hech qachon mos kelmaydi
-- va AI kartalar storage darajasida UMUMAN himoyalanmagan — ularni faqat
-- ilova kodining o'zi cheklab turadi (gallery/+page.server.ts foydalanuvchi
-- papkasini qattiq yozib qo'ygan).
--
-- Kod bugun to'g'ri ishlayapti, lekin bitta ehtiyotsiz so'rov yetarli. Bu
-- migration storage darajasida ham chegara qo'yadi.
--
-- Eslatma: ilovadagi kod hozircha bu yo'llarga service-role client bilan
-- kiradi (u RLS'ni chetlab o'tadi), shuning uchun bu policy'lar hech narsani
-- buzmaydi — ular kelajakdagi mijoz tomonidagi kirish uchun chegara.
-- ============================================================================

create policy "Users can read their own AI cards" on storage.objects
  for select using (
    bucket_id = 'user-photos'
    and (storage.foldername(name))[1] = 'ai-cards'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "Users can delete their own AI cards" on storage.objects
  for delete using (
    bucket_id = 'user-photos'
    and (storage.foldername(name))[1] = 'ai-cards'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
