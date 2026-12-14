-- Diário pessoal. Cada linha privada pertence a uma conta.
-- Apagar a conta em auth.users apaga o perfil e, em cascata, os registros.

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create function public.validate_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if char_length(new.full_name) > 120 then
    raise exception 'Nome longo demais.';
  end if;

  if new.birth_date is not null and (
    new.birth_date > current_date
    or new.birth_date < current_date - interval '120 years'
  ) then
    raise exception 'Data de nascimento inválida.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_timezone_names where name = new.timezone
  ) then
    raise exception 'Fuso inválido.';
  end if;

  return new;
end;
$$;

create function public.enforce_application_account()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.medications
    where medications.id = new.medication_id
      and medications.user_id = new.user_id
  ) then
    raise exception 'O medicamento não pertence a esta conta.';
  end if;

  return new;
end;
$$;

create function public.enforce_symptom_account()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.symptoms
    where symptoms.id = new.symptom_id
      and (symptoms.user_id is null or symptoms.user_id = new.user_id)
  ) then
    raise exception 'O sintoma não pertence a esta conta.';
  end if;

  return new;
end;
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120)
  );
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  birth_date date,
  height_cm numeric(5, 1),
  initial_weight_kg numeric(5, 2),
  goal_weight_kg numeric(5, 2),
  activity_level text,
  avatar_url text,
  hydration_goal_ml integer not null default 2000,
  timezone text not null default 'America/Sao_Paulo',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) <= 120),
  constraint profiles_height_range check (
    height_cm is null or (height_cm > 0 and height_cm < 300)
  ),
  constraint profiles_initial_weight_range check (
    initial_weight_kg is null or (initial_weight_kg > 0 and initial_weight_kg < 700)
  ),
  constraint profiles_goal_weight_range check (
    goal_weight_kg is null or (goal_weight_kg > 0 and goal_weight_kg < 700)
  ),
  constraint profiles_activity_level check (
    activity_level is null
    or activity_level in ('sedentary', 'light', 'moderate', 'active', 'very_active')
  ),
  constraint profiles_hydration_goal_range check (
    hydration_goal_ml between 200 and 8000
  )
);

create trigger profiles_validate
  before insert or update on public.profiles
  for each row execute function public.validate_profile();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.weight_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  weight_kg numeric(5, 2) not null,
  body_fat_percentage numeric(4, 1),
  waist_cm numeric(5, 1),
  hip_cm numeric(5, 1),
  notes text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint weight_records_weight_range check (weight_kg > 0 and weight_kg < 700),
  constraint weight_records_body_fat_range check (
    body_fat_percentage is null
    or (body_fat_percentage >= 0 and body_fat_percentage <= 100)
  ),
  constraint weight_records_waist_range check (
    waist_cm is null or (waist_cm > 0 and waist_cm < 400)
  ),
  constraint weight_records_hip_range check (
    hip_cm is null or (hip_cm > 0 and hip_cm < 400)
  ),
  constraint weight_records_notes_length check (
    notes is null or char_length(notes) <= 2000
  )
);

create index weight_records_user_recorded_idx
  on public.weight_records (user_id, recorded_at desc);

create trigger weight_records_set_updated_at
  before update on public.weight_records
  for each row execute function public.set_updated_at();

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null,
  presentation text,
  dosage_description text,
  frequency text,
  start_date date,
  end_date date,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint medications_name_length check (char_length(btrim(name)) between 1 and 120),
  constraint medications_presentation_length check (
    presentation is null or char_length(presentation) <= 120
  ),
  constraint medications_dosage_length check (
    dosage_description is null or char_length(dosage_description) <= 200
  ),
  constraint medications_frequency_length check (
    frequency is null or char_length(frequency) <= 120
  ),
  constraint medications_date_order check (
    end_date is null or start_date is null or end_date >= start_date
  ),
  constraint medications_notes_length check (
    notes is null or char_length(notes) <= 2000
  )
);

create index medications_user_active_idx
  on public.medications (user_id, active);

create trigger medications_set_updated_at
  before update on public.medications
  for each row execute function public.set_updated_at();

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  medication_id uuid not null references public.medications (id) on delete cascade,
  dosage text,
  dosage_unit text,
  application_site text,
  applied_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint applications_dosage_length check (
    dosage is null or char_length(dosage) <= 80
  ),
  constraint applications_dosage_unit_length check (
    dosage_unit is null or char_length(dosage_unit) <= 40
  ),
  constraint applications_site_length check (
    application_site is null or char_length(application_site) <= 80
  ),
  constraint applications_notes_length check (
    notes is null or char_length(notes) <= 2000
  )
);

