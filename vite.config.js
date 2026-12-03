import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

dotenv.config({ path: '.env.local' })
dotenv.config()

function vercelApiMiddleware() {
  return {
    name: 'vercel-api-middleware',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const requestUrl = new URL(req.url || '/', 'http://localhost')
        const routePath = requestUrl.pathname.replace(/^\/+/, '').replace(/\/+$/, '')

        if (!routePath) {
          return next()
        }

        const apiRoot = path.resolve(process.cwd(), 'api')
        const handlerPath = path.resolve(apiRoot, `${routePath}.js`)

        if (!handlerPath.startsWith(apiRoot + path.sep) || !fs.existsSync(handlerPath)) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Not Found' }))
          return
        }

        req.query = Object.fromEntries(requestUrl.searchParams.entries())

        if (req.method !== 'GET' && req.method !== 'HEAD') {
          const chunks = []
          for await (const chunk of req) {
            chunks.push(chunk)
          }
          const rawBody = Buffer.concat(chunks).toString('utf8')
          if (rawBody) {
            try {
              req.body = JSON.parse(rawBody)
            } catch {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Invalid JSON body' }))
              return
            }
          } else {
            req.body = {}
          }
        }

        res.status = (code) => {
          res.statusCode = code
          return res
        }

        res.json = (data) => {
          if (!res.headersSent) {
            res.setHeader('Content-Type', 'application/json')
          }
          res.end(JSON.stringify(data))
          return res
        }

        res.send = (data) => {
          if (typeof data === 'object' && data !== null && !Buffer.isBuffer(data)) {
            return res.json(data)
          }
          res.end(data)
          return res
        }

        try {
          const mod = await server.ssrLoadModule(handlerPath)
          if (typeof mod.default !== 'function') {
            res.status(500).json({ error: 'Invalid API handler' })
            return
          }
          await mod.default(req, res)
        } catch (err) {
          if (!res.headersSent) {
            res.status(500).json({ error: err.message || 'Internal Server Error' })
          }
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vercelApiMiddleware()],
})
