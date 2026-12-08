# EDU LIBRARY — setup guide

This is a starter MVP for a Sri Lankan education resource website for Grades 1–13.
It includes a responsive public website, Sinhala/English/Tamil interface labels,
resource filters, a Supabase database schema, private PDF storage, admin sign-in,
and an admin upload/delete dashboard.

## 1. What you need

- A computer with Node.js 20 or later
- A free Supabase account
- A free Vercel account (for deployment)
- A GitHub account (recommended for deployment)

## 2. Configure Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor** in the Supabase dashboard.
3. Copy all the contents of `supabase/schema.sql` into the editor and run it.
4. Open **Project Settings → API**.
5. Copy the Project URL and the `anon` / publishable key.
6. Copy `.env.example` to a new file named `.env.local`.
7. Paste the URL and key into `.env.local`.

Do not put a Supabase `service_role` key in this website. Never expose it in browser code.

## 3. Create your first admin

1. In Supabase, open **Authentication → Users** and add a user with your own email and a strong password.
2. Copy that user's UUID.
3. Open **SQL Editor** and run this statement, replacing the UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'PASTE-ADMIN-USER-UUID-HERE';
```

4. Open `/admin/login` on your website and sign in with that account.

New accounts are students by default. Only users whose `profiles.role` is `admin` can use the admin dashboard.

## 4. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## 5. Deploy free on Vercel

1. Push this project to a private or public GitHub repository.
2. Sign in at https://vercel.com and import the repository.
3. Add these environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. Add your Vercel domain to Supabase Authentication URL configuration if you later add user sign-up or password reset.

## 6. Add learning resources

1. Sign in at `/admin/login`.
2. Add a title, grade, subject, resource type, language and PDF.
3. Upload and publish.
4. The resource appears on the public homepage. Students can filter and download it.

## 7. Important production notes

- This is a functional starter project, not a fully audited production platform.
- The homepage shows demo cards until Supabase is connected and published records are available.
- The current language selector translates interface labels. Resource titles/descriptions are stored as entered; create separate language-specific records as needed.
- Add a privacy policy, contact page, abuse/report mechanism, backup plan and moderation workflow before public launch.
- Check copyright and permission before uploading textbooks, tuition notes, school papers or other third-party materials. Do not upload material unless you own it or have permission.
- Supabase and Vercel free-plan quotas and terms can change. Monitor storage, bandwidth and database usage.
- The current upload limit is 20 MB per PDF. Adjust both the admin validation and Supabase bucket policy together if you change it.
- The resource table intentionally has no student accounts or comments in this first version. Add those only if you need them.
