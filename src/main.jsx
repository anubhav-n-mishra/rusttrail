import { Bell } from 'lucide-react'
import { Reminders, useStudy, StudyNotice } from './Reminders'
import Achievements from './Achievements'
import { readMirror } from './device'
import React, { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  SquareTerminal,
  ChartNoAxesColumn,
  Search,
  Heart,
  Moon,
  Sun,
  Bookmark,
  ArrowRight,
  Layers,
  FolderCode,
  ChevronRight,
  ChevronDown,
  Check,
  Clock3,
  Flame,
  Zap,
  Settings2,
  Download,
  Upload,
  Copy,
  X,
  Sparkles,
  CloudCheck,
  WifiOff,
  Target,
  RotateCcw,
  ChevronUp,
  Play,
  Mountain,
  CodeXml,
  TentTree,
  Trees,
  Signpost,
  Backpack,
  Compass,
  Map,
  Route,
  Sunrise,
  Binoculars,
  Waypoints,
  Flag,
} from 'lucide-react'
import { lessons, modules, path, order } from './course'
import { projects } from './projects'
import Guide from './Guide'
import {
  read,
  persist,
  copy,
  saveFile,
  hasCompiler,
  streak,
  date,
  toggle,
  report,
  parseData,
} from './state'
import './style.css'
import { Practice, Project, Tabs } from './Practice'
import Storage from './Storage'
import Lesson from './Lesson'
import './refresh.css'
import './studio.css'
const Workspace = lazy(() => import('./Workspace.jsx'))
const nav = [
  ['learn', 'Learn', BookOpen],
  ['playground', 'Playground', SquareTerminal],
  ['practice', 'Practice', Target],
  ['progress', 'Progress', ChartNoAxesColumn],
]
const symbols = [
  TentTree,
  Signpost,
  Trees,
  Backpack,
  Compass,
  Map,
  Route,
  Sunrise,
  Binoculars,
  Waypoints,
  Mountain,
  Flag,
]
const pad = (n) => String(n).padStart(2, '0')
const go = (route) => {
  location.hash = route
}
const count = (s, m) => m.items.filter((l) => s.done.includes(l.id)).length
const passed = (s, l) => s.answers[l.id]?.pick === l.right
const promptFor = (l) =>
  'Act as my Rust tutor. I am studying ' +
  l.title +
  ' in ' +
  modules[l.group].title +
  '. Explain the idea with a small analogy, then trace this example line by line. Ask me to predict the output and wait before revealing it.\n\n' +
  l.code +
  '\n\nMy exercise: ' +
  l.task +
  ' Give progressive hints, then a different practice problem. Use only the Rust standard library.'
