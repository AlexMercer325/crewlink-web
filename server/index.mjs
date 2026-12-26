import { createServer } from 'node:http'
import { createReadStream, readdirSync } from 'node:fs'
import { extname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contactApi } from './contact.mjs'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm',
}

// Map only known build outputs. No request path is ever used for filesystem access.
const assets = new Map()
for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
  const type = types[extname(entry.name)]
  if (!entry.isFile() || !type) continue
  const path = join(entry.parentPath, entry.name)
  const url = '/' + relative(dist, path).split(sep).join('/')
  assets.set(url, { path, type })
}

function serve(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
  }
  const url = req.url.split('?', 1)[0]
  const asset = assets.get(url === '/' ? '/index.html' : url)
  if (!asset) return res.writeHead(404).end()
  res.setHeader('Content-Type', asset.type)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', url.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
  if (req.method === 'HEAD') return res.end()
  createReadStream(asset.path).on('error', () => res.destroy()).pipe(res)
}

const server = createServer((req, res) => contactApi(req, res, () => serve(req, res)))
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => {
  console.log(`CrewLink http://127.0.0.1:${server.address().port}`)
})
