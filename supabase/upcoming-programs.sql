-- =====================================================================
-- Upcoming programs: date ranges, stakeholders, "Awareness"/"Meeting" types
-- (run once in Supabase SQL Editor; safe to run more than once)
-- =====================================================================
alter table public.events add column if not exists end_date     date;
alter table public.events add column if not exists stakeholders text;

do $$
declare c text;
begin
  for c in
    select conname from pg_constraint
     where conrelid = 'public.events'::regclass
       and contype = 'c'
       and pg_get_constraintdef(oid) ilike '%badge%'
  loop
    execute format('alter table public.events drop constraint %I', c);
  end loop;

  alter table public.events
    add constraint events_badge_check
    check (badge in ('workshop','outreach','seminar','donation','launch','service','training','awareness','meeting'));
end $$;
