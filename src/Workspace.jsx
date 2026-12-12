import {
  Files,
  Search,
  SquareTerminal,
  FolderDown,
  FolderUp,
  CheckCheck,
  FlaskConical,
  PanelBottom,
  Box,
  CircleAlert,
  ChevronRight,
} from 'lucide-react'
import { writeProject, readProject } from './device'
import { manifestFor } from './runner'
import { saveFile } from './state'
import React, { useState, useEffect, useRef } from 'react'
import {
  FilePlus2,
  FolderPlus,
  FolderOpen,
  Download,
  Play,
  Square,
  FileCode2,
  Save,
  Pencil,
  Trash2,
  Terminal,
  Maximize2,
  Minimize2,
  X,
  BookOpen,
  Send,
  PanelLeft,
  HardDrive,
} from 'lucide-react'
import { CodeArea } from './CodeArea'
import { runtime, cargoZip, explanation } from './runner'
import { hasCompiler, persist, validProject, validFile } from './state'
import { initialWorkspace, project } from './projectFiles'

const canStream = globalThis.crossOriginIsolated && typeof SharedArrayBuffer !== 'undefined'
const help = `RustTrail · local terminal
new name       create project
use name       change project
ls             list project files
touch file.rs  create file
open file.rs   switch file
cat file.rs    display file
save           save locally
run [args]     compile and run main.rs
cargo new hello     create and open a binary package
cargo check         compile without linking
cargo build         link a downloadable .wasm
cargo test          run Rust unit tests
cargo run -- args   compile and execute with arguments
cargo clean         discard the last build
cargo package       export Cargo sources as ZIP
Use --release for optimized builds. Use cd hello to switch projects.
native cargo …      installed Cargo in optional local mode
export         download Cargo ZIP
clear          clear terminal
help           show commands

Live mode sends each reply to stdin. EOF ends the stream.
Input mode feeds saved text before running. Live sessions last up to 10 minutes.
Browser mode supports single-binary Rust 2024 projects using the standard library. For crates, Cargo extensions and native targets use the local Cargo mode.`
export default function Workspace({ app }) {
  const { s, act, notify, compiler, setCompiler, open } = app
  const workspace = s.workspace ?? initialWorkspace(s)
  const { projects, active: name } = workspace
  const current = projects[name],
    { files, active: file } = current
  const [panel, showPanel] = useState('Explorer')
  const [visible, showSidebar] = useState(true)
  const [query, search] = useState('')
  const [jump, goto] = useState(null)
  const [pos, position] = useState([1, 1])
  const [hidden, hide] = useState(false)
  const [issues, problems] = useState('')
  const [diagnose, inspect] = useState(false)
  const [split, resize] = useState(32)
  const [build, artifact] = useState(null)
  const [closed, close] = useState([])
  const picker = useRef()
  const manifest = current.manifest ?? manifestFor(name)
  const exportZip = () => cargoZip(name, files, undefined, manifest)
  const [drawer, showDrawer] = useState(false)
  const [mode, setMode] = useState(canStream ? 'Live' : 'Input')
  const [line, setLine] = useState('')
  const [log, setLog] = useState(
    'Type help for commands. Try the todos project for a live console app.\n',
  )
  const [status, setStatus] = useState('Ready')
  const [running, setRunning] = useState(false)
  const [large, enlarge] = useState(false)
  const [form, setForm] = useState(null)
  const [history, remember] = useState([])
  const historyPos = useRef(0)
  const active = useRef(),
    terminal = useRef(),
    prompt = useRef(),
    output = useRef(''),
    frame = useRef()
  function reveal(which) {
    showPanel(which)
    showSidebar(true)
    showDrawer(true)
  }
  function switchFile(f, line) {
    change({ active: f })
    showDrawer(false)
    goto(line ? { line } : null)
    position([line || 1, 1])
  }
  function togglePanel(which) {
    if (which === panel && visible && innerWidth > 800) showSidebar(false)
    else reveal(which)
  }
  useEffect(() => {
    function key(e) {
      if (e.key === 'Escape') showDrawer(false)
      if (!(e.ctrlKey || e.metaKey)) return
      const k = e.key.toLowerCase()
      if (k === 'p' || (e.shiftKey && k === 'f')) {
        e.preventDefault()
        search('')
        reveal('Search')
      }
      if (k === 'b') {
        e.preventDefault()
        showSidebar((v) => !v)
        showDrawer((v) => !v)
      }
      if (k === '\u0060') {
        e.preventDefault()
        hide((h) => !h)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  async function disk() {
    if (!window.showDirectoryPicker) return exportZip()
    try {
      notify('Saved ' + (await writeProject(name, files, manifest)))
    } catch (e) {
      if (e.name !== 'AbortError') notify(e.message)
    }
  }
  async function restore(e) {
    try {
      if (!e.target.files.length) return
      const orig = e.target.files[0].webkitRelativePath.split('/')[0]
      const data = await readProject(e.target.files, validFile)
      const base = validProject(orig) ? orig.slice(0, 32) : 'imported'
      let next = base,
        i = 0
      while (Object.hasOwn(projects, next)) next = base + '_' + ++i
      update({
        active: next,
        projects: { ...projects, [next]: { ...project(data.files), manifest: data.manifest } },
      })
      showDrawer(false)
      setLog('Opened a local copy of ' + orig + '. Device files stay unchanged.\n')
    } catch (error) {
      notify(error.message)
    } finally {
      e.target.value = ''
    }
  }
  useEffect(() => {
    artifact(null)
    close([])
    problems('')
    inspect(false)
    position([1, 1])
    goto(null)
  }, [name])
  function update(data) {
    act({ workspace: { ...workspace, ...data } })
  }
  function change(data) {
    update({ projects: { ...projects, [name]: { ...current, ...data } } })
  }
  function logText(text) {
    setLog((prev) => (prev + text).slice(-60000))
  }
  useEffect(() => {
    if (terminal.current) terminal.current.scrollTop = terminal.current.scrollHeight
  }, [log, large])
  useEffect(() => () => cancel(), [])
  function cancel() {
    cancelAnimationFrame(frame.current)
    frame.current = null
    output.current = ''
    const task = active.current
    active.current = null
    if (task) {
      task.abort?.abort()
      task.engine?.stop(task.promise)
      setRunning(false)
      setStatus('Stopped')
      logText('\nStopped.\n')
    }
  }
  function save() {
    try {
      if (s.storageError) throw Error()
      persist({ ...s, workspace })
      notify('Saved on this device')
    } catch {
      notify('Storage unavailable. Export your project.')
    }
  }
  function switchTo(next) {
    if (!Object.hasOwn(projects, next)) return 'No such project.'
    update({ active: next })
    showDrawer(false)
    setLine('')
    setStatus('Ready')
    setLog('Opened ' + next + '.\n')
  }
  function fileAction(action, value, cargo = false) {
    const next = value.trim()
    if (action === 'New project') {
      if (!validProject(next))
        return 'Start with a letter and use up to 40 letters, numbers, hyphens or underscores.'
      if (Object.hasOwn(projects, next)) return 'That project already exists.'
      update({
        active: next,
        projects: {
          ...projects,
          [next]: project({
            'main.rs': cargo
              ? 'fn main() {\n    println!("Hello, world!");\n}\n'
              : 'fn main() {\n    \n}\n',
          }),
        },
      })
      setLog('Created ' + next + '.\n')
    } else {
      if (!validFile(next))
        return 'Use a relative path like math.rs or data/names.txt. Types: rs, txt, md, csv, json, html, css, js, sql.'
      if (Object.hasOwn(files, next)) return 'That file already exists.'
      const updated = { ...files, [next]: action === 'Rename file' ? files[file] : '' }
      if (action === 'Rename file') delete updated[file]
      change({ active: next, files: updated })
    }
    showDrawer(false)
    setForm(null)
  }
  function remove() {
    if (file === 'main.rs' || !confirm('Delete ' + file + ' from ' + name + '?')) return
    const updated = { ...files }
    delete updated[file]
    change({ active: 'main.rs', files: updated })
  }
  function ask(action) {
    setForm({ action, name: action === 'Rename file' ? file : '', error: '' })
  }
  function send(eof = false) {
    const buffer = active.current?.channel
    if (!buffer) return
    const signal = new Int32Array(buffer, 0, 1)
    if (Atomics.load(signal, 0) !== 0) return notify('Waiting for the program to read the last line.')
    const bytes = new TextEncoder().encode(line + '\n')
    if (!eof && bytes.length > buffer.byteLength - 4) return notify('Use a line shorter than 16 KB.')
    if (!eof) new Uint8Array(buffer, 4).set(bytes)
    Atomics.store(signal, 0, eof ? -1 : bytes.length)
    Atomics.notify(signal, 0)
    logText(eof ? '[EOF]\n' : '› ' + line + '\n')
    setLine('')
  }
  async function native(args) {
    if (active.current) return
    if (location.hostname !== '127.0.0.1' || location.port !== '4199')
      return logText(
        'Native Cargo requires the optional local preview. Run npm run native -- <project-folder> from RustTrail on your computer, then open its local address.\n',
      )
    const task = { abort: new AbortController() }
    active.current = task
    setRunning(true)
    hide(false)
    inspect(false)
    setStatus('Native Cargo')
    try {
      const response = await fetch('/_native', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-RustTrail': 'cargo' },
        body: JSON.stringify(args),
        signal: task.abort.signal,
      })
      if (!response.ok) {
        logText('Start the local Cargo preview first.\n')
        return
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        logText(value)
      }
    } catch (e) {
      if (!task.abort.signal.aborted) logText(e.message)
    } finally {
      if (active.current === task) {
        active.current = null
        setRunning(false)
        setStatus('Ready')
      }
    }
  }
  async function run(args = [], action = 'run', release = false) {
    if (active.current) return
    hide(false)
    inspect(false)
    problems('')
    if (action === 'build') artifact(null)
    if (
      current.manifest &&
      current.manifest !== manifestFor(name) &&
      !confirm(
        'Browser mode compiles src/main.rs with Rust 2024 and the standard library. Custom Cargo.toml settings require Native Cargo. Continue in browser mode?',
      )
    )
      return
    const live = action === 'run' && mode === 'Live'
    const task = (active.current = { live, channel: live ? new SharedArrayBuffer(16388) : null })
    setRunning(true)
    enlarge(false)
    setLine('')
    setStatus('Preparing…')
    setLog('$ cargo ' + action + (release ? ' --release' : '') + ' ' + args.join(' ') + '\n')
    output.current = ''
    function flush() {
      if (active.current === task && output.current) {
        logText(output.current)
        output.current = ''
      }
      frame.current = null
    }
    function stream(t) {
      if (active.current !== task) return
      output.current = (output.current + t).slice(-60000)
      if (!frame.current) frame.current = requestAnimationFrame(flush)
    }
    try {
      const engine = await runtime()
      if (active.current !== task) return
      task.engine = engine
      const result = await (task.promise = engine.run(files['main.rs'], {
        files,
        entry: 'main.rs',
        stdin: { channel: task.channel, text: current.input, args, action, release },
        timeoutMs: live ? 600000 : 30000,
        onStdout: stream,
        onStderr: stream,
        onProgress: ({ message }) => {
          if (active.current === task) setStatus(message)
        },
      }))
      if (active.current !== task) return
      cancelAnimationFrame(frame.current)
      flush()
      problems(result.stderr || '')
      if (!result.failed && action === 'build' && engine.build) {
        artifact({ name, bytes: engine.build })
        logText(
          'Built ' +
            name +
            '.wasm · ' +
            engine.build.length +
            ' bytes. Use Download build to save it.\n',
        )
      }
      if (!result.failed && action === 'check') logText('Check passed.\n')
      if (result.failed)
        logText('\n' + (explanation(result.stderr) || 'Check the diagnostic above.') + '\n')
      setStatus(result.failed ? 'Failed' : 'Finished · ' + result.durationMs + ' ms')
      act({}, true)
    } catch (e) {
      if (active.current === task) {
        logText(e.message + '\n')
        setStatus('Run failed')
      }
    } finally {
      if (active.current === task) {
        active.current = null
        setRunning(false)
        hasCompiler().then(setCompiler)
      }
    }
  }
  const download = () => saveFile(build.name + '.wasm', build.bytes, 'application/wasm')
  function command(e) {
    e.preventDefault()
    if (running) {
      send()
      return
    }
    if (!line.trim()) return
    const [op, ...args] = (line.trim().match(/"[^"]*"|'[^']*'|[^\s]+/g) || []).map((v) =>
      v.replace(/^(['"])(.*)\1$/, '$2'),
    )
    remember([...history.slice(-29), line])
    historyPos.current = 0
    const arg = ['open', 'touch', 'cat'].includes(op) ? args[0]?.replace(/^src\//, '') : args[0]
    setLine('')
    logText('\n$ ' + line + '\n')
    let error
    switch (op) {
      case 'help':
        logText(help + '\n')
        break
      case 'clear':
        setLog('')
        break
      case 'run':
        run(args)
        break
      case 'native':
        if (arg === 'cargo') native(args.slice(1))
        else error = 'Use native cargo <command>.'
        break
      case 'cargo': {
        if (arg === 'new' || arg === 'init') {
          const rest = args.slice(1).filter((a) => a !== '--bin')
          if (arg === 'init' && (!rest.length || rest[0] === '.'))
            error = 'This project already has Cargo.toml.'
          else if (rest.length !== 1 || rest[0].startsWith('-'))
            error = 'Use cargo new name for a browser binary. Use native cargo for other package types.'
          else error = fileAction('New project', rest[0], true)
        } else if (['run', 'test', 'check', 'build'].includes(arg)) {
          const end = args.indexOf('--')
          const flags = args.slice(1, end < 0 ? undefined : end)
          const params = end < 0 ? [] : args.slice(end + 1)
          if (
            flags.some((a) => a.startsWith('-') && !['--release', '--offline'].includes(a)) ||
            (['build', 'check'].includes(arg) &&
              (params.length || flags.some((a) => !a.startsWith('-'))))
          )
            error = 'Unsupported browser option. Try native cargo for all flags.'
          else
            run(
              [...flags.filter((a) => !a.startsWith('-')), ...params],
              arg,
              flags.includes('--release'),
            )
        } else if (arg === 'clean') {
          artifact(null)
          error = 'Cleared the project build.'
        } else if (arg === 'package') exportZip()
        else if (arg === 'help' || !arg || arg === '--list' || arg === '--help') error = help
        else if (arg === '--version' || arg === '-V')
          error =
            'RustTrail browser runner · rustc 1.99.1 · wasm32-wasip1. Use native cargo -V for installed Cargo.'
        else
          error =
            'This command needs installed Cargo. Type native ' +
            line +
            ' in local mode, or help for browser commands.'
        break
      }
      case 'save':
        save()
        break
      case 'export':
        exportZip()
        break
      case 'ls':
        logText(Object.keys(files).join('\n') + '\n')
        break
      case 'new':
        error = fileAction('New project', arg ?? '')
        break
      case 'cd':
      case 'use':
        error = switchTo(arg)
        break
      case 'touch':
        error = fileAction('New file', arg ?? '')
        break
      case 'open':
      case 'cat':
        if (op === 'cat' && arg === 'Cargo.toml') logText(manifest + '\n')
        else if (!Object.hasOwn(files, arg)) error = 'Unknown file.'
        else if (op === 'open') switchFile(arg)
        else logText(files[arg] + '\n')
        break
      default:
        error = 'Unknown command. Type help.'
    }
    if (error) logText(error + '\n')
  }
  const tabs = Object.keys(files).filter((f) => f === file || !closed.includes(f))
  const hits = Object.entries(files)
    .flatMap(([f, body]) =>
      !query || f.includes(query)
        ? [{ f }]
        : body
            .split('\n')
            .flatMap((line, i) =>
              line.toLowerCase().includes(query.toLowerCase()) ? [{ f, line: i + 1, body: line }] : [],
            ),
    )
    .slice(0, 70)
  const options = (
    <div className="fileMenu">
      <div className="between">
        <small>{panel}</small>
        <button
          onClick={() => {
            showSidebar(false)
            showDrawer(false)
          }}
          title="Hide sidebar"
        >
          <X />
        </button>
      </div>
      {panel === 'Search' ? (
        <>
          <input
            className="fileSearch"
            autoFocus
            aria-label="Search project"
            value={query}
            placeholder="Files or source…"
            onChange={(e) => search(e.target.value)}
          />
          {hits.map(({ f, line, body }) => (
            <button key={f + line} onClick={() => switchFile(f, line)}>
              <Search />
              {f}
              {line ? ':' + line + ' ' + body.slice(0, 50) : ''}
            </button>
          ))}
          {!hits.length && <p>No matches</p>}
        </>
      ) : panel === 'Cargo' ? (
        <>
          {['run', 'check', 'build', 'test'].map((cmd) => (
            <button key={cmd} disabled={running} onClick={() => run([], cmd)}>
              <Play />
              cargo {cmd}
            </button>
          ))}
          <button
            onClick={() => {
              hide(false)
              inspect(false)
              logText(help + '\n')
              showDrawer(false)
            }}
          >
            <BookOpen />
            Commands
          </button>
          <p>
            The browser builds Rust 2024 binaries with the standard library. Type{' '}
            <code>native cargo help</code> in local mode for installed Cargo.
          </p>
          <details>
            <summary>Cargo.toml</summary>
            <pre>{manifest}</pre>
          </details>
        </>
      ) : (
        <>
          <div className="between">
            <b>{name}</b>
            <button title="New file" disabled={running} onClick={() => ask('New file')}>
              <FilePlus2 />
            </button>
          </div>
          <div className="treeLabel">
            <FolderOpen /> src
          </div>
          {Object.keys(files).map((f) => (
            <button key={f} className={f === file ? 'selected' : ''} onClick={() => switchFile(f)}>
              <FileCode2 />
              {f}
            </button>
          ))}
          <details>
            <summary>
              <Box />
              Cargo.toml
            </summary>
            <pre>{manifest}</pre>
          </details>
          <div className="treeActions">
            <button onClick={disk} title="Save device copy">
              <FolderDown />
              {window.showDirectoryPicker ? 'Save to folder' : 'Save ZIP'}
            </button>
            <button disabled={running} onClick={() => picker.current.click()} title="Open device folder">
              <FolderUp />
              Open folder
            </button>
          </div>
          <p>Open a local copy with src/main.rs. Saving to a folder creates a new snapshot.</p>
        </>
      )}
    </div>
  )
  return (
    <section className="studio">
      <input
        hidden
        ref={picker}
        type="file"
        webkitdirectory=""
        multiple
        aria-label="Import project folder"
        onChange={restore}
      />
      <div className="studioBar">
        <FolderOpen />
        <select
          aria-label="Project"
          disabled={running}
          value={name}
          onChange={(e) => switchTo(e.target.value)}
        >
          {Object.keys(projects).map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <button title="New project" disabled={running} onClick={() => ask('New project')}>
          <FolderPlus />
        </button>
        <button title="Save project" onClick={save}>
          <Save />
        </button>
        <button title="Download Cargo package" onClick={exportZip}>
          <Download />
        </button>
        <button
          title="Check project"
          className="desktopTool"
          disabled={running}
          onClick={() => run([], 'check')}
        >
          <CheckCheck />
          Check
        </button>
        <button
          title="Test project"
          className="desktopTool"
          disabled={running}
          onClick={() => run([], 'test')}
        >
          <FlaskConical />
          Test
        </button>
        <button className="disk" onClick={() => open('Settings')} title="Storage details">
          <HardDrive />
          {compiler ? 'Offline compiler' : 'Get compiler'}
        </button>
        <button className="primary" onClick={() => (running ? cancel() : run())}>
          {running ? (
            <>
              <Square />
              Stop
            </>
          ) : (
            <>
              <Play fill="currentColor" />
              Run
            </>
          )}
        </button>
      </div>
      {form && (
        <form
          className="newFile"
          onSubmit={(e) => {
            e.preventDefault()
            const error = fileAction(form.action, form.name)
            if (error) setForm({ ...form, error })
          }}
        >
          <label>
            {form.action}
            <input
              autoFocus
              required
              placeholder={form.action === 'New project' ? 'my_project' : 'math.rs'}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <button className="secondary">Confirm</button>
          <button type="button" title="Cancel" onClick={() => setForm(null)}>
            <X />
          </button>
          {form.error && <span role="alert">{form.error}</span>}
        </form>
      )}
      <div
        className={
          'ide panel ' +
          (large ? 'bigTerm ' : '') +
          (!visible ? 'noSide ' : '') +
          (hidden ? 'collapsed' : '')
        }
        style={{ '--split': split + '%' }}
      >
        <div className="rail">
          {[
            ['Explorer', Files],
            ['Search', Search],
            ['Cargo', Box],
          ].map(([label, Icon]) => (
            <button
              key={label}
              title={label}
              aria-pressed={visible && panel === label}
              onClick={() => togglePanel(label)}
            >
              <Icon />
            </button>
          ))}
          <button title="Toggle terminal" onClick={() => hide(!hidden)}>
            <SquareTerminal />
          </button>
        </div>
        <div className={'explorer ' + (drawer ? 'opened' : '')}>{options}</div>
        <div className="desk">
          <div className="editor">
            <div className="fileTabs">
              {tabs.map((f) => (
                <div key={f} className={file === f ? 'current' : ''}>
                  <button onClick={() => switchFile(f)}>
                    <FileCode2 />
                    {f}
                  </button>
                  {tabs.length > 1 && (
                    <button
                      title={'Close ' + f}
                      onClick={() => {
                        close([...closed, f])
                        if (file === f) switchFile(tabs.find((t) => t !== f))
                      }}
                    >
                      <X />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="editorTop">
              <button
                className="mobileFiles"
                title="Toggle files"
                onClick={() => (drawer ? showDrawer(false) : reveal('Explorer'))}
              >
                <PanelLeft />
              </button>
              <span>
                {name}
                <ChevronRight />
                src
                <ChevronRight />
                {file}
              </span>
              <button title="Find in project" onClick={() => reveal('Search')}>
                <Search />
              </button>
              <button title="Cargo tasks" onClick={() => reveal('Cargo')}>
                <Box />
              </button>
              <button title="New source file" disabled={running} onClick={() => ask('New file')}>
                <FilePlus2 />
              </button>
              {file !== 'main.rs' && (
                <>
                  <button title="Rename file" disabled={running} onClick={() => ask('Rename file')}>
                    <Pencil />
                  </button>
                  <button title="Delete file" disabled={running} onClick={remove}>
                    <Trash2 />
                  </button>
                </>
              )}
              <button title="Rust syntax guide" onClick={() => open('Syntax guide')}>
                <BookOpen />
              </button>
            </div>
            <CodeArea
              jump={jump}
              onPosition={position}
              value={files[file]}
              language={file.endsWith('.rs')}
              resetKey={name + '/' + file}
              onEdit={(body) => change({ files: { ...files, [file]: body } })}
              onSave={save}
              onRun={() => run()}
            />
          </div>
          <div className="console">
            <div
              className="grip"
              role="separator"
              aria-label="Terminal height"
              tabIndex={0}
              onKeyDown={(e) => {
                if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                  e.preventDefault()
                  resize(Math.min(72, Math.max(23, split + (e.key === 'ArrowUp' ? 5 : -5))))
                }
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                enlarge(false)
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
                const r = e.currentTarget.closest('.desk').getBoundingClientRect()
                resize(Math.min(72, Math.max(23, ((r.bottom - e.clientY) * 100) / r.height)))
              }}
            />
            <div className="consoleHead">
              <Terminal />
              <button aria-pressed={!diagnose} onClick={() => inspect(false)}>
                Terminal
              </button>
              <button title="Problems" aria-pressed={diagnose} onClick={() => inspect(true)}>
                <CircleAlert />
                {issues ? '1+' : '0'}
              </button>
              {build && (
                <button title="Download build" onClick={download}>
                  <Download />
                  .wasm
                </button>
              )}
              <span role="status">{status}</span>
              <select
                aria-label="Input mode"
                disabled={running}
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                {canStream && <option>Live</option>}
                <option>Input</option>
              </select>
              <button title="Hide terminal" onClick={() => hide(true)}>
                <X />
              </button>
              <button title="Resize terminal" onClick={() => enlarge(!large)}>
                {large ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
            {diagnose ? (
              <pre>{issues || 'No compiler diagnostics yet.'}</pre>
            ) : (
              <>
                {mode === 'Input' && !running && (
                  <textarea
                    aria-label="Standard input"
                    placeholder={
                      canStream
                        ? 'Input sent when you run. Switch to Live for interactive programs.'
                        : 'Live input needs an isolated browser tab. Enter input before running.'
                    }
                    value={current.input}
                    onChange={(e) => change({ input: e.target.value })}
                  />
                )}
                <pre ref={terminal} role="log">
                  {log}
                </pre>
                <form onSubmit={command}>
                  <span>{running ? '›' : '$'}</span>
                  <input
                    ref={prompt}
                    aria-label="Terminal input"
                    placeholder={
                      running
                        ? mode === 'Live'
                          ? 'Type a line for your program'
                          : 'Using preset input'
                        : 'help, run, ls, open…'
                    }
                    value={line}
                    disabled={running && !active.current?.live}
                    onChange={(e) => setLine(e.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                    autoCapitalize="off"
                    onKeyDown={(e) => {
                      if (running && e.ctrlKey && e.key === 'd') {
                        e.preventDefault()
                        send(true)
                      }
                      if (!running && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
                        e.preventDefault()
                        historyPos.current = Math.max(
                          0,
                          Math.min(history.length, historyPos.current + (e.key === 'ArrowUp' ? 1 : -1)),
                        )
                        setLine(history.at(-historyPos.current) || '')
                        if (!historyPos.current) setLine('')
                      }
                    }}
                  />
                  {running && active.current?.live && (
                    <button type="button" onClick={() => send(true)}>
                      EOF
                    </button>
                  )}
                  <button disabled={running && !active.current?.live} title="Send">
                    <Send />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="statusLine">
        <button title="Show or hide terminal" onClick={() => hide(!hidden)}>
          <PanelBottom /> {hidden ? 'Show terminal' : 'Terminal'}
        </button>
        <span>{name}</span>
        <span>
          Ln {pos[0]}, Col {pos[1]}
        </span>
        <span>{file.endsWith('.rs') ? 'Rust' : 'Text'}</span>
        <span>UTF-8</span>
        <span>WASI</span>
      </div>
    </section>
  )
}
