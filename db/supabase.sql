-- Supabase loyihasiga bir marta qo'llangan (migration: app_role_and_storage). Takrorlash shart emas.
create role app nologin;
grant app to postgres;
grant usage, create on schema public to app;

create schema private;
revoke all on schema private from public;
create table private.app_secret (hash text primary key);
alter table private.app_secret enable row level security;

create function private.is_app() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.app_secret where hash = encode(sha256(convert_to(
    coalesce(current_setting('request.headers', true)::json ->> 'x-app-key', ''), 'UTF8')), 'hex'))
$$;
revoke all on function private.is_app() from public;
grant usage on schema private to anon;
grant execute on function private.is_app() to anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', false, 4194304, array['image/*', 'audio/*']);

create policy "app uploads insert" on storage.objects for insert to anon with check (bucket_id = 'uploads' and (select private.is_app()));
create policy "app uploads select" on storage.objects for select to anon using (bucket_id = 'uploads' and (select private.is_app()));
create policy "app uploads delete" on storage.objects for delete to anon using (bucket_id = 'uploads' and (select private.is_app()));

-- Dars fayllari (migration: lesson_materials). Turi va hajmini server ham tekshiradi (lib/files.ts).
insert into storage.buckets (id, name, public, file_size_limit) values ('materials', 'materials', false, 52428800);
create policy "app materials insert" on storage.objects for insert to anon with check (bucket_id = 'materials' and (select private.is_app()));
create policy "app materials select" on storage.objects for select to anon using (bucket_id = 'materials' and (select private.is_app()));
create policy "app materials delete" on storage.objects for delete to anon using (bucket_id = 'materials' and (select private.is_app()));
