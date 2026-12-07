-- Database Study Hub (cosodulieu.vercel.app)
-- Supabase Auth + PostgreSQL RLS + Private Storage RBAC Schema
-- Chạy toàn bộ tệp này trong Supabase Dashboard -> SQL Editor -> New query.

-- 1. Bảng hồ sơ & phân quyền người dùng
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'pending' check (role in ('pending', 'student', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_email on public.profiles(lower(email));

-- 2. Trigger tự động cập nhật updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 3. Trigger tự động tạo dòng profiles khi người dùng đăng ký (Email hoặc Google OAuth)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, is_active)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    'pending',
    true
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.profiles.full_name = '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 4. Hàm kiểm tra quyền (SECURITY DEFINER để tránh đệ quy RLS)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and is_active = true
  );
$$;

create or replace function public.has_student_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('student', 'admin')
      and is_active = true
  );
$$;

-- 5. Bật Row Level Security (RLS) cho public.profiles
alter table public.profiles enable row level security;

grant usage on schema public to anon, authenticated;
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles
for select
to authenticated
using (auth.uid() = id or public.is_admin());

-- Không cấp policy UPDATE/INSERT/DELETE trực tiếp trên profiles để ngăn leo thang đặc quyền.
-- Mọi thao tác đổi vai trò / khóa tài khoản phải đi qua RPC admin_set_user_access bên dưới.

-- 6. RPC quản trị quyền người dùng (chỉ Admin được gọi)
create or replace function public.admin_set_user_access(
  target_user_id uuid,
  new_role text,
  active boolean
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  current_target public.profiles;
  active_admin_count integer;
  updated_row public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Chỉ quản trị viên mới có quyền thay đổi phân quyền.';
  end if;

  if new_role not in ('pending', 'student', 'admin') then
    raise exception 'Vai trò không hợp lệ: %', new_role;
  end if;

  select * into current_target
  from public.profiles
  where id = target_user_id;

  if not found then
    raise exception 'Không tìm thấy tài khoản.';
  end if;

  if current_target.role = 'admin' and current_target.is_active
     and (new_role <> 'admin' or not active) then
    select count(*) into active_admin_count
    from public.profiles
    where role = 'admin' and is_active = true;

    if active_admin_count <= 1 then
      raise exception 'Không thể hạ quyền hoặc khóa quản trị viên hoạt động cuối cùng.';
    end if;
  end if;

  update public.profiles
  set role = new_role,
      is_active = active
  where id = target_user_id
  returning * into updated_row;

  return updated_row;
end;
$$;

revoke all on function public.admin_set_user_access(uuid, text, boolean) from public;
grant execute on function public.admin_set_user_access(uuid, text, boolean) to authenticated;

-- 7. Private Storage Bucket cho học liệu bảo vệ (PDF, 30 đề, T-SQL, pages.json)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'protected-content',
  'protected-content',
  false,
  52428800,
  array[
    'application/pdf',
    'application/json',
    'text/markdown',
    'text/plain',
    'application/sql',
    'application/octet-stream'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- 8. Storage RLS Policies cho bucket protected-content
drop policy if exists "protected_content_select_student" on storage.objects;
create policy "protected_content_select_student"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'protected-content'
  and public.has_student_access()
);

drop policy if exists "protected_content_admin_insert" on storage.objects;
create policy "protected_content_admin_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'protected-content'
  and public.is_admin()
);

drop policy if exists "protected_content_admin_update" on storage.objects;
create policy "protected_content_admin_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'protected-content'
  and public.is_admin()
)
with check (
  bucket_id = 'protected-content'
  and public.is_admin()
);

drop policy if exists "protected_content_admin_delete" on storage.objects;
create policy "protected_content_admin_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'protected-content'
  and public.is_admin()
);

-- 9. Sau khi bạn đăng ký/đăng nhập lần đầu trên web, chạy lệnh dưới đây để cấp quyền Admin:
-- update public.profiles
-- set role = 'admin', is_active = true
-- where lower(email) = lower('email-cua-ban@gmail.com');
