-- ============================================================
-- Madzivire Range High School — Portal Database Schema
-- Run this once in Supabase: Project > SQL Editor > New query
-- ============================================================

-- 1. Classes (e.g. "Form 1A", "Form 4B")
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

-- 2. Profiles — one row per login account, linked to Supabase Auth.
--    role: 'student', 'teacher', or 'admin'
--    class_id: for students, the class they belong to
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('student', 'teacher', 'admin')),
  class_id uuid references public.classes(id),
  admission_number text,
  created_at timestamptz default now()
);

-- 3. Which teacher teaches which class, for which subject.
--    A teacher can have several rows (one per class/subject combo).
create table public.teacher_classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles(id) on delete cascade,
  class_id uuid references public.classes(id) on delete cascade,
  subject text not null
);

-- 4. Grades
create table public.grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  subject text not null,
  term text not null,             -- e.g. 'Term 1 2026'
  score numeric,
  comment text,
  recorded_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- 5. Attendance — one row per student per day
create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  class_id uuid references public.classes(id),
  date date not null,
  status text not null check (status in ('present', 'absent', 'late')),
  recorded_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  unique (student_id, date)
);

-- ============================================================
-- Row Level Security — students only ever see their own records;
-- teachers only see/edit records for classes they are assigned to.
-- ============================================================

alter table public.classes enable row level security;
alter table public.profiles enable row level security;
alter table public.teacher_classes enable row level security;
alter table public.grades enable row level security;
alter table public.attendance enable row level security;

-- Classes: any logged-in user can see the list (needed for dropdowns)
create policy "Authenticated users can view classes"
on public.classes for select
using (auth.role() = 'authenticated');

-- Profiles: a user can always see their own profile
create policy "Users view own profile"
on public.profiles for select
using (auth.uid() = id);

-- Profiles: a teacher can see the profiles of students in classes they teach
create policy "Teachers view their students profiles"
on public.profiles for select
using (
  role = 'student'
  and exists (
    select 1 from public.teacher_classes tc
    where tc.teacher_id = auth.uid()
      and tc.class_id = profiles.class_id
  )
);

-- teacher_classes: a teacher can see their own assignments
create policy "Teachers view own assignments"
on public.teacher_classes for select
using (auth.uid() = teacher_id);

-- Grades: a student can see only their own grades
create policy "Students view own grades"
on public.grades for select
using (auth.uid() = student_id);

-- Grades: a teacher can view/add/edit grades for their class + subject
create policy "Teachers manage grades for their classes"
on public.grades for all
using (
  exists (
    select 1
    from public.teacher_classes tc
    join public.profiles p on p.id = grades.student_id
    where tc.teacher_id = auth.uid()
      and tc.class_id = p.class_id
      and tc.subject = grades.subject
  )
)
with check (
  exists (
    select 1
    from public.teacher_classes tc
    join public.profiles p on p.id = grades.student_id
    where tc.teacher_id = auth.uid()
      and tc.class_id = p.class_id
      and tc.subject = grades.subject
  )
);

-- Attendance: a student can see only their own attendance
create policy "Students view own attendance"
on public.attendance for select
using (auth.uid() = student_id);

-- Attendance: a teacher can view/add/edit attendance for classes they teach
create policy "Teachers manage attendance for their classes"
on public.attendance for all
using (
  exists (
    select 1 from public.teacher_classes tc
    where tc.teacher_id = auth.uid()
      and tc.class_id = attendance.class_id
  )
)
with check (
  exists (
    select 1 from public.teacher_classes tc
    where tc.teacher_id = auth.uid()
      and tc.class_id = attendance.class_id
  )
);

-- 6. School News — publicly readable, only staff can write
create table public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  author_id uuid references public.profiles(id),
  published_at timestamptz default now(),
  created_at timestamptz default now()
);

alter table public.news enable row level security;

-- Anyone (including visitors who aren't logged in) can read news
create policy "Anyone can view news"
on public.news for select
using (true);

-- Only teachers/admins can create, edit, or delete news posts
create policy "Staff can manage news"
on public.news for all
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('teacher', 'admin')
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('teacher', 'admin')
  )
);

-- ============================================================
-- Example seed data — replace with your real classes once this
-- is working, or delete this block and add classes via the
-- Supabase Table Editor instead.
-- ============================================================
-- insert into public.classes (name) values ('Form 1A'), ('Form 2A'), ('Form 3A'), ('Form 4A');
