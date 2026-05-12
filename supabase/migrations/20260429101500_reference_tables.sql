create table if not exists public.employers (
  id integer primary key,
  company_name text not null,
  contact_person text not null,
  email text not null,
  phone text not null
);

create table if not exists public.job_seekers (
  id integer primary key,
  name text not null,
  surname text not null,
  id_number text not null,
  email text not null unique,
  phone text not null,
  skills text not null,
  education text not null,
  status text not null default 'active' check (status in ('active', 'inactive'))
);

create table if not exists public.training_programs (
  id integer primary key,
  provider_name text not null,
  program_name text not null,
  duration integer not null,
  eligibility text not null
);

create table if not exists public.enrollments (
  id integer primary key,
  program_id integer not null references public.training_programs(id) on delete cascade,
  job_seeker_id integer not null references public.job_seekers(id) on delete cascade,
  enrollment_date date not null default current_date,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'declined'))
);

alter table public.employers enable row level security;
alter table public.job_seekers enable row level security;
alter table public.training_programs enable row level security;
alter table public.enrollments enable row level security;

drop policy if exists "Authenticated users can read employers" on public.employers;
create policy "Authenticated users can read employers"
on public.employers for select to authenticated
using (true);

drop policy if exists "Admins can modify employers" on public.employers;
create policy "Admins can modify employers"
on public.employers for all to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Authenticated users can read job seekers" on public.job_seekers;
create policy "Authenticated users can read job seekers"
on public.job_seekers for select to authenticated
using (true);

drop policy if exists "Admins can modify job seekers" on public.job_seekers;
create policy "Admins can modify job seekers"
on public.job_seekers for all to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Authenticated users can read training programs" on public.training_programs;
create policy "Authenticated users can read training programs"
on public.training_programs for select to authenticated
using (true);

drop policy if exists "Admins can modify training programs" on public.training_programs;
create policy "Admins can modify training programs"
on public.training_programs for all to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Authenticated users can read enrollments" on public.enrollments;
create policy "Authenticated users can read enrollments"
on public.enrollments for select to authenticated
using (true);

drop policy if exists "Admins can modify enrollments" on public.enrollments;
create policy "Admins can modify enrollments"
on public.enrollments for all to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

insert into public.employers (id, company_name, contact_person, email, phone)
values
  (1, 'TechVentures SA', 'John Mahlangu', 'hr@techventures.co.za', '0117778888'),
  (2, 'GreenBuild Construction', 'Sarah Botha', 'recruit@greenbuild.co.za', '0128889999'),
  (3, 'DataPulse Analytics', 'Raj Patel', 'jobs@datapulse.co.za', '0219991111')
on conflict (id) do nothing;

insert into public.job_seekers (id, name, surname, id_number, email, phone, skills, education, status)
values
  (1, 'Alice', 'Mokoena', '9001011234089', 'alice.mokoena@email.com', '0821111111', 'Java, SQL, HTML', 'BSc Computer Science', 'active'),
  (2, 'Brian', 'Nkosi', '8805055674089', 'brian.nkosi@email.com', '0832222222', 'Project Management, MS Office', 'MBA', 'active'),
  (3, 'Cynthia', 'Pillay', '9207073456089', 'cynthia.pillay@email.com', '0843333333', 'Python, Data Analysis', 'MSc Statistics', 'active'),
  (4, 'David', 'Smith', '9509097890089', 'david.smith@email.com', '0854444444', 'Networking, Security', 'Diploma IT', 'active'),
  (5, 'Emily', 'Naidoo', '8703034567089', 'emily.naidoo@email.com', '0865555555', 'Teaching, Curriculum Design', 'BEd Education', 'inactive')
on conflict (id) do nothing;

insert into public.training_programs (id, provider_name, program_name, duration, eligibility)
values
  (1, 'Digital Skills Academy', 'Full Stack Web Development', 12, 'Grade 12 with Mathematics'),
  (2, 'SA Business Institute', 'Project Management Fundamentals', 6, 'Any tertiary qualification'),
  (3, 'CyberShield Training', 'Cybersecurity Essentials', 8, 'IT background preferred'),
  (4, 'GreenTech Academy', 'Renewable Energy Technician', 10, 'Grade 12 with Physical Science')
on conflict (id) do nothing;

insert into public.enrollments (id, program_id, job_seeker_id, enrollment_date, status)
values
  (1, 1, 1, '2026-03-01', 'confirmed'),
  (2, 2, 2, '2026-03-05', 'completed'),
  (3, 3, 4, '2026-03-10', 'pending'),
  (4, 4, 5, '2026-03-12', 'declined')
on conflict (id) do nothing;
