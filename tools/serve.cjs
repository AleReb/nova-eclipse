// Zero-dependency local preview. Do not expose Git, hosting config or source tooling.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const root = fs.realpathSync(path.resolve(__dirname, '../dist'))
const port = Number(process.env.PORT || 4173)
const types = {
  '.js': 'text/javascript; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'
}

function asset(url) {
  const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname)
  if (pathname === '/tools/test-portraits.html') return path.join(__dirname, 'test-portraits.html')
  // The portrait test resolves its assets relative to /dist/.
  const relative = pathname.replace(/^\/(dist\/)?/, '')
  if (relative.includes('\\') || relative.includes(':') || relative.split('/').some(p => p.startsWith('.'))) return null
  const candidate = path.join(root, relative, pathname.endsWith('/') ? 'index.html' : '')
  const real = fs.realpathSync(candidate)
  return real.startsWith(root + path.sep) && fs.statSync(real).isFile() ? real : null
}

const server = http.createServer((request, response) => {
  if (!['GET','HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  let file
  try { file = asset(request.url) } catch { file = null }
  if (!file) {
    response.writeHead(404).end('Not found')
    return
  }
  response.writeHead(200, {
    'Content-Type': types[path.extname(file)] || 'application/octet-stream',
    'Content-Length': fs.statSync(file).size,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  })
  if (request.method === 'HEAD') response.end()
  else fs.createReadStream(file).on('error', () => response.destroy()).pipe(response)
})
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port in use. Choose another PORT or close the previous preview.' : error.message)
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  console.log('Nova Eclipse  ' + url + '\nSimulator     ' + url + '#simulador\nPress Ctrl+C to stop.')
})
