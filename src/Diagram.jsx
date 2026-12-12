import React from 'react'
const stories = {
  16: ['Call stack', 'sum(0)', 'sum(1)', 'sum(2)', 'sum(3)'],
  18: ['Ownership', 'a', 'b', 'c'],
  19: ['Shared borrow', 'name', '&str', 'show'],
  20: ['Exclusive borrow', 'step', '&mut', 'advance'],
  45: ['Iterator', 'input', 'filter', 'square', 'collect'],
  65: ['Ticket office', '2 seats', 'sell 3', 'check', 'reject'],
  68: ['Approval', 'Draft', 'Review', 'Public'],
  76: ['Sorted pairs', '1', '3', '4', '7', '11'],
  77: ['Stack', '(', '[', ']', ')'],
  80: ['Breadth first search', '0', '1', '2', '3', '4'],
}
export function Diagram({ id, i }) {
  const row = stories[id]
  if (!row) return null
  const [title, ...labels] = row
  const pos = (j) => 15 + ((j + 0.5) * 330) / labels.length
  let points = labels.map((_, j) => [pos(j), 59])
  let active = [i],
    links = labels.slice(1).map((_, j) => [j, j + 1])
  let pulse = i
  if (id === 16) {
    points = labels.map((_, j) => [180, 25 + j * 30])
    links = []
    active = labels.flatMap((_, j) => (j >= Math.abs(3 - i) ? [j] : []))
  }
  if (id === 18) {
    labels.push('map', 'map')
    points = [
      [65, 30],
      [175, 30],
      [285, 30],
      [115, 107],
      [270, 107],
    ]
    links =
      i === 0
        ? [[0, 3]]
        : i === 1
          ? [[1, 3]]
          : [
              [1, 3],
              [2, 4],
            ]
    active = links.flat()
    if (i < 2) labels[4] = ''
    if (i > 0) labels[0] = 'moved'
  }
  if (id === 19 || id === 20) {
    active = i === 0 || i === (id === 19 ? 2 : 3) ? [0] : [1, 2]
    if (active.length === 1) links = []
  }
  if (id === 45) {
    active = i % 2 ? [0, 1, 2, 3] : [0, 1]
    labels[0] = String(i + 1)
    labels[3] = i % 2 ? String((i + 1) ** 2) : 'skip'
  }
  if (id === 68) active = [Math.max(0, i - 1)]
  if (id === 76)
    active = [
      [0, 4],
      [0, 3],
      [1, 3],
    ][i]
  if (id === 77) {
    active = [i]
    links = []
  }
  if (id === 80) {
    points = [
      [42, 68],
      [139, 29],
      [139, 104],
      [233, 66],
      [318, 66],
    ]
    links = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ]
    active = [[0], [1, 2], [2, 3], [3], []][i]
    pulse = i - 1
  }
  const wide = id === 16 ? 56 : labels.length === 5 && id !== 18 ? 22 : 34
  return (
    <svg
      className="diagram"
      viewBox="0 0 360 135"
      role="img"
      aria-label={title + ' · ' + active.map((j) => labels[j]).join(', ')}
    >
      {links.map(([from, to]) => (
        <g key={from + '-' + to}>
          <line
            x1={points[from][0]}
            y1={points[from][1]}
            x2={points[to][0]}
            y2={points[to][1]}
            stroke="currentColor"
            opacity=".3"
          />
          {!matchMedia('(prefers-reduced-motion: reduce)').matches && active.includes(to) && (
            <circle key={i} r="4" fill="var(--orange)">
              <animateMotion
                dur="1.25s"
                repeatCount="2"
                path={'M' + points[from].join(' ') + ' L' + points[to].join(' ')}
              />
            </circle>
          )}
        </g>
      ))}
      {points.map(
        ([x, y], j) =>
          labels[j] && (
            <g
              key={j}
              className={active.includes(j) ? 'lit' : ''}
              style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}
            >
              <rect x={-wide} y={-14} width={wide * 2} height="28" rx={id === 80 ? 14 : 6} />
              <text textAnchor="middle" y="5">
                {labels[j]}
              </text>
            </g>
          ),
      )}
      {id === 76 &&
        active.map((j, k) => (
          <text key={k} x={points[j][0]} y="99" textAnchor="middle">
            {k ? 'right' : 'left'}
          </text>
        ))}
      {id === 80 && pulse >= 0 && (
        <text x="180" y="130" textAnchor="middle">
          Visited {pulse} · 4 unreachable
        </text>
      )}
    </svg>
  )
}
