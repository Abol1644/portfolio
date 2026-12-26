// Isolated browser harness; never part of Next's routes or static export.
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'
const server = await createServer({
  configFile: false,
  root: fileURLToPath(new URL('./carousel', import.meta.url)),
  resolve: {
    alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) },
  },
  esbuild: { jsx: 'automatic' },
  server: { host: '0.0.0.0', port: 3100, strictPort: true },
})
await server.listen()
