import React from 'react'
import { BookOpen } from 'lucide-react'

const entries = [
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
  ['"abc"   \'a\'', 'Double quotes delimit text. Single quotes delimit a single Unicode scalar value.'],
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
]
export default function Guide() {
  return (
    <details className="panel block">
      <summary>
        <BookOpen /> Rust syntax guide
      </summary>
      <dl>
        {entries.map(([term, meaning]) => (
          <div key={term}>
            <dt>
              <code>{term}</code>
            </dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
