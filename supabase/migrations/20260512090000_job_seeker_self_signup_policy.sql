drop policy if exists "Job seekers can create own profile" on public.job_seekers;
create policy "Job seekers can create own profile"
on public.job_seekers
for insert
to authenticated
with check (email = auth.jwt()->>'email');

drop policy if exists "Job seekers can update own profile" on public.job_seekers;
create policy "Job seekers can update own profile"
on public.job_seekers
for update
to authenticated
using (email = auth.jwt()->>'email')
with check (email = auth.jwt()->>'email');
