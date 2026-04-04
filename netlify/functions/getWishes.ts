import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// We'll select all server-side and then reduce to a safe public subset
// because production schema can differ between environments.
const SAFE_KEYS = [
  'id',
  'content',
  'created_at',
  'author_name',
  'display_name_type',
  'likes',
  'status',
  'view_count',
  'view_cities',
  'lastupdatetime',
];

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      body: 'Method Not Allowed',
    };
  }

  // Parse query params
  const { offset = '0', limit = '5', order = 'created_at.desc' } = event.queryStringParameters || {};

  try {
    const [orderColRaw, orderDir] = order.split('.');
    const ALLOWED_ORDER_COLUMNS = new Set(['created_at', 'likes', 'status', 'lastupdatetime']);
    const orderCol = ALLOWED_ORDER_COLUMNS.has(orderColRaw) ? orderColRaw : 'created_at';

    // Use server-side select('*') to avoid runtime errors if a column is missing,
    // then pick only SAFE_KEYS to return to clients.
    const query = supabase
      .from('wishes')
      .select('*')
      .order(orderCol, { ascending: orderDir === 'asc' })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    const { data, error } = await query;
    if (error) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: error.message }),
      };
    }
    // Reduce to SAFE_KEYS and apply privacy filter
    const filtered = (data || []).map((wish: any) => {
      const out: any = {};
      for (const k of SAFE_KEYS) {
        if (Object.prototype.hasOwnProperty.call(wish, k)) out[k] = wish[k];
      }
      if (out.display_name_type === 'anonymous') {
        out.author_name = null;
      } else if (out.display_name_type === 'censored') {
        out.author_name = out.author_name
          ? out.author_name.split(' ').map((w: string) => w[0] + '.').join(' ')
          : null;
      }
      return out;
    });
    return {
      statusCode: 200,
      body: JSON.stringify(filtered),
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=60', 
      },
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
