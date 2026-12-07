-- Ejecutar después del esquema base en el proyecto Supabase de la campaña.
begin;
create table if not exists public.cain_sheets(id text primary key check(id ~ '^X[0-9]{1,10}$'),payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<5000000));
alter table public.cain_sheets enable row level security;
revoke all on public.cain_sheets from public,anon,authenticated;
grant select,insert,update on public.cain_sheets to authenticated;
drop policy if exists owner_sheet on public.cain_sheets;
create policy owner_sheet on public.cain_sheets for all to authenticated using(public.cain_can_write('profile',id)) with check(public.cain_can_write('profile',id));
drop policy if exists cain_read on public.cain_records;
create policy cain_read on public.cain_records for select to anon,authenticated using(
  (coalesce(payload->>'level','0')='0' and coalesce(payload->>'trashed','false')='false' and id not like '%.restricted-%.md' and id not like 'archivo/confidencial/%' and coalesce(payload->>'folder','') <> 'archivo/confidencial')
  or coalesce(auth.jwt()->'app_metadata'->>'cain_admin','false')='true');
commit;
