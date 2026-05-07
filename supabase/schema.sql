-- Engineering Hub schema
-- Run this in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  post_type text not null check (post_type in ('event', 'internship', 'scholarship', 'article', 'student highlight')),
  title text not null,
  description text not null,
  posted_at timestamptz not null default now(),
  event_starts_at timestamptz
);

create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  location text not null,
  description text not null,
  apply_by date,
  posted_at timestamptz not null default now()
);

create table if not exists public.scholarships (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  sponsor text not null,
  amount_text text not null,
  description text not null,
  apply_by date,
  posted_at timestamptz not null default now()
);

create index if not exists idx_posts_posted_at on public.posts(posted_at desc);
create index if not exists idx_posts_event_starts_at on public.posts(event_starts_at asc);
create index if not exists idx_internships_posted_at on public.internships(posted_at desc);
create index if not exists idx_scholarships_posted_at on public.scholarships(posted_at desc);

-- Optional starter data
insert into public.organizations (code, name, description)
values
  ('IISE', 'Institute of Industrial and Systems Engineers', 'Focuses on process improvement, analytics, and operations leadership.'),
  ('ASME', 'American Society of Mechanical Engineers', 'Supports design competitions, CAD workshops, and hands-on mechanical projects.'),
  ('IEEE', 'Institute of Electrical and Electronics Engineers', 'Connects students with robotics, circuits, embedded systems, and technology networking.')
on conflict (code) do nothing;

insert into public.posts (organization_id, post_type, title, description, posted_at, event_starts_at)
select o.id, v.post_type, v.title, v.description, v.posted_at, v.event_starts_at
from (
  values
    ('ASME', 'event', 'Design Night: Build Your First CAD Model', 'Join us for a hands-on CAD workshop where mentors guide beginners through a complete 3D design challenge.', now() - interval '2 days', now() + interval '6 days'),
    ('IISE', 'internship', 'Summer Manufacturing Internship Openings', 'Three partner companies are recruiting engineering students for paid summer internships in process improvement and operations.', now() - interval '4 days', null),
    ('IEEE', 'scholarship', 'Women in Power Systems Scholarship', 'Apply for funding support for the next academic year. Open to students focused on electrical and energy systems.', now() - interval '6 days', null),
    ('IISE', 'article', 'How to Build a Better Project Portfolio', 'A practical guide to presenting coursework and club projects so recruiters can quickly understand your impact.', now() - interval '8 days', null),
    ('IEEE', 'student highlight', 'Student Spotlight: Maya''s Robotics Journey', 'Maya shares how club events and team competitions helped her land a research assistant role in autonomous systems.', now() - interval '10 days', null)
) as v(org_code, post_type, title, description, posted_at, event_starts_at)
join public.organizations o on o.code = v.org_code
where not exists (
  select 1
  from public.posts p
  where p.title = v.title
);

insert into public.internships (title, company, location, description, apply_by)
values
  ('Manufacturing Process Engineering Intern', 'Horizon Components', 'Dallas, TX', 'Support lean initiatives and data-driven process optimization on a high-volume production line.', current_date + 18),
  ('Mechanical Design Intern', 'Orbit Mobility', 'Austin, TX', 'Collaborate with product engineers to prototype and test CAD-based design improvements.', current_date + 24),
  ('Electrical Systems Intern', 'GridSpark Energy', 'Houston, TX', 'Assist with power system testing, documentation, and hardware validation in lab environments.', current_date + 30)
on conflict do nothing;

insert into public.scholarships (title, sponsor, amount_text, description, apply_by)
values
  ('Future Leaders in Manufacturing Scholarship', 'IISE Foundation', '$2,500', 'Supports students focused on industrial engineering, systems optimization, and operations research.', current_date + 22),
  ('Mechanical Innovation Award', 'ASME Student Chapter Council', '$3,000', 'Recognizes students building impactful projects in mechanical design, prototyping, or sustainability.', current_date + 31),
  ('Power & Embedded Systems Scholarship', 'IEEE Regional Chapter', '$2,000', 'For electrical engineering students pursuing work in embedded systems, controls, or energy systems.', current_date + 36)
on conflict do nothing;

-- Row level security
alter table public.organizations enable row level security;
alter table public.posts enable row level security;
alter table public.internships enable row level security;
alter table public.scholarships enable row level security;

-- Public read access
drop policy if exists organizations_public_read on public.organizations;
create policy organizations_public_read
on public.organizations
for select
to public
using (true);

drop policy if exists posts_public_read on public.posts;
create policy posts_public_read
on public.posts
for select
to public
using (true);

drop policy if exists internships_public_read on public.internships;
create policy internships_public_read
on public.internships
for select
to public
using (true);

drop policy if exists scholarships_public_read on public.scholarships;
create policy scholarships_public_read
on public.scholarships
for select
to public
using (true);

-- Public submit access (temporary for admin page)
drop policy if exists organizations_public_submit on public.organizations;
create policy organizations_public_submit
on public.organizations
for insert
to public
with check (true);

drop policy if exists posts_authenticated_submit on public.posts;
drop policy if exists posts_public_submit on public.posts;
create policy posts_public_submit
on public.posts
for insert
to public
with check (true);

drop policy if exists internships_authenticated_submit on public.internships;
drop policy if exists internships_public_submit on public.internships;
create policy internships_public_submit
on public.internships
for insert
to public
with check (true);

drop policy if exists scholarships_authenticated_submit on public.scholarships;
drop policy if exists scholarships_public_submit on public.scholarships;
create policy scholarships_public_submit
on public.scholarships
for insert
to public
with check (true);
