import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

function localApiMiddleware() {
  return {
    name: 'prooflens-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next()
        }

        const env = loadEnv(server.config.mode, process.cwd(), '')
        Object.assign(process.env, env)

        const urlObj = new URL(req.url, 'http://localhost')
        const routePath = urlObj.pathname

        const sendJson = (status, data) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        }

        const resWrapper = {
          status(code) {
            res.statusCode = code
            return resWrapper
          },
          json(data) {
            sendJson(res.statusCode || 200, data)
          },
        }

        const readJsonBody = async () => {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const rawBody = Buffer.concat(chunks).toString('utf8')
          return rawBody ? JSON.parse(rawBody) : {}
        }

        try {
          const query = Object.fromEntries(urlObj.searchParams.entries())

          if (routePath === '/api/github') {
            const { default: handler } = await import('./api/github.js')
            await handler({ method: req.method, headers: req.headers, query, socket: req.socket }, resWrapper)
            return
          }

          if (routePath === '/api/jobs') {
            const { default: handler } = await import('./api/jobs.js')
            await handler({ method: req.method, headers: req.headers, query, socket: req.socket }, resWrapper)
            return
          }

          if (routePath === '/api/reports') {
            const { default: handler } = await import('./api/reports.js')
            const body = req.method === 'POST' ? await readJsonBody() : {}
            await handler({ method: req.method, headers: req.headers, query, body, socket: req.socket }, resWrapper)
            return
          }

          if (routePath === '/api/audit') {
            let body = {}
            try {
              body = await readJsonBody()
            } catch {
              return sendJson(400, { error: 'Invalid JSON body' })
            }
            const { default: handler } = await import('./api/audit.js')
            await handler({ method: req.method, headers: req.headers, body, socket: req.socket }, resWrapper)
            return
          }

          return next()
        } catch (err) {
          return sendJson(500, { error: err?.message || 'Local API handler error' })
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react(), tailwindcss(), localApiMiddleware()],
})
