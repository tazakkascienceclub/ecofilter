-- Skema backend ecofilter.scientaz.id. Sudah diterapkan ke proyek Supabase "Website science"
-- (ref rxfmwgubbmwlyxeefbdk) sebagai migrasi "ecofilter_backend". File ini sebagai catatan/cadangan.

create table if not exists public.ecofilter_testimoni (
  id         bigint generated always as identity primary key,
  nama       text not null check (char_length(btrim(nama)) between 2 and 60),
  peran      text check (peran is null or char_length(peran) <= 60),
  pesan      text not null check (char_length(btrim(pesan)) between 10 and 600),
  bahasa     text not null default 'id' check (bahasa in ('id','en','ar')),
  status     text not null default 'menunggu' check (status in ('menunggu','disetujui','ditolak')),
  created_at timestamptz not null default now()
);
create index if not exists ecofilter_testimoni_status_idx on public.ecofilter_testimoni (status, created_at desc);
alter table public.ecofilter_testimoni enable row level security;
create policy "ecofilter testimoni disetujui dibaca publik" on public.ecofilter_testimoni
  for select to anon, authenticated using (status = 'disetujui');
create policy "ecofilter testimoni kirim sebagai menunggu" on public.ecofilter_testimoni
  for insert to anon, authenticated with check (status = 'menunggu');
revoke all on public.ecofilter_testimoni from anon, authenticated;
grant select (id, nama, peran, pesan, bahasa, created_at) on public.ecofilter_testimoni to anon, authenticated;
grant insert (nama, peran, pesan, bahasa) on public.ecofilter_testimoni to anon, authenticated;

-- Hasil kalkulator efisiensi penyisihan kekeruhan (Persamaan 1) yang dibagikan pengunjung.
create table if not exists public.ecofilter_uji (
  id         bigint generated always as identity primary key,
  nama       text not null check (char_length(btrim(nama)) between 2 and 60),
  lokasi     text check (lokasi is null or char_length(lokasi) <= 80),
  ntu_masuk  numeric(7,1) not null check (ntu_masuk between 0.1 and 5000),
  ntu_keluar numeric(7,1) not null check (ntu_keluar >= 0 and ntu_keluar <= ntu_masuk),
  efisiensi_persen numeric(5,2) not null check (efisiensi_persen between 0 and 100),
  tampil     boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists ecofilter_uji_tampil_idx on public.ecofilter_uji (tampil, created_at desc);
alter table public.ecofilter_uji enable row level security;
create policy "ecofilter uji tampil dibaca publik" on public.ecofilter_uji
  for select to anon, authenticated using (tampil);
create policy "ecofilter uji kirim" on public.ecofilter_uji
  for insert to anon, authenticated with check (tampil);
revoke all on public.ecofilter_uji from anon, authenticated;
grant select (id, nama, lokasi, ntu_masuk, ntu_keluar, efisiensi_persen, created_at) on public.ecofilter_uji to anon, authenticated;
grant insert (nama, lokasi, ntu_masuk, ntu_keluar, efisiensi_persen) on public.ecofilter_uji to anon, authenticated;

-- Rem spam: maks. 20 kiriman per tabel per 10 menit.
create or replace function public.ecofilter_batas_kiriman()
returns trigger language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  execute format('select count(*) from public.%I where created_at > now() - interval ''10 minutes''', tg_table_name) into n;
  if n >= 20 then
    raise exception 'Terlalu banyak kiriman, coba lagi beberapa menit lagi' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.ecofilter_batas_kiriman() from public, anon, authenticated;
create trigger ecofilter_testimoni_batas before insert on public.ecofilter_testimoni
  for each row execute function public.ecofilter_batas_kiriman();
create trigger ecofilter_uji_batas before insert on public.ecofilter_uji
  for each row execute function public.ecofilter_batas_kiriman();
