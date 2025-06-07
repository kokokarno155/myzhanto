import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

// Dummy admin check (ganti dengan validasi sesungguhnya sesuai kebutuhan)
function isAdmin(event: any) {
  // Contoh: cek header Authorization, cookie, dsb
  // return event.headers['authorization'] === 'Bearer your_admin_token';
  return false; // Default: bukan admin
}

// Inisialisasi Supabase client
const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
);

const handler: Handler = async (event, context) => {
  if (event.httpMethod === 'POST') {
    try {
      const body = JSON.parse(event.body || '{}');
      const { link, title, ip, city, timestamp } = body;
      if (!link || !ip || !city) {
        return {
          statusCode: 400,
          body: JSON.stringify({ success: false, error: 'Missing data' })
        };
      }
      // Cari playlist di DB
      const { data: current, error: fetchError } = await supabase
        .from('myplaylist')
        .select('id, visits')
        .eq('link', link)
        .single();
      if (fetchError || !current) {
        return {
          statusCode: 404,
          body: JSON.stringify({ success: false, error: 'Playlist not found' })
        };
      }
      const visits = current.visits || {};
      const updatedVisits = {
        ...visits,
        [ip]: {
          ip,
          city,
          count: ((visits?.[ip]?.count || 0) + 1),
          last_visit: timestamp,
          cities: [...new Set([...(visits?.[ip]?.cities || []), city])]
        }
      };
      await supabase
        .from('myplaylist')
        .update({ visits: updatedVisits, lastupdatetime: timestamp })
        .eq('id', current.id);
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true })
      };
    } catch (e) {
      return {
        statusCode: 400,
        body: JSON.stringify({ success: false })
      };
    }
  }

  if (event.httpMethod === 'GET') {
    if (!isAdmin(event)) {
      // Public tidak boleh akses data analytics sama sekali
      return {
        statusCode: 403,
        body: JSON.stringify({ error: 'Forbidden' })
      };
    }
    // Hanya admin bisa akses semua analytics
    // (opsional: tampilkan seluruh data playlist analytics)
    const { data, error } = await supabase.from('myplaylist').select('*');
    if (error) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to fetch analytics' })
      };
    }
    return {
      statusCode: 200,
      body: JSON.stringify(data)
    };
  }

  return {
    statusCode: 405,
    body: 'Method Not Allowed',
  };
};

export { handler };
