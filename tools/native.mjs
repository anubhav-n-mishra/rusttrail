// Optional, local-only desktop preview. No Cargo endpoint is shipped to Vercel.
// A browser request alone never authorizes a native command.
import { preview } from 'vite'
import { spawn } from 'node:child_process'
import { realpathSync, statSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
if (!process.argv[2] || !process.stdin.isTTY)
  throw Error('Start in an interactive terminal with npm run native -- <project-folder>')
const cwd = realpathSync(process.argv[2])
if (!statSync(cwd).isDirectory()) throw Error('Choose an existing project folder.')
const host = '127.0.0.1:4199'
let busy = false
async function handle(req, res, next) {
  if (req.url !== '/_native') return next()
  res.setHeader('Cache-Control', 'no-store')
  if (
    req.method !== 'POST' ||
    req.headers.host !== host ||
    req.headers.origin !== 'http://' + host ||
    req.headers['x-rusttrail'] !== 'cargo' ||
    req.headers['content-type'] !== 'application/json' ||
    busy
  ) {
    res.writeHead(403)
    res.end()
    return
  }
  busy = true
  try {
    let payload = ''
    for await (const chunk of req) {
      payload += chunk
      if (payload.length > 8192) throw Error('Command too long')
    }
    const args = JSON.parse(payload)
    if (!Array.isArray(args) || !args.every((a) => typeof a === 'string' && /^[ -~]+$/.test(a)))
      throw Error('Expected printable ASCII arguments.')
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.write(
      'Native folder ' +
        cwd +
        ' (separate from browser drafts). Confirm in the terminal where you started RustTrail.\n',
    )
    const prompt = createInterface({ input: process.stdin, output: process.stdout })
    let answer
    try {
      answer = await prompt.question(
        '\nWorking directory ' +
          cwd +
          '\nRun installed Cargo with arguments ' +
          JSON.stringify(args) +
          '?\nThis may run local code, change files or contact a registry. Type yes to approve this one command. ',
      )
    } finally {
      prompt.close()
    }
    if (res.destroyed || answer !== 'yes') {
      res.end('Cancelled.\n')
      return
    }
    const child = spawn('cargo', args, { cwd, stdio: ['inherit', 'pipe', 'pipe'], shell: false })
    res.once('close', () => {
      if (child.exitCode === null) child.kill()
    })
    child.stdout.pipe(res, { end: false })
    child.stderr.pipe(res, { end: false })
    await new Promise((resolve) => {
      child.on('error', (e) => res.write(e.message))
      child.once('close', (code) => {
        res.end('\nCargo exit ' + code + '\n')
        resolve()
      })
    })
  } catch (e) {
    res.end(e.message)
  } finally {
    busy = false
  }
}
const server = await preview({
  preview: { host: '127.0.0.1', port: 4199, strictPort: true, cors: false },
  plugins: [
    {
      name: 'local-cargo',
      configurePreviewServer(server) {
        server.middlewares.use(handle)
      },
    },
  ],
})
console.log(
  'Open ' +
    server.resolvedUrls.local[0] +
    '#playground and use native cargo <command>.\nNative working folder ' +
    cwd +
    '\nInput for native programs goes in this terminal. Press Ctrl+C to close.',
)
