import { Handler } from '@netlify/functions';
import { verifyAdminFromEvent } from './lib/adminAuth';

// The real destination is only ever sent to a request that proves admin
// identity server-side. Non-admin visitors never receive this URL from
// any network response, so the feature is locked on the backend too,
// not just hidden in the UI.
const VERSE_URL = 'https://yourverse.netlify.app/';

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const isAdmin = await verifyAdminFromEvent(event);
  if (!isAdmin) {
    return {
      statusCode: 403,
      body: JSON.stringify({ error: 'Forbidden' }),
      headers: { 'Content-Type': 'application/json' },
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({ url: VERSE_URL }),
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  };
};
