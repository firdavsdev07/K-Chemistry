-- ============================================================================
-- 011 — Soxta youtube_mv_id larni zararsizlantirish (P1-6)
--
-- MUAMMO: 008_seed_100_idols.sql dagi MV ID lar haqiqiy YouTube ID emas —
-- ko'pchiligi ketma-ket generatsiya qilingan:
--     ziemG0sMXIY / ziemG0sMXIZ / ziemG0sMXI0
--     sJ8kG14X3N0 ... sJ8kG14X3N8
--     vW9A7B6C5d1 ... vW9A7B6C5d3
-- Ya'ni bir-biridan faqat OXIRGI belgisi bilan farq qiluvchi "oilalar".
-- Bu qiymat result sahifasida foydalanuvchiga ko'rsatiladi — natijada MV
-- linki ishlamaydi yoki mutlaqo boshqa videoni ochadi.
--
-- YECHIM:
--   1) `mv_verified` ustuni — MV linki faqat TASDIQLANGAN bo'lsa ko'rsatiladi.
--   2) Ketma-ket oilaga tegishli ID lar NULL qilinadi (qaysi biri haqiqiy
--      ekanini avtomatik aniqlab bo'lmaydi).
--   3) 001_initial.sql da qo'lda tanlangan 12 ta ID tasdiqlangan deb
--      belgilanadi — ular oila a'zosi bo'lsa ham saqlanadi.
--
-- Oilaga kirmagan qolgan ID lar ustunda qoladi, lekin mv_verified = false —
-- UI ularni ko'rsatmaydi. Tekshirgach qo'lda:
--     update idols set mv_verified = true where name = '...';
-- ============================================================================

alter table public.idols add column if not exists mv_verified boolean not null default false;

-- Aniqlangan soxta ID: 61 ta yozuv, 61 ta idol
update public.idols set youtube_mv_id = null where name in (
  '(G)I-DLE Minnie',
  '(G)I-DLE Miyeon',
  '(G)I-DLE Shuhua',
  '(G)I-DLE Yuqi',
  'BABYMONSTER Ahyeon',
  'BABYMONSTER Asa',
  'BABYMONSTER Chiquita',
  'BABYMONSTER Pharita',
  'BABYMONSTER Rami',
  'BABYMONSTER Rora',
  'BABYMONSTER Ruka',
  'ENHYPEN Heeseung',
  'ENHYPEN Jake',
  'ENHYPEN Jay',
  'ENHYPEN Jungwon',
  'ENHYPEN Ni-ki',
  'ENHYPEN Sunghoon',
  'ENHYPEN Sunoo',
  'LE SSERAFIM Eunchae',
  'LE SSERAFIM Kazuha',
  'LE SSERAFIM Sakura',
  'LE SSERAFIM Yunjin',
  'NewJeans Hyein',
  'RIIZE Anton',
  'RIIZE Eunseok',
  'RIIZE Shotaro',
  'RIIZE Sohee',
  'RIIZE Sungchan',
  'RIIZE Wonbin',
  'Red Velvet Irene',
  'Red Velvet Joy',
  'Red Velvet Seulgi',
  'Red Velvet Wendy',
  'Red Velvet Yeri',
  'SEVENTEEN DK (Dokyeom)',
  'SEVENTEEN Dino',
  'SEVENTEEN Jeonghan',
  'SEVENTEEN Joshua',
  'SEVENTEEN Jun',
  'SEVENTEEN Mingyu',
  'SEVENTEEN S.Coups',
  'SEVENTEEN Seungkwan',
  'SEVENTEEN The8',
  'SEVENTEEN Vernon',
  'SEVENTEEN Wonwoo',
  'SEVENTEEN Woozi',
  'Stray Kids Han',
  'Stray Kids I.N (Jeongin)',
  'Stray Kids Seungmin',
  'TWICE Chaeyoung',
  'TWICE Dahyun',
  'TWICE Jeongyeon',
  'TWICE Jihyo',
  'TWICE Mina',
  'TWICE Momo',
  'TWICE Sana',
  'TXT Beomgyu',
  'TXT Huening Kai',
  'TXT Soobin',
  'TXT Taehyun',
  'TXT Yeonjun'
);

-- Qo'lda tanlangan (001_initial) ID lar tasdiqlangan deb belgilanadi
update public.idols set mv_verified = true where youtube_mv_id in (
  '2S24dgsx7Bs',
  'ArmDp-zijuc',
  'MBdvQ7bVXP8',
  'R4Wf2nEXgP8',
  'WPdWvnAAurg',
  'gOMhN-hfMtY',
  'gdZLi9oWNZg',
  'hEWYA8D0Cl4',
  'myO_PZFIBP4',
  'vXWBynJHbcc',
  'y5qa0gw7Mko',
  'ziemG0sMXIY'
);
