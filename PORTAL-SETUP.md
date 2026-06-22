# Student & Teacher Portal — Setup Guide

This connects your website to a free Supabase backend (hosted Postgres
database + login system). No server to run yourself.

## 1. Create the Supabase project
1. Go to supabase.com and create a free account/project.
2. Wait for the project to finish provisioning (~2 min).

## 2. Run the schema
1. In your Supabase project, open **SQL Editor > New query**.
2. Paste the entire contents of `schema.sql` (included with this site) and run it.
3. This creates the `classes`, `profiles`, `teacher_classes`, `grades`,
   and `attendance` tables, plus the security rules that keep each
   student's data private to them and each teacher's data limited to
   their own classes.

## 3. Turn off public sign-ups
Accounts should be created by the school office, not by anyone visiting
the site.
1. Go to **Authentication > Providers > Email**.
2. Disable "Allow new users to sign up."

## 4. Connect the website to your project
1. Go to **Project Settings > API**.
2. Copy the **Project URL** and the **anon public** key.
3. Open `supabase-config.js` in the website files and paste them in:
   ```js
   const SUPABASE_URL = "https://xxxxx.supabase.co";
   const SUPABASE_ANON_KEY = "eyJ...";
   ```

## 5. Add a class
1. Go to **Table Editor > classes**.
2. Insert a row, e.g. `name = "Form 1A"`.
3. Repeat for each class.

## 6. Create a teacher account
1. Go to **Authentication > Users > Add user**. Enter their email and
   a temporary password, give it to the teacher to change later.
2. Copy the new user's UUID.
3. Go to **Table Editor > profiles**, insert a row:
   - `id` = the UUID you copied
   - `full_name` = the teacher's name
   - `role` = `teacher`
4. Go to **Table Editor > teacher_classes**, insert a row:
   - `teacher_id` = the same UUID
   - `class_id` = the class's UUID (from the classes table)
   - `subject` = e.g. `Mathematics`
   (Add one row per class/subject the teacher teaches.)

## 7. Create a student account
1. **Authentication > Users > Add user** with the student's email
   (or a school-issued one like `john.moyo@madzivirerange.school`) and
   a temporary password.
2. Copy the new user's UUID.
3. **Table Editor > profiles**, insert a row:
   - `id` = the UUID
   - `full_name` = the student's name
   - `role` = `student`
   - `class_id` = their class's UUID
   - `admission_number` = optional

## 8. Test it
1. Open `portal-login.html` on the live site.
2. Sign in as the teacher → pick a class/subject → enter a grade and
   mark attendance for a test student.
3. Sign in as that student → confirm the grade and attendance appear.

## Notes
- Free Supabase tier comfortably covers a school this size — no card
  needed to start, and you'll get a warning well before any limit.
- Resetting a forgotten password is done from Authentication > Users
  in the Supabase dashboard for now (send the user a reset link).

---

## Bulk importing students from a CSV

Adding students one by one is fine for a handful of accounts, but for
a whole class it's much faster to import a CSV. This needs one small
piece deployed on Supabase's side (an "Edge Function") because creating
login accounts in bulk requires a privileged key that must never be
placed in the website's own code.

### 1. Create an admin account
This is separate from a teacher account — it's the one used to run
imports.
1. **Authentication > Users > Add user** — use the office's email.
2. Copy the new UUID.
3. **Table Editor > profiles**, insert a row: `id` = the UUID,
   `full_name` = e.g. "School Office", `role` = `admin`. Leave `class_id` empty.

### 2. Install the Supabase CLI
On your computer (needs Node.js installed):
```
npm install -g supabase
```

### 3. Log in and link your project
```
supabase login
supabase link --project-ref YOUR_PROJECT_REF
```
(Your project ref is the part of your Project URL before `.supabase.co`.)

### 4. Deploy the function
From the website's folder (it contains a `supabase/functions/bulk-import-students` folder already):
```
supabase functions deploy bulk-import-students
```
That's it — `SUPABASE_URL`, `SUPABASE_ANON_KEY` and
`SUPABASE_SERVICE_ROLE_KEY` are automatically available to the function;
you don't need to set them yourself.

### 5. Make sure your classes exist first
The CSV refers to classes by name (e.g. "Form 1A"), so add any missing
ones in **Table Editor > classes** before importing.

### 6. Use it
1. Sign in to `portal-login.html` with the admin account.
2. On the teacher dashboard, click **Bulk Import Students**.
3. Download the template CSV, fill it in (`full_name, email,
   admission_number, class_name`), upload it, check the preview, then
   **Import All**.
4. Each row gets a real login account and a temporary password.
   **The passwords are shown only once** — download the results CSV
   immediately and hand each password to the student/parent securely.
5. Tell students to change their password after first login (via
   "Forgot password" on a future login page, or by asking the office
   to reset it for now).

