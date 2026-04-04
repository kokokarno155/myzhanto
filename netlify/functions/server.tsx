import { Handler } from '@netlify/functions'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { createClient } from '@supabase/supabase-js'
import React from 'react'
import App from '../../src/App'
import serialize from 'serialize-javascript'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
)

export const handler: Handler = async (event) => {
  try {
    const { data: initialData } = await supabase
      .from('profile')
      .select('*')
      .single()

    const initialState = { profile: initialData, isAdmin: false }
    const html = renderToString(
      <StaticRouter location={event.path}>
        <App />
      </StaticRouter>
    )

    // Safely serialize initial state to avoid XSS via injected HTML/script
    const safeInitialState = serialize(initialState, { isJSON: true });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'text/html' },
      body: `<!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Zhanto</title>
            <link rel="icon" href="/logo.png" type="image/webp">
            <link rel="stylesheet" href="/index.css">
            <script>window.__INITIAL_STATE__ = ${safeInitialState}</script>
          </head>
          <body>
            <div id="root">${html}</div>
            <script type="module" src="/src/main.tsx"></script>
          </body>
        </html>`
    }
  } catch (error) {
    return { statusCode: 500, body: 'Server Error' }
  }
}
