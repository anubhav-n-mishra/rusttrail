// Private device file for offline recovery, independent of the HTTP cache.
let pending = Promise.resolve()
let latest
export async function privateFile(create = false) {
  const root = await navigator.storage.getDirectory()
  return root.getFileHandle('rusttrail-progress.json', { create })
}
async function write(handle, value) {
  const out = await handle.createWritable()
  try {
    await out.write(value)
    await out.close()
  } catch (error) {
    await out.abort().catch(() => {})
    throw error
  }
}
export function mirror(json) {
  if (!navigator.storage?.getDirectory) return
  if (latest === json) return pending
  latest = json
  pending = pending.catch(() => {}).then(async () => write(await privateFile(true), json))
  pending.catch(() => {
    if (latest === json) latest = undefined
  }) // allow retry
  return pending
}
export async function readMirror() {
  for (let retry = 0; retry < 3; retry++) {
    try {
      return await (await (await privateFile()).getFile()).text()
    } catch (error) {
      if (error.name !== 'NotReadableError') return null
      // Another window just replaced this snapshot. Acquire a fresh File.
      await new Promise((resolve) => setTimeout(resolve, 30))
    }
  }
  return null
}
export async function writeProject(name, files, manifest) {
  const parent = await window.showDirectoryPicker({ mode: 'readwrite' })
  // Always create a new child. Never replace an existing folder or its contents.
  const folder = await parent.getDirectoryHandle(name + '-' + crypto.randomUUID().slice(0, 8), {
    create: true,
  })
  for (const [path, body] of Object.entries({
    'Cargo.toml': manifest,
    ...Object.fromEntries(Object.entries(files).map(([p, b]) => ['src/' + p, b])),
  })) {
    const parts = path.split('/')
    let dir = folder
    for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part, { create: true })
    await write(await dir.getFileHandle(parts.at(-1), { create: true }), body)
  }
  return folder.name
}
export async function readProject(selected, validFile) {
  const list = Array.from(selected)
  const src = list.filter((f) => f.webkitRelativePath.split('/')[1] === 'src')
  if (!src.length || src.length > 256 || src.reduce((n, f) => n + f.size, 0) > 2000000)
    throw Error('Open a Cargo folder with up to 256 source files and 2 MB of source.')
  const files = {}
  for (const f of src) {
    const path = f.webkitRelativePath.split('/').slice(2).join('/')
    if (!validFile(path)) throw Error('Unsupported source path: ' + path)
    files[path] = await f.text()
  }
  if (!Object.hasOwn(files, 'main.rs')) throw Error('Choose a project with src/main.rs.')
  const manifest = list.find((f) => f.webkitRelativePath.split('/').slice(1).join('/') === 'Cargo.toml')
  if (manifest?.size > 64000) throw Error('Manifest exceeds 64 KB.')
  return { files, manifest: manifest ? await manifest.text() : undefined }
}
