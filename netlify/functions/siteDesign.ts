import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import { verifyAdminFromEvent } from './lib/adminAuth';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const SETTING_KEY = 'default_design_mode';
const ALLOWED_MODES = new Set(['classic', 'modern']);

export const handler: Handler = async (event) => {
  if (event.httpMethod === 'GET') {
    try {
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', SETTING_KEY)
        .maybeSingle();

      const designMode = data?.value && ALLOWED_MODES.has(data.value) ? data.value : 'classic';
      return {
        statusCode: 200,
        body: JSON.stringify({ designMode }),
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=30',
        },
      };
    } catch {
      return {
        statusCode: 200,
        body: JSON.stringify({ designMode: 'classic' }),
        headers: { 'Content-Type': 'application/json' },
      };
    }
  }

  if (event.httpMethod === 'POST') {
    const isAdmin = await verifyAdminFromEvent(event);
    if (!isAdmin) {
      return {
        statusCode: 403,
        body: JSON.stringify({ error: 'Forbidden' }),
        headers: { 'Content-Type': 'application/json' },
      };
    }

    try {
      if (!event.body || event.body.length > 1024) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Invalid body' }) };
      }
      const body = JSON.parse(event.body);
      const designMode = body.designMode;
      if (!ALLOWED_MODES.has(designMode)) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Invalid designMode' }) };
      }

      const { error } = await supabase
        .from('site_settings')
        .upsert({ key: SETTING_KEY, value: designMode, updated_at: new Date().toISOString() }, { onConflict: 'key' });

      if (error) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
      }

      return {
        statusCode: 200,
        body: JSON.stringify({ designMode }),
        headers: { 'Content-Type': 'application/json' },
      };
    } catch {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request' }) };
    }
  }

  return { statusCode: 405, body: 'Method Not Allowed' };
};