create index applications_user_applied_idx
  on public.applications (user_id, applied_at desc);

create index applications_medication_idx
  on public.applications (medication_id);

create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

create trigger applications_enforce_account
  before insert or update on public.applications
  for each row execute function public.enforce_application_account();

create table public.food_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  meal_type text not null,
  description text not null,
  quantity text,
  calories numeric(7, 1),
  protein_g numeric(6, 1),
  carbohydrates_g numeric(6, 1),
  fats_g numeric(6, 1),
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint food_records_meal_type check (
    meal_type in ('breakfast', 'lunch', 'dinner', 'snack')
  ),
  constraint food_records_description_length check (
    char_length(btrim(description)) between 1 and 500
  ),
  constraint food_records_quantity_length check (
    quantity is null or char_length(quantity) <= 80
  ),
  constraint food_records_calories_range check (
    calories is null or (calories >= 0 and calories <= 20000)
  ),
  constraint food_records_protein_range check (
    protein_g is null or (protein_g >= 0 and protein_g <= 2000)
  ),
  constraint food_records_carbohydrates_range check (
    carbohydrates_g is null or (carbohydrates_g >= 0 and carbohydrates_g <= 2000)
  ),
  constraint food_records_fats_range check (
    fats_g is null or (fats_g >= 0 and fats_g <= 2000)
  )
);

create index food_records_user_recorded_idx
  on public.food_records (user_id, recorded_at desc);

create trigger food_records_set_updated_at
  before update on public.food_records
  for each row execute function public.set_updated_at();

create table public.hydration_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  amount_ml integer not null,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint hydration_records_amount_range check (amount_ml > 0 and amount_ml <= 5000)
);

create index hydration_records_user_recorded_idx
  on public.hydration_records (user_id, recorded_at desc);

create table public.symptoms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  name text not null,
  category text,
  created_at timestamptz not null default now(),
  constraint symptoms_name_length check (char_length(btrim(name)) between 1 and 80),
  constraint symptoms_category_length check (
    category is null or char_length(category) <= 40
  )
);

create unique index symptoms_global_name_key
  on public.symptoms (lower(name))
  where user_id is null;

create unique index symptoms_user_name_key
  on public.symptoms (user_id, lower(name))
  where user_id is not null;

create index symptoms_user_idx
  on public.symptoms (user_id);

create table public.symptom_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  symptom_id uuid not null references public.symptoms (id) on delete cascade,
  intensity smallint not null,
  notes text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint symptom_records_intensity_range check (intensity between 1 and 5),
  constraint symptom_records_notes_length check (
    notes is null or char_length(notes) <= 2000
  )
);

create index symptom_records_user_recorded_idx
  on public.symptom_records (user_id, recorded_at desc);

create index symptom_records_symptom_idx
  on public.symptom_records (symptom_id);

create trigger symptom_records_set_updated_at
  before update on public.symptom_records
  for each row execute function public.set_updated_at();

create trigger symptom_records_enforce_account
  before insert or update on public.symptom_records
  for each row execute function public.enforce_symptom_account();

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null,
  description text,
  reminder_type text not null,
  scheduled_at timestamptz not null,
  recurrence text,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reminders_title_length check (char_length(btrim(title)) between 1 and 120),
  constraint reminders_description_length check (
    description is null or char_length(description) <= 500
  ),
  constraint reminders_type check (
    reminder_type in ('record', 'hydration', 'event')
  ),
  constraint reminders_recurrence check (
    recurrence is null or recurrence in ('daily', 'weekly', 'monthly')
  )
);

create index reminders_user_scheduled_idx
  on public.reminders (user_id, scheduled_at)
  where enabled;

create trigger reminders_set_updated_at
  before update on public.reminders
  for each row execute function public.set_updated_at();

insert into public.symptoms (user_id, name, category)
values
  (null, 'Náusea', 'digestivo'),
  (null, 'Azia', 'digestivo'),
  (null, 'Inchaço', 'digestivo'),
  (null, 'Fadiga', 'geral'),
  (null, 'Dor de cabeça', 'geral'),
  (null, 'Tontura', 'geral'),
  (null, 'Fome', 'geral'),
  (null, 'Insônia', 'sono'),
  (null, 'Sonolência', 'sono'),
  (null, 'Irritabilidade', 'humor'),
  (null, 'Ansiedade', 'humor');

