import { Handler } from '@netlify/functions'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { createClient } from '@supabase/supabase-js'
import React from 'react'
import App from '../../src/App'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
)

export const handler: Handler = async (event) => {
  try {
    const { data: initialData, error } = await supabase
      .from('profile')
      .select('*')
      .single()

    if (error) throw error

    const html = renderToString(
      React.createElement(StaticRouter, { location: event.path, basename: '' },
        React.createElement(App)
      )
    )

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html',
      },
      body: `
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
            <script>
              window.__INITIAL_STATE__ = ${JSON.stringify({ profile: initialData })}
            </script>
            <script type="module" src="/client.js"></script>
          </body>
        </html>
      `
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Server error' })
    }
  }
}
