alter table public.profiles
  add column goal_pace text;

alter table public.profiles
  add constraint profiles_goal_pace check (
    goal_pace is null
    or goal_pace in ('unhurried', 'own_pace', 'faster')
  );
