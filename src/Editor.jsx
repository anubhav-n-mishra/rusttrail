import React, { useState, useRef, useEffect } from 'react'
import { EditorView, keymap, lineNumbers, drawSelection, highlightActiveLine } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { syntaxHighlighting, HighlightStyle, bracketMatching, indentUnit } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { rust } from '@codemirror/lang-rust'
import {
  Copy,
  RotateCcw,
  Play,
  Square,
  Download,
  ChevronDown,
  Check,
  Terminal,
  FileCode2,
  ClipboardCheck,
} from 'lucide-react'
import { copy, hasCompiler, saveFile } from './state'
const syntax = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.bool], color: '#ffa978' },
  { tag: [t.string, t.character], color: '#bee298' },
  { tag: [t.number, t.typeName, t.className], color: '#ffd88c' },
  { tag: [t.comment], color: '#a5afa8', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.macroName, t.definition(t.variableName)], color: '#90d8ed' },
])
const theme = EditorView.theme(
  {
    '&': { background: '#202422', color: '#f7f5ef', fontSize: '14px' },
    '.cm-content': { caretColor: '#f8b977', padding: '16px 0', minHeight: '146px' },
    '.cm-line': { padding: '0 12px' },
    '.cm-scroller': {
      fontFamily: 'Consolas, "SFMono-Regular", monospace',
      lineHeight: '1.7',
      overflow: 'auto',
      maxHeight: '60vh',
    },
    '.cm-gutters': { background: '#202422', border: 'none', color: '#84918b', paddingLeft: '7px' },
    '.cm-activeLine': { background: '#ffffff08' },
    '&.cm-focused': { outline: 'none' },
    '.cm-cursor': { borderLeftColor: '#ffae70' },
    '&.cm-focused .cm-selectionBackground,.cm-selectionBackground': { background: '#45534f' },
  },
  { dark: true },
)
async function cargoPackage(project, code) {
  const { zipSync, strToU8 } = await import('fflate')
  const name = project?.name || 'playground'
  saveFile(
    name + '.zip',
    zipSync({
      'src/main.rs': strToU8(code),
      'Cargo.toml': strToU8('[package]\nname = "' + name + '"\nversion = "0.1.0"\nedition = "2024"\n'),
      'README.md': strToU8(
        '# ' +
          (project?.title || 'Playground') +
          '\n\n' +
          (project?.brief || 'RustTrail playground program.') +
          '\n\nRun `cargo run` in this directory. Use `cargo test` for any included tests.\n' +
          (project?.cases
            .map(([i, o]) => '\nInput\n```\n' + i + '\n```\nExpected output\n```\n' + o + '\n```\n')
            .join('') || ''),
      ),
    }),
    'application/zip',
  )
}
export default function Editor({ app, id, starter, initial = '', project, index }) {
  const { s, act, notify, compiler, setCompiler } = app
  const host = useRef(),
    view = useRef(),
    active = useRef(),
    out = useRef()
  const [input, setInput] = useState(s.drafts[id + 'Input'] ?? initial)
  const [showInput, setShow] = useState(!!initial || !!input || !!project)
  const [busy, setBusy] = useState(false),
    [result, setResult] = useState(null)
  const onChange = useRef()
  onChange.current = (key, value) => act((prev) => ({ drafts: { ...prev.drafts, [key]: value } }))
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: s.drafts[id] ?? starter,
        extensions: [
          theme,
          rust(),
          lineNumbers(),
          history(),
          drawSelection(),
          bracketMatching(),
          highlightActiveLine(),
          syntaxHighlighting(syntax),
          indentUnit.of('    '),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            'aria-label': 'Rust source code',
            autocapitalize: 'off',
            autocorrect: 'off',
            spellcheck: 'false',
          }),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChange.current(id, update.state.doc.toString())
              if (!active.current) setResult(null)
            }
          }),
        ],
      }),
    })
    view.current = editor
    return () => {
      editor.destroy()
      stop()
    }
  }, [id])
  const source = () => view.current.state.doc.toString()
  function insert(token) {
    const editor = view.current
    const range = editor.state.selection.main
    editor.dispatch({
      changes: { from: range.from, to: range.to, insert: token },
      selection: { anchor: range.from + token.length },
      scrollIntoView: true,
    })
    editor.focus()
  }
  function stop() {
    const job = active.current
    active.current = null
    job?.runtime?.stop(job.promise)
    if (job) {
      setBusy(false)
      setResult({ text: 'Run stopped.' })
    }
  }
  function reset() {
    if (!confirm('Restore the starting code and input? Your edits here will be replaced.')) return
    view.current.dispatch({ changes: { from: 0, to: source().length, insert: starter } })
    setInput(initial)
    onChange.current(id + 'Input', initial)
    setResult(null)
  }
  async function run(check) {
    if (active.current) return
    const code = source()
    const job = (active.current = {})
    setBusy(true)
    setResult({ text: 'Preparing Rust…' })
    try {
      if (!compiler && !navigator.onLine)
        throw Error('Connect once and run a program to save the Rust compiler for offline use.')
      const path = '/engine/runner.js'
      const { rustRuntime } = await import(/* @vite-ignore */ path)
      if (active.current !== job) return
      job.runtime = rustRuntime
      const cases = check ? project.cases : [[input]]
      const lines = []
      let ok = true
      for (const [stdin, expected] of cases) {
        const prefix = check ? 'Check ' + (lines.length + 1) + ' of ' + cases.length + ' · ' : ''
        const r = await (job.promise = rustRuntime.run(code, {
          stdin,
          onProgress: (p) => {
            if (active.current === job) setResult({ text: prefix + p.message })
          },
        }))
        if (active.current !== job) return
        if (!check || r.failed) {
          setResult({
            fail: r.failed,
            text: (
              [r.stdout, r.stderr, r.hint].filter(Boolean).join('\n') ||
              'Program finished without output.'
            ).slice(0, 50000),
            duration: r.durationMs,
          })
          ok = !r.failed
          break
        }
        const pass = r.stdout.trim() === expected
        if (!pass) ok = false
        lines.push(
          (pass ? '✓' : '✗') +
            ' Case ' +
            (lines.length + 1) +
            (pass
              ? ' passed'
              : '\nInput: ' +
                JSON.stringify(stdin) +
                '\nExpected: ' +
                expected +
                '\nReceived: ' +
                r.stdout.slice(0, 1000)),
        )
      }
      if (active.current !== job) return
      if (check && lines.length === cases.length)
        setResult({ fail: !ok, text: lines.join('\n') + (ok ? '\nAll checks passed!' : '') })
      act(
        (prev) =>
          check && ok && !prev.passed.includes(index) ? { passed: [...prev.passed, index] } : {},
        true,
      )
    } catch (e) {
      if (active.current === job)
        setResult({
          fail: true,
          text: e.message || 'Could not run this program. Check device storage and try again.',
        })
    } finally {
      if (active.current === job) {
        active.current = null
        setBusy(false)
        hasCompiler().then(setCompiler)
        requestAnimationFrame(() => out.current?.scrollIntoView({ block: 'nearest' }))
      }
    }
  }
  return (
    <div className="editor">
      <div className="editorTop">
        <span>
          <FileCode2 size={16} /> main.rs
        </span>
        <button disabled={busy} title="Restore starter" onClick={reset}>
          <RotateCcw />
        </button>
        <button title="Copy code" onClick={() => copy(source(), notify)}>
          <Copy />
        </button>
        <button title="Download Cargo package" onClick={() => cargoPackage(project, source())}>
          <Download />
        </button>
      </div>
      <div ref={host} />
      <div className="symbols" aria-label="Rust symbols">
        {[
          '    ',
          '{',
          '}',
          '(',
          ')',
          ';',
          ':',
          '"',
          '!',
          '&',
          '<',
          '>',
          '=',
          '[',
          ']',
          '|',
          "'",
          '->',
          '=>',
          '?',
          '_',
          '#',
          '*',
        ].map((token) => (
          <button key={token} onPointerDown={(e) => e.preventDefault()} onClick={() => insert(token)}>
            {token.trim() || 'Tab'}
          </button>
        ))}
      </div>
      <div className="tools">
        <button onClick={() => setShow(!showInput)} aria-expanded={showInput}>
          Input <ChevronDown size={15} />
        </button>
        {project && (
          <button disabled={busy} onClick={() => run(true)}>
            <ClipboardCheck /> Check
          </button>
        )}
        {busy ? (
          <button className="run" onClick={stop}>
            <Square size={14} /> Stop
          </button>
        ) : (
          <button className="run" onClick={() => run(false)}>
            <Play size={14} fill="currentColor" /> Run
          </button>
        )}
      </div>
      {showInput && (
        <textarea
          aria-label="Standard input"
          placeholder="Standard input · sent before the program runs"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            onChange.current(id + 'Input', e.target.value)
          }}
        />
      )}
      {result && (
        <div className="output" ref={out}>
          <span>
            <Terminal /> {busy ? 'Running' : result.fail ? 'Check your code' : 'Output'}{' '}
            {result.duration != null && ' · ' + result.duration + ' ms'}
          </span>
          <pre role="status" className={result.fail ? 'failure' : ''}>
            {result.text}
          </pre>
        </div>
      )}
      <div className="engineNote">
        {compiler ? (
          <>
            <Check /> Rust saved for offline use
          </>
        ) : (
          'First run saves up to 74 MB for offline use'
        )}{' '}
        · Experimental rustc 1.99.1
      </div>
    </div>
  )
}
