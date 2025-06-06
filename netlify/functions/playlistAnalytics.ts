import { Handler } from '@netlify/functions';

// Dummy admin check (ganti dengan validasi sesungguhnya sesuai kebutuhan)
function isAdmin(event: any) {
  // Contoh: cek header Authorization, cookie, dsb
  // return event.headers['authorization'] === 'Bearer your_admin_token';
  return false; // Default: bukan admin
}

// Simulasi penyimpanan data analytics (ganti dengan logic ke DB/supabase sesuai kebutuhan)
const analyticsData: any[] = [];

const handler: Handler = async (event, context) => {
  if (event.httpMethod === 'POST') {
    try {
      const body = JSON.parse(event.body || '{}');
      // Simpan ke database di sini (ganti dengan logic asli)
      analyticsData.push(body);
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
      return {
        statusCode: 403,
        body: JSON.stringify({ error: 'Forbidden' })
      };
    }
    // Hanya admin bisa akses semua analytics
    return {
      statusCode: 200,
      body: JSON.stringify(analyticsData)
    };
  }

  return {
    statusCode: 405,
    body: 'Method Not Allowed',
  };
};

export { handler };
