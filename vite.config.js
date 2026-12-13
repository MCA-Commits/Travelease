import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import { handleApiRequest } from './server/app.js'
import { getDb } from './server/db.js'

function traveleaseApiPlugin() {
  return {
    name: 'travelease-api-middleware',
    async configureServer(server) {
      await getDb()
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/api')) {
          handleApiRequest(req, res)
          return
        }
        next()
      })
    },
    async configurePreviewServer(server) {
      await getDb()
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/api')) {
          handleApiRequest(req, res)
          return
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    traveleaseApiPlugin(),
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
