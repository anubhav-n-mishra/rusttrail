import { lessons } from './course'
import { projects } from './projects'

const key = 'rusttrail-v1'
export const defaults = {
  done: [],
  saved: [],
  passed: [],
  answers: {},
  notes: {},
  drafts: {},
  days: [],
  last: null,
  dark: false,
}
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
  const d = JSON.parse(text)
  const list = (a, max) =>
    Array.isArray(a) &&
    a.every((i) => Number.isInteger(i) && i >= 0 && i < max) &&
    new Set(a).size === a.length
  const map = (o, test) =>
    o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, v]) => test(k, v))
  if (
    !d ||
    !list(d.done, lessons.length) ||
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
export const persist = (d) => localStorage.setItem(key, JSON.stringify(d))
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
export async function hasCompiler() {
  try {
    const paths = ['rustc.bin', 'sysroot.bin', 'lld.wasm', 'lld.js']
    return (await Promise.all(paths.map((p) => caches.match('/engine/1/' + p)))).every(Boolean)
  } catch {
    return false
  }
}
export async function copy(text, notify) {
  try {
    await navigator.clipboard.writeText(text)
    notify('Copied to clipboard')
  } catch {
    window.prompt('Copy this text', text)
  }
}
