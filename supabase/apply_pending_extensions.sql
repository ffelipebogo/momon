-- Cole no SQL Editor do Supabase e rode uma vez.
-- Idempotente: pode rodar de novo se algo já existir.
-- Cobre: goal_pace + cardápio/medidas/fotos/colunas de food_records.

-- Perfil: ritmo da meta
alter table public.profiles
  add column if not exists goal_pace text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_goal_pace'
  ) then
    alter table public.profiles
      add constraint profiles_goal_pace check (
        goal_pace is null
        or goal_pace in ('unhurried', 'own_pace', 'faster')
      );
  end if;
end $$;

-- Alimentação: foto / estimativa / vínculo com cardápio
alter table public.food_records
  add column if not exists photo_path text,
  add column if not exists nutrition_estimate boolean not null default false,
  add column if not exists menu_meal_id uuid;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'food_records_photo_path_length'
  ) then
    alter table public.food_records
      add constraint food_records_photo_path_length check (
        photo_path is null or char_length(photo_path) <= 200
      );
  end if;
end $$;

-- Perfil: metas do cardápio
alter table public.profiles
  add column if not exists calorie_goal integer,
  add column if not exists protein_goal_g numeric(6, 1);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_calorie_goal'
  ) then
    alter table public.profiles
      add constraint profiles_calorie_goal check (
        calorie_goal is null or (calorie_goal >= 0 and calorie_goal <= 20000)
      );
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_protein_goal'
  ) then
    alter table public.profiles
      add constraint profiles_protein_goal check (
        protein_goal_g is null or (protein_goal_g >= 0 and protein_goal_g <= 2000)
      );
  end if;
end $$;

-- Medidas
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null,
  value_cm numeric(5, 1) not null,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint body_measurements_name_length check (char_length(btrim(name)) between 1 and 40),
  constraint body_measurements_value_range check (value_cm > 0 and value_cm < 400)
);

create index if not exists body_measurements_user_recorded_idx
  on public.body_measurements (user_id, recorded_at desc);

-- Fotos de progresso
create table if not exists public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  photo_path text not null,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint progress_photos_path_length check (char_length(photo_path) between 1 and 200)
);

create index if not exists progress_photos_user_recorded_idx
  on public.progress_photos (user_id, recorded_at desc);

-- Cardápio
create table if not exists public.menu_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null,
  calories numeric(7, 1) not null,
  protein_g numeric(6, 1) not null,
  created_at timestamptz not null default now(),
  constraint menu_meals_name_length check (char_length(btrim(name)) between 1 and 120),
  constraint menu_meals_calories_range check (calories >= 0 and calories <= 20000),
  constraint menu_meals_protein_range check (protein_g >= 0 and protein_g <= 2000)
);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'food_records_menu_meal_fk'
  ) then
    alter table public.food_records
      add constraint food_records_menu_meal_fk
      foreign key (menu_meal_id) references public.menu_meals (id) on delete set null;
  end if;
end $$;

alter table public.body_measurements enable row level security;
alter table public.body_measurements force row level security;
alter table public.progress_photos enable row level security;
alter table public.progress_photos force row level security;
alter table public.menu_meals enable row level security;
alter table public.menu_meals force row level security;

do $$
begin
  if not exists (select 1 from pg_policies where tablename = 'body_measurements' and policyname = 'body_measurements_select_own') then
    create policy body_measurements_select_own
      on public.body_measurements for select to authenticated
      using (user_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where tablename = 'body_measurements' and policyname = 'body_measurements_insert_own') then
    create policy body_measurements_insert_own
      on public.body_measurements for insert to authenticated
      with check (user_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where tablename = 'body_measurements' and policyname = 'body_measurements_delete_own') then
    create policy body_measurements_delete_own
      on public.body_measurements for delete to authenticated
      using (user_id = (select auth.uid()));
  end if;

  if not exists (select 1 from pg_policies where tablename = 'progress_photos' and policyname = 'progress_photos_select_own') then
    create policy progress_photos_select_own
      on public.progress_photos for select to authenticated
      using (user_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where tablename = 'progress_photos' and policyname = 'progress_photos_insert_own') then
    create policy progress_photos_insert_own
      on public.progress_photos for insert to authenticated
      with check (user_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where tablename = 'progress_photos' and policyname = 'progress_photos_delete_own') then
    create policy progress_photos_delete_own
      on public.progress_photos for delete to authenticated
      using (user_id = (select auth.uid()));
  end if;

  if not exists (select 1 from pg_policies where tablename = 'menu_meals' and policyname = 'menu_meals_select_own') then
    create policy menu_meals_select_own
      on public.menu_meals for select to authenticated
      using (user_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where tablename = 'menu_meals' and policyname = 'menu_meals_insert_own') then
    create policy menu_meals_insert_own
      on public.menu_meals for insert to authenticated
      with check (user_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where tablename = 'menu_meals' and policyname = 'menu_meals_delete_own') then
    create policy menu_meals_delete_own
      on public.menu_meals for delete to authenticated
      using (user_id = (select auth.uid()));
  end if;
end $$;

revoke all on table public.body_measurements from public, anon;
revoke all on table public.progress_photos from public, anon;
revoke all on table public.menu_meals from public, anon;
grant select, insert, delete on table public.body_measurements to authenticated;
grant select, insert, delete on table public.progress_photos to authenticated;
grant select, insert, delete on table public.menu_meals to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('meal-photos', 'meal-photos', false, 4194304, array['image/jpeg', 'image/png', 'image/webp']),
  ('progress-photos', 'progress-photos', false, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'meal_photos_select') then
    create policy meal_photos_select on storage.objects
      for select to authenticated
      using (
        bucket_id = 'meal-photos'
        and (storage.foldername(name))[1] = (select auth.uid())::text
      );
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'meal_photos_insert') then
    create policy meal_photos_insert on storage.objects
      for insert to authenticated
      with check (
        bucket_id = 'meal-photos'
        and (storage.foldername(name))[1] = (select auth.uid())::text
      );
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'meal_photos_delete') then
    create policy meal_photos_delete on storage.objects
      for delete to authenticated
      using (
        bucket_id = 'meal-photos'
        and (storage.foldername(name))[1] = (select auth.uid())::text
      );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'progress_photos_storage_select') then
    create policy progress_photos_storage_select on storage.objects
      for select to authenticated
      using (
        bucket_id = 'progress-photos'
        and (storage.foldername(name))[1] = (select auth.uid())::text
      );
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'progress_photos_storage_insert') then
    create policy progress_photos_storage_insert on storage.objects
      for insert to authenticated
      with check (
        bucket_id = 'progress-photos'
        and (storage.foldername(name))[1] = (select auth.uid())::text
      );
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'progress_photos_storage_delete') then
    create policy progress_photos_storage_delete on storage.objects
      for delete to authenticated
      using (
        bucket_id = 'progress-photos'
        and (storage.foldername(name))[1] = (select auth.uid())::text
      );
  end if;
end $$;
