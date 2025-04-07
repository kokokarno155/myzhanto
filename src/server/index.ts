import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from '../App';

const app = express();
const port = process.env.PORT || 3000;

// Create Supabase client for server
const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
);

app.use(express.static('dist/client'));

app.get('*', async (req, res) => {
  try {
    // Initial state from Supabase
    const initialState = {
      // Add any initial data fetching here
    };

    const html = renderToString(
      <StaticRouter location={req.url}>
        <App />
      </StaticRouter>
    );

    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Zhanto</title>
          <link rel="stylesheet" href="/index.css">
        </head>
        <body>
          <div id="root">${html}</div>
          <script>
            window.__INITIAL_STATE__ = ${JSON.stringify(initialState)}
          </script>
          <script type="module" src="/client.js"></script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Rendering error:', error);
    res.status(500).send('Server error');
  }
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
