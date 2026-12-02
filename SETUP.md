# Turning on accounts and cloud storage

APPLY runs without any server. Until the two keys below are set, it saves to the browser only.

1. Create a free project at supabase.com.
2. SQL editor: paste and run `supabase/schema.sql`, then `supabase/counsellors.sql`. The first creates the workspace table, a private `apply-files` bucket and per-user access rules. The second adds student and counsellor accounts and the grants that signed-in users need.
3. Authentication > URL Configuration:
   - Site URL: `https://yhou30-lgtm.github.io/apply/`
   - Redirect URLs: add `https://yhou30-lgtm.github.io/apply/**`
4. Project Settings > API: copy the Project URL and the `anon` public key. (The anon key is meant to be public. Never use the `service_role` key here.)
5. GitHub repo > Settings > Secrets and variables > Actions > New repository secret:
   - `SUPABASE_URL` = the Project URL
   - `SUPABASE_ANON_KEY` = the anon key
6. Re-run the "Deploy to GitHub Pages" workflow (or push any commit).

For local use, copy `.env.example` to `.env.local` and fill in the same two values.

Notes
- Supabase's built-in email sender is rate limited. For many sign-ups, add your own SMTP provider under Authentication > SMTP.
- Password reset: the link in the email opens `/reset/`. It is covered by the `https://yhou30-lgtm.github.io/apply/**` redirect URL from step 3.
