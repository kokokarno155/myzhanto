#!/usr/bin/env node
(async () => {
  const fetchFn = globalThis.fetch;
  if (!fetchFn) {
    console.error('Global fetch not available. Node <18. Aborting.');
    process.exit(2);
  }
  const base = 'http://localhost:8888';

  console.log('--- GET /api/playlistAnalytics ---');
  try {
    const res = await fetchFn(base + '/api/playlistAnalytics');
    const txt = await res.text();
    console.log('STATUS:', res.status);
    console.log('BODY:', txt);
  } catch (e) {
    console.error('GET ERROR:', e && e.message ? e.message : e);
  }

  console.log('\n--- POST /api/playlistAnalytics (dummy) ---');
  try {
    const res = await fetchFn(base + '/api/playlistAnalytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ link: 'nonexistent', ip: '127.0.0.1', city: 'Jakarta', timestamp: 1670000000 })
    });
    const txt = await res.text();
    console.log('STATUS:', res.status);
    console.log('BODY:', txt);
  } catch (e) {
    console.error('POST ERROR:', e && e.message ? e.message : e);
  }

  console.log('\n--- Fetch root HTML and extract window.__INITIAL_STATE__ ---');
  try {
    const res = await fetchFn(base + '/');
    const html = await res.text();
    const re = /window\.__INITIAL_STATE__\s*=\s*([^<;]+)/;
    const m = html.match(re);
    if (m) {
      const s = m[1];
      console.log('INITIAL_STATE snippet:', s.slice(0,1000));
    } else {
      console.log('INITIAL_STATE not found in HTML');
    }
  } catch (e) {
    console.error('HTML ERROR:', e && e.message ? e.message : e);
  }

  console.log('\n--- GET /.netlify/functions/server (SSR function) ---');
  try {
    const res = await fetchFn(base + '/.netlify/functions/server');
    const txt = await res.text();
    console.log('STATUS:', res.status);
    console.log('BODY (first 2000 chars):');
    console.log(txt.slice(0, 2000));
  } catch (e) {
    console.error('SERVER ENDPOINT ERROR:', e && e.message ? e.message : e);
  }
})();
