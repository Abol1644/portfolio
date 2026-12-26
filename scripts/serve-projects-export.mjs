// Acceptance-test server only. Serve the real static export under its production base path.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, relative, extname } from 'node:path'

const root = resolve('out')
const port = Number(process.env.PORTFOLIO_ACCEPTANCE_PORT ?? 3300)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
}
await stat(resolve(root, 'index.html'))
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(
      new URL(request.url, 'http://localhost').pathname,
    )
    if (!pathname.startsWith('/portfolio/')) {
      response.writeHead(404).end()
      return
    }
    let file = resolve(root, `.${pathname.slice('/portfolio'.length)}`)
    if (relative(root, file).startsWith('..')) {
      response.writeHead(404).end()
      return
    }
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html')
    const body = await readFile(file)
    response.writeHead(200, {
      'Content-Type': types[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    response.end(request.method === 'HEAD' ? undefined : body)
  } catch {
    response.writeHead(404).end()
  }
})
server.listen(port, '127.0.0.1', () =>
  console.log(`Production export: http://127.0.0.1:${port}/portfolio/`),
)
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => server.close(() => process.exit(0)))
