-- =========================================================
-- BRAVE MECHANICS — Supabase 스키마 (관리자 CMS)
-- Supabase 대시보드 → SQL Editor 에 이 파일 전체를 붙여 넣고 Run 하세요.
-- 여러 번 실행해도 안전합니다(이미 있는 객체는 건너뛰거나 교체합니다).
--
-- 구조: 사이트의 JSON 파일 하나 = 문서(row) 하나. path 는 기존 파일 경로와 같습니다.
--   bm_drafts     임시 저장본 (관리자만 읽기·쓰기)
--   bm_published  게시본 (누구나 읽기, 관리자만 쓰기) → 공개 홈페이지가 읽는 곳
--   bm_revisions  변경 이력 (관리자만, 트리거가 자동 기록)
--   bm_admins     관리자 계정 목록 (여기 등록된 사용자만 수정 가능)
-- =========================================================

-- ---------- 테이블 ----------
create table if not exists public.bm_admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create table if not exists public.bm_drafts (
  path       text primary key check (path ~ '^data/([a-z0-9-]+/)?[a-z0-9-]+\.json$'),
  kind       text not null,
  content    json not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

create table if not exists public.bm_published (
  path             text primary key check (path ~ '^data/([a-z0-9-]+/)?[a-z0-9-]+\.json$'),
  kind             text not null,
  content          json not null,
  published_at     timestamptz not null default now(),
  published_by     uuid default auth.uid(),
  draft_updated_at timestamptz
);

create table if not exists public.bm_revisions (
  id         bigint generated always as identity primary key,
  path       text not null,
  action     text not null,          -- save | delete | publish | unpublish | import | restore
  content    json,                   -- save/import/restore: 저장된 내용, delete: 삭제 직전 내용
  note       text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
create index if not exists bm_revisions_path_idx on public.bm_revisions (path, id desc);

-- ---------- 관리자 판별 ----------
create or replace function public.bm_is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.bm_admins where user_id = auth.uid());
$$;

-- ---------- 이력 트리거 ----------
-- 임시 저장본이 바뀔 때마다 이력을 남깁니다. 문서마다 최근 40건만 유지합니다.
create or replace function public.bm_drafts_log()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  p text := coalesce(new.path, old.path);
begin
  if tg_op = 'DELETE' then
    insert into public.bm_revisions (path, action, content) values (old.path, 'delete', old.content);
  else
    insert into public.bm_revisions (path, action, content, note)
    values (new.path, coalesce(current_setting('bm.action', true), 'save'), new.content, nullif(current_setting('bm.note', true), ''));
  end if;
  delete from public.bm_revisions
   where path = p
     and content is not null
     and id not in (select id from public.bm_revisions where path = p and content is not null order by id desc limit 40);
  return null;
end;
$$;

create or replace function public.bm_drafts_touch()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists bm_drafts_touch on public.bm_drafts;
create trigger bm_drafts_touch before insert or update on public.bm_drafts
  for each row execute function public.bm_drafts_touch();

drop trigger if exists bm_drafts_log on public.bm_drafts;
create trigger bm_drafts_log after insert or update or delete on public.bm_drafts
  for each row execute function public.bm_drafts_log();

-- ---------- 게시 / 게시 취소 ----------
create or replace function public.bm_publish(p_paths text[])
returns integer
language plpgsql security definer
set search_path = public
as $$
declare n integer;
begin
  if not public.bm_is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  insert into public.bm_published (path, kind, content, published_at, published_by, draft_updated_at)
  select d.path, d.kind, d.content, now(), auth.uid(), d.updated_at
    from public.bm_drafts d where d.path = any (p_paths)
  on conflict (path) do update
    set kind = excluded.kind, content = excluded.content, published_at = excluded.published_at,
        published_by = excluded.published_by, draft_updated_at = excluded.draft_updated_at;
  get diagnostics n = row_count;
  insert into public.bm_revisions (path, action) select unnest(p_paths), 'publish';
  return n;
end;
$$;

create or replace function public.bm_unpublish(p_paths text[])
returns integer
language plpgsql security definer
set search_path = public
as $$
declare n integer;
begin
  if not public.bm_is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  delete from public.bm_published where path = any (p_paths);
  get diagnostics n = row_count;
  insert into public.bm_revisions (path, action) select unnest(p_paths), 'unpublish';
  return n;
end;
$$;

-- 이력 동작 이름(import/restore)을 붙여 저장합니다.
create or replace function public.bm_save(p_path text, p_kind text, p_content json, p_expected timestamptz, p_action text default 'save', p_note text default null)
returns timestamptz
language plpgsql security definer
set search_path = public
as $$
declare cur timestamptz; result timestamptz;
begin
  if not public.bm_is_admin() then raise exception 'not admin' using errcode = '42501'; end if;
  select updated_at into cur from public.bm_drafts where path = p_path for update;
  -- 다른 창·다른 관리자가 먼저 저장했으면 덮어쓰지 않습니다.
  if cur is not null and p_expected is not null and cur <> p_expected then
    raise exception 'conflict: % was changed at %', p_path, cur using errcode = '40001';
  end if;
  perform set_config('bm.action', coalesce(p_action, 'save'), true);
  perform set_config('bm.note', coalesce(p_note, ''), true);
  insert into public.bm_drafts (path, kind, content) values (p_path, p_kind, p_content)
  on conflict (path) do update set kind = excluded.kind, content = excluded.content
  returning updated_at into result;
  return result;
end;
$$;

-- ---------- RLS ----------
alter table public.bm_admins    enable row level security;
alter table public.bm_drafts    enable row level security;
alter table public.bm_published enable row level security;
alter table public.bm_revisions enable row level security;

drop policy if exists "admins read self" on public.bm_admins;
create policy "admins read self" on public.bm_admins
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "published read all" on public.bm_published;
create policy "published read all" on public.bm_published
  for select to anon, authenticated using (true);

drop policy if exists "published admin write" on public.bm_published;
create policy "published admin write" on public.bm_published
  for all to authenticated using (public.bm_is_admin()) with check (public.bm_is_admin());

drop policy if exists "drafts admin all" on public.bm_drafts;
create policy "drafts admin all" on public.bm_drafts
  for all to authenticated using (public.bm_is_admin()) with check (public.bm_is_admin());

drop policy if exists "revisions admin read" on public.bm_revisions;
create policy "revisions admin read" on public.bm_revisions
  for select to authenticated using (public.bm_is_admin());

-- 권한(Data API 노출). 방문자(anon)는 게시본 읽기만 가능합니다.
revoke all on public.bm_drafts, public.bm_revisions, public.bm_admins from anon;
revoke insert, update, delete on public.bm_published from anon;
grant select on public.bm_published to anon, authenticated;
grant select, insert, update, delete on public.bm_published, public.bm_drafts to authenticated;
grant select on public.bm_revisions, public.bm_admins to authenticated;
revoke execute on function public.bm_publish(text[]), public.bm_unpublish(text[]),
  public.bm_save(text, text, json, timestamptz, text, text) from anon, public;
grant execute on function public.bm_publish(text[]), public.bm_unpublish(text[]),
  public.bm_save(text, text, json, timestamptz, text, text), public.bm_is_admin() to authenticated;

-- ---------- Storage (이미지) ----------
-- 공개 버킷: 누구나 이미지 URL로 볼 수 있고, 업로드·교체·삭제는 관리자만 가능합니다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bm-images', 'bm-images', true, 5242880, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "bm images admin read" on storage.objects;
create policy "bm images admin read" on storage.objects
  for select to authenticated using (bucket_id = 'bm-images' and public.bm_is_admin());

drop policy if exists "bm images admin insert" on storage.objects;
create policy "bm images admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'bm-images' and public.bm_is_admin());

drop policy if exists "bm images admin update" on storage.objects;
create policy "bm images admin update" on storage.objects
  for update to authenticated using (bucket_id = 'bm-images' and public.bm_is_admin())
  with check (bucket_id = 'bm-images' and public.bm_is_admin());

drop policy if exists "bm images admin delete" on storage.objects;
create policy "bm images admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'bm-images' and public.bm_is_admin());

-- ---------- 관리자 등록 ----------
-- 1) Authentication → Users → Add user 로 관리자 계정(이메일·비밀번호)을 만든 뒤
-- 2) 아래 줄의 이메일을 바꿔 실행하세요.
-- insert into public.bm_admins (user_id, email)
--   select id, email from auth.users where email = 'admin@example.com'
--   on conflict (user_id) do nothing;
