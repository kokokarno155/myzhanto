import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role for serverless
);

// Only allow these columns for public list
const PUBLIC_COLUMNS = [
  'id',
  'title',
  'content',
  'made_on',
  'url_links',
  'picture',
];

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      body: 'Method Not Allowed',
    };
  }

  // Parse query params
  const { offset = '0', limit = '5', order = 'made_on.desc' } = event.queryStringParameters || {};

  try {
    // Build select string
    const selectFields = PUBLIC_COLUMNS.join(', ');
      const reqOffset = Number(offset);
      const reqLimit = Number(limit);

      const { data, error } = await supabase
        .from('stories')
        .select(selectFields)
        .order('made_on', { ascending: false })
        .order('title', { ascending: true })
        .range(reqOffset, reqOffset + reqLimit - 1);

      if (error) {
        return {  
          statusCode: 500,
          body: JSON.stringify({ error: error.message }),
        };
      }

      const firstFive = (data || []).slice(0, 5);
      const firstTitles = firstFive.map((s: any) => s.title).join('|');
      const firstMadeOn = firstFive.map((s: any) => String(s.made_on)).join('|');

      return {
        statusCode: 200,
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=60',
          'X-Order-Applied': 'made_on.desc,title.asc',
          'X-First-Titles': firstTitles,
          'X-First-MadeOn': firstMadeOn,
        },
      };
  } catch (err: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
