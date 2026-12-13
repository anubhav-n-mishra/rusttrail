import React, { useState, lazy, Suspense, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Sparkles,
  NotebookPen,
  Lightbulb,
  Eye,
  BookOpen,
  CheckCircle2,
  Terminal,
  Copy,
} from 'lucide-react'
import { modules, path, order, webModuleIds } from './course'
import { projects } from './projects'
import { guidance } from './guidance'
import outputs from './outputs.json'
import { openings } from './lessonOpenings'
import Walkthrough from './Walkthrough'
import { Tabs } from './Practice'
import { copy, toggle } from './state'
const Lab = lazy(() => import('./Lab'))
const WebLab = lazy(() => import('./WebLab'))
function Drill({ app, l, guide }) {
  const [answer, type] = useState(''),
    [message, say] = useState(''),
    [help, hint] = useState(false)
  const solved = app.s.drills.includes(l.id)
  const line = l.code.split('\n').find((line) => line.includes(guide.token))
  function check(e) {
    e.preventDefault()
    if (answer.trim() === guide.token) {
      if (!solved) app.act((prev) => ({ drills: [...prev.drills, l.id] }), true)
      say('Exactly. Now try changing the surrounding code in the lab.')
    } else say('Try once more. Look at the example and check the punctuation and case.')
  }
  return (
    <section className="drill">
      <h3>Fill in the missing code {solved && <CheckCircle2 />}</h3>
      <p>Rebuild this line from the example.</p>
      <pre>{line.trim().replace(guide.token, '____')}</pre>
      <form onSubmit={check}>
        <input
          value={answer}
          aria-label="Missing code"
          placeholder="Missing code"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          onChange={(e) => {
            type(e.target.value)
            say('')
          }}
        />
        <button className="secondary">Check</button>
      </form>
      {message && <p role="status">{message}</p>}
      <button className="textlink" onClick={() => hint(!help)}>
        <Lightbulb />
        {help ? 'Hide hint' : 'Get a hint'}
      </button>
      {help && (
        <p>
          {guide.token.length} characters starting with <code>{guide.token[0]}</code>. Look for the same
          line in the example.
        </p>
      )}
    </section>
  )
}
function Trace({ l, guide }) {
  const expected = l.output ?? outputs[l.id]
  const [reveal, show] = useState(false),
    [guess, type] = useState('')
  return (
    <div className="trace">
      <h3>What will it print?</h3>
      <p>
        Follow the example one line at a time. Write what you expect on standard output, then compare.
      </p>
      {l.stdin && <pre>Input{'\n' + l.stdin}</pre>}
      <textarea
        aria-label="Predict the output"
        value={guess}
        onChange={(e) => {
          type(e.target.value)
          show(false)
        }}
        placeholder="Your prediction (optional)"
      />
      <button className="secondary" onClick={() => show(!reveal)}>
        <Eye />
        {reveal ? 'Hide output' : 'Reveal output'}
      </button>
      {reveal && (
        <div className="reveal">
          <strong>
            {!guess
              ? 'Original output'
              : guess.trim() === expected.trim()
                ? 'You predicted it exactly!'
                : 'Compare the first line that differs.'}
          </strong>
          <pre>{expected || '(no standard output)'}</pre>
          <p>{guide.explain}</p>
        </div>
      )}
    </div>
  )
}
export default function Lesson({ app, l, Save, Quiz, Rich, promptFor }) {
  const { s, act, notify } = app
  const group = modules[l.group],
    position = order.indexOf(l),
    next = order[position + 1],
    previous = order[position - 1]
  const [tab, set] = useState(0)
  const guide = l.guide ?? guidance[l.id]
  const opening = openings[l.id]
  const done = s.done.includes(l.id)
  const [tools, choose] = useState('')
  const tabs = ['Learn', 'Predict', 'Code', 'Quiz']
  const related = projects.map((p, i) => ({ ...p, i })).filter((p) => p.after === l.group)
  const step = (i) => {
    choose('')
    set(i)
    window.scrollTo(0, 0)
  }
  function finish() {
    if (!done) act({ done: [...s.done, l.id] }, true)
    location.hash = next ? 'lesson/' + next.id : 'project/18'
  }
  return (
    <section className="study">
      <div className="between crumbs">
        <a href="#learn">
          <ArrowLeft />
          Learning path
        </a>
        <div className="actions">
          <button
            className={tools === 'notes' ? 'active' : ''}
            title="My notes"
            onClick={() => choose(tools === 'notes' ? '' : 'notes')}
          >
            <NotebookPen />
            <span>My notes</span>
          </button>
          <button
            className={tools === 'ai' ? 'active' : ''}
            title="AI tutor prompt"
            onClick={() => choose(tools === 'ai' ? '' : 'ai')}
          >
            <Sparkles />
            <span>AI tutor prompt</span>
          </button>
          <Save app={app} l={l} />
        </div>
      </div>
      {tools && (
        <div className="panel block resource">
          {tools === 'ai' ? (
            <>
              <h3>AI tutor prompt</h3>
              <p className="prewrap">{promptFor(l)}</p>
              <button className="secondary" onClick={() => copy(promptFor(l), notify)}>
                <Copy /> Copy prompt
              </button>
            </>
          ) : (
            <>
              <h3>My notes</h3>
              <textarea
                aria-label="Lesson notes"
                placeholder="In my own words…"
                value={s.notes[l.id] || ''}
                onChange={(e) => act({ notes: { ...s.notes, [l.id]: e.target.value } })}
              />
            </>
          )}
        </div>
      )}
      <small>
        Module {path.indexOf(group) + 1} · {group.title} · {l.min} min
      </small>
      <h1>{l.title}</h1>
      <div className="between trailHead">
        <Tabs names={tabs} tab={tab} set={step} />
        <button className="subtle" title="Syntax guide" onClick={() => app.open('Syntax guide')}>
          <BookOpen />
          <span>Syntax guide</span>
        </button>
      </div>
      <div className={'studyGrid part' + tab}>
        <div className="studyText panel">
          {tab === 0 ? (
            <>
              <h2>{opening ? guide.title : 'Start here'}</h2>
              <div className="prose">
                {opening ? (
                  <>
                    <Rich value={opening} />
                    <details className="related">
                      <summary>Read the language rules and details</summary>
                      <Rich value={l.body} />
                    </details>
                  </>
                ) : (
                  <Rich value={l.body} />
                )}
              </div>
              {l.native && (
                <div className="example nativeExample">
                  <div className="between">
                    <strong>Try it locally</strong>
                    <button title="Copy local example" onClick={() => copy(l.native, notify)}>
                      <Copy />
                    </button>
                  </div>
                  <pre>{l.native}</pre>
                </div>
              )}
            </>
          ) : tab === 1 ? (
            <Trace l={l} guide={guide} />
          ) : tab === 2 ? (
            <>
              <h2>Make it yours</h2>
              <p>{l.task}</p>
              <Drill app={app} l={l} guide={guide} />
            </>
          ) : (
            <>
              <h2>Check your understanding</h2>
              <Quiz app={app} start={l.id} />
              {related.length > 0 && (
                <details className="related">
                  <summary>Practice this module</summary>
                  {related.map((p) => (
                    <a key={p.i} href={'#project/' + p.i}>
                      {p.title}
                      <ArrowRight />
                    </a>
                  ))}
                </details>
              )}
            </>
          )}
        </div>
        <div className="examplePane">
          {tab !== 2 && (
            <div className="example">
              <div className="between">
                <strong>
                  <Terminal /> Worked example
                </strong>
                <button title="Copy example" onClick={() => copy(l.code, notify)}>
                  <Copy />
                </button>
              </div>
              <pre>{l.code}</pre>
              <button onClick={() => step(2)}>
                Edit & run <ArrowRight />
              </button>
            </div>
          )}
          {tab === 0 && <Walkthrough l={l} guide={guide} />}
          {tab === 2 && (
            <Suspense fallback={<pre>{l.code}</pre>}>
              <Lab app={app} id={'lesson' + l.id} starter={l.code} initial={l.stdin} />
            </Suspense>
          )}
        </div>
      </div>
      {tab === 0 && webModuleIds.has(l.group) && (
        <Suspense fallback={<p>Opening reading list…</p>}>
          <WebLab app={app} />
        </Suspense>
      )}
      <div className="between lessonFoot">
        {tab > 0 ? (
          <button onClick={() => step(tab - 1)}>
            <ChevronLeft />
            Back
          </button>
        ) : previous ? (
          <a href={'#lesson/' + previous.id}>
            <ChevronLeft />
            Previous
          </a>
        ) : (
          <span>1 of 4</span>
        )}
        <button className="subtle" onClick={() => act({ done: toggle(s.done, l.id) }, true)}>
          {done ? (
            <>
              <Check />
              Completed
            </>
          ) : (
            'Mark complete'
          )}
        </button>
        {tab === 3 ? (
          <button className="primary" onClick={finish}>
            {!next ? 'Final project' : done ? 'Next lesson' : 'Complete & continue'}
            <ArrowRight />
          </button>
        ) : (
          <button className="primary" onClick={() => step(tab + 1)}>
            {['Predict output', 'Try it', 'Quick quiz'][tab]}
            <ArrowRight />
          </button>
        )}
      </div>
    </section>
  )
}
