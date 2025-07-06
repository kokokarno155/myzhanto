import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Only allow these columns for public list
const PUBLIC_COLUMNS = [
  'id',
  'content',
  'created_at',
  'made_on',
  'url_links',
  'picture',
  'status',
  'author',
  'author_name', // DIBUTUHKAN UNTUK PRIVACY FILTER
  'display_name_type', // DIBUTUHKAN UNTUK PRIVACY FILTER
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
    const selectFields = PUBLIC_COLUMNS.join(', ');
    const [orderCol, orderDir] = order.split('.');

    let query = supabase
      .from('wishes')
      .select(selectFields)
      .order(orderCol, { ascending: orderDir === 'asc' })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    const { data, error } = await query;
    if (error) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: error.message }),
      };
    }
    // Privacy filter: mask author_name for anonymous/censored
    const filtered = (data || []).map((wish: any) => {
      if (wish.display_name_type === 'anonymous') {
        return { ...wish, author_name: null };
      } else if (wish.display_name_type === 'censored') {
        const initials = wish.author_name
          ? wish.author_name.split(' ').map((w: string) => w[0] + '.').join(' ')
          : null;
        return { ...wish, author_name: initials };
      }
      return wish;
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
