import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('../../', import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '')
  const port = env.PORT || '5000'
  let proxyTarget = `http://localhost:${port}`

  if (env.VITE_API_URL) {
    try {
      proxyTarget = new URL(env.VITE_API_URL).origin
    } catch {
      proxyTarget = `http://localhost:${port}`
    }
  }

  return {
    plugins: [react()],
    envDir: rootDir,
    envPrefix: 'VITE_',
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/uploads': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
