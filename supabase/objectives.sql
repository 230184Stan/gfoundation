-- =====================================================================
-- Foundation objectives: table + the 10 objectives from the Foundation's document
-- (run once in Supabase SQL Editor; safe to run more than once - the 10
-- objectives are only loaded while the table is empty, so edits made later
-- in the admin are never overwritten)
-- =====================================================================
create table if not exists public.objectives (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text not null default '',
  sort_order   int  not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);

alter table public.objectives enable row level security;
drop policy if exists "read published" on public.objectives;
drop policy if exists "admin insert"   on public.objectives;
drop policy if exists "admin update"   on public.objectives;
drop policy if exists "admin delete"   on public.objectives;
create policy "read published" on public.objectives for select using (is_published or public.is_admin());
create policy "admin insert"   on public.objectives for insert with check (public.is_admin());
create policy "admin update"   on public.objectives for update using (public.is_admin()) with check (public.is_admin());
create policy "admin delete"   on public.objectives for delete using (public.is_admin());

insert into public.objectives (title, description, sort_order)
select * from (values
  ($$Youth Empowerment and Mentorship$$, $$To empower young men and women in Madang, especially in Sumkar District and surrounding communities, through mentorship, guidance, and personal development. This includes listening to youths who are going through personal struggles, providing a safe space for them to talk, and helping them build confidence, self-worth, and a positive mindset to overcome challenges.$$, 10),
  ($$Gutpela Tingting and Positive Mindset Sharing$$, $$To share Gutpela Tingting (good thinking) with youths through regular educational sessions, like the Saturday 9:00am - 10:00am volunteer sessions in Dimer, Sumkar District. The aim is to change negative thinking, discourage jealousy, greed, and laziness, and inspire youths to think creatively and contribute to nation building.$$, 20),
  ($$Education Awareness and Support$$, $$To promote the importance of education among youths and parents in Madang communities. The foundation encourages students to complete Grade 10 and Grade 12, congratulates and motivates those accepted into universities and colleges, and advises school leavers on pathways to further studies, TVET, and colleges.$$, 30),
  ($$Health and Hygiene Awareness$$, $$To carry out community awareness programs on health and hygiene, including personal cleanliness, healthy living, prevention of diseases, and avoiding harmful habits like alcohol, marijuana, and smoking that destroy the future of young people.$$, 40),
  ($$Employment, Skills Training and Entrepreneurship$$, $$To conduct workshops and training that equip youths with practical skills for employment and self-reliance. Papua New Guinea needs creative human resources, so the foundation encourages youths not to wait for jobs only, but to create small businesses, farming, and other income-generating activities in their communities.$$, 50),
  ($$Law and Order and Peace Building$$, $$To work with youths to respect the law, respect elders and leaders, and live in peace in their villages. Through awareness, the foundation discourages fighting, stealing, tribal conflict, and other law and order issues that affect Madang communities.$$, 60),
  ($$Gutpela Sidaun and Community Values$$, $$To promote Gutpela Sidaun (good living) in families and communities by teaching discipline, respect, honesty, hard work, and responsibility. This objective strengthens family values and helps youths become good citizens in their homes, churches, schools, and villages.$$, 70),
  ($$Faith and Spiritual Guidance$$, $$To encourage youths to hold onto their faith and values, respect the church, and live a moral life. The foundation works alongside church leaders, Sisters, and Priests as spiritual mentors to guide young people away from negative influences.$$, 80),
  ($$Community Service and Donation Drives$$, $$To organize donation drives and community service activities to help the needy, sick, elderly, students, and families facing hardship in Madang. This teaches youths the spirit of giving, volunteering, and serving others without expecting payment.$$, 90),
  ($$Advocacy and Partnerships$$, $$To advocate for the needs and voices of Madang youths at the community, LLG, district, and provincial level, and to build partnerships with local leaders, churches, schools, businesses, government agencies, and NGOs like Digicel Foundation and others, to bring more programs, training, and opportunities to our youths.$$, 100)
) as v(title, description, sort_order)
where not exists (select 1 from public.objectives);
