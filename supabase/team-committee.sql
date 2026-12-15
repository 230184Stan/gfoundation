-- =====================================================================
-- Adds the "Donation Drive & Awareness Committee" team group
-- (run once in Supabase SQL Editor; safe to run more than once)
-- =====================================================================
do $$
declare c text;
begin
  for c in
    select conname from pg_constraint
     where conrelid = 'public.team_members'::regclass
       and contype = 'c'
       and pg_get_constraintdef(oid) ilike '%group_name%'
  loop
    execute format('alter table public.team_members drop constraint %I', c);
  end loop;

  alter table public.team_members
    add constraint team_members_group_name_check
    check (group_name in ('executive','training','donation_awareness'));
end $$;