alter table public.profiles enable row level security;
alter table public.weight_records enable row level security;
alter table public.medications enable row level security;
alter table public.applications enable row level security;
alter table public.food_records enable row level security;
alter table public.hydration_records enable row level security;
alter table public.symptoms enable row level security;
alter table public.symptom_records enable row level security;
alter table public.reminders enable row level security;

alter table public.profiles force row level security;
alter table public.weight_records force row level security;
alter table public.medications force row level security;
alter table public.applications force row level security;
alter table public.food_records force row level security;
alter table public.hydration_records force row level security;
alter table public.symptoms force row level security;
alter table public.symptom_records force row level security;
alter table public.reminders force row level security;

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy weight_records_select_own
  on public.weight_records
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy weight_records_insert_own
  on public.weight_records
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy weight_records_update_own
  on public.weight_records
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy weight_records_delete_own
  on public.weight_records
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy medications_select_own
  on public.medications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy medications_insert_own
  on public.medications
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy medications_update_own
  on public.medications
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy medications_delete_own
  on public.medications
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy applications_select_own
  on public.applications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy applications_insert_own
  on public.applications
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.medications as medication
      where medication.id = medication_id
        and medication.user_id = (select auth.uid())
    )
  );

create policy applications_update_own
  on public.applications
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.medications as medication
      where medication.id = medication_id
        and medication.user_id = (select auth.uid())
    )
  );

create policy applications_delete_own
  on public.applications
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy food_records_select_own
  on public.food_records
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy food_records_insert_own
  on public.food_records
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy food_records_update_own
  on public.food_records
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy food_records_delete_own
  on public.food_records
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy hydration_records_select_own
  on public.hydration_records
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy hydration_records_insert_own
  on public.hydration_records
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy hydration_records_update_own
  on public.hydration_records
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy hydration_records_delete_own
  on public.hydration_records
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy symptoms_select_visible
  on public.symptoms
  for select
  to authenticated
  using (user_id is null or user_id = (select auth.uid()));

create policy symptoms_insert_own
  on public.symptoms
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy symptoms_update_own
  on public.symptoms
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy symptoms_delete_own
  on public.symptoms
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy symptom_records_select_own
  on public.symptom_records
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy symptom_records_insert_own
  on public.symptom_records
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.symptoms as symptom
      where symptom.id = symptom_id
        and (symptom.user_id is null or symptom.user_id = (select auth.uid()))
    )
  );

create policy symptom_records_update_own
  on public.symptom_records
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.symptoms as symptom
      where symptom.id = symptom_id
        and (symptom.user_id is null or symptom.user_id = (select auth.uid()))
    )
  );

create policy symptom_records_delete_own
  on public.symptom_records
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy reminders_select_own
  on public.reminders
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy reminders_insert_own
  on public.reminders
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy reminders_update_own
  on public.reminders
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy reminders_delete_own
  on public.reminders
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on table public.profiles from public, anon;
revoke all on table public.weight_records from public, anon;
revoke all on table public.medications from public, anon;
revoke all on table public.applications from public, anon;
revoke all on table public.food_records from public, anon;
revoke all on table public.hydration_records from public, anon;
revoke all on table public.symptoms from public, anon;
revoke all on table public.symptom_records from public, anon;
revoke all on table public.reminders from public, anon;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.weight_records to authenticated;
grant select, insert, update, delete on table public.medications to authenticated;
grant select, insert, update, delete on table public.applications to authenticated;
grant select, insert, update, delete on table public.food_records to authenticated;
grant select, insert, update, delete on table public.hydration_records to authenticated;
grant select, insert, update, delete on table public.symptoms to authenticated;
grant select, insert, update, delete on table public.symptom_records to authenticated;
grant select, insert, update, delete on table public.reminders to authenticated;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public;
revoke all on function public.validate_profile() from public;
revoke all on function public.enforce_application_account() from public;
revoke all on function public.enforce_symptom_account() from public;

grant execute on function public.set_updated_at() to authenticated;
grant execute on function public.validate_profile() to authenticated;
grant execute on function public.enforce_application_account() to authenticated;
grant execute on function public.enforce_symptom_account() to authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
