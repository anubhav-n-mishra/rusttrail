import React, { useState, useRef, useEffect } from 'react'
import {
  Copy,
  RotateCcw,
  Download,
  Play,
  Square,
  Check,
  LockKeyhole,
  FileCode2,
  Terminal,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { openWorkspace } from './projectFiles'
import { CodeArea } from './CodeArea'
import { runtime, cargoZip, explanation } from './runner'
import { copy, date, hasCompiler } from './state'
const normalize = (s) => s.replaceAll('\r\n', '\n').trimEnd()
export default function Lab({ app, id, starter, initial = '', project, index }) {
  const { s, act, notify, compiler, setCompiler } = app
  const code = s.drafts[id] ?? starter
  const input = s.drafts[id + 'Input'] ?? initial
  const [mode, show] = useState(initial && !project ? 'input' : project ? 'examples' : '')
  const [results, setResults] = useState([])
  const [selected, select] = useState(0)
  const [status, setStatus] = useState('')
  const [detail, setDetail] = useState(null)
  const [busy, setBusy] = useState(false)
  const [revision, reset] = useState(0)
  const job = useRef(),
    output = useRef()
  useEffect(() => {
    if (!busy && mode === 'results' && status) output.current?.scrollIntoView({ block: 'nearest' })
  }, [busy])
  const update = (key, v) => {
    act((prev) => ({ drafts: { ...prev.drafts, [key]: v } }))
    clear()
  }
  function clear() {
    setResults([])
    setDetail(null)
    setStatus('')
    if (mode === 'results') show(project ? 'examples' : '')
  }
  function restore() {
    if (!confirm('Restore the starter and original input? Your edits here will be replaced.')) return
    update(id, starter)
    update(id + 'Input', initial)
    reset(revision + 1)
  }
  function cancel() {
    const current = job.current
    job.current = null
    current?.engine?.stop(current.promise)
    setBusy(false)
    setStatus('Stopped')
  }
  useEffect(() => () => cancel(), [])
  async function run(action = 'run') {
    if (job.current) return
    const request = (job.current = {})
    const custom = action === 'run'
    const submit = action === 'submit'
    const visible = project?.cases.length ?? 0
    const cases = custom ? [[input]] : submit ? [...project.cases, ...project.hidden] : project.cases
    const rows = []
    show('results')
    setResults([])
    select(0)
    setDetail(null)
    setBusy(true)
    setStatus('Preparing Rust…')
    try {
      const engine = await runtime()
      if (job.current !== request) return
      request.engine = engine
      for (const [stdin, want] of cases) {
        const n = rows.length
        const hidden = !custom && n >= visible
        const prefix = custom
          ? ''
          : (hidden ? 'Hidden ' : 'Example ') + (hidden ? n - visible + 1 : n + 1) + ' · '
        const r = await (request.promise = engine.run(code, {
          stdin,
          onProgress: (p) => {
            if (job.current === request) setStatus(prefix + p.message)
          },
        }))
        if (job.current !== request) return
        if (custom || (r.failed && !hidden)) {
          const info = { error: r.failed, out: r.stdout, diag: r.stderr, tip: explanation(r.stderr) }
          setDetail(info)
          if (custom || (!rows.length && r.failed)) {
            setStatus((r.failed ? 'Execution failed' : 'Finished') + ' · ' + r.durationMs + ' ms')
            break
          }
        }
        const pass = !r.failed && normalize(r.stdout) === normalize(want)
        rows.push(
          hidden
            ? { hidden: true, pass }
            : { pass, stdin, want, got: r.stdout.slice(0, 5000), error: r.failed ? r.stderr : '' },
        )
        setResults([...rows])
        if (!pass && rows.findIndex((r) => !r.pass) === n) select(n)
        if (r.failed) break
      }
      if (job.current !== request) return
      const number = rows.filter((r) => r.pass).length
      const ok = number === cases.length
      const verdict =
        (ok ? (submit ? 'Accepted' : 'Examples passed') : 'Needs work') +
        ' · ' +
        number +
        '/' +
        cases.length
      if (!custom && rows.length) setStatus(verdict)
      act(
        (prev) =>
          submit
            ? {
                attempts: {
                  ...prev.attempts,
                  [index]: {
                    date: date(),
                    status: rows.length ? verdict : 'Execution failed',
                    count: (prev.attempts[index]?.count || 0) + 1,
                  },
                },
                passed: ok && !prev.passed.includes(index) ? [...prev.passed, index] : prev.passed,
              }
            : {},
        true,
      )
    } catch (e) {
      if (job.current === request)
        setStatus(e.message || 'Could not start the compiler. Check storage in Settings.')
    } finally {
      if (job.current === request) {
        job.current = null
        setBusy(false)
        hasCompiler().then(setCompiler)
      }
    }
  }
  const row = results[selected]
  return (
    <div className={'lab ' + (project ? 'judge' : '')}>
      <div className="editor">
        <div className="editorTop">
          <span>
            <FileCode2 /> main.rs
          </span>
          <button title="Open a copy in Playground" onClick={() => openWorkspace(app, id, code, input)}>
            <Terminal /> <span className="hideSmall">Playground</span>
          </button>
          <button title="Restore starter" disabled={busy} onClick={restore}>
            <RotateCcw />
          </button>
          <button title="Copy code" onClick={() => copy(code, notify)}>
            <Copy />
          </button>
          <button
            title="Download Cargo package"
            onClick={() => cargoZip(project?.name || 'playground', { 'main.rs': code }, project?.brief)}
          >
            <Download />
          </button>
        </div>
        <CodeArea
          value={code}
          onEdit={(v) => update(id, v)}
          resetKey={revision}
          readOnly={busy}
          onRun={() => run()}
        />
        <div className="tools">
          <button onClick={() => show(mode === 'input' ? '' : 'input')} disabled={busy}>
            <Terminal />
            {project ? 'Custom' : 'Input'}
          </button>
          {busy ? (
            <button className="run" onClick={cancel}>
              <Square />
              Stop
            </button>
          ) : (
            <>
              {project && <button onClick={() => run('test')}>Test</button>}
              <button className={project ? '' : 'run'} onClick={() => run()}>
                <Play />
                Run
              </button>
              {project && (
                <button className="run" onClick={() => run('submit')}>
                  Submit
                </button>
              )}
            </>
          )}
        </div>
        {mode === 'input' && (
          <textarea
            aria-label="Standard input"
            value={input}
            placeholder="Type stdin before pressing Run"
            onChange={(e) => update(id + 'Input', e.target.value)}
          />
        )}
        {project && (
          <div className="cases">
            <div className="caseBar">
              <button
                className={mode === 'examples' ? 'active' : ''}
                onClick={() => {
                  show('examples')
                  select(0)
                }}
              >
                Examples
              </button>
              <button className={mode === 'results' ? 'active' : ''} onClick={() => show('results')}>
                Results
              </button>
              <span>
                <LockKeyhole /> {project.hidden.length} hidden
              </span>
            </div>
            {mode === 'examples' && (
              <>
                <div className="caseBar">
                  {project.cases.map((_, i) => (
                    <button className={selected === i ? 'active' : ''} key={i} onClick={() => select(i)}>
                      Case {i + 1}
                    </button>
                  ))}
                </div>
                <div className="caseData">
                  <Output title="Input" data={project.cases[selected]?.[0] ?? project.cases[0][0]} />
                  <Output title="Expected" data={project.cases[selected]?.[1] ?? project.cases[0][1]} />
                </div>
                <button
                  disabled={busy}
                  onClick={() => {
                    update(id + 'Input', project.cases[selected]?.[0] ?? project.cases[0][0])
                    show('input')
                  }}
                >
                  Use as custom input
                </button>
              </>
            )}
          </div>
        )}
        {mode === 'results' && (
          <div className="output" ref={output}>
            <span role="status">
              {status || 'Run your input, Test examples, or Submit for all checks.'}
            </span>
            {rowsDisplay()}
            {detail && (
              <>
                <pre className={detail.error ? 'failure' : ''}>
                  {(detail.out || (!detail.diag ? 'No output.' : '')).slice(0, 50000)}
                </pre>
                {detail.diag && (
                  <pre className={detail.error ? 'failure' : ''}>{detail.diag.slice(0, 10000)}</pre>
                )}
                {detail.tip && <p>{detail.tip}</p>}
              </>
            )}
          </div>
        )}
        <div className="engineNote">
          {compiler ? (
            <>
              <Check /> Rust saved for offline use
            </>
          ) : (
            'First run saves up to 74 MB'
          )}{' '}
          · rustc 1.99.1
        </div>
      </div>
    </div>
  )
  function rowsDisplay() {
    if (!results.length) return null
    return (
      <>
        <div className="caseBar">
          {results.map((r, i) => (
            <button
              className={(selected === i ? 'active ' : '') + (r.pass ? 'good' : 'bad')}
              key={i}
              onClick={() => select(i)}
              aria-label={
                (r.hidden ? 'Hidden ' : 'Case ') +
                (r.hidden ? i - project.cases.length + 1 : i + 1) +
                (r.pass ? ' passed' : ' failed')
              }
            >
              {r.pass ? <CheckCircle2 /> : <XCircle />}
              {r.hidden ? 'H' + (i - project.cases.length + 1) : i + 1}
            </button>
          ))}
        </div>
        {row?.hidden ? (
          <p>
            {row.pass
              ? 'Hidden test passed.'
              : 'Hidden test failed. Recheck boundaries and the required output format.'}
          </p>
        ) : (
          row && (
            <div className="caseData">
              <Output title="Input" data={row.stdin} />
              <Output title="Expected" data={row.want} />
              <Output title="Your output" data={row.got} />
            </div>
          )
        )}
      </>
    )
  }
}
function Output({ title, data }) {
  return (
    <div>
      <label>{title}</label>
      <pre>{data === '' ? '(empty)' : data}</pre>
    </div>
  )
}
