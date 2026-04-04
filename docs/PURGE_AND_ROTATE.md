Purge `.env` from Git history and rotate exposed keys

IMPORTANT: These operations rewrite history and replace secrets. Coordinate with your team and backup the repo first.

1) BACKUP
- Clone a mirror backup:
  git clone --mirror <repo-url> repo.git

2) PURGE using git-filter-repo (recommended)
- Install: https://github.com/newren/git-filter-repo
- Run in mirror:
  git -C repo.git filter-repo --invert-paths --paths .env
- Verify and push:
  git -C repo.git push --force origin refs/heads/*

3) ALTERNATIVE: BFG Repo-Cleaner
- Install BFG: https://rtyley.github.io/bfg-repo-cleaner/
- Run (example):
  bfg --delete-files .env repo.git
  cd repo.git
  git reflog expire --expire=now --all && git gc --prune=now --aggressive
  git push --force

4) AFTER PURGE: notify collaborators
- Everyone must reclone the repo (do NOT pull) to avoid reintroducing the old secrets.

5) ROTATE Supabase keys (example steps)
- Login to Supabase console → Project → Settings → API
- Rotate `anon` and `service_role` keys. Record the new keys.

6) UPDATE Netlify environment variables
- Using Netlify UI: Site settings → Build & deploy → Environment variables
- Or using Netlify CLI (recommended):
  netlify login
  netlify env:set VITE_SUPABASE_URL "https://your-project.supabase.co" --context production
  netlify env:set VITE_SUPABASE_ANON_KEY "new_anon_key" --context production
  netlify env:set SUPABASE_SERVICE_ROLE_KEY "new_service_role_key" --context production
  netlify env:set PLAYLIST_ADMIN_TOKEN "<strong-token>" --context production

7) UPDATE LOCAL DEV
- Create `.env.local` (gitignored) with new keys for local dev. Do NOT commit.
- Example `.env.local`:
  VITE_SUPABASE_URL=https://your-project.supabase.co
  VITE_SUPABASE_ANON_KEY=new_anon_key
  SUPABASE_SERVICE_ROLE_KEY=new_service_role_key
  PLAYLIST_ADMIN_TOKEN=some_strong_random_token

8) VERIFY
- Redeploy site or trigger a new Netlify build.
- Test endpoints:
  - GET /api/playlistAnalytics should return 403 without admin token and 200 with `Authorization: Bearer <PLAYLIST_ADMIN_TOKEN>`.

  Rotate & Netlify tips:

  - Rotate `SUPABASE_SERVICE_ROLE_KEY` in Supabase (Project → Settings → API → Rotate service_role key).
  - After rotating, update Netlify production env (recommended via CLI):

  ```bash
  # set new service role key
  netlify env:set SUPABASE_SERVICE_ROLE_KEY "<new-service-role-key>" --context production
  # optionally update anon/url
  netlify env:set VITE_SUPABASE_ANON_KEY "<new-anon-key>" --context production
  netlify env:set VITE_SUPABASE_URL "https://your-project.supabase.co" --context production
  ```

  If you prefer UI: Site → Settings → Build & deploy → Environment → add/update values. Ensure `SUPABASE_SERVICE_ROLE_KEY` is scoped to Functions/Runtime only (not Builds).
  - Run unit/integration smoke tests.

9) OPTIONAL: Rotate any other keys the same day (e.g., third-party services)

If you want, I can:
- Prepare a branch/commit with changes (done already for server fixes) and open a PR (you'll need to push), or
- Provide a ready-to-run script that automates the mirror/purge steps (you must run it locally), or
- Walk you through rotating Supabase keys and updating Netlify env step-by-step interactively.
