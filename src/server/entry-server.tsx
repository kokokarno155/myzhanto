import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from '../App';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;

// Initialize Supabase client
const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
);

// Serve static files
app.use(express.static(path.join(__dirname, '../../dist')));

// SSR middleware
app.get('*', async (req, res) => {
  try {
    const html = renderToString(
      <StaticRouter location={req.url}>
        <App />
      </StaticRouter>
    );

    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Zhanto</title>
          <link rel="stylesheet" href="/index.css" />
        </head>
        <body>
          <div id="root">${html}</div>
          <script type="module" src="/src/client.tsx"></script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Rendering error:', error);
    res.status(500).send('Server error');
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

export default app;
