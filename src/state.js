import { lessons } from './course'
import { projects } from './projects'
import { mirror } from './device'

const key = 'rusttrail-v1'
export const defaults = {
  done: [],
  saved: [],
  passed: [],
  answers: {},
  notes: {},
  drafts: {},
  workspace: null,
  attempts: {},
  drills: [],
  days: [],
  last: null,
  dark: false,
}
export const validFile = (path) =>
  typeof path === 'string' &&
  path.length <= 100 &&
  /^(?:[a-zA-Z_][\w-]*\/)*[a-zA-Z_][\w-]*\.(rs|txt|md|csv|json|html|css|js|sql)$/.test(path)
export const validProject = (name) => typeof name === 'string' && /^[A-Za-z][\w-]{0,39}$/.test(name)
export function date(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export function streak(days) {
  const d = new Date()
  if (!days.includes(date(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (days.includes(date(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
export const toggle = (a, x) => (a.includes(x) ? a.filter((i) => i !== x) : [...a, x])
export function parseData(text) {
  const d = { workspace: null, attempts: {}, drills: [], ...JSON.parse(text) }
  const list = (a, max) =>
    Array.isArray(a) &&
    a.every((i) => Number.isInteger(i) && i >= 0 && i < max) &&
    new Set(a).size === a.length
  const map = (o, test) =>
    o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, v]) => test(k, v))
  if (
    !d ||
    !list(d.done, lessons.length) ||
    !list(d.drills, lessons.length) ||
    !map(
      d.attempts,
      (k, v) =>
        projects[k]?.name &&
        Number.isInteger(v?.count) &&
        v.count > 0 &&
        typeof v.status === 'string' &&
        typeof v.date === 'string',
    ) ||
    (d.workspace !== null &&
      (!validProject(d.workspace?.active) ||
        !Object.hasOwn(d.workspace.projects ?? {}, d.workspace.active) ||
        !map(
          d.workspace.projects,
          (name, p) =>
            validProject(name) &&
            typeof p?.input === 'string' &&
            (p.manifest === undefined || typeof p.manifest === 'string') &&
            validFile(p.active) &&
            Object.hasOwn(p.files ?? {}, p.active) &&
            typeof p.files['main.rs'] === 'string' &&
            map(p.files, (file, body) => validFile(file) && typeof body === 'string'),
        ))) ||
    !list(d.saved, lessons.length) ||
    !list(d.passed, projects.length) ||
    !(d.last === null || list([d.last], lessons.length)) ||
    typeof d.dark !== 'boolean' ||
    !Array.isArray(d.days) ||
    !d.days.every((x) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x)) ||
    !map(d.notes, (k, v) => lessons[k]?.title && typeof v === 'string') ||
    !map(d.drafts, (k, v) => /^(pad|lesson\d+|project\d+)(Input)?$/.test(k) && typeof v === 'string') ||
    !map(
      d.answers,
      (k, v) =>
        lessons[k]?.options?.includes(v?.pick) &&
        Number.isSafeInteger(v.tries) &&
        v.tries > 0 &&
        Number.isSafeInteger(v.misses) &&
        v.misses >= 0 &&
        v.misses <= v.tries,
    )
  )
    throw Error('Invalid backup')
  return Object.fromEntries(Object.keys(defaults).map((k) => [k, d[k]]))
}
export function read() {
  try {
    const text = localStorage.getItem(key)
    return text ? parseData(text) : defaults
  } catch {
    return { ...defaults, storageError: true }
  }
}
let revision = 0
export function persist(d) {
  const version = ++revision
  const json = JSON.stringify(d)
  const copy = mirror(json)
  try {
    localStorage.setItem(key, json)
  } catch (e) {
    if (!copy) throw e
    copy
      .then(() => {
        if (version === revision) localStorage.removeItem(key)
      })
      .catch(() => window.dispatchEvent(new Event('storagefailure')))
  }
}
export function saveFile(filename, data, type = 'text/plain') {
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(new Blob([data], { type }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
export function report(s) {
  return [
    'I am learning Rust with RustTrail. Use this progress report to give me a focused study plan, ask one question at a time, and offer hints before solutions.',
    date() +
      ' · ' +
      s.done.length +
      '/' +
      lessons.length +
      ' lessons completed · ' +
      streak(s.days) +
      ' day streak',
    'Projects passed: ' + (s.passed.map((i) => projects[i].title).join(', ') || 'none'),
    'Code drills completed: ' + s.drills.length,
    ...Object.entries(s.attempts).map(
      ([i, v]) => projects[i].title + ' · ' + v.count + ' submissions · ' + v.status,
    ),
    ...lessons.map((l) => {
      const a = s.answers[l.id]
      return [
        s.done.includes(l.id) ? '[x]' : '[ ]',
        l.title,
        a
          ? '— quiz ' +
            (a.pick === l.right ? 'correct' : 'needs review') +
            ', ' +
            a.misses +
            ' missed of ' +
            a.tries +
            ' attempts'
          : '',
        s.saved.includes(l.id) ? '(saved)' : '',
      ]
        .join(' ')
        .trim()
    }),
  ].join('\n')
}
export const engineFiles = [
  ['rustc.bin', 18686722],
  ['sysroot.bin', 31557345],
  ['lld.wasm', 23228304],
  ['lld.js', 71711],
]
export async function cacheInfo() {
  try {
    const found = await Promise.all(engineFiles.map(([p]) => caches.match('/engine/1/' + p)))
    return {
      count: found.filter(Boolean).length,
      bytes: engineFiles.reduce((sum, [, n], i) => sum + (found[i] ? n : 0), 0),
    }
  } catch {
    return { count: 0, bytes: 0 }
  }
}
export const hasCompiler = async () => (await cacheInfo()).count === engineFiles.length
export async function copy(text, notify) {
  try {
    await navigator.clipboard.writeText(text)
    notify('Copied to clipboard')
  } catch {
    window.prompt('Copy this text', text)
  }
}
