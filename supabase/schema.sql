-- ASTRA · Optional Phase 2 commercialization schema (not enabled in lean mode)
--
-- 仅在决定上线注册/跨设备同步/支付时执行。第一阶段默认免注册、出生资料仅存本机，
-- 因此本文件不参与当前构建与运行。
--
-- 安全约束：
-- 1. 所有含出生资料的表开启 RLS，用户只能读写 auth.uid() 对应的行。
-- 2. purchases / subscriptions 仅允许服务端 service_role 写入；stripe_* 字段不对外暴露。
-- 3. content_events 不存储出生日期、时间、地点、坐标或姓名。

create extension if not exists pgcrypto;

create table if not exists public.birth_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default '',
  birth_date date not null,
  birth_time time null,
  time_unknown boolean not null default false,
  city_id text null,
  place_label text not null default '',
  lat double precision null,
  lon double precision null,
  timezone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.natal_charts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_id uuid not null references public.birth_profiles(id) on delete cascade,
  chart_json jsonb not null,
  calculator_version text not null default 'astronomy-engine-2.1.19',
  created_at timestamptz not null default now()
);

create table if not exists public.ai_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  chart_id uuid not null references public.natal_charts(id) on delete cascade,
  locale text not null check (locale in ('en', 'zh')),
  mode text not null check (mode in ('rule', 'ai')),
  reading_json jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'USD',
  stripe_session_id text unique,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'inactive',
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  current_period_end timestamptz null,
  updated_at timestamptz not null default now()
);

create table if not exists public.content_events (
  id bigserial primary key,
  event_name text not null,
  locale text null,
  source text null,
  created_at timestamptz not null default now()
);

alter table public.birth_profiles enable row level security;
alter table public.natal_charts enable row level security;
alter table public.ai_readings enable row level security;
alter table public.purchases enable row level security;
alter table public.subscriptions enable row level security;
alter table public.content_events enable row level security;

-- 用户仅可访问自己的出生资料、星盘与解读
create policy "own profiles" on public.birth_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own charts" on public.natal_charts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own readings" on public.ai_readings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own purchases" on public.purchases
  for select using (auth.uid() = user_id);
create policy "own subscription" on public.subscriptions
  for select using (auth.uid() = user_id);
-- content_events 为匿名聚合统计，无客户端直接读写策略；仅 service_role 可写
