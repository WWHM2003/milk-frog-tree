-- 奶蛙圣诞树 · Supabase 云端多人共享建表脚本
-- 使用方法：在 https://supabase.com 创建免费项目 -> 左侧打开 SQL Editor -> 粘贴本文件并点击 Run
-- 已有项目也可运行整份脚本，保留现有寄语和归属标记。

begin;

create table if not exists public.wishes (
  id text primary key,
  author text not null,
  message text not null,
  color text not null default 'crimson',
  seal text not null default '🐸',
  photo text not null default '',
  likes integer not null default 0,
  created_at bigint not null,
  is_sample boolean not null default false,
  owner_token text not null default ''
);

alter table public.wishes enable row level security;

-- 公开寄语内容，隐藏 owner_token，只允许通过受控函数撤下寄语。
revoke all privileges on table public.wishes from public, anon, authenticated;
revoke select (owner_token), update (owner_token) on table public.wishes from public, anon, authenticated;
grant select (id, author, message, color, seal, photo, likes, created_at, is_sample)
  on table public.wishes to anon;
grant insert on table public.wishes to anon;
grant update (likes) on table public.wishes to anon;

drop policy if exists "允许所有人查看圣诞树寄语" on public.wishes;
create policy "允许所有人查看圣诞树寄语"
  on public.wishes for select
  using (true);

drop policy if exists "允许所有人挂上新寄语" on public.wishes;
create policy "允许所有人挂上新寄语"
  on public.wishes for insert
  with check (char_length(author) <= 30 and char_length(message) <= 400);

drop policy if exists "允许所有人送星光点赞" on public.wishes;
create policy "允许所有人送星光点赞"
  on public.wishes for update
  using (true)
  with check (true);

drop policy if exists "允许撤下自己写的寄语" on public.wishes;

create schema if not exists frog_tree_private;
revoke all on schema frog_tree_private from public, anon, authenticated;

create table if not exists frog_tree_private.admin_settings (
  singleton boolean primary key default true check (singleton),
  key_hash bytea not null
);
revoke all on table frog_tree_private.admin_settings from public, anon, authenticated;

create or replace function public.list_tree_wishes(client_token text)
returns table (
  id text, author text, message text, color text, seal text, photo text,
  likes integer, created_at bigint, is_sample boolean, is_mine boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select w.id, w.author, w.message, w.color, w.seal, w.photo,
         w.likes, w.created_at, w.is_sample,
         not w.is_sample and coalesce(nullif(client_token, '') = w.owner_token, false)
  from public.wishes w
  order by w.created_at, w.id;
$$;

create or replace function public.verify_tree_admin(admin_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from frog_tree_private.admin_settings s
    where s.key_hash = pg_catalog.sha256(pg_catalog.convert_to(admin_key, 'UTF8'))
  );
$$;

create or replace function public.delete_tree_wish(wish_id text, client_token text, admin_key text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.wishes w
  where w.id = wish_id
    and (
      (not w.is_sample and nullif(client_token, '') = w.owner_token)
      or public.verify_tree_admin(admin_key)
    );
  return found;
end;
$$;

revoke all on function public.list_tree_wishes(text), public.verify_tree_admin(text),
  public.delete_tree_wish(text, text, text) from public, anon, authenticated;
grant execute on function public.list_tree_wishes(text), public.verify_tree_admin(text),
  public.delete_tree_wish(text, text, text) to anon;

notify pgrst, 'reload schema';
commit;

-- 首次运行后，请私下保存结果中的 tree_admin_key。重复执行保留已有口令。
-- 如需重置口令，单独运行下面这段，将 do nothing 改成 do update set key_hash = excluded.key_hash。
with new_key as (select replace(gen_random_uuid()::text, '-', '') as passcode),
saved as (
  insert into frog_tree_private.admin_settings (singleton, key_hash)
  select true, sha256(convert_to(passcode, 'UTF8')) from new_key
  on conflict (singleton) do nothing
  returning singleton
)
select passcode as tree_admin_key from new_key cross join saved;