let installEvent
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installEvent = e
})
const getRoute = () => location.hash.slice(1) || 'learn'
function App({ initial }) {
  const study = useStudy()
  useEffect(() => {
    const splash = document.getElementById('start')
    splash?.classList.add('ready')
    const t = setTimeout(() => splash?.remove(), 1200)
    return () => clearTimeout(t)
  }, [])
  const [s, set] = useState(initial)
  const [route, change] = useState(getRoute),
    [modal, open] = useState(null),
    [msg, notify] = useState('')
  const [compiler, setCompiler] = useState(false),
    [offline, setOffline] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const current =
    s.last !== null && !s.done.includes(s.last)
      ? s.last
      : (order.find((l) => !s.done.includes(l.id))?.id ?? 0)
  const [expanded, expand] = useState([lessons[current].group])
  const [section, key] = route.split('/')
  const selected = lessons[Number(key)]
  const recent = useRef(s)
  const act = (patch, activity = false) =>
    set((prev) => {
      const d = date()
      return {
        ...prev,
        ...(typeof patch === 'function' ? patch(prev) : patch),
        ...(activity && !prev.days.includes(d) ? { days: [...prev.days, d] } : {}),
      }
    })
  useEffect(() => {
    document.documentElement.dataset.theme = s.dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = s.dark ? '#151513' : '#f7f6f3'
  }, [s.dark])
  useEffect(() => {
    recent.current = s
    if (s.storageError) return
    const timer = setTimeout(() => {
      try {
        persist(s)
      } catch {
        notify('Storage full. Download a backup in Progress.')
      }
    }, 125)
    return () => clearTimeout(timer)
  }, [s])
  useEffect(() => {
    const flush = () => {
      try {
        if (!recent.current.storageError) persist(recent.current)
      } catch {}
    }
    const hash = () => {
      change(getRoute())
      open(null)
      window.scrollTo(0, 0)
    }
    const keyboard = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        open('Search')
      }
    }
    const status = () => {
      setOnline(navigator.onLine)
      hasCompiler().then(setCompiler)
    }
    status()
    if (import.meta.env.PROD && 'serviceWorker' in navigator)
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => setOffline(true))
        .catch(() => notify('Offline cache unavailable. Check storage permissions.'))
    const events = {
      storagefailure: () => notify('Device full. Export your progress now.'),
      hashchange: hash,
      keydown: keyboard,
      online: status,
      offline: status,
      pagehide: flush,
    }
    for (const [k, v] of Object.entries(events)) window.addEventListener(k, v)
    document.addEventListener('visibilitychange', flush)
    return () => {
      for (const [k, v] of Object.entries(events)) window.removeEventListener(k, v)
      document.removeEventListener('visibilitychange', flush)
    }
  }, [])
  useEffect(() => {
    if (section === 'lesson' && selected) {
      act({ last: selected.id })
      expand([selected.group])
    }
    document.title =
      (section === 'lesson' && selected
        ? selected.title
        : nav.find((v) => v[0] === section)?.[1] || 'Rust') + ' · RustTrail by Amvelt'
  }, [route])
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => notify(''), 2400)
      return () => clearTimeout(t)
    }
  }, [msg])
  const a = {
    study,
    s,
    set,
    act,
    open,
    notify,
    current,
    expanded,
    expand,
    compiler,
    setCompiler,
    offline,
    online,
  }
  const tab = section === 'lesson' ? 'learn' : section === 'project' ? 'practice' : section
  return (
    <>
      <header>
        <div className="header">
          <a className="brand" href="#learn">
            <img src="/crab.svg" alt="" />
            <span>
              RustTrail<small>by Amvelt</small>
            </span>
          </a>
          <nav>
            {nav.map(([path, label, Icon]) => (
              <a key={path} className={tab === path ? 'active' : ''} href={'#' + path}>
                <Icon />
                {label}
              </a>
            ))}
            <div className="supportLinks" role="group" aria-label="Support RustTrail">
              <a
                href="https://github.com/sponsors/anubhav-n-mishra"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Sponsors"
                title="GitHub Sponsors"
              >
                <img className="supportBadge" src="/github-sponsors.svg" alt="" />
                <Heart aria-hidden="true" />
                <span>Sponsor</span>
              </a>
              <a
                href="https://buymeacoffee.com/anubhav_mishra"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buy me a coffee"
                title="Buy me a coffee"
              >
                <img className="supportBadge" src="/bmc-button.svg" alt="" />
                <img className="coffeeIcon" src="/bmc-logo.svg" alt="" />
                <span>Coffee</span>
              </a>
            </div>
          </nav>
          <div className="utilities">
            <button title="Study reminders" onClick={() => open('Study reminders')}>
              <Bell />
            </button>
            <button title="Search lessons (Ctrl K)" onClick={() => open('Search')}>
              <Search />
            </button>
            <button title="Saved lessons" onClick={() => open('Saved lessons')}>
              <Bookmark />
            </button>
            <button title={s.dark ? 'Light mode' : 'Dark mode'} onClick={() => act({ dark: !s.dark })}>
              {s.dark ? <Sun /> : <Moon />}
            </button>
            <i />
            <button title="Settings and offline access" onClick={() => open('Settings')}>
              {online ? <Settings2 /> : <WifiOff />}
            </button>
          </div>
        </div>
      </header>
      <main className={'wrap page-' + section} key={route}>
        {s.storageError && (
          <p role="alert">
            Device storage unavailable or damaged. Export a backup in Progress before closing this page.
          </p>
        )}
        {section === 'lesson' && selected ? (
          <Lesson app={a} l={selected} Save={Save} Quiz={Quiz} Rich={Rich} promptFor={promptFor} />
        ) : section === 'playground' ? (
          <Suspense fallback={<p>Opening workspace…</p>}>
            <Workspace app={a} />
          </Suspense>
        ) : section === 'practice' ? (
          <Practice app={a} Quiz={Quiz} />
        ) : section === 'project' && projects[+key] ? (
          <Project app={a} index={+key} />
        ) : section === 'progress' ? (
          <Progress app={a} />
        ) : (
          <Home app={a} />
        )}
      </main>
      <StudyNotice study={study} />
      {modal && <Dialog app={a} title={modal} />}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </>
  )
}
function Home({ app }) {
  const { s, current, expanded, expand } = app
  const [chapter, changeChapter] = useState(
    Math.floor(path.indexOf(modules[expanded[0] ?? lessons[current].group]) / 3),
  )
  const stages = ['Basics', 'Core', 'Patterns', 'Advanced', 'Design', 'Build', 'Full stack']
  const units = path.slice(chapter * 3, chapter * 3 + 3)
  function chooseChapter(i) {
    changeChapter(i)
    expand([path[i * 3].id])
  }
  const started = s.last !== null || s.done.length
  const complete = s.done.length === lessons.length
  return (
    <>
      <section className="hero">
        <div className="copy">
          <h1>
            Learn Rust<span>.</span>
          </h1>
          <p>From your first line of code to your own Rust project.</p>
          <div className="meta">
            <span>
              <Layers />
              {modules.length} modules
            </span>
            <b />
            <span>
              <BookOpen />
              {lessons.length} lessons
            </span>
            <b />
            <span>
              <FolderCode />
              {projects.length} projects
            </span>
          </div>
          <a className="primary" href={complete ? '#practice' : '#lesson/' + current}>
            {complete ? 'Practice Rust' : started ? 'Continue learning' : 'Start learning'}
            <ArrowRight />
          </a>
        </div>
      </section>
      <div className="dashboard">
        <div>
          <div className="between pathTitle">
            <h2>Learning path</h2>
            <select
              aria-label="Jump to module"
              value={expanded[0] ?? ''}
              onChange={(e) => {
                const m = modules[+e.target.value]
                changeChapter(Math.floor(path.indexOf(m) / 3))
                expand([m.id])
              }}
            >
              <option value="" disabled>
                Jump to module
              </option>
              {path.map((m, i) => (
                <option key={m.id} value={m.id}>
                  {pad(i + 1)} · {m.title}
                </option>
              ))}
            </select>
          </div>
          <Tabs names={stages} tab={chapter} set={chooseChapter} />
          <div className="chapterArt">
            <div>
              <small>Stage {chapter + 1} / 7</small>
              <b>
                {
                  [
                    'Write your first Rust program',
                    'Follow the data',
                    'Build reusable tools',
                    'Explore systems programming',
                    'Design with types',
                    'Ship a console app',
                    'From browser to database',
                  ][chapter]
                }
              </b>
            </div>
            <img alt="" src={'/stage-' + chapter + '.svg'} />
          </div>
          <div className="modules">
            {units.map((m) => {
              const show = expanded.includes(m.id),
                Icon = symbols[m.id % symbols.length]
              const n = count(s, m)
              return (
                <section className="panel module" key={m.id}>
                  <button
                    className="moduleBtn"
                    aria-expanded={show}
                    onClick={() => expand(show ? [] : [m.id])}
                  >
                    <span className={'tile tile' + (m.id % 4)}>
                      <Icon />
                    </span>
                    <span className="left">
                      <small>Module {pad(path.indexOf(m) + 1)}</small>
                      <strong>{m.title}</strong>
                    </span>
                    <span className="moduleCount">
                      {n === m.items.length ? <Check /> : n + ' / ' + m.items.length}
                      <span>lessons</span>
                    </span>
                    {show ? <ChevronUp /> : <ChevronDown />}
                  </button>
                  {show && (
                    <div className="lessonList">
                      {m.items.map((l) => (
                        <div
                          className={'lessonRow ' + (current === l.id && !complete ? 'current' : '')}
                          key={l.id}
                        >
                          <a href={'#lesson/' + l.id}>
                            <span className={'node ' + (s.done.includes(l.id) ? 'checked' : '')}>
                              {s.done.includes(l.id) ? (
                                <Check />
                              ) : current === l.id ? (
                                <Play fill="currentColor" />
                              ) : null}
                            </span>
                            <span>{l.title}</span>
                            <span className="time">
                              <Clock3 />
                              {l.min} min
                            </span>
                          </a>
                          <Save app={app} l={l} />
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        </div>
        <aside>
          <Summary app={app} />
          <div className="panel quick">
            <div className="between">
              <h3>
                <Zap /> Quick quiz
              </h3>
              <button className="icon" title="Practice more" onClick={() => go('practice')}>
                <ArrowRight />
              </button>
            </div>
            <Quiz app={app} start={lessons.find((l) => !s.answers[l.id])?.id ?? 0} mini />
          </div>
          <button className="panel offline" onClick={() => app.open('Settings')}>
            <CloudCheck />
            <span>{app.offline ? 'Lessons available offline' : 'Offline settings'}</span>
            <ChevronRight />
          </button>
        </aside>
      </div>
    </>
  )
}
function Save({ app, l }) {
  const { s, act } = app,
    on = s.saved.includes(l.id)
  return (
    <button
      className={'icon save ' + (on ? 'on' : '')}
      aria-pressed={on}
      title={(on ? 'Remove bookmark for ' : 'Bookmark ') + l.title}
      onClick={() => act({ saved: toggle(s.saved, l.id) })}
    >
      <Bookmark fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
function Summary({ app: { s } }) {
  const percent = Math.round((s.done.length / lessons.length) * 100)
  const stats = [
    [BookOpen, 'Lessons', s.done.length, lessons.length],
    [CodeXml, 'Drills', s.drills.length, lessons.length],
    [Zap, 'Quizzes', lessons.filter((l) => passed(s, l)).length, lessons.length],
    [FolderCode, 'Projects', s.passed.length, projects.length],
  ]
  const dayStreak = streak(s.days)
  return (
    <section className="panel summary">
      <div className="between">
        <h3>Your progress</h3>
        {getRoute() !== 'progress' && (
          <a className="textlink" href="#progress">
            View all <ArrowRight />
          </a>
        )}
      </div>
      <div className="overview">
        <div className="donut" style={{ '--pct': percent + '%' }}>
          <div>
            <strong>{percent}%</strong>
            <span>Complete</span>
          </div>
        </div>
        <div>
          {stats.map(([Icon, label, n, total]) => (
            <div className="stat" key={label}>
              <Icon />
              <span>{label}</span>
              <strong>
                {n} <em>/ {total}</em>
              </strong>
            </div>
          ))}
        </div>
      </div>
      <Achievements s={s} full={getRoute() === 'progress'} />
      <div className="streak">
        <Flame fill="#ff813e" color="#eb6424" />
        <strong>{dayStreak} day streak</strong>
        <div className="week">
          {Array.from({ length: 7 }, (_, i) => {
            const d = new Date(),
              today = (d.getDay() + 6) % 7
            d.setDate(d.getDate() + i - today)
            return (
              <span
                key={i}
                className={(s.days.includes(date(d)) ? 'studied ' : '') + (i === today ? 'today' : '')}
                title={date(d)}
              >
                {'MTWTFSS'[i]}
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
function Quiz({ app: { s, act }, start, mini = false, pool = lessons }) {
  const [id, choose] = useState(start)
  const l = lessons[id],
    a = s.answers[id]
  const next = pool[(pool.findIndex((x) => x.id === id) + 1) % pool.length]
  function answer(pick) {
    act(
      {
        answers: {
          ...s.answers,
          [id]: {
            pick,
            tries: (a?.tries || 0) + 1,
            misses: (a?.misses || 0) + (pick === l.right ? 0 : 1),
          },
        },
      },
      true,
    )
  }
  const [retry, reset] = useState(false)
  const attempted = !!a && !retry
  return (
    <div className="quiz">
      <p>{l.question}</p>
      {mini && id > 0 && (
        <details className="quizContext" key={id}>
          <summary>{l.title}</summary>
          <pre>{l.code}</pre>
          <a href={'#lesson/' + id} className="textlink">
            Read lesson <ArrowRight />
          </a>
        </details>
      )}
      {l.options.map((option, i) => (
        <button
          key={option}
          disabled={attempted}
          className={
            'choice ' +
            (attempted ? (option === l.right ? 'correct' : a.pick === option ? 'wrong' : '') : '')
          }
          onClick={() => {
            answer(option)
            reset(false)
          }}
        >
          <span>{'ABC'[i]}</span>
          {option}
        </button>
      ))}
      {attempted && (
        <>
          <p className="feedback">
            <strong>{a.pick === l.right ? 'Correct! ' : 'Keep practicing. '}</strong>
            {l.why}
          </p>
          <div className="actions">
            <button onClick={() => reset(true)}>
              <RotateCcw /> Retry
            </button>
            {mini && (
              <button
                className="textlink"
                onClick={() => {
                  choose(next.id)
                  reset(false)
                }}
              >
                Next quiz <ArrowRight />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
function Rich({ value }) {
  return value
    .replace(/~[^~]*~/g, (m) => m.replaceAll('|', '¦'))
    .split('|')
    .map((p, i) => (
      <p key={i}>
        {p.split('~').map((v, j) => (j % 2 ? <code key={j}>{v.replaceAll('¦', '|')}</code> : v))}
      </p>
    ))
}
function Progress({ app }) {
  const { s, set, notify } = app
  const file = useRef()
  const text = report(s)
  async function restore(e) {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try {
      const data = parseData(await f.text())
      if (confirm('Replace current progress, notes and drafts with this backup?')) {
        persist(data)
        set(data)
        notify('Backup restored')
      }
    } catch {
      notify('Unable to restore. Choose a valid RustTrail backup.')
    }
  }
  return (
    <article className="wide">
      <h1>Progress</h1>
      <p>Stored in this browser. Back up your work before changing devices or clearing site data.</p>
      <Summary app={app} />
      <section className="panel block">
        <h3>
          <Sparkles /> Study report for AI
        </h3>
        <p>
          Share completed topics, quiz mistakes and project results. Private notes and code stay out of
          this report.
        </p>
        <div className="actions">
          <button className="secondary" onClick={() => copy(text, notify)}>
            <Copy /> Copy report
          </button>
          <button className="secondary" onClick={() => saveFile('RustTrail-' + date() + '.txt', text)}>
            <Download /> Download report
          </button>
        </div>
      </section>
      <section className="panel block">
        <h3>Device backup</h3>
        <p>
          Includes your workspace, drafts, notes, quiz attempts, bookmarks, activity and preferences.
          Keep this file private.
        </p>
        <div className="actions">
          <button
            className="secondary"
            onClick={() =>
              saveFile(
                'RustTrail-backup-' + date() + '.json',
                JSON.stringify(s, null, 2),
                'application/json',
              )
            }
          >
            <Download /> Export backup
          </button>
          <button className="secondary" onClick={() => file.current.click()}>
            <Upload /> Restore
          </button>
          <input ref={file} type="file" accept=".json" hidden onChange={restore} />
        </div>
      </section>
      <details className="panel block">
        <summary>Progress by module</summary>
        <section className="panel records">
          {path.map((m) => (
            <a
              key={m.id}
              href={'#lesson/' + (m.items.find((l) => !s.done.includes(l.id)) || m.items[0]).id}
            >
              <span>{m.title}</span>
              <progress max={m.items.length} value={count(s, m)} />
              {count(s, m)} / {m.items.length}
              <ChevronRight />
            </a>
          ))}
        </section>
      </details>
      <h2>My notes</h2>
      <Results list={lessons.filter((l) => s.notes[l.id])} app={app} notes />
    </article>
  )
}
function Results({ app, list, notes }) {
  return list.length ? (
    <div className="panel results">
      {list.map((l) => (
        <div key={l.id}>
          <a href={'#lesson/' + l.id} onClick={() => app.open(null)}>
            <small>{modules[l.group].title}</small>
            {l.title}
            {notes && <p>{app.s.notes[l.id]}</p>}
          </a>
          <Save app={app} l={l} />
        </div>
      ))}
    </div>
  ) : (
    <p>{notes ? 'Add notes inside any lesson to see them here.' : 'No matching lessons.'}</p>
  )
}
function Dialog({ app, title }) {
  const ref = useRef(),
    [q, query] = useState('')
  const { open, s, offline, online, compiler } = app
  useEffect(() => {
    ref.current.showModal()
    ref.current.querySelector('input')?.focus()
  }, [])
  const saved = title === 'Saved lessons'
  const list = lessons.filter((l) =>
    saved
      ? s.saved.includes(l.id)
      : [l.title, modules[l.group].title, l.body, l.code]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase().trim()),
  )
  return (
    <dialog
      ref={ref}
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === ref.current) open(null)
      }}
    >
      <div className="dialogBody">
        <div className="between">
          <h2>{title}</h2>
          <button title="Close" onClick={() => open(null)}>
            <X />
          </button>
        </div>
        {title === 'Study reminders' ? (
          <Reminders app={app} />
        ) : title === 'Syntax guide' ? (
          <Guide />
        ) : title === 'Settings' ? (
          <>
            <p>
              <b>RustTrail by Amvelt</b>
              <br />
              Original developer · Anubhav Mishra
            </p>
            <button className="secondary" onClick={() => open('Study reminders')}>
              <Bell />
              Study reminders
            </button>
            <h3>Offline access</h3>
            <Storage app={app} />
            <p>
              {online ? 'Connected' : 'Offline'} ·{' '}
              {offline ? 'Lessons, quizzes and projects saved' : 'Lesson cache pending or unavailable'}
            </p>
            <p>
              {compiler
                ? 'Compiler saved. You can run Rust offline.'
                : 'Run a program once online to cache the Rust compiler (up to 74 MB).'}
            </p>
            <a href="#playground" onClick={() => open(null)} className="secondary">
              <SquareTerminal /> Open playground
            </a>
            <h3>Install RustTrail</h3>
            {installEvent ? (
              <button
                className="primary"
                onClick={async () => {
                  await installEvent.prompt()
                  installEvent = null
                  open(null)
                }}
              >
                Install app
              </button>
            ) : (
              <p>
                On iPhone or iPad, use Share in Safari and choose Add to Home Screen. On Android or
                desktop, use Install app or Add to Home screen in the browser menu if available.
              </p>
            )}
            <h3>Local storage</h3>
            <p>
              Activity, notes and code stay on your device. A completed lesson, quiz attempt or code run
              counts toward your streak.
            </p>
            <a className="textlink" href="#progress" onClick={() => open(null)}>
              Back up or restore data <ArrowRight />
            </a>
          </>
        ) : (
          <>
            {!saved && (
              <input
                className="search"
                placeholder="Search topics, syntax or code…"
                aria-label="Search lessons"
                value={q}
                onChange={(e) => query(e.target.value)}
              />
            )}
            {saved && !list.length ? (
              <p>Use the bookmark beside a lesson to save it here.</p>
            ) : (
              <Results app={app} list={list} />
            )}
          </>
        )}
      </div>
    </dialog>
  )
}
async function boot() {
  let initial = read()
  try {
    if (!localStorage.getItem('rusttrail-v1') || initial.storageError) {
      const snapshot = await readMirror()
      if (snapshot) initial = parseData(snapshot)
    }
  } catch {}
  createRoot(document.getElementById('root')).render(<App initial={initial} />)
}
boot()
