create extension if not exists pgcrypto;

create table if not exists couples (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  started_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  couple_id uuid references couples(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists thoughts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples(id) on delete cascade,
  from_user uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists thoughts_couple_idx on thoughts(couple_id, created_at desc);

create table if not exists moods (
  user_id uuid not null references users(id) on delete cascade,
  day date not null default current_date,
  mood text not null,
  primary key (user_id, day)
);
