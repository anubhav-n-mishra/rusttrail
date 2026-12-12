import React, { useState, lazy, Suspense } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Circle,
  Search,
  Lightbulb,
} from 'lucide-react'
import { projects } from './projects'
import { modules, path, lessons } from './course'
import { copy } from './state'
const Lab = lazy(() => import('./Lab'))
export function Tabs({ names, tab, set }) {
  return (
    <div className="tabs">
      {names.map((n, i) => (
        <button key={n} aria-pressed={tab === i} onClick={() => set(i)}>
          {n}
        </button>
      ))}
    </div>
  )
}
export function Practice({ app, Quiz }) {
  const { s } = app
  const [tab, set] = useState(0),
    [q, query] = useState(''),
    [level, filter] = useState('All levels'),
    [topic, choose] = useState('all'),
    [p, page] = useState(0)
  const subset = projects
    .map((item, i) => ({ ...item, i }))
    .filter(
      (item) =>
        (level === 'All levels' || item.level === level) &&
        (!tab ||
          (tab === 1 && !s.passed.includes(item.i)) ||
          (tab === 2 && s.passed.includes(item.i))) &&
        (item.title + ' ' + item.topic).toLowerCase().includes(q.toLowerCase().trim()),
    )
  const pool =
    topic === 'all'
      ? lessons
      : topic === 'review'
        ? lessons.filter((l) => s.answers[l.id]?.misses)
        : modules[+topic].items
  return (
    <section className="practicePage">
      <div className="between">
        <h1>Practice</h1>
        <span className="counter">
          {s.passed.length} / {projects.length} solved
        </span>
      </div>
      <Tabs
        names={['Problems', 'Unsolved', 'Solved', 'Quizzes']}
        tab={tab}
        set={(i) => {
          set(i)
          page(0)
        }}
      />
      {tab < 3 ? (
        <div className="panel bank">
          <div className="filters">
            <label>
              <Search />
              <input
                aria-label="Search problems"
                placeholder="Search title or topic"
                value={q}
                onChange={(e) => {
                  query(e.target.value)
                  page(0)
                }}
              />
            </label>
            <select
              value={level}
              aria-label="Difficulty"
              onChange={(e) => {
                filter(e.target.value)
                page(0)
              }}
            >
              {['All levels', 'Easy', 'Medium', 'Hard'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          {subset.slice(p * 6, p * 6 + 6).map(({ title, i, topic, level }) => (
            <a className="problem" key={i} href={'#project/' + i}>
              {s.passed.includes(i) ? <CheckCircle2 className="solved" /> : <Circle />}
              <div>
                <strong>{title}</strong>
                <span>
                  {topic}
                  {s.attempts[i]
                    ? ' · ' + s.attempts[i].status
                    : s.drafts['project' + i] !== undefined
                      ? ' · In progress'
                      : ''}
                </span>
              </div>
              <span className={'difficulty ' + level}>{level}</span>
              <ChevronRight />
            </a>
          ))}
          {!subset.length && <p>No matching problems. Try a different tab or filter.</p>}
          {subset.length > 6 && (
            <div className="between pagination">
              <button disabled={!p} onClick={() => page(p - 1)}>
                <ArrowLeft />
                Previous
              </button>
              {p + 1} / {Math.ceil(subset.length / 6)}
              <button disabled={(p + 1) * 6 >= subset.length} onClick={() => page(p + 1)}>
                Next
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
      ) : (
        <section className="panel block">
          <div className="between">
            <h3>Quick quiz</h3>
            <select value={topic} aria-label="Quiz topic" onChange={(e) => choose(e.target.value)}>
              <option value="all">All topics</option>
              <option value="review">Past mistakes</option>
              {path.map((m) => (
                <option value={m.id} key={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>
          {pool.length ? (
            <Quiz
              key={topic}
              app={app}
              start={(pool.find((l) => s.answers[l.id]?.pick !== l.right) || pool[0]).id}
              pool={pool}
              mini
            />
          ) : (
            <p>No missed questions yet. Try a module.</p>
          )}
        </section>
      )}
    </section>
  )
}
export function Project({ app, index }) {
  const [tab, set] = useState(0),
    [mobile, panel] = useState(0)
  const p = projects[index],
    last = app.s.attempts[index]
  return (
    <section className="projectPage">
      <div className="between">
        <a href="#practice">
          <ArrowLeft /> Problems
        </a>
        <span className={'difficulty ' + p.level}>
          {p.level} · {p.topic}
        </span>
      </div>
      <div className="mobileSwitch">
        <Tabs names={['Problem', 'Editor & tests']} tab={mobile} set={panel} />
      </div>
      <div className={'problemGrid mobile' + mobile}>
        <div className="panel brief">
          <h2>{p.title}</h2>
          <Tabs names={['Task', 'Hints', 'Solution']} tab={tab} set={set} />
          {tab === 0 ? (
            <>
              <p>{p.brief}</p>
              <h3>Example</h3>
              <div className="caseData">
                <div>
                  Input<pre>{p.cases[0][0]}</pre>
                </div>
                <div>
                  Output<pre>{p.cases[0][1]}</pre>
                </div>
              </div>
              <p>
                <b>Run</b> uses custom input. <b>Test</b> compares the examples. <b>Submit</b> checks
                those plus {p.hidden.length} hidden cases. Output must match exactly except for trailing
                whitespace at the end.
              </p>
              {last && (
                <p>
                  Last submission · {last.date}
                  <br />
                  {last.status} · {last.count} submitted
                </p>
              )}
              <button className="primary mobileSwitch" onClick={() => panel(1)}>
                Start coding <ArrowRight />
              </button>
            </>
          ) : tab === 1 ? (
            <>
              <h3>
                <Lightbulb /> Think it through
              </h3>
              <p>{p.hint}</p>
              <p>
                Trace the smallest valid input on paper. Which branch should run? Check the first and
                last possible values before submitting.
              </p>
              <a className="textlink" href={'#lesson/' + modules[p.after].items[0].id}>
                Study {modules[p.after].title}
                <ArrowRight />
              </a>
            </>
          ) : (
            <>
              <p>
                Compare your implementation after a first attempt. Which edge cases does this one handle?
              </p>
              <pre>{p.solution}</pre>
              <button className="secondary" onClick={() => copy(p.solution, app.notify)}>
                Copy solution
              </button>
            </>
          )}
        </div>
        <Suspense fallback={<p>Loading editor…</p>}>
          <Lab
            app={app}
            id={'project' + index}
            initial={p.cases[0][0]}
            project={p}
            index={index}
            starter={p.starter}
          />
        </Suspense>
      </div>
    </section>
  )
}
