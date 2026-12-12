import React, { useState } from 'react'
import { codes } from './runner'

const sections = [
  [
    'Basics',
    [
      [
        'fn main() { … }',
        'The starting function. Put instructions between the braces. Empty parentheses mean this function takes no arguments.',
      ],
      ['// note', 'Ignore the rest of this line. Use a comment to explain an assumption.'],
      [
        'let x: i32 = 5;',
        'Bind the name x to the integer 5. A colon introduces the type. The semicolon ends the statement.',
      ],
      ['let mut x = 5;', 'Allow reassignment. Now x += 2 changes the stored value to 7.'],
      [
        '=   ==   !=',
        'Assign a value, compare for equality, or compare for inequality. Comparisons give true or false.',
      ],
      [
        '+  -  *  /  %',
        'Add, subtract, multiply, divide, or find a remainder. With integers 7 / 2 is 3 and 7 % 2 is 1.',
      ],
      [
        '<   <=   >   >=',
        'Less than, at most, greater than, at least. To describe 1 through 5 write n >= 1 && n <= 5.',
      ],
      [
        '&&   ||   !',
        'Boolean and, or, and negation. !true gives false. After a name, a bang can instead call a macro.',
      ],
      [
        '"abc"   \'a\'',
        'Double quotes delimit text. Single quotes delimit a single Unicode scalar value.',
      ],
      [
        'println!("x = {}", x);',
        'Print x in place of the braces. Use {:?} to inspect a Debug value, such as a vector.',
      ],
      [
        'fn twice(x: i32) -> i32 { x * 2 }',
        'Declare an input and a return type. The last expression supplies the result when there is no trailing semicolon.',
      ],
      [
        'if ok { 1 } else { 0 }',
        'Pick one of two values based on a boolean. Both branches have to agree on the result type.',
      ],
      [
        'for n in 0..3 { … }',
        'Visit 0, 1, 2. Write 0..=3 to include 3. Use break to stop early or continue to skip ahead.',
      ],
      [
        '[4, 8]   (4, "km")',
        'An array contains same-type elements. A tuple groups fields that can differ. Use a[0] or pair.0 for the first item.',
      ],
    ],
  ],
  [
    'Patterns',
    [
      [
        '&x   &mut x   *r',
        'Borrow x for reading, borrow it exclusively for mutation, or follow a reference r to its value.',
      ],
      [
        'String::from("hi")',
        'The double colon follows a path to an associated function. A dot calls a method on a value, as in name.len().',
      ],
      [
        'Vec<u8>   vec![1, 2]',
        'Angle brackets supply the element type. The macro creates a growable vector with initial values.',
      ],
      [
        'Some(x)   None',
        'An Option contains a value or represents absence. Use match to handle both cases.',
      ],
      [
        'Ok(x)   Err(e)   ?',
        'A Result carries success or an error. In a compatible function, ? extracts success or propagates failure to the caller.',
      ],
      [
        'match n { 0 => false, _ => true }',
        'A fat arrow connects each pattern to its answer. The underscore matches anything left.',
      ],
      [
        '|n| n + 1',
        'A closure. The bars hold its inputs, and the expression after them computes the output.',
      ],
      ["&'a str", 'A text slice with a named lifetime. The label relates valid borrows in a signature.'],
      [
        '#[derive(Debug)]',
        'Ask the compiler to generate a debug representation for the following struct or enum.',
      ],
      [
        'let Some(n) = value else { return };',
        'Continue with n only when the pattern matches. The else block must leave this path, for example with return or break.',
      ],
    ],
  ],
  [
    'Design',
    [
      [
        'struct Point { x: i32, y: i32 }',
        'Define a named record. Point { x: 3, y: 4 } builds one instance. Use p.x to read a field.',
      ],
      [
        'impl Point { fn x(&self) -> i32 { self.x } }',
        'A method with &self borrows the instance. Call p.x(). A method taking &mut self can change it. Taking self by value can consume it.',
      ],
      [
        'pub struct Wallet { balance: u32 }',
        'Encapsulation through module privacy. Other modules can name Wallet but cannot write its private balance field. Put deposit and withdraw checks in public methods.',
      ],
      [
        'struct Car { engine: Engine }',
        'Composition means storing one type inside another. A Car method can delegate to self.engine.start() while leaving Engine responsible for starting.',
      ],
      [
        'trait Area { fn area(&self) -> f64; }',
        'Describe behavior shared by different types. Implement the contract with impl Area for Circle { … }. Each shape can compute area differently.',
      ],
      [
        'fn draw<T: Shape>(s: &T)',
        'A generic trait bound. For a call with Circle, the compiler can select the Circle implementation of Shape at compile time. This is static dispatch.',
      ],
      [
        'fn draw(s: &dyn Shape)',
        'A trait object supports runtime polymorphism. Different shapes can share one interface and the method is selected at runtime. Shape must be dyn-compatible.',
      ],
      [
        'mod math;   use math::double;',
        'Declare a module, then bring its public double function into scope. In Playground, create math.rs next to main.rs and define pub fn double there.',
      ],
    ],
  ],
  [
    'More',
    [
      [
        '0b1010   0xff   1_000u32',
        'Binary 1010 is ten. Hexadecimal ff is 255. Underscores improve readability and the u32 suffix fixes the type.',
      ],
      [
        'flags & 4   flags | 4   flags ^ 4',
        'Bitwise operations. AND checks the bit worth four, OR sets it, XOR toggles it. For flags equal to six, the results are four, six and two.',
      ],
      [
        '1u8 << 3   8u8 >> 2',
        'Shift a bit pattern left or right. Starting at one and shifting three places left gives eight. Shifting eight two places right gives two.',
      ],
      [
        'iter()   iter_mut()   into_iter()',
        'On a Vec, the first lends shared references, the second lends mutable references, and the third consumes the vector and yields owned elements.',
      ],
      [
        '.map(|x| x * 2).collect::<Vec<_>>()',
        'Transform each item lazily, then collect the results. The double colon before the type arguments tells Rust that the angle brackets specify types. The underscore leaves the item type for Rust to infer.',
      ],
      [
        'Box<T>   Rc<T>   Arc<T>',
        'Box owns a heap value. Rc shares ownership using a reference count. Arc uses an atomic count for sharing across threads when the inner type is safe to share.',
      ],
      [
        'async fn fetch()   fetch().await',
        'Calling an async function creates a future. Inside an async context, await polls it and can suspend the caller until progress is possible. An executor drives the outer future.',
      ],
    ],
  ],
  ['Errors', Object.entries(codes)],
]
const entries = sections.flatMap(([, rows]) => rows)
export default function Guide() {
  const [q, setQuery] = useState('')
  const [section, choose] = useState(0)
  const term = q.trim().toLowerCase()
  const matches = term
    ? entries.filter((pair) => pair.join(' ').toLowerCase().includes(term))
    : sections[section][1]
  return (
    <section className="guide">
      <input
        className="search"
        type="search"
        aria-label="Search syntax and errors"
        placeholder="Try &mut, trait or E0382…"
        value={q}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="tabs">
        {sections.map(([title], i) => (
          <button
            key={title}
            aria-pressed={!term && section === i}
            onClick={() => {
              choose(i)
              setQuery('')
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {!matches.length && <p>No match. Try a shorter term or choose a section.</p>}
      <dl>
        {matches.map(([term, meaning]) => (
          <div key={term}>
            <dt>
              <code>{term}</code>
            </dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
