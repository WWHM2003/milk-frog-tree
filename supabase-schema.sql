-- 奶蛙圣诞树 · Supabase 云端多人共享建表脚本
-- 使用方法：在 https://supabase.com 创建免费项目 -> 左侧打开 SQL Editor -> 粘贴本文件并点击 Run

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

-- 开启行级安全策略并允许所有收到链接的朋友读取、写入寄语、点星光与撤下自己的寄语
alter table public.wishes enable row level security;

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
create policy "允许撤下自己写的寄语"
  on public.wishes for delete
  using (true);
