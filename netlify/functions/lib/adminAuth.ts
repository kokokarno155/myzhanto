import { createClient } from '@supabase/supabase-js';

// Server-side only client (service role) - never expose this key to the browser.
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * Verifies that the incoming request belongs to a currently valid admin account.
 * The frontend sends the admin `id` + `username` it stored after logging in
 * (via authenticateAdmin/RPC) as headers. We re-check that pair against the
 * `admins` table using the service role key so a visitor can't simply fake
 * localStorage state to unlock admin-only backend resources.
 */
export async function verifyAdminFromEvent(event: any): Promise<boolean> {
  const headers = event.headers || {};
  const adminId = headers['x-admin-id'] || headers['X-Admin-Id'];
  const adminUsername = headers['x-admin-username'] || headers['X-Admin-Username'];

  if (!adminId || !adminUsername || typeof adminId !== 'string' || typeof adminUsername !== 'string') {
    return false;
  }

  try {
    const { data, error } = await supabase
      .from('admins')
      .select('id, username')
      .eq('id', adminId)
      .eq('username', adminUsername)
      .maybeSingle();

    if (error || !data) return false;
    return true;
  } catch {
    return false;
  }
}
