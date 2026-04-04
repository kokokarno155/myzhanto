import { Handler } from '@netlify/functions';
// netlify-dev reload trigger: harmless comment to force function reload when edited
import { createClient } from '@supabase/supabase-js';

// Admin check using a server-side secret. Set PLAYLIST_ADMIN_TOKEN in Netlify env.
function isAdmin(event: any) {
  const adminToken = process.env.PLAYLIST_ADMIN_TOKEN;
  if (!adminToken) return false;
  const headers = event.headers || {};
  const authHeader = headers.authorization || headers.Authorization || headers['x-admin-token'];
  if (!authHeader) return false;
  const token = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  return token === `Bearer ${adminToken}` || token === adminToken;
}

// Simple in-memory rate limiter (best-effort for serverless warm instances)
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 60; // max requests per IP per window
const rateLimitMap = new Map<string, { count: number; reset: number }>();

function getClientIp(event: any, bodyIp?: string) {
  const headers = event.headers || {};
  const forwarded = headers['x-forwarded-for'] || headers['X-Forwarded-For'];
  const headerIp = forwarded ? String(forwarded).split(',')[0].trim() : (headers['x-nf-client-connection-ip'] || headers['x-real-ip'] || headers['cf-connecting-ip']);
  return bodyIp || headerIp || 'unknown';
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { count: 0, reset: now + RATE_LIMIT_WINDOW_MS };
  if (now > entry.reset) {
    entry.count = 1;
    entry.reset = now + RATE_LIMIT_WINDOW_MS;
  } else {
    entry.count += 1;
  }
  rateLimitMap.set(ip, entry);
  return entry.count > RATE_LIMIT_MAX;
}

// Inisialisasi Supabase client
const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
);

const handler: Handler = async (event, context) => {
  if (event.httpMethod === 'POST') {
    try {
      if (!event.body || event.body.length > 10 * 1024) {
        return { statusCode: 400, body: JSON.stringify({ success: false, error: 'Invalid body' }) };
      }
      const body = JSON.parse(event.body || '{}');
      const { link, title, ip, city, timestamp } = body;
      const clientIp = getClientIp(event, body.ip);
      if (isRateLimited(clientIp)) {
        return { statusCode: 429, body: JSON.stringify({ success: false, error: 'Too many requests' }) };
      }

      // Basic validation to avoid malformed data / data poisoning
      if (typeof link !== 'string' || link.length === 0 || link.length > 1024) {
        return { statusCode: 400, body: JSON.stringify({ success: false, error: 'Invalid link' }) };
      }
      if (typeof city !== 'string' || city.length === 0 || city.length > 200) {
        return { statusCode: 400, body: JSON.stringify({ success: false, error: 'Invalid city' }) };
      }
      if (typeof ip !== 'string' || ip.length === 0 || ip.length > 45) {
        return { statusCode: 400, body: JSON.stringify({ success: false, error: 'Invalid ip' }) };
      }
      // crude IPv4/IPv6 checks
      const ipv4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;
      if (ipv4.test(ip)) {
        const ok = ip.split('.').every((o: string) => { const n = Number(o); return !Number.isNaN(n) && n >= 0 && n <= 255; });
        if (!ok) return { statusCode: 400, body: JSON.stringify({ success: false, error: 'Invalid ip' }) };
      }
      if (timestamp && Number.isNaN(Number(timestamp))) {
        return { statusCode: 400, body: JSON.stringify({ success: false, error: 'Invalid timestamp' }) };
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
      const existing = visits?.[ip] || { ip, city, count: 0, last_visit: null, cities: [] };
      const updatedVisits = {
        ...visits,
        [ip]: {
          ip,
          city,
          count: (existing.count || 0) + 1,
          last_visit: timestamp,
          cities: [...new Set([...(existing.cities || []), city])].slice(0, 20)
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
