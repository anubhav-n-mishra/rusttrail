import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { bridge } from './terminal.mjs'
const root = 'public/engine/'
mkdirSync(root + '1/', { recursive: true })
const pad = 'node_modules/code-playpad/'
// Only distribute the runtime for Rust. Chunk names are pinned to code-playpad 0.23.2.
for (const name of [
  'rust-B0yO6akb',
  'page-CsrNT_f0',
  'config-BsEqMpRg',
  'config-B-WfSzlk',
  'worker-runtime-C6aueggM',
  'compiler-cache-XwslsU5H',
  'hints-DpBIeoeG',
  'types-CfcYqU2K',
]) {
  // Some static servers transparently decode .gz. Keep the compiler payload
  // byte-for-byte intact under a neutral suffix for the runtime integrity checks.
  const source = readFileSync(pad + 'dist/' + name + '.js', 'utf8')
  const js = name.startsWith('rust-') ? bridge(source) : source
  writeFileSync(
    root + name + '.js',
    js.replaceAll('rustc.wasm.gz', 'rustc.bin').replaceAll('sysroot.tar.gz', 'sysroot.bin'),
  )
}
writeFileSync(
  root + 'runner.js',
  `import {t as configure} from './config-BsEqMpRg.js'
const base = new URL('./1/',import.meta.url).href
configure({indexURL:base,linkerURL:base,timeoutMs:30000})
export {rustRuntime} from './rust-B0yO6akb.js'`,
)
for (const [pkg, names] of [
  [
    'toolchain-for-rust',
    ['rustc.wasm.gz', 'sysroot.tar.gz', 'THIRD-PARTY-NOTICES.txt', 'provenance.json'],
  ],
  [
    'cpp-toolchain',
    [
      'lld.wasm',
      'lld.js',
      'THIRD-PARTY-NOTICES.txt',
      'COMPILER-NOTICES.txt',
      'inputs.lock.json',
      'MODIFICATIONS.md',
      'provenance.json',
    ],
  ],
])
  for (const name of names) {
    const output = name.replace('rustc.wasm.gz', 'rustc.bin').replace('sysroot.tar.gz', 'sysroot.bin')
    copyFileSync(
      'node_modules/@code-playpad/' + pkg + '/dist/' + name,
      root + '1/' + (name.startsWith('lld.') || name.endsWith('.gz') ? '' : pkg + '-') + output,
    )
  }
writeFileSync(
  root + 'licenses.txt',
  [
    pad + 'LICENSE',
    pad + 'dist/THIRD-PARTY-NOTICES.txt',
    ...['syne', 'dm-sans'].map((x) => 'node_modules/@fontsource-variable/' + x + '/LICENSE'),
  ]
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n'),
)
writeFileSync(
  root + 'RUSTTRAIL-MODIFICATIONS.txt',
  [
    'RustTrail modifications to code-playpad 0.23.2',
    '',
    'RustTrail configures the Rust runtime to use same-origin compiler assets.',
    'The compressed rustc and sysroot payloads are renamed without changing their bytes.',
    'The Rust worker is patched for live stdin, check/build/test and release modes.',
    'See tools/prepare.mjs and tools/terminal.mjs in the RustTrail source distribution.',
    '',
  ].join('\n'),
)
