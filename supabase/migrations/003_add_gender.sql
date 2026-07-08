-- Idol gender — used to pick the male/female generic 3D avatar (no real idol photos/likeness used)
alter table idols add column if not exists gender text check (gender in ('male', 'female'));

update idols set gender = 'male' where name in (
  'BTS V (Taehyung)', 'BTS Jungkook', 'BTS Jimin',
  'Stray Kids Bang Chan', 'EXO Kai', 'GOT7 BamBam'
);

update idols set gender = 'female' where name in (
  'BLACKPINK Jennie', 'BLACKPINK Lisa', 'aespa Karina',
  'NewJeans Minji', 'IVE Wonyoung', 'TWICE Nayeon'
);
