import { join } from 'node:path'
import index from '../index.html'

// Two uses: `bun run dev`, and the entry point `bun run desktop` compiles into an executable.
// NODE_ENV is inlined by the build, so the unused half is dropped.
const desktop = process.env.NODE_ENV === 'production'
const publicDir = join(import.meta.dir, '../public')

// not decoded, so an encoded `../` can't leave the folder
const serveFile = async (req: Request) => {
  const file = Bun.file(join(publicDir, new URL(req.url).pathname))
  return (await file.exists()) ? new Response(file) : new Response('Not found', { status: 404 })
}

// optional certificate, for testing from another device: casting needs a secure page anywhere but localhost
const readTls = async () => {
  const [key, cert] = [Bun.file('.cert/key.pem'), Bun.file('.cert/cert.pem')]
  return (await key.exists()) && (await cert.exists()) ? { key, cert } : undefined
}

const server = Bun.serve({
  hostname: desktop ? '127.0.0.1' : '0.0.0.0',
  // the desktop port is part of the origin that saved books belong to: changing it loses them
  port: Number(process.env.PORT ?? (desktop ? 32142 : 3000)),
  tls: desktop ? undefined : await readTls(),
  development: !desktop && { hmr: true, console: true },
  routes: {
    '/icon/*': serveFile,
    '/json/*': serveFile,
    '/manifest.webmanifest': serveFile,
    '/*': index
  }
})

const url = `${server.protocol}://localhost:${server.port}`
console.log(url)

if (desktop && !process.env.NO_OPEN) {
  const open = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''] }[process.platform as string] ?? ['xdg-open']
  Bun.spawn([...open, url])
}
