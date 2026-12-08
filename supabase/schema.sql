-- LifeOS private single-user data model (multi-user safe via RLS).
-- Run this in Supabase SQL Editor after creating a project.

create extension if not exists pgcrypto;

create table if not exists public.health_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  age integer not null check (age between 18 and 100),
  sex text not null check (sex in ('male','female','other','prefer_not_to_say')),
  height_cm numeric(5,2) not null check (height_cm between 100 and 230),
  current_weight_kg numeric(6,2) not null check (current_weight_kg between 30 and 300),
  target_weight_kg numeric(6,2),
  activity_level text not null check (activity_level in ('sedentary','light','moderate','high')),
  diet_preference text not null check (diet_preference in ('vegetarian','eggetarian','non_vegetarian','vegan','no_preference')),
  fitness_goal text not null default 'body_recomposition' check (fitness_goal in ('body_recomposition','fat_loss','muscle_gain','general_fitness')),
  workout_access text not null default 'both' check (workout_access in ('home','gym','both','walking_first')),
  fitness_experience text not null default 'beginner' check (fitness_experience in ('beginner','intermediate','advanced')),
  medical_conditions text[] not null default '{}',
  medications text not null default '',
  allergies text not null default '',
  injuries_or_limitations text not null default '',
  notes text not null default '',
  onboarding_completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_name text not null,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack','other')),
  calories_min integer not null check (calories_min >= 0),
  calories_max integer not null check (calories_max >= calories_min),
  protein_g numeric(7,2) not null default 0,
  carbs_g numeric(7,2) not null default 0,
  fat_g numeric(7,2) not null default 0,
  items jsonb not null default '[]'::jsonb,
  estimate_notes text not null default '',
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists food_logs_user_logged_at_idx on public.food_logs(user_id, logged_at desc);

create table if not exists public.daily_vitals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  weight_kg numeric(6,2),
  systolic_bp integer,
  diastolic_bp integer,
  resting_heart_rate integer,
  spo2 numeric(4,1),
  blood_glucose_mg_dl numeric(6,1),
  steps integer,
  sleep_hours numeric(4,1),
  water_ml integer,
  note text not null default ''
);

create index if not exists daily_vitals_user_recorded_at_idx on public.daily_vitals(user_id, recorded_at desc);

create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_name text not null,
  location text not null check (location in ('home','gym','outdoors')),
  duration_minutes integer not null check (duration_minutes between 1 and 600),
  perceived_effort integer check (perceived_effort between 1 and 10),
  notes text not null default '',
  performed_at timestamptz not null default now()
);

create table if not exists public.career_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  due_date date,
  status text not null default 'todo' check (status in ('todo','in_progress','done')),
  area text not null default 'career' check (area in ('career','learning','personal')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists career_tasks_user_status_idx on public.career_tasks(user_id, status, due_date);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  operation text not null,
  model text not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  estimated_cost_usd numeric(12,8) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_logs_user_created_at_idx on public.ai_usage_logs(user_id, created_at desc);

create table if not exists public.career_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  career_enabled boolean not null default false,
  current_job_role text not null default '',
  target_roles text[] not null default '{}',
  target_exit_date date,
  preferred_locations text[] not null default '{}',
  current_salary_inr numeric(12,2),
  target_salary_inr numeric(12,2),
  skills text[] not null default '{}',
  projects jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_wellness_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_date date not null,
  diet_plan jsonb not null,
  workout_plan jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, plan_date)
);

-- Enable Row Level Security on all personal tables.
alter table public.health_profiles enable row level security;
alter table public.food_logs enable row level security;
alter table public.daily_vitals enable row level security;
alter table public.workout_logs enable row level security;
alter table public.career_tasks enable row level security;
alter table public.career_profiles enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.daily_wellness_plans enable row level security;

-- Owner-only access policies.
drop policy if exists "health_profiles_owner_all" on public.health_profiles;
create policy "health_profiles_owner_all" on public.health_profiles
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "food_logs_owner_all" on public.food_logs;
create policy "food_logs_owner_all" on public.food_logs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "daily_vitals_owner_all" on public.daily_vitals;
create policy "daily_vitals_owner_all" on public.daily_vitals
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "workout_logs_owner_all" on public.workout_logs;
create policy "workout_logs_owner_all" on public.workout_logs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "career_tasks_owner_all" on public.career_tasks;
create policy "career_tasks_owner_all" on public.career_tasks
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "career_profiles_owner_all" on public.career_profiles;
create policy "career_profiles_owner_all" on public.career_profiles
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "daily_wellness_plans_owner_all" on public.daily_wellness_plans;
create policy "daily_wellness_plans_owner_all" on public.daily_wellness_plans
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "ai_usage_logs_owner_select" on public.ai_usage_logs;
create policy "ai_usage_logs_owner_select" on public.ai_usage_logs
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "ai_usage_logs_owner_insert" on public.ai_usage_logs;
create policy "ai_usage_logs_owner_insert" on public.ai_usage_logs
  for insert to authenticated with check (auth.uid() = user_id);

grant select, insert, update, delete on public.health_profiles to authenticated;
grant select, insert, update, delete on public.food_logs to authenticated;
grant select, insert, update, delete on public.daily_vitals to authenticated;
grant select, insert, update, delete on public.workout_logs to authenticated;
grant select, insert, update, delete on public.career_tasks to authenticated;
grant select, insert, update, delete on public.career_profiles to authenticated;
grant select, insert on public.ai_usage_logs to authenticated;
grant select, insert, update, delete on public.daily_wellness_plans to authenticated;
