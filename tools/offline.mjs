import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').slice(4))
  .filter((f) => !f.startsWith('/engine/1/') && !f.endsWith('.txt') && f != '/sw.js')
  .sort()
const hash = createHash('sha256')
for (const path of files) hash.update(path).update(readFileSync('dist' + path))
const sw = readFileSync('tools/sw.js', 'utf8')
writeFileSync(
  'dist/sw.js',
  sw
    .replace('/*FILES*/', JSON.stringify(files))
    .replace('VERSION', hash.update(sw).digest('hex').slice(0, 12)),
)
