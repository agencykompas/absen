-- MODE
create type app_mode as enum ('school', 'company');

-- ROLES
create type user_role as enum (
  'super_admin',
  'admin',
  'teacher',
  'student',
  'hr',
  'employee'
);

-- USERS
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  full_name text not null,
  id_number text not null,
  role user_role not null,
  mode app_mode not null,
  class_id uuid references classes(id),
  division_id uuid references divisions(id),
  created_at timestamp default now()
);

-- CLASSES (SCHOOL)
create table classes (
  id uuid primary key default gen_random_uuid(),
  name text,
  level text,
  created_at timestamp default now()
);

-- SUBJECTS (SCHOOL)
create table subjects (
  id uuid primary key default gen_random_uuid(),
  name text,
  teacher_id uuid references users(id),
  class_id uuid references classes(id),
  created_at timestamp default now()
);

-- DIVISIONS (COMPANY)
create table divisions (
  id uuid primary key default gen_random_uuid(),
  name text
);

-- BIOMETRIC DATA
create table biometrics (
  user_id uuid references users(id) primary key,
  face_embedding text,
  fingerprint_hash text,
  created_at timestamp default now()
);

-- ATTENDANCE
create table attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  date date,
  clock_in time,
  clock_out time,
  status text,
  gps_lat numeric,
  gps_lng numeric,
  subject_id uuid references subjects(id),
  created_at timestamp default now()
);

-- BELL SCHEDULE
create table bell_schedule (
  id uuid primary key default gen_random_uuid(),
  day_of_week int,
  time time,
  type text,
  enabled boolean default true
);

-- SETTINGS
create table settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value text,
  created_at timestamp default now()
);

-- ROW LEVEL SECURITY
alter table users enable row level security;
alter table attendance enable row level security;
alter table biometrics enable row level security;
alter table classes enable row level security;
alter table subjects enable row level security;
alter table divisions enable row level security;

-- RLS POLICIES

-- Users policies
create policy "users can view own profile"
on users
for select
using (auth.uid() = id);

create policy "admin full access to users"
on users
for all
using (
  exists (
    select 1 from users
    where users.id = auth.uid()
    and users.role in ('admin', 'super_admin')
  )
);

-- Attendance policies
create policy "users read own attendance"
on attendance
for select
using (auth.uid() = user_id);

create policy "admin full access to attendance"
on attendance
for all
using (
  exists (
    select 1 from users
    where users.id = auth.uid()
    and users.role in ('admin','super_admin','hr','teacher')
  )
);

-- Biometrics policies
create policy "users manage own biometrics"
on biometrics
for all
using (auth.uid() = user_id);

create policy "admin full access to biometrics"
on biometrics
for all
using (
  exists (
    select 1 from users
    where users.id = auth.uid()
    and users.role in ('admin', 'super_admin')
  )
);

-- Classes policies
create policy "authenticated users can view classes"
on classes
for select
using (auth.role() = 'authenticated');

create policy "admin full access to classes"
on classes
for all
using (
  exists (
    select 1 from users
    where users.id = auth.uid()
    and users.role in ('admin', 'super_admin')
  )
);

-- Subjects policies
create policy "authenticated users can view subjects"
on subjects
for select
using (auth.role() = 'authenticated');

create policy "admin full access to subjects"
on subjects
for all
using (
  exists (
    select 1 from users
    where users.id = auth.uid()
    and users.role in ('admin', 'super_admin')
  )
);

-- Divisions policies
create policy "authenticated users can view divisions"
on divisions
for select
using (auth.role() = 'authenticated');

create policy "admin full access to divisions"
on divisions
for all
using (
  exists (
    select 1 from users
    where users.id = auth.uid()
    and users.role in ('admin', 'super_admin')
  )
);

-- INSERT DEFAULT SETTINGS
insert into settings (key, value) values
('app_mode', 'school'),
('gps_radius', '100'),
('bell_enabled', 'true'),
('school_start_time', '07:00'),
('school_end_time', '15:00');

-- INSERT SAMPLE DATA (for testing)
insert into classes (name, level) values
('VII-A', 'SMP Kelas 7'),
('VII-B', 'SMP Kelas 7'),
('VIII-A', 'SMP Kelas 8'),
('VIII-B', 'SMP Kelas 8'),
('IX-A', 'SMP Kelas 9'),
('IX-B', 'SMP Kelas 9'),
('X-A', 'SMA Kelas 10'),
('X-B', 'SMA Kelas 10'),
('XI-A', 'SMA Kelas 11'),
('XI-B', 'SMA Kelas 11'),
('XII-A', 'SMA Kelas 12'),
('XII-B', 'SMA Kelas 12');

insert into divisions (name) values
('HR'),
('Finance'),
('Engineering'),
('Marketing'),
('Operations'),
('Sales');

insert into bell_schedule (day_of_week, time, type) values
(1, '07:00', 'start'),
(1, '07:45', 'change'),
(1, '08:30', 'change'),
(1, '09:15', 'break'),
(1, '09:30', 'change'),
(1, '10:15', 'change'),
(1, '11:00', 'change'),
(1, '11:45', 'break'),
(1, '12:00', 'change'),
(1, '12:45', 'change'),
(1, '13:30', 'change'),
(1, '14:15', 'change'),
(1, '15:00', 'end');