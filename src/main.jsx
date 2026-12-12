import React, { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  SquareTerminal,
  ChartNoAxesColumn,
  Search,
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
  ArrowLeft,
  X,
  Sparkles,
  NotebookPen,
  CloudCheck,
  WifiOff,
  Target,
  FileCode2,
  RotateCcw,
  CheckCircle2,
  ChevronUp,
  ChevronsUpDown,
  ChevronsDownUp,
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
  Lightbulb,
  Terminal,
} from 'lucide-react'
import { lessons, modules } from './course'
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
const Editor = lazy(() => import('./Editor'))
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
function App() {
  const [s, set] = useState(read)
  const [route, change] = useState(getRoute),
    [modal, open] = useState(null),
    [msg, notify] = useState('')
  const [compiler, setCompiler] = useState(false),
    [offline, setOffline] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const current =
    s.last !== null && !s.done.includes(s.last)
      ? s.last
      : (lessons.find((l) => !s.done.includes(l.id))?.id ?? 0)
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
        : nav.find((v) => v[0] === section)?.[1] || 'Rust') + ' · RustTrail'
  }, [route])
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => notify(''), 2400)
      return () => clearTimeout(t)
    }
  }, [msg])
  const a = {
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
        <div className="wrap header">
          <a className="brand" href="#learn">
            <img src="/crab.svg" alt="" />
            RustTrail
          </a>
          <nav>
            {nav.map(([path, label, Icon]) => (
              <a key={path} className={tab === path ? 'active' : ''} href={'#' + path}>
                <Icon />
                {label}
              </a>
            ))}
          </nav>
          <div className="utilities">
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
      <main className="wrap" key={route}>
        {s.storageError && (
          <p role="alert">
            Device storage unavailable or damaged. Export a backup in Progress before closing this page.
          </p>
        )}
        {section === 'lesson' && selected ? (
          <Lesson app={a} l={selected} />
        ) : section === 'playground' ? (
          <Playground app={a} />
        ) : section === 'practice' ? (
          <Practice app={a} />
        ) : section === 'project' && projects[+key] ? (
          <Project app={a} index={+key} />
        ) : section === 'progress' ? (
          <Progress app={a} />
        ) : (
          <Home app={a} />
        )}
      </main>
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
  const all = expanded.length === modules.length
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
            <button className="subtle" onClick={() => expand(all ? [] : modules.map((m) => m.id))}>
              {all ? <ChevronsDownUp /> : <ChevronsUpDown />}
              {all ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
          <div className="modules">
            {modules.map((m) => {
              const show = expanded.includes(m.id),
                Icon = symbols[m.id]
              const n = count(s, m)
              return (
                <section className="panel module" key={m.id}>
                  <button
                    className="moduleBtn"
                    aria-expanded={show}
                    onClick={() => expand(toggle(expanded, m.id))}
                  >
                    <span className={'tile tile' + (m.id % 4)}>
                      <Icon />
                    </span>
                    <span className="left">
                      <small>Module {pad(m.id + 1)}</small>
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
function RunPane(props) {
  return (
    <Suspense fallback={<pre className="panel loading">{props.starter || 'Loading editor…'}</pre>}>
      <Editor {...props} />
    </Suspense>
  )
}
function Lesson({ app, l }) {
  const { s, act, notify } = app,
    group = modules[l.group]
  const done = s.done.includes(l.id)
  function finish() {
    if (!done) act({ done: [...s.done, l.id] }, true)
    go(l.id < lessons.length - 1 ? 'lesson/' + (l.id + 1) : 'project/3')
  }
  return (
    <article className="reader">
      <div className="between">
        <a className="back" href="#learn">
          <ArrowLeft /> Learning path
        </a>
        <Save app={app} l={l} />
      </div>
      <small>
        Module {pad(group.id + 1)} · {group.title} · {l.min} min
      </small>
      <h1>{l.title}</h1>
      <div className="prose">
        <Rich value={l.body} />
      </div>
      <h2>Try it yourself</h2>
      <p className="prose">{l.task}</p>
      <RunPane app={app} id={'lesson' + l.id} starter={l.code} initial={l.stdin} />
      <Guide />
      <div className="panel block">
        <h3>
          <Zap /> Quick quiz
        </h3>
        <Quiz app={app} start={l.id} />
      </div>
      <details className="panel block">
        <summary>
          <Sparkles /> AI tutor prompt
        </summary>
        <p className="prewrap">{promptFor(l)}</p>
        <button className="secondary" onClick={() => copy(promptFor(l), notify)}>
          <Copy /> Copy prompt
        </button>
      </details>
      <details className="panel block" open={!!s.notes[l.id]}>
        <summary>
          <NotebookPen /> My notes
        </summary>
        <textarea
          placeholder="Write a takeaway or question. Saved on this device."
          aria-label="Lesson notes"
          value={s.notes[l.id] || ''}
          onChange={(e) => act({ notes: { ...s.notes, [l.id]: e.target.value } })}
        />
      </details>
      <div className="between bottomRow">
        {l.id > 0 ? (
          <a href={'#lesson/' + (l.id - 1)}>
            <ArrowLeft /> Previous
          </a>
        ) : (
          <span />
        )}
        <button className="primary" onClick={finish}>
          {l.id === lessons.length - 1
            ? 'Open final project'
            : done
              ? 'Next lesson'
              : 'Complete & continue'}{' '}
          <ArrowRight />
        </button>
      </div>
      <div className="between">
        <span>
          Lesson {l.num + 1} of {group.items.length}
        </span>
        <button className="subtle" onClick={() => act({ done: toggle(s.done, l.id) }, true)}>
          {done ? 'Mark incomplete' : 'Mark complete'}
        </button>
      </div>
      {projects.map(
        (p, i) =>
          p.after === l.group &&
          group.items.at(-1) === l && (
            <a className="panel projectLink" key={i} href={'#project/' + i}>
              <FolderCode /> Build {p.title} <ArrowRight />
            </a>
          ),
      )}
    </article>
  )
}

function Playground({ app }) {
  return (
    <article className="wide">
      <h1>Playground</h1>
      <p>Write Rust on your device. Your code and input are saved automatically.</p>
      <RunPane app={app} id="pad" starter={lessons[1].code} />
      <Guide />
      <details className="panel block">
        <summary>
          <Terminal /> How to run Rust offline
        </summary>
        <p>
          Press Run once while connected to save the compiler. After a successful download, check
          Settings for offline status. If your browser clears site data you’ll need to run again online.
        </p>
        <p>
          Type standard-library Rust in main.rs. Open Input before running to pass text to stdin. Use the
          down arrow to export a Cargo ZIP. Your code stays on this device.
        </p>
        <p>
          The experimental compiler uses a modified rustc targeting WebAssembly. No external crates,
          native threads, network or device filesystem. Very large programs can exceed a phone’s memory.
          Runs have a 30-second execution limit. Some diagnostics and behavior can differ from native
          Rust.
        </p>
      </details>
      <h2>Explore examples</h2>
      <Results app={app} list={[1, 12, 19, 24, 33, 39, 47].map((i) => lessons[i])} />
    </article>
  )
}
function Practice({ app }) {
  const { s } = app
  const [filter, setFilter] = useState('all')
  const pool =
    filter === 'all'
      ? lessons
      : filter === 'review'
        ? lessons.filter((l) => s.answers[l.id]?.misses)
        : modules[+filter].items
  return (
    <article className="wide">
      <h1>Practice</h1>
      <p>Build a working program or test your understanding one question at a time.</p>
      <h2>Projects</h2>
      <div className="projectGrid">
        {projects.map((p, i) => (
          <a className="panel projectCard" href={'#project/' + i} key={i}>
            <span className={'tile tile' + i}>
              <FolderCode />
            </span>
            <div>
              <small>After module {pad(p.after + 1)}</small>
              <h3>{p.title}</h3>
            </div>
            {s.passed.includes(i) ? <CheckCircle2 /> : <ChevronRight />}
          </a>
        ))}
      </div>
      <div className="between heading">
        <h2>Quick quizzes</h2>
        <select aria-label="Quiz topic" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All topics</option>
          <option value="review">Past mistakes</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </div>
      <section className="panel block">
        {pool.length ? (
          <Quiz
            key={filter}
            app={app}
            start={(pool.find((l) => !passed(s, l)) || pool[0]).id}
            pool={pool}
            mini
          />
        ) : (
          <p>No missed questions yet. Try a module quiz.</p>
        )}
      </section>
    </article>
  )
}
function Project({ app, index }) {
  const p = projects[index]
  return (
    <article className="wide">
      <a className="back" href="#practice">
        <ArrowLeft /> Practice
      </a>
      <small>
        Project {pad(index + 1)} · After module {pad(p.after + 1)}
      </small>
      <h1>{p.title}</h1>
      <p>{p.brief}</p>
      <p>
        Run your own input or use Check to test all {p.cases.length} examples. Download the Cargo ZIP
        from the editor toolbar.
      </p>
      <details className="panel block">
        <summary>
          <FileCode2 /> Test cases
        </summary>
        {p.cases.map(([stdin, out], i) => (
          <pre key={i}>
            Input · {JSON.stringify(stdin)}
            {'\n'}Output · {out || '(empty)'}
          </pre>
        ))}
      </details>
      <RunPane
        app={app}
        id={'project' + index}
        starter={p.starter}
        project={p}
        index={index}
        initial={p.cases[0][0]}
      />
      <Guide />
      <details className="panel block">
        <summary>
          <Lightbulb /> Hint
        </summary>
        <p>{p.hint}</p>
        <a className="textlink" href={'#lesson/' + modules[p.after].items[0].id}>
          Review {modules[p.after].title} <ArrowRight />
        </a>
      </details>
      <details className="panel block">
        <summary>
          <CodeXml /> Reference solution
        </summary>
        <pre>{p.solution}</pre>
        <button className="secondary" onClick={() => copy(p.solution, app.notify)}>
          <Copy /> Copy solution
        </button>
      </details>
    </article>
  )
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
          Includes all drafts, notes, quiz attempts, bookmarks, activity and preferences. Keep this file
          private.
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
      <h2>By module</h2>
      <section className="panel records">
        {modules.map((m) => (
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
        {title === 'Settings' ? (
          <>
            <h3>Offline access</h3>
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
createRoot(document.getElementById('root')).render(<App />)
