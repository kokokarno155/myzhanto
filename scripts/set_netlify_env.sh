#!/usr/bin/env bash
# Helper to set Netlify environment variables for production
# Usage: ./scripts/set_netlify_env.sh SUPABASE_SERVICE_ROLE_KEY=<value> VITE_SUPABASE_ANON_KEY=<value>
# Requires: netlify CLI logged-in and project linked

if [ -z "$NETLIFY_SITE_ID" ]; then
  echo "Please set NETLIFY_SITE_ID environment variable or pass --site to netlify env:set"
fi

for arg in "$@"; do
  pair=(${arg//=/ })
  key=${pair[0]}
  value=${pair[1]}
  echo "Setting $key in Netlify production context"
  netlify env:set "$key" "$value" --context production
done

echo "Done. Remember to redeploy the site or trigger a new deploy for functions to pick up new envs."