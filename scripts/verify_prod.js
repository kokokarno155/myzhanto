#!/usr/bin/env node
(async () => {
  const fetchFn = globalThis.fetch || (await import('node-fetch')).default;
  const adminToken = process.env.PLAYLIST_ADMIN_TOKEN;
  if (!adminToken) console.error('Warning: PLAYLIST_ADMIN_TOKEN not provided in env - admin requests will likely fail');

  const tests = [
    { name: 'root', url: 'https://zhanto.id/' },
    { name: 'getWishes', url: 'https://zhanto.id/api/getWishes' },
    { name: 'getStories', url: 'https://zhanto.id/api/getStories' },
    { name: 'analytics_noauth', url: 'https://zhanto.id/api/playlistAnalytics' },
    { name: 'analytics_auth', url: 'https://zhanto.id/api/playlistAnalytics', opts: { headers: { Authorization: `Bearer ${adminToken}` } } }
  ];

  for (const t of tests) {
    try {
      const res = await fetchFn(t.url, t.opts);
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const body = await res.text();
        console.log(`${t.name} ${res.status} BODY_JSON_LEN=${body.length}`);
      } else {
        const body = await res.text();
        console.log(`${t.name} ${res.status} BODY_LEN=${body.length}`);
      }
    } catch (e) {
      console.log(`${t.name} ERROR ${e && e.message ? e.message : e}`);
    }
  }
})();
