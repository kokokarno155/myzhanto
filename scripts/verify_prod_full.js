#!/usr/bin/env node
(async () => {
  const fetchFn = globalThis.fetch || (await import('node-fetch')).default;
  const adminToken = process.env.PLAYLIST_ADMIN_TOKEN;
  if (!adminToken) console.error('Warning: PLAYLIST_ADMIN_TOKEN not provided in env - admin requests will likely fail');

  const endpoints = [
    { name: 'getWishes', url: 'https://zhanto.id/api/getWishes' },
    { name: 'getStories', url: 'https://zhanto.id/api/getStories' },
    { name: 'analytics_auth', url: 'https://zhanto.id/api/playlistAnalytics', opts: { headers: { Authorization: `Bearer ${adminToken}` } } }
  ];

  for (const e of endpoints) {
    try {
      const res = await fetchFn(e.url, e.opts);
      const text = await res.text();
      console.log('\n---- ' + e.name + ' ----');
      console.log('STATUS:', res.status);
      console.log('HEADERS:', JSON.stringify(Object.fromEntries(res.headers.entries())));
      console.log('BODY:', text);
    } catch (err) {
      console.error(e.name + ' ERROR', err && err.message ? err.message : err);
    }
  }
})();
