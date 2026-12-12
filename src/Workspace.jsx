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
cargo run      alias for run, use -- before arguments
export         download Cargo ZIP
clear          clear terminal
help           show commands

Live mode sends each reply to stdin. EOF ends the stream.
Input mode feeds saved text before running. Live sessions last up to 10 minutes.
Only built-in commands and standard-library Rust work here. No OS shell, device disk, native threads, external crates or sockets.`
export default function Workspace({ app }) {
  const { s, act, notify, compiler, setCompiler, open } = app
  const workspace = s.workspace ?? initialWorkspace(s)
  const { projects, active: name } = workspace
  const current = projects[name],
    { files, active: file } = current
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
  function fileAction(action, value) {
    const next = value.trim()
    if (action === 'New project') {
      if (!validProject(next))
        return 'Start with a letter and use up to 40 letters, numbers, hyphens or underscores.'
      if (Object.hasOwn(projects, next)) return 'That project already exists.'
      update({
        active: next,
        projects: { ...projects, [next]: project({ 'main.rs': 'fn main() {\n    \n}\n' }) },
      })
      setLog('Created ' + next + '.\n')
    } else {
      if (!validFile(next))
        return 'Use a relative path like math.rs or data/names.txt. Types: rs, txt, md, csv, json.'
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
  async function run(args = []) {
    if (active.current) return
    const live = mode === 'Live'
    const task = (active.current = { channel: live ? new SharedArrayBuffer(16388) : null })
    setRunning(true)
    enlarge(false)
    setLine('')
    setStatus('Preparing…')
    setLog('$ cargo run ' + args.join(' ') + '\n')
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
        stdin: { channel: task.channel, text: current.input, args },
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
      if (result.failed)
        logText('\n' + (explanation(result.stderr) || 'Check the diagnostic above.') + '\n')
      setStatus(result.failed ? 'Failed' : 'Exited · ' + result.durationMs + ' ms')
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
  function command(e) {
    e.preventDefault()
    if (running) {
      send()
      return
    }
    if (!line.trim()) return
    const [op, ...args] = line.trim().split(/\s+/)
    remember([...history.slice(-29), line])
    historyPos.current = 0
    const arg = args[0]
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
      case 'cargo':
        if (arg === 'run') run(args.slice(args[1] === '--' ? 2 : 1))
        else error = 'Only cargo run is supported here.'
        break
      case 'save':
        save()
        break
      case 'export':
        cargoZip(name, files)
        break
      case 'ls':
        logText(Object.keys(files).join('\n') + '\n')
        break
      case 'new':
        error = fileAction('New project', arg ?? '')
        break
      case 'use':
        error = switchTo(arg)
        break
      case 'touch':
        error = fileAction('New file', arg ?? '')
        break
      case 'open':
      case 'cat':
        if (!Object.hasOwn(files, arg)) error = 'Unknown file.'
        else if (op === 'open') change({ active: arg })
        else logText(files[arg] + '\n')
        break
      default:
        error = 'Unknown command. Type help.'
    }
    if (error) logText(error + '\n')
  }
  const options = (
    <div className="fileMenu">
      <div className="between">
        <small>Files · src/</small>
        <button title="New file" disabled={running} onClick={() => ask('New file')}>
          <FilePlus2 />
        </button>
      </div>
      {Object.keys(files).map((f) => (
        <button
          key={f}
          disabled={running}
          className={f === file ? 'selected' : ''}
          onClick={() => {
            change({ active: f })
            showDrawer(false)
          }}
        >
          <FileCode2 />
          {f}
        </button>
      ))}
      <p>
        For math.rs, add <code>mod math;</code> in main.rs. Use <code>include_str!</code> for text files.
      </p>
    </div>
  )
  return (
    <section className="studio">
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
        <button title="Download Cargo package" onClick={() => cargoZip(name, files)}>
          <Download />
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
      <div className={'ide panel ' + (large ? 'bigTerm' : '')}>
        <div className={'explorer ' + (drawer ? 'opened' : '')}>{options}</div>
        <div className="desk">
          <div className="editor">
            <div className="editorTop">
              <button className="mobileFiles" title="Toggle files" onClick={() => showDrawer(!drawer)}>
                <PanelLeft />
              </button>
              <span>{file}</span>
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
              value={files[file]}
              language={file.endsWith('.rs')}
              resetKey={name + '/' + file}
              onEdit={(body) => change({ files: { ...files, [file]: body } })}
              onSave={save}
              onRun={() => run()}
            />
          </div>
          <div className="console">
            <div className="consoleHead">
              <Terminal />
              <strong>Terminal</strong>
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
              <button title="Resize terminal" onClick={() => enlarge(!large)}>
                {large ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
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
                disabled={running && mode !== 'Live'}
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
              {running && mode === 'Live' && (
                <button type="button" onClick={() => send(true)}>
                  EOF
                </button>
              )}
              <button disabled={running && mode !== 'Live'} title="Send">
                <Send />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
