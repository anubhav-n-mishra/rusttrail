import React, { useRef, useEffect } from 'react'
import { EditorView, keymap, lineNumbers, drawSelection, highlightActiveLine } from '@codemirror/view'
import { Compartment, EditorState } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { syntaxHighlighting, HighlightStyle, bracketMatching, indentUnit } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { rust } from '@codemirror/lang-rust'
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

const access = new Compartment()
const permissions = (locked) => [EditorState.readOnly.of(locked), EditorView.editable.of(!locked)]
export function CodeArea({
  value,
  onEdit,
  onRun,
  onSave,
  resetKey,
  readOnly = false,
  language = true,
  jump,
  onPosition,
}) {
  const host = useRef(),
    view = useRef(),
    callbacks = useRef()
  callbacks.current = { onEdit, onRun, onSave, onPosition }
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          theme,
          language ? rust() : [],
          access.of(permissions(readOnly)),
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
          keymap.of([
            {
              key: 'Mod-Enter',
              run: () => {
                callbacks.current.onRun?.()
                return true
              },
            },
            {
              key: 'Mod-s',
              run: () => {
                callbacks.current.onSave?.()
                return true
              },
            },
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((update) => {
            if (update.selectionSet || update.docChanged) {
              const pos = update.state.selection.main.head
              const row = update.state.doc.lineAt(pos)
              callbacks.current.onPosition?.([row.number, pos - row.from + 1])
            }
            if (update.docChanged) {
              callbacks.current.onEdit(update.state.doc.toString())
            }
          }),
        ],
      }),
    })
    view.current = editor
    return () => {
      editor.destroy()
    }
  }, [resetKey, language])
  useEffect(() => {
    view.current.dispatch({ effects: access.reconfigure(permissions(readOnly)) })
  }, [readOnly])

  useEffect(() => {
    const editor = view.current
    if (!jump) return
    const line = editor.state.doc.line(Math.min(jump.line, editor.state.doc.lines))
    editor.dispatch({ selection: { anchor: line.from, head: line.to }, scrollIntoView: true })
    editor.focus()
  }, [jump])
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

  return (
    <>
      <div ref={host} className="codeHost" />
      {!readOnly && (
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
      )}
    </>
  )
}
