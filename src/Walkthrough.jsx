import React, { useState, useEffect } from 'react'
import { Diagram } from './Diagram'
import { Lightbulb, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'

// These traces describe the lesson's starter, independently of the learner's draft.
// Each frame pairs the instruction with the state immediately after it.
const frames = {
  0: [
    [
      'fn main()',
      'Output=empty',
      'The compiler has already checked the file. Now execution enters the function. The header itself prints nothing.',
    ],
    [
      'println!("Starting the trail");',
      'Line 1=Starting the trail',
      'The first instruction writes a sentence and advances to a new line. The quotes stay in your source.',
    ],
    [
      'println!("One step at a time");',
      'Line 1=Starting the trail|Line 2=One step at a time',
      'The next instruction adds a line. It does not replace the first.',
    ],
    [
      '}',
      'Lines printed=2|State=finished',
      'The closing brace ends main. Reverse the two instructions in Code to see the opposite order.',
    ],
  ],
  1: [
    [
      'fn main() {',
      'Location=main|Output=empty',
      'Execution starts just inside the opening brace. The empty parentheses mean no parameters.',
    ],
    [
      'println!("Hello, world!");',
      'Line 1=Hello, world!',
      'Read the characters inside the quotes. The exclamation mark after println invokes the macro. The exclamation mark inside the quotes is data.',
    ],
    [
      '}',
      'New line=yes|State=finished',
      'The macro added a newline. Try replacing println! with print! and printing one more message.',
    ],
  ],
  5: [
    ['let mut miles = 2;', 'miles=2', 'The binding may be updated. Nothing has been printed yet.'],
    [
      'miles += 1;',
      'old value=2|add=1|miles=3',
      'Read the old number, add one and store the new number in the same place.',
    ],
    [
      'println!("{miles}");',
      'miles=3|Output=3',
      'Formatting reads the current number. It does not change it.',
    ],
  ],
  6: [
    ['let name = "fern";', 'outer name=fern', 'The original binding refers to text.'],
    [
      'let name = name.len();',
      'outer name=hidden|inner name=4',
      'The right side sees the original name. The new binding is a number with the same spelling.',
    ],
    [
      '}',
      'outer name=fern|inner name=gone',
      'The inner binding has left scope. No conversion back to text happened.',
    ],
  ],
  14: [
    ['let mut total = 0;', 'total=0', 'Start with the additive identity.'],
    ...[1, 3, 6, 10].map((v, i) => [
      'total += n;',
      'n=' + (i + 1) + '|total=' + v,
      'Add ' + (i + 1) + ' to the previous total. The inclusive range ends at four.',
    ]),
    ...[9, 8, 7].map((v) => [
      'total -= 1;',
      'total=' + v,
      v === 7
        ? 'Seven is no longer greater than seven, so the next condition ends the loop.'
        : 'The total still exceeds seven. Run another pass.',
    ]),
  ],
  16: [
    ['sum(3)', 'waiting=3 + ?', 'Keep this call on the stack until sum(2) returns.'],
    ['sum(2)', 'waiting=3 + 2 + ?', 'The next call needs sum(1).'],
    ['sum(1)', 'waiting=3 + 2 + 1 + ?', 'One more call will reach the base case.'],
    ['sum(0)', 'result=0', 'Zero returns immediately.'],
    ['1 + sum(0)', 'result=1', 'The innermost addition finishes.'],
    ['2 + sum(1)', 'result=3', 'The previous call can now finish.'],
    ['3 + sum(2)', 'result=6', 'All calls have returned, so the print can run.'],
  ],
  18: [
    ['let a = String::from("map");', 'a=buffer A|A=map', 'One String owns one heap allocation.'],
    ['let b = a;', 'a=moved|b=buffer A', 'Ownership transfers to b. There is still only one buffer.'],
    [
      'let c = b.clone();',
      'a=moved|b=buffer A|c=buffer B',
      'Two independent buffers now hold the same bytes. Changing one would leave the other alone.',
    ],
    ['let x = 4; let y = x;', 'x=4|y=4', 'The integer implements Copy. Both bindings stay usable.'],
  ],
  19: [
    [
      'let name = String::from("brook");',
      'owner=name|shared readers=0',
      'The String owns the UTF-8 buffer.',
    ],
    [
      'show(&name);',
      'owner=name|shared readers=1',
      'show borrows the text. It can read the five bytes without becoming responsible for cleanup.',
    ],
    [
      'println!("{name}");',
      'owner=name|shared readers=0',
      'The borrow used by show has ended. The caller still has the original String.',
    ],
  ],
  20: [
    ['let mut step = 2;', 'step=2|access=main', 'The owner can mutate step.'],
    [
      'advance(&mut step);',
      'step=2|access=exclusive via n',
      'The caller temporarily gives advance exclusive access.',
    ],
    [
      '*n += 1;',
      'step=3|access=via n',
      'Dereferencing writes back to step. There is only one integer here.',
    ],
    [
      'println!("{step}");',
      'step=3|access=main',
      'The temporary access is over. The owner can read the updated value.',
    ],
  ],
  31: [
    ['"fir"', 'fir=1', 'Create the missing entry with zero, then increment.'],
    ['"oak"', 'fir=1|oak=1', 'The new key gets its own value.'],
    ['"fir"', 'fir=2|oak=1', 'The existing entry is reused. No count is reset.'],
  ],
  45: [1, 2, 3, 4].map((n) => [
    'filter → map → collect',
    'item=' +
      n +
      '|keep=' +
      (n % 2 ? 'no' : 'yes') +
      '|result=' +
      (n === 1 ? '[]' : n === 4 ? '[4, 16]' : '[4]'),
    n % 2
      ? 'This number is odd, so the map step never sees it.'
      : 'Square ' + n + ' and append ' + n * n + ' to the new vector.',
  ]),
  65: [
    ['Seats::new(2)', 'left=2', 'The constructor establishes the available inventory.'],
    [
      'room.sell(3)',
      'left=2|requested=3',
      'No change yet. First, check whether the subtraction is possible.',
    ],
    ['2u32.checked_sub(3)', 'left=2|result=None', 'An unsigned count cannot become negative.'],
    [
      '.ok_or("sold out")?',
      'left=2|return=Err',
      'The question mark exits before the assignment. The previous inventory survives.',
    ],
  ],
  68: [
    ['State::Draft', 'state=Draft', 'The post starts private.'],
    ['Event::Approve', 'state=Draft', 'There is no approval transition out of Draft.'],
    ['Event::Submit', 'state=Review', 'Submission moves the draft into review.'],
    [
      'Event::Approve',
      'state=Public',
      'Approval is legal now. The same event behaves differently in different states.',
    ],
  ],
  76: [
    ['1 + 11', 'left=0|right=4|sum=12', 'Too large. Discard 11.'],
    ['1 + 7', 'left=0|right=3|sum=8', 'Too small. Discard 1.'],
    ['3 + 7', 'left=1|right=3|sum=10', 'The goal is reached. Return these indices.'],
  ],
  77: [
    ['(', 'expected=)', 'Push the matching closer.'],
    ['[', 'bottom=)|top=]', 'The latest opening bracket must be closed first.'],
    [']', 'expected=)', 'Pop the matching square bracket.'],
    [')', 'stack=empty', 'The last closer matches and the stack is empty. The expression is valid.'],
  ],
  80: [
    ['Start', 'queue=[0]|distances=0 · – · – · – · –', 'Only the source is known.'],
    [
      'Visit 0',
      'queue=[1,2]|distances=0 · 1 · 1 · – · –',
      'Both neighbors are one edge from the source.',
    ],
    ['Visit 1', 'queue=[2,3]|distances=0 · 1 · 1 · 2 · –', 'Discover vertex three at distance two.'],
    ['Visit 2', 'queue=[3]|distances=0 · 1 · 1 · 2 · –', 'Both neighbors are already known.'],
    [
      'Visit 3',
      'queue=[]|distances=0 · 1 · 1 · 2 · –',
      'No more work. Vertex four remains unreachable.',
    ],
  ],
}
export default function Walkthrough({ l, guide }) {
  const [i, set] = useState(0),
    steps = frames[l.id]
  const [playing, play] = useState(false)
  const [speed, rate] = useState(1)
  useEffect(() => {
    if (!playing) return
    if (i === steps.length - 1) {
      play(false)
      return
    }
    const t = setTimeout(() => set(i + 1), 4200 / speed)
    return () => clearTimeout(t)
  }, [playing, i, speed])
  if (!steps)
    return (
      <div className="concept">
        <strong>
          <Lightbulb />
          Walk through it
        </strong>
        <p>{guide.explain}</p>
      </div>
    )
  const [line, state, why] = steps[i]
  return (
    <section className="concept visual">
      <div className="between">
        <strong>
          <Lightbulb />
          Step through
        </strong>
        <span>
          {i + 1} / {steps.length}
        </span>
      </div>
      <Diagram id={l.id} i={i} />
      <div className="playbar">
        <button
          onClick={() => {
            if (i === steps.length - 1) set(0)
            play(!playing)
          }}
        >
          {playing ? 'Pause' : 'Play trace'}
        </button>
        <input
          aria-label="Trace step"
          type="range"
          min="0"
          max={steps.length - 1}
          value={i}
          onChange={(e) => {
            play(false)
            set(+e.target.value)
          }}
        />
        <select aria-label="Playback speed" value={speed} onChange={(e) => rate(+e.target.value)}>
          <option value="0.5">0.5×</option>
          <option value="1">1×</option>
          <option value="2">2×</option>
        </select>
      </div>
      <div aria-live="polite" key={i} className="frame">
        <pre>{line}</pre>
        <div className="cells">
          {state.split('|').map((str) => {
            const [key, v] = str.split('=')
            return (
              <div key={key}>
                <span>{key}</span>
                <b>{v}</b>
              </div>
            )
          })}
        </div>
        <p>{why}</p>
      </div>
      <div className="between">
        <button disabled={!i} onClick={() => set(i - 1)}>
          <ChevronLeft />
          Back
        </button>
        {i + 1 < steps.length ? (
          <button onClick={() => set(i + 1)}>
            Next step
            <ChevronRight />
          </button>
        ) : (
          <button onClick={() => set(0)}>
            <RotateCcw />
            Replay
          </button>
        )}
      </div>
    </section>
  )
}
