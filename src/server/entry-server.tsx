import express from 'express'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from '../App'
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

const app = express()
const port = process.env.PORT || 3000

// Initialize Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL!
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Serve static files from dist/client
app.use(express.static('dist/client'))

// Handle all routes
app.get('*', async (req, res) => {
  try {
    const url = req.url
    const template = fs.readFileSync(
      path.resolve(__dirname, '../../dist/client/index.html'),
      'utf-8'
    )

    const appHtml = renderToString(
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    )

    const html = template.replace('<!--ssr-outlet-->', appHtml)
    res.setHeader('Content-Type', 'text/html')
    res.send(html)
  } catch (error) {
    console.error('Render error:', error)
    res.status(500).send('Internal Server Error')
  }
})

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`)
})