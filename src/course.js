import { webCourse } from './webCourse.js'
import { extend } from './extra.js'
import { examplesCourse } from './examplesCourse.js'
export const modules = []
export const lessons = []
function section(title, description) {
  modules.push({ title, description, id: modules.length, items: [] })
}
function lesson(title, min, body, code, task, question, right, b, c, why, extras = {}) {
  const group = modules.at(-1),
    id = lessons.length
  const options = [b, c]
  options.splice((id * 7 + Math.floor(id / 3) + 1) % 3, 0, right)
  const item = {
    title,
    min,
    body,
    code,
    task,
    question,
    right,
    options,
    why,
    id,
    group: group.id,
    num: group.items.length,
    ...extras,
  }
  group.items.push(item)
  lessons.push(item)
}
const main = (lines) => 'fn main() {\n    ' + lines.replaceAll('\n', '\n    ') + '\n}'
section(
  'Getting started',
  'Meet Rust, write your first program and learn how to read compiler messages.',
)
lesson(
  'What is Rust?',
  5,
  'A program is a list of instructions a computer can follow. Rust is a language for writing those instructions. You write plain text called source code, usually in a file ending in ~.rs~. A compiler checks the text and translates it into instructions a machine can execute.|Rust is a multi-paradigm systems language with object-oriented features. “Systems” means you can control details such as when memory is allocated. “Multi-paradigm” means you can combine styles. You can give step-by-step instructions, transform a collection with functions or bundle data with methods. You will try all three in the object-oriented design module.|Rust is used in command-line tools, web services and embedded devices. It checks types and tracks who owns each value before execution. In safe Rust this rules out mistakes like reading memory after it is freed, without a garbage collector periodically searching for unused objects. It cannot tell if you meant to add instead of subtract.|Here, Run compiles your code into WebAssembly, a portable instruction format your browser understands. The program starts in ~main~. Follow the two print instructions from top to bottom. Only the text inside the quotes appears in the output.',
  main('println!("Starting the trail");\nprintln!("One step at a time");'),
  'Predict the output. Swap the two lines inside the braces and run again. Which line appears first?',
  'What does the compiler do?',
  'Checks and translates source code',
  'Designs the program for you',
  'Prints every line of code',
  'Compilation happens before the program runs. Output comes from the instructions it executes.',
)
lesson(
  'Hello, world!',
  6,
  'Start with an empty file named ~main.rs~. Type ~fn main()~ to declare the starting function. A function is a named piece of work. The parentheses are empty because this one takes no arguments. The opening and closing braces enclose its body.|Inside the body, ~println!~ writes a line to standard output, the stream you see in the output panel. The exclamation mark makes this a macro invocation. A macro expands into code at compile time. Double quotes surround a string literal, a fixed piece of text. The semicolon ends this statement.|Capitalization and punctuation matter. ~Main~ and ~main~ are different names. A missing double quote can make the compiler treat the rest of the file as text. Fix the first reported problem and try again.',
  main('println!("Hello, world!");'),
  'Clear the editor and retype the program. Print your name on the first line and your goal on a second line.',
  'Where does an ordinary Rust executable start?',
  'main',
  'start',
  'println',
  'The compiler looks for a main function as the entry point.',
)
lesson(
  'Syntax, comments & formatting',
  5,
  'A token is a meaningful piece of source text. In ~fn main()~, ~fn~ is a reserved keyword, ~main~ is an identifier and the parentheses are punctuation. Rust usually ignores extra spaces between tokens. Spaces inside a string are data.|Use four spaces for each level of indentation. Use lowercase words joined by underscores for functions and variables. Write ~//~ to explain why a line exists. A block comment starts with ~/*~ and ends with ~*/~. Neither runs.|~print!~ leaves the cursor on the same line. ~println!~ adds a line break. Each ~{}~ in a format string takes a value from the arguments after the string. Use ~{{~ or ~}}~ to print a literal brace.',
  main('// Keep the label beside its value.\nprint!("Distance: ");\nprintln!("{} {}", 8, "km");'),
  'Replace the first print with println and compare the result. Then print “Day 2 of 7” using two placeholders.',
  'Which text is a line comment?',
  '// one day',
  '"one day"',
  'print!("one day");',
  'Everything after // on that source line is ignored outside a string.',
)
lesson(
  'Rustup, rustc & Cargo',
  8,
  'This app needs no local setup. On a computer, the Rust toolchain is the collection of tools that turns files into programs. The rustup installer sets up the stable toolchain. On Windows use rustup-init and install the Desktop development with C++ workload including a Windows SDK if prompted. A missing kernel32.lib during linking means you should check the SDK installation. On macOS install the command line tools with ~xcode-select --install~ first. On Linux install a C linker via the build-essential package on Debian or Ubuntu. Reopen your terminal so it can find the new commands.|A terminal accepts shell commands. Run ~rustc --version~ and ~cargo --version~ to check the installation. ~rustup update stable~ updates it. For a single file, ~rustc main.rs~ builds an executable. Run ~./main~ on Unix or ~.\\main.exe~ in PowerShell.|Cargo manages a whole package. Run ~cargo new hello~, then ~cd hello~ to enter its folder. ~Cargo.toml~ records the name, version, edition and dependencies. Replace ~src/main.rs~ with the example. ~cargo check~ checks types quickly, ~cargo build~ produces a debug executable under target/debug, and ~cargo run~ builds and launches it. Shell commands do not belong inside a Rust file.',
  main('println!("Built with Rust");'),
  'Describe the steps to create, check and run a package in your own words. Run the entry file here and change its greeting.',
  'Which command creates a package in a new folder?',
  'cargo new hello',
  'cargo check',
  'rustc --version',
  'Cargo generates the manifest and source layout. Checking only inspects an existing package.',
)
lesson(
  'Reading compiler errors',
  6,
  'A diagnostic is feedback about your code. An error blocks the build. A warning, such as an unused name, normally still lets it run. A panic happens while a program is running. These need different fixes.|Read the first error from the top. Find the file, line and column, then the underlined expression. Compare the expected type with the type the compiler found. A type describes what kind of value something is and what operations make sense.|This declaration says the count is an integer. Try replacing ~3~ with ~"3"~. The quotes make text, so the compiler reports a type mismatch (E0308). Fix the value first. Extra errors are sometimes consequences of the first.',
  main('let count: i32 = 3;\nprintln!("{count}");'),
  'Misspell count inside the braces of the message, run, locate the error and repair it. Save the diagnostic in your notes.',
  'Which issue happens during execution?',
  'A panic',
  'A missing closing brace',
  'A mismatched type',
  'A panic stops a running computation. Syntax and type errors are caught during compilation.',
)
section(
  'Variables & data types',
  'Give values names and choose how to represent numbers, text and structured data.',
)
lesson(
  'Variables & mutability',
  6,
  '~let~ binds a name to a value. Read ~let miles = 2;~ as “call this value miles”. Rust infers a type from the value and its uses. The equals sign initializes or assigns. Use ~==~ to ask whether two values are equal.|Bindings are immutable by default. Add ~mut~ when a value must change. ~+= 1~ adds one and writes the result back. Reassignment keeps the same type. Rust also checks that a variable has been initialized on every path before you read it.',
  main('let mut miles = 2;\nmiles += 1;\nprintln!("{miles}");'),
  'Remove mut and inspect the error. Restore it and double the distance with *= 2.',
  'What allows reassignment?',
  'let mut n = 1;',
  'let n = 1;',
  'const N: i32 = 1;',
  'mut opts the binding into mutation.',
)
lesson(
  'Scope, shadowing & constants',
  6,
  'Braces create a scope. A local name is visible from its declaration to the end of the block, including nested blocks unless hidden. A new ~let~ with the same name shadows the old binding. The new value can even have a different type.|A ~const~ needs an explicit type and a value computed at compile time. Constants use SCREAMING_SNAKE_CASE by convention. A ~static~ describes one shared storage location with a lifetime as long as the program. Prefer a constant for simple fixed numbers.',
  'const LIMIT: usize = 5;\n' +
    main(
      'let name = "fern";\n{\n    let name = name.len();\n    println!("Length: {name} of {LIMIT}");\n}\nprintln!("{name}");',
    ),
  'Change fern to pinecone. Explain why the final line still prints text.',
  'What is the type of the inner name?',
  'usize',
  '&str',
  'bool',
  'The new binding holds the byte length. The outer name becomes visible again after the block.',
)
lesson(
  'Integers & floating point',
  7,
  'A bit stores 0 or 1. Eight bits form a byte. ~u8~ is an unsigned eight-bit integer with 256 possibilities from 0 to 255. ~i8~ spends some of that range on negatives, from −128 to 127. Rust offers 8, 16, 32, 64 and 128-bit integer types. ~usize~ matches the target pointer width and is used for lengths and indices.|Unconstrained integers usually become ~i32~. Fractional values default to ~f64~. A suffix like ~7u32~ or an annotation like ~let n: u32~ selects the type. Binary floating point approximates many decimals. Use integer cents for exact prices.|Integer division discards the fractional part toward zero. Convert before dividing to preserve it. ~as~ can lose data when narrowing. ~u8::try_from(300)~ reports failure instead. Overflow can panic with checks enabled. Use checked arithmetic when the range is uncertain.',
  main(
    'let total: i32 = 7;\nprintln!("{}", total / 2);\nprintln!("{}", f64::from(total) / 2.0);\nprintln!("{:?}", 255u8.checked_add(1));',
  ),
  'Divide −7 by 2 both ways. Compare the last line for 254 and 255.',
  'What is 7 / 2 with integer operands?',
  '3',
  '3.5',
  '4',
  'Integer division truncates toward zero. The remainder is available with %.',
)
lesson(
  'Booleans, characters & strings',
  6,
  '~bool~ has just two values, ~true~ and ~false~. Rust requires a boolean condition. It will not treat a nonzero number as true. A ~char~ uses single quotes and holds one Unicode scalar value. A user-visible symbol can consist of multiple scalar values.|Double quotes create a string literal of type ~&str~, a borrowed view of UTF-8 text. A ~String~ owns growable text. ~len()~ counts bytes, while ~chars().count()~ counts Unicode scalar values. A backslash starts escapes such as ~\\n~ for a new line and ~\\t~ for a tab.',
  main(
    'let ready = true;\nlet letter = \'é\';\nlet text = "café";\nprintln!("{ready} {letter}");\nprintln!("{} bytes, {} chars", text.len(), text.chars().count());',
  ),
  'Compare the lengths of cafe, café and a single mountain emoji.',
  'What does str.len() count?',
  'UTF-8 bytes',
  'Words',
  'Displayed symbols',
  'The accented letter é takes two bytes in UTF-8.',
)
lesson(
  'Operators & conversions',
  6,
  'Use ~+ - * / %~ for arithmetic. Multiplication, division and remainder bind more tightly than addition. Parentheses make your intent explicit. A comparison such as ~>=~ or ~!=~ yields a boolean.|~&&~ requires both sides, ~||~ accepts either, and ~!~ negates. Logical operators short-circuit. If the left side decides the answer, the right side is skipped. That makes it possible to check a divisor before dividing.|Rust generally requires compatible numeric types for arithmetic. Use ~i64::from(small)~ for a lossless widening, and ~.parse::<i32>()~ to interpret text as digits. Parsing can fail, so the result must be handled.',
  main(
    'let people = 4;\nlet food = 12;\nlet enough = people > 0 && food / people >= 3;\nprintln!("{enough}");\nprintln!("Odd? {}", food % 2 != 0);',
  ),
  'Set people to zero. Explain why division by zero never runs. Try changing && to || and predict what happens.',
  'When does a && b skip b?',
  'When a is false',
  'When a is true',
  'Never',
  'A false left side makes the entire conjunction false.',
)
lesson(
  'Tuples & arrays',
  6,
  'A tuple groups a fixed number of values that can have different types. Read fields with ~.0~, ~.1~ and so on, or destructure the tuple into names. A one-element tuple needs a trailing comma. The empty tuple ~()~ is called unit.|An array has a fixed length and a single element type. ~[i32; 3]~ stores three integers. ~[0; 3]~ fills three slots with zero. The first index is zero. An out-of-bounds access can panic. ~get~ returns an optional value instead.',
  main(
    'let point = ("Camp", 12);\nlet (label, distance) = point;\nlet days = [3, 5, 4];\nprintln!("{label}: {distance} km");\nprintln!("Day two: {}", days[1]);\nprintln!("{:?}", days.get(3));',
  ),
  'Build a tuple containing a city and its temperature. Add an array of three readings and print the last.',
  'Which expression reads the second array element?',
  'days[1]',
  'days[2]',
  'days.1',
  'Array indices begin at zero. Dot-number syntax accesses tuple fields.',
)

// Entries use one paragraph per line, then an example, an exercise and a quiz.
// Lessons with a drill token and expected output in the header include a walkthrough
// after the quiz and can end with a separate example for the desktop toolchain.
function unit(title, description, content) {
  section(title, description)
  for (const chunk of content.trim().split(/\n---\n/)) {
    const [details, text, sample, task, quiz, extra, native] = chunk.split('\n> ')
    const [name, time, token, output] = details.split('|')
    const example = sample.startsWith('!') ? sample.slice(1) : main(sample)
    let metadata = {}
    if (token) {
      metadata = { guide: { token, explain: extra }, output, native: native?.replaceAll('\\`', '`') }
    } else if (extra) {
      metadata = JSON.parse(extra)
    }
    lesson(
      name,
      Number(time),
      text.replaceAll('\n', '|'),
      example,
      task,
      ...quiz.split('|'),
      metadata,
    )
  }
}
unit(
  'Functions & control flow',
  'Make decisions, repeat work and turn an idea into reusable functions.',
  String.raw`
Functions & parameters|7
> Define a function with ~fn~, a name and a parenthesized parameter list. Parameters are local names for the inputs. Each parameter needs a type after a colon. Call a function by writing its name followed by argument values in the same order.
An arrow introduces the return type. With no arrow, the default return type is unit. The final expression is the answer. In the example the call binds hours to 2 and speed to 4, computes 8 and passes it back to println.
> !fn distance(hours: i32, speed: i32) -> i32 {
    hours * speed
}

fn main() {
    println!("{} km", distance(2, 4));
}
> Write a function that converts minutes to whole hours. Call it with 59, 60 and 90.
> Which part tells you the output type?|-> i32|fn|hours: i32|The arrow separates the parameter list from the return type.
---
Statements & expressions|6
> A statement performs an action, such as declaring a name. An expression produces a value. A block can contain several statements and end with an expression. This lets you keep intermediate names private to that calculation.
A semicolon discards an expression’s result. Add one after base + 2 below and the block produces unit instead, which cannot be printed with the ordinary display placeholder. Use ~return value;~ when you need to exit a function early.
> let score = {
    let base = 8;
    base + 2
};
println!("{score}");
> Calculate a discounted price in a block. Try printing base outside its braces and read the diagnostic.
> What value does { 4 + 3; } produce?|()|7|3|The trailing semicolon discards 7. The block has no final value expression.
---
Decisions with if & else|6
> Read branches in order. Rust runs the first branch whose condition is true and skips the rest. An optional else catches everything left. Unlike some languages, conditions need no surrounding parentheses.
An if can produce a value. Both possible results need compatible types. If the answer must be text, do not return the number 0 from one branch. Check boundary cases by trying a value just below, exactly at and above the threshold.
> let temp = 10;
let layer = if temp < 0 {
    "coat"
} else if temp < 10 {
    "jacket"
} else {
    "shirt"
};
println!("{layer}");
> Change the rule so 10 still gets a jacket. Test −1, 0, 10 and 11.
> Which label does the original code give 10?|shirt|jacket|coat|Both comparisons are strict. Ten is not less than ten.
---
Loop, while & for|7
> A ~for~ loop takes each item from an iterable in turn. The range ~1..4~ gives 1, 2, 3. Adding an equals sign includes the final value. This is useful when you know the candidates in advance.
A ~while~ loop checks a condition before each pass. Update that condition inside the loop or it may never finish. ~loop~ repeats unconditionally until control leaves it. Use Stop in the playground if a loop continues unexpectedly.
> let mut total = 0;
for n in 1..=4 {
    total += n;
}
while total > 7 {
    total -= 1;
}
println!("{total}");
> Print the running total after each addition. Replace the inclusive range with 1..4 and predict the final answer.
> Which range includes 5?|0..=5|0..5|6..9|Two dots followed by an equals sign include the upper endpoint.
---
Break, continue & labels|6
> ~continue~ moves straight to the next iteration. ~break~ exits the innermost loop. A label such as ~'outer:~ lets you target a specific enclosing loop with ~break 'outer;~.
A plain loop can return a value via break. Here candidates 1 and 2 are skipped. Candidate 3 fails the divisibility check. Candidate 4 exits and becomes the value of first. Ensure a terminating condition is reachable.
> let mut n = 0;
let first = loop {
    n += 1;
    if n < 3 { continue; }
    if n % 2 == 0 { break n; }
};
println!("{first}");
> Find the first multiple of seven above 30. Then implement the same search with a bounded for loop.
> What does continue skip?|The rest of this iteration|The whole function|Every later iteration|Execution resumes at the loop’s next iteration.
---
Tracing a recursive call|8
> A function can call itself on a smaller problem. Each call has its own local values on the call stack. The base case supplies a direct answer and stops new calls. The recursive step must move toward that case.
Trace sum(3) as 3 + sum(2), then 3 + 2 + sum(1). Once sum(0) returns zero the waiting additions finish in reverse order. A long chain can exhaust the stack. Prefer a loop for large linear inputs.
> !fn sum(n: u32) -> u32 {
    if n == 0 { return 0; }
    n + sum(n - 1)
}
fn main() {
    println!("{}", sum(3));
}
> Write a loop that gives the same results for 0 through 10. Why does the base case come before subtraction?
> What stops the chain of calls?|The base case|The type u32|The plus sign|At zero the function returns directly without recursing.
`,
)
unit(
  'Ownership & borrowing',
  'Understand where values live and how Rust keeps references valid.',
  String.raw`
The stack, heap & drop|8
> A stack frame holds local state for a call. A small fixed-size value can live directly there. Growable data may need storage allocated on the heap. Think of a String as a handle containing a pointer to its bytes, its length and its capacity. Moving the handle need not copy those bytes.
An owned value has an owner responsible for cleanup. When the owner goes out of scope, Rust normally runs its destructor, called drop. String releases its buffer then. The compiler can optimize the actual storage. The scope and ownership rules still apply.
> let label = String::from("ridge");
{
    let extra = String::from("lake");
    println!("{label} and {extra}");
}
println!("{label}");
> Try using extra on the final line. Draw a timeline marking when each String is created and dropped.
> What normally frees a String buffer?|Dropping its owner|Printing the string|Finishing compilation|The owning String runs its destructor when dropped.
---
Moves, Copy & Clone|8
> Assigning an owned String to another binding transfers responsibility for its buffer. The original name becomes unusable unless reinitialized. Passing it to a function taking String by value also moves it. This prevents two owners from freeing the same buffer.
Simple values such as i32 implement ~Copy~. Assignment leaves both names usable. ~clone()~ explicitly asks for another value. Cloning a String copies its bytes and can be expensive. Borrow if you just want to look.
> let a = String::from("map");
let b = a;
let c = b.clone();
let x = 4;
let y = x;
println!("{b} {c} {x} {y}");
> Print a after the move. Fix E0382 first with clone and then by printing before the move.
> Which line moves a String named a?|let b = a;|let b = &a;|let b = a.clone();|Assigning the owned String directly transfers ownership.
---
Shared references|7
> A reference gives temporary access without taking ownership. ~&name~ creates a shared borrow. A function accepting ~&str~ can read a string literal or borrow the text in a String. Rust converts &String to &str when needed.
Multiple shared references may coexist. You cannot change the borrowed value through them. The caller still owns the original and can use it after the call. With a reference to a number, ~*r~ reads the number it points to.
> !fn show(text: &str) {
    println!("{} bytes", text.len());
}
fn main() {
    let name = String::from("brook");
    show(&name);
    println!("{name}");
}
> Add a second call with a literal. Try making show take String and predict how the call sites must change.
> Why can main still print name?|show borrowed it|Strings always copy|Printing restores ownership|A shared reference does not transfer the String.
---
Mutable references|8
> Use ~&mut T~ to grant temporary exclusive access. The original binding must allow mutation. Dereference a mutable reference with ~*~ to write the value behind it. Method calls often dereference automatically.
At a given time, the same data can have many active shared borrows or one exclusive borrow. For ordinary locals a borrow can end at its last use. Reading the original between creating a mutable borrow and its later use would conflict.
> !fn advance(n: &mut i32) {
    *n += 1;
}
fn main() {
    let mut step = 2;
    advance(&mut step);
    println!("{step}");
}
> Create two &mut references to step and use both afterward. Repair the conflict by finishing with one before borrowing again.
> How many active mutable borrows of the same value may overlap?|One|Two|Any number|Exclusive access prevents conflicting reads or writes.
---
Slices & UTF-8 boundaries|8
> A slice is a view into a contiguous range. ~&[i32]~ carries the address of the first selected integer and the length. It can borrow from an array or vector without allocating. An omitted starting index means zero and an omitted end means the full length.
Text slices ~&str~ use byte positions. Cutting through a multibyte character would produce invalid UTF-8. Direct slicing there panics. ~get~ safely returns None when the range is invalid. Use chars for scalar values and split_whitespace for words.
> let days = [3, 4, 5, 6];
println!("{:?}", &days[1..3]);
let word = "éclair";
println!("{:?}", word.get(..1));
println!("{}", &word[..2]);
> Predict both text results. Borrow the last two array elements using an open end.
> What does a slice own?|No underlying elements|A copy of every element|The original allocation|A slice borrows a range and the original owner keeps the data alive.
---
Lifetimes & dangling references|10
> A lifetime is the region where a reference is valid. Rust rejects returning a reference to a local String that will be dropped on return. Return an owned String or borrow data provided by the caller.
When a function has one borrowed input Rust can often infer the relationship to the output. Here either argument may be returned. The parameter ~'a~ ties the result to a period where both borrows are valid. It does not extend the life of either owner. A literal can be borrowed for ~'static~ because its bytes live for the program.
> !fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
fn main() {
    let town = String::from("Dover");
    println!("{}", longer(&town, "Bath"));
}
> Remove the annotations and inspect the ambiguity. Write a first function returning only a with a lifetime independent of b.
> What does a lifetime annotation do?|Relates valid borrowing periods|Keeps every owner alive|Clones the value|It describes constraints the caller must satisfy.
`,
)
unit(
  'Structs, enums & patterns',
  'Give data meaningful shapes and handle all the cases.',
  String.raw`
Named & tuple structs|7
> A struct bundles related fields under a new type. UpperCamelCase names identify types. In a struct literal provide each field by name. If a local and field share a name, use shorthand. Access fields with a dot.
A tuple struct like ~struct Meters(u32);~ gives a number its own type. A function expecting Meters then rejects a bare integer. Use ~.0~ to read its inner value. To edit a field, make the entire instance binding mutable.
> !struct Hike {
    name: String,
    km: u32,
}
fn main() {
    let name = String::from("Lake");
    let mut hike = Hike { name, km: 4 };
    hike.km += 1;
    println!("{} {}", hike.name, hike.km);
}
> Add a boolean field for completion. Initialize and change it before printing.
> What does Hike { name, km: 4 } use?|Field shorthand|A borrowed field|Tuple indexing|The local called name initializes the field of the same name.
---
Methods & constructors|7
> Put behavior in an ~impl~ block. A method with ~&self~ reads the instance. With ~&mut self~ it may update it. With ~self~ it takes the instance by value. Dot calls automatically borrow when appropriate.
An associated function without a receiver is called through the type with ~::~. Naming a constructor new is a convention. ~Self~ inside the block means the implementing type.
> !struct Trip(u32);
impl Trip {
    fn new() -> Self { Self(0) }
    fn walk(&mut self, km: u32) { self.0 += km; }
    fn total(&self) -> u32 { self.0 }
}
fn main() {
    let mut trip = Trip::new();
    trip.walk(5);
    println!("{}", trip.total());
}
> Call walk twice. Add a method that reports whether total distance reached ten.
> Which receiver lets a method update a borrowed instance?|&mut self|&self|No receiver|A mutable borrow provides exclusive write access.
---
Enums & match|8
> A struct has all its fields at once. An enum represents one of several variants at a time. Each variant can carry its own data. This avoids a separate flag and fields that only sometimes make sense.
A match compares a value against arms in order. The pattern on the left of ~=>~ can bind inner values. The expression on the right computes a result. The compiler requires coverage of every possible case.
> !enum Action { Walk(u32), Rest }
fn cost(a: Action) -> u32 {
    match a {
        Action::Walk(km) => km * 2,
        Action::Rest => 0,
    }
}
fn main() {
    println!("{}", cost(Action::Walk(3)));
    println!("{}", cost(Action::Rest));
}
> Add a Cycle variant and run before adding its arm. Then assign it a cost.
> What happens if an enum case is missing without a catch-all?|Compilation fails|The result is zero|That case is ignored|Match must be exhaustive.
---
Option & missing values|7
> ~Option<T>~ describes either ~Some(value)~ of type T or ~None~. You must account for absence before using the inner value. Array get, searching and removing the last vector item can all return Option.
Match when the cases need different logic. Use ~unwrap_or~ for a simple fallback. Calling ~unwrap~ on None panics. If absence is normal, make it part of the result instead.
> let stops = ["Lake", "Peak"];
match stops.get(2) {
    Some(stop) => println!("{stop}"),
    None => println!("End of trail"),
}
println!("{}", stops.first().copied().unwrap_or("Empty"));
> Try index 1. Write a function that returns the first number only if a slice is nonempty.
> How does get report an invalid index?|None|Some(0)|An empty string|None explicitly represents an absent element.
---
if let & let else|6
> Use ~if let~ for one pattern you care about. An optional else covers all other shapes. A ~while let~ repeats until the pattern stops matching, useful for taking items from a collection.
With ~let ... else~ the failure branch must leave the current flow, often with return or continue. On success the bound name remains available after the statement. This keeps the happy path at the outer indentation level.
> !fn greet(value: Option<&str>) {
    let Some(name) = value else {
        println!("Guest");
        return;
    };
    println!("Hi {name}");
}
fn main() {
    greet(None);
    greet(Some("Ari"));
}
> Rewrite greet with if let and else. Check both inputs still behave identically.
> What must the else of let else do?|Leave the current flow|Create a new name|Return true|If matching fails the subsequent code cannot use a bound value.
---
Destructuring & guards|7
> Patterns can take apart tuples, arrays, structs and nested enums. Use ~_~ to ignore one field or ~..~ to skip remaining fields. The pattern ~1..=3~ accepts an inclusive range. A vertical bar joins alternatives.
A guard adds an if condition after a pattern. If the shape matches but the guard fails, Rust tries the next arm. Keep a general case last, since an earlier catch-all would hide later cases.
> let point = (3, 3);
let label = match point {
    (0, 0) => "origin",
    (x, y) if x == y => "diagonal",
    (_, 0) => "horizontal axis",
    _ => "other",
};
println!("{label}");
> Add a vertical axis case. Try the origin and explain why the first arm wins.
> When a guard is false, what happens?|The next arm is tried|The program panics|The guarded expression runs|Guards are extra conditions on an arm.
`,
)
unit(
  'Collections & text',
  'Choose a collection, transform data and understand the cost of each operation.',
  String.raw`
Vectors & capacity|7
> ~Vec<T>~ owns a growable sequence of one type. Create one with ~Vec::new()~ or the ~vec!~ macro. Push appends, pop removes the last item as an Option. Length counts initialized items and capacity counts available slots before another allocation.
Indexing is constant time. Pushing is usually cheap but can move all elements when storage grows. Rust therefore prevents using a reference into a vector across a push that needs exclusive access. Borrow with ~&values~ to iterate without consuming it.
> let mut values = vec![3, 8];
values.push(5);
for item in &values { println!("{item}"); }
println!("Last: {:?}", values.pop());
println!("Left: {}", values.len());
> Start with an empty Vec of integers. Push three values and pop until empty with while let.
> What does pop return for an empty vector?|None|Zero|An invalid index|Pop reports absence through Option.
---
Building & splitting text|7
> Use ~String::new()~ for an empty buffer. Append one char with push and a borrowed string with push_str. ~format!~ builds a fresh String from formatted pieces. Unlike println it returns the text.
~trim~ borrows a view without leading and trailing whitespace. ~split_whitespace~ walks over nonempty words. ~split(',')~ separates on a chosen character and can preserve empty fields. Real CSV with quoted commas needs more than splitting.
> let mut line = String::from("  Lake");
line.push_str(" view");
line.push('!');
let title = format!("Trip: {}", line.trim());
println!("{title}");
for word in line.split_whitespace() {
    println!("{word}");
}
> Parse “oak, pine, ash” with split and trim. Print one cleaned label per line.
> Which method appends a single char?|push|trim|split|String::push takes a char. Use push_str for a string slice.
---
Hash maps & counting|8
> A HashMap associates unique keys with values. Import a type with ~use~ to shorten its path. Insert replaces an existing value. Get takes a borrowed key and yields Option because that key might be absent.
The entry API combines lookup and update. ~or_insert(0)~ gives a mutable reference to the existing count or initializes it to zero. Dereference to increment the stored number. Hash lookup is fast on average, but iteration order is unspecified.
> !use std::collections::HashMap;
fn main() {
    let mut counts = HashMap::new();
    for name in ["fir", "oak", "fir"] {
        *counts.entry(name).or_insert(0) += 1;
    }
    println!("{:?}", counts.get("fir"));
}
> Count words in a sentence. Use get to inspect an absent word without inserting it.
> Why use entry here?|Update or initialize in one lookup|Sort keys|Permit duplicate keys|Entry returns access to one position for the supplied key.
---
Sets & ordered data|6
> A set keeps unique keys. ~HashSet~ is useful for membership tests. Its insert method returns true only for a new item. Union combines members, intersection keeps shared ones, and difference keeps items only in the first set.
If you need sorted iteration choose ~BTreeSet~ or ~BTreeMap~. Tree operations typically take logarithmic time. Use a vector for duplicates and insertion order. Start by writing down the question you need the collection to answer.
> !use std::collections::BTreeSet;
fn main() {
    let a = BTreeSet::from([4, 2, 2, 1]);
    let b = BTreeSet::from([2, 4, 6]);
    for n in a.intersection(&b) { println!("{n}"); }
}
> Replace intersection with difference and then union. Predict how often 2 appears.
> Which stores unique numbers in sorted order?|BTreeSet|Vec|HashMap|Tree sets maintain order and reject duplicates.
---
Sorting, searching & cost|7
> Big O describes how work grows with input size n. Scanning a vector is O(n). Binary search can halve the remaining interval each step for O(log n) lookups, but only on data sorted with the same ordering.
Sort first when doing many lookups. ~sort_unstable~ can reorder ties and usually needs no extra allocation. ~dedup~ removes consecutive duplicates. Binary search returns Ok with a matching index or Err with the insertion position.
> let mut elevations = vec![9, 4, 9, 2];
elevations.sort_unstable();
elevations.dedup();
println!("{elevations:?}");
println!("{:?}", elevations.binary_search(&5));
> Search for 9 after sorting. Move dedup before the sort and compare the results.
> What must hold for a reliable binary search?|Data sorted by the search ordering|All values unique|An even length|Each comparison discards a half based on the established ordering.
`,
)
unit(
  'Errors, input & files',
  'Handle failure explicitly and move data into and out of a program.',
  String.raw`
Result & recoverable errors|7
> ~Result<T, E>~ is either Ok carrying success of type T or Err carrying an error of type E. A parse failure is more informative than a missing value. The error can describe why parsing failed.
~parse::<u32>()~ asks for a nonnegative integer. The double colon before angle brackets disambiguates a generic argument in an expression. Match to separate valid input from bad input and keep processing the next item.
> for raw in ["8", "-2", "x"] {
    match raw.parse::<u32>() {
        Ok(n) => println!("Twice: {}", n * 2),
        Err(e) => println!("Invalid {raw}: {e}"),
    }
}
> Try a decimal, whitespace and a number above the u32 limit. Trim before parsing.
> Where does the reason for failure live?|Err|None|Ok|The error variant carries the payload of type E.
---
Propagating errors with ?|8
> A helper often lacks the context to decide how to recover. Use ~?~ on a Result to extract the Ok value or return early with an error from the enclosing function. The return type needs to accept the error, possibly via From conversion.
The first bad input stops this calculation. There is no partially valid sum. For Option, the same operator returns None early in a function returning Option. Convert absence to a Result with ok_or when you need a reason.
> !use std::num::ParseIntError;
fn add(a: &str, b: &str) -> Result<i64, ParseIntError> {
    let x = a.parse::<i32>()?;
    let y = b.parse::<i32>()?;
    Ok(i64::from(x) + i64::from(y))
}
fn main() {
    println!("{:?}", add("2", "5"));
    println!("{:?}", add("?", "5"));
}
> Add a third input. Confirm that bad data in any position produces Err.
> What happens at ? on Err here?|Returns an error immediately|Substitutes zero|Retries parsing|The caller receives the error and can choose a response.
---
Panics & custom errors|8
> Panic means a computation cannot proceed normally. ~unwrap~ panics on Err or None. ~expect~ adds a message explaining an assumption. Prefer handling user mistakes with Result so the caller can correct them.
Design an error enum when callers need to distinguish cases. ~map_err~ translates a lower-level error. Deriving Debug generates a developer-readable representation for ~{:?}~. Public error types can implement Display and std::error::Error for integration.
> !#[derive(Debug)]
enum Problem { Invalid, TooFar }
fn distance(s: &str) -> Result<u32, Problem> {
    let n = s.parse::<u32>().map_err(|_| Problem::Invalid)?;
    if n > 100 { return Err(Problem::TooFar); }
    Ok(n)
}
fn main() {
    println!("{:?}", distance("120"));
}
> Add a Zero case. Test zero, one, 100, 101 and invalid text.
> How should a normal input mistake be represented?|A recoverable Result|Always panic|A compiler error|Returning a typed error lets the caller choose a helpful response.
---
Reading standard input|8
> A terminal program can receive text through standard input. In this editor, fill Input before pressing Run. ~read_line~ appends to a mutable String and reports bytes read. It normally includes the newline. Zero bytes means end of input.
Trim before parsing. Deal with the I/O error separately from bad digits so the user gets the right feedback. On desktop ~std::env::args().skip(1)~ iterates command-line arguments after the executable name. Standard input and command-line arguments are separate channels.
> !use std::io;
fn main() -> io::Result<()> {
    let mut line = String::new();
    io::stdin().read_line(&mut line)?;
    match line.trim().parse::<u32>() {
        Ok(n) => println!("{n} km"),
        Err(_) => println!("Enter a whole number"),
    }
    Ok(())
}
> Type 18 in Input and run. Try a blank line and negative number. Then read a second line into a fresh buffer.
> Why trim a line before parsing?|To remove the trailing newline|To convert to an integer|To print it|Whitespace can cause numeric parsing to fail.
> {"stdin":"18\n"}
---
Files, paths & buffering|9
> A Path borrows a filesystem path. A PathBuf owns one and can join components with platform separators. On desktop ~std::fs::read_to_string("log.txt")?~ reads a small UTF-8 file and ~std::fs::write("copy.txt", text)?~ creates or replaces a file. Use a Result-returning function. Always check the destination because write replaces existing contents.
For a large file, open it with ~std::fs::File::open(path)?~ and wrap it in ~std::io::BufReader::new(file)~. Its lines iterator yields one Result at a time. The example uses an in-memory Cursor with the same BufRead interface. The browser runner cannot access your phone’s files.
> !use std::io::{self, BufRead, Cursor};
fn main() -> io::Result<()> {
    let file = Cursor::new("fern\noak\n");
    for line in file.lines() {
        println!("{}", line?);
    }
    Ok(())
}
> Skip blank lines and count the rest. Describe which expression to replace to use a file on desktop.
> Why process a large file line by line?|Limit memory used at once|Avoid all errors|Sort automatically|Buffered reads let you process data without loading the whole file.
`,
)
unit(
  'Generics & traits',
  'Write reusable behavior without giving up compile-time checks.',
  String.raw`
Generic functions & types|7
> A type parameter stands for a type chosen at the call site. Declare it in angle brackets before using it in parameters or fields. Two uses of T in the same instantiation mean the same type. Use separate names when types may differ.
For ordinary generic calls the compiler can generate specialized versions for each concrete type. This is called monomorphization. The body must still be valid for every allowed T, so you cannot assume a T supports addition.
> !struct Pair<T> { left: T, right: T }
fn flip<T>(p: Pair<T>) -> Pair<T> {
    Pair { left: p.right, right: p.left }
}
fn main() {
    let p = flip(Pair { left: 1, right: 2 });
    println!("{} {}", p.left, p.right);
}
> Flip a pair of Strings. Try combining one integer and one string. Explain why this definition rejects it.
> What does Pair<T> require here?|Both fields use one type|Both fields are integers|Both fields implement Copy|The same type parameter is reused for both fields.
---
Defining & implementing traits|8
> A trait names a capability. Required methods have signatures ending with a semicolon. A method with a body supplies a default that an implementation may override. An impl connects that contract to a concrete type.
You can generally implement your own trait for other types or an existing trait for your own local type. These coherence rules prevent unrelated packages from supplying conflicting implementations.
> !trait Describe {
    fn name(&self) -> &str;
    fn describe(&self) { println!("Place: {}", self.name()); }
}
struct Hill(String);
impl Describe for Hill {
    fn name(&self) -> &str { &self.0 }
}
fn main() {
    Hill("Pine".into()).describe();
}
> Implement Describe for Lake. Override describe to print a different prefix.
> Which method must Hill provide?|name|describe|main|The trait already supplies a default describe method.
---
Trait bounds & where|7
> Use ~T: Display~ to promise a generic value can be formatted with ~{}~. Multiple capabilities are joined with ~+~. Move long constraints after the signature with where. Bounds tell both the caller and compiler which operations are legal.
~impl Display~ in argument position is shorthand for an anonymous generic parameter. Two separate impl Display arguments may have different types. Named T lets you require them to be the same.
> !use std::fmt::Display;
fn larger<T>(a: T, b: T)
where T: Ord + Display {
    let win = if a >= b { a } else { b };
    println!("{win}");
}
fn main() {
    larger(4, 7);
    larger("ash", "oak");
}
> Remove Display and read the diagnostic. Restore it and compare two owned Strings.
> Which bound enables ordinary {} formatting?|Display|Clone|Default|The Display trait defines user-facing formatting.
---
Trait objects & dispatch|9
> ~&dyn Trait~ borrows a value whose exact type can vary at runtime. The reference includes information to look up a method implementation. This dynamic dispatch allows different concrete types in one collection.
A generic T normally chooses the implementation at compile time. Use a trait object for mixed values when the trait is dyn-compatible. For instance, methods requiring an unspecified concrete Self as a return value may prevent dynamic calls. ~Box<dyn Trait>~ owns the hidden value.
> !use std::fmt::Display;
fn main() {
    let n = 42;
    let label = "distance";
    let items: [&dyn Display; 2] = [&label, &n];
    for item in items { println!("{item}"); }
}
> Add a boolean. Try removing the array type annotation and explain the mismatch.
> What can change between the array elements?|The concrete type behind each reference|The array length|The required trait|Both references implement the same interface using different types.
---
Associated types & From|8
> An associated type belongs to a trait implementation. Iterator defines Item so each particular iterator tells consumers what next returns. Refer to it as ~I::Item~ when I is an Iterator. A bound can constrain it, such as ~Iterator<Item = u32>~.
The From trait describes an infallible conversion. Implement From for your destination and Rust supplies the reverse calling style with Into. For conversions that can fail prefer TryFrom. A newtype wraps an existing type to give it domain meaning.
> !struct Meters(u32);
impl From<u16> for Meters {
    fn from(n: u16) -> Self { Self(u32::from(n)) }
}
fn first<I: Iterator>(mut it: I) -> Option<I::Item> {
    it.next()
}
fn main() {
    let m: Meters = 8u16.into();
    println!("{:?}", first(0..m.0));
}
> Replace 0..m.0 with a string’s chars iterator. What is Item now?
> What does Iterator::Item describe?|The yielded value type|The iterator length|The caller’s lifetime|Each Iterator implementation defines its item type.
`,
)
unit(
  'Closures, iterators & pointers',
  'Transform collections and choose how data is owned or shared.',
  String.raw`
Closures & captures|7
> A closure is a callable expression such as ~|n| n + offset~. Between the bars are parameters. The body can use names from the surrounding scope. Rust infers types from use, usually choosing one concrete type per parameter.
A closure may borrow, mutate or consume captured values. Fn can be called through a shared reference, FnMut may change its state, and FnOnce can consume captured data. A move closure takes captures by value, which is useful when work must outlive the current scope.
> let mut count = 0;
let mut tick = || {
    count += 1;
    count
};
println!("{}", tick());
println!("{}", tick());
> Capture a step size and increment by that amount. Predict why tick needs mut.
> Why is tick mutable?|It updates captured state|All closures require mut|It takes no inputs|Calling the closure mutates count through its captured borrow.
---
Iterator pipelines|8
> An iterator yields Option values through next. ~iter()~ borrows elements, ~iter_mut()~ borrows them mutably and ~into_iter()~ on an owned vector consumes it. Each produces different item types.
Adaptors such as filter and map are lazy. Filter keeps items whose predicate returns true. Map transforms items. A consumer like sum or collect drives the work. Here copied turns references into integers before filtering. Filter still lends its predicate a reference to each item.
> let nums = vec![1, 2, 3, 4];
let squares: Vec<i32> = nums.iter().copied()
    .filter(|n| *n % 2 == 0)
    .map(|n| n * n)
    .collect();
println!("{squares:?}");
println!("{nums:?}");
> Sum the odd squares with sum::<i32>() in place of collect. Change the destination type too.
> What causes this lazy pipeline to run?|collect|Declaring nums|Writing map alone|Collect requests items until the iterator is exhausted.
---
Fold, zip & fallible collect|8
> Fold takes an initial accumulator and combines it with one item at a time. For the sum start at zero. For a product start at one. Zip pairs two streams and ends when the shorter ends. Enumerate attaches a zero-based index.
Collect can turn an iterator of Results into a Result containing a vector. It stops at the first error. Use filter_map with ~.ok()~ only when discarding bad input really is the desired behavior.
> let parsed: Result<Vec<i32>, _> = "2 4 6"
    .split_whitespace().map(str::parse).collect();
if let Ok(nums) = parsed {
    let cost = nums.iter().zip([1, 2, 3])
        .fold(0, |sum, (n, rate)| sum + n * rate);
    println!("{cost}");
}
> Insert invalid text. Replace if let with match to report the error instead of silently skipping it.
> When does zip end?|When either iterator ends|When both have identical length|Only when the first ends|Every output requires a member from both streams.
---
Box & recursive data|8
> A recursive enum cannot contain another instance of itself directly without some boundary. Its size would need to include another entire value forever. A Box is a fixed-size owning pointer to data allocated on the heap.
The end variant terminates the chain at runtime. Matching on a reference borrows the contents. Deref coercion turns a borrowed Box into a reference to its target for the recursive call. For ordinary sequential data, a Vec is often simpler.
> !enum List { Node(i32, Box<List>), End }
fn sum(list: &List) -> i32 {
    match list {
        List::End => 0,
        List::Node(n, rest) => *n + sum(rest),
    }
}
fn main() {
    let list = List::Node(4, Box::new(List::End));
    println!("{}", sum(&list));
}
> Add a second node. Sketch which part has a known size regardless of the number of nodes.
> Why box the next node?|Give the enum a finite size|Make integers mutable|Prevent all recursion|The pointer size is known even when the chain length is unknown.
---
Rc, Weak & RefCell|9
> Rc counts shared owners on one thread. Cloning an Rc increments a reference count instead of copying the inner value. The value is dropped when the last strong owner leaves. Use Weak for back references so cycles do not keep values alive forever.
RefCell enforces shared or exclusive borrowing at runtime. Overlapping incompatible borrows panic. Keep guards short or use try_borrow_mut to handle a conflict. Pair Rc and RefCell only when multiple owners genuinely need mutation.
> !use std::{cell::RefCell, rc::Rc};
fn main() {
    let a = Rc::new(RefCell::new(1));
    let b = Rc::clone(&a);
    *b.borrow_mut() += 2;
    println!("{}", a.borrow());
    println!("{}", Rc::strong_count(&a));
}
> Drop b before checking the count. Why does the updated number remain available?
> When are RefCell borrow conflicts detected?|At runtime|Only at linking|Never|RefCell uses runtime guards to check borrowing rules.
`,
)
unit(
  'Building Rust packages',
  'Organize code, test behavior and prepare a release with Cargo.',
  String.raw`
Packages, crates & modules|8
> A package has a Cargo.toml manifest and can contain a library crate and binary crates. Each crate is a compilation unit. The crate root is usually src/lib.rs for a library or src/main.rs for a binary. A module groups names inside a crate.
Items are private by default. Use pub to expose an API and keep implementation details private. Paths start at crate for the root, self for the current module or super for its parent. On disk replace the inline body with ~mod trail;~ and move its contents to src/trail.rs.
> !mod trail {
    fn step() -> u32 { 2 }
    pub fn round_trip() -> u32 { step() * 2 }
}
use crate::trail::round_trip;
fn main() { println!("{}", round_trip()); }
> Call trail::step from main to see the privacy error. Restore privacy and expose a new public calculation instead.
> Which file is the conventional library root?|src/lib.rs|Cargo.lock|src/main.rs|Cargo uses lib.rs for the default library target.
---
Dependencies & workspaces|8
> Cargo reads the package name, version and edition under [package] in Cargo.toml. An edition such as "2024" selects language rules. Add a third-party library on desktop with ~cargo add serde --features derive~. This records a dependency and enables its optional derive feature. The in-app runner uses the standard library only.
Cargo.lock records exact resolved versions. Commit it for reproducible application builds. Use ~cargo tree~ to inspect indirect dependencies. In semantic versioning a release 1.3.2 means major 1, minor 3 and patch 2. A requirement of "1.3" normally permits compatible versions below 2.0.
For related packages use a root Cargo.toml with [workspace], then ~members = ["corelib", "cli"]~ and ~resolver = "3"~ on separate lines. A member can use a sibling with ~corelib = { path = "../corelib" }~ under [dependencies]. Here the module stands in for a reusable library.
> !mod corelib {
    pub fn double(n: u8) -> u16 { u16::from(n) * 2 }
}
fn main() { println!("{}", corelib::double(8)); }
> Write the two manifest sections in your notes. Explain which dependency the shared code avoids.
> Which file records resolved dependency versions?|Cargo.lock|src/lib.rs|README.md|Cargo uses the lockfile to reproduce the selected versions.
---
Unit & integration tests|9
> A test arranges inputs, calls code and asserts a result. Cover the normal case, the boundary itself and values on either side. An assertion panics on failure. Include a message when the purpose of the case would be unclear.
Here main runs assertions so you can test offline. On desktop run ~cargo test~. A function marked #[test] is discovered by the test harness. Place private tests in a #[cfg(test)] module with ~use super::*;~. Files under tests/ are separate crates that can exercise a library through its public API.
> !fn allowed(age: u8) -> bool { age >= 12 }
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn boundary() { assert!(allowed(12)); }
}
fn main() {
    assert!(!allowed(11));
    assert!(allowed(12));
    assert!(allowed(13));
    println!("Three checks passed");
}
> Change >= to > and run. Identify the failing boundary before repairing the implementation.
> Which command discovers #[test] functions?|cargo test|cargo tree|cargo run|Cargo builds a test harness and runs the discovered cases.
---
Documentation & debugging|7
> Triple slash comments document the next item. Inner ~//!~ comments describe their enclosing module. Document units, failure cases and examples. ~cargo doc --no-deps~ generates documentation, and cargo test can compile Rust examples in library documentation.
Reduce a bug to one failing input. State the expected and observed values. ~dbg!~ prints a value with its source location to standard error and returns the value. Borrow large values when inspecting them to avoid a move. Standard error also carries diagnostics, so inspect the exit result to distinguish failure.
> !/// Returns whole hours, discarding remaining minutes.
fn hours(minutes: u32) -> u32 {
    dbg!(minutes) / 60
}
fn main() {
    assert_eq!(hours(119), 1);
    println!("{}", hours(120));
}
> Write a failing assertion for a rounding requirement, then decide whether the requirement or calculation needs changing.
> Which comment documents the next item?|/// A summary|// A note|/* A note */|Three slashes start an outer documentation comment.
---
Formatting, linting & releases|8
> Before a release run ~cargo fmt --check~ to detect formatting changes. ~cargo fmt~ applies them. ~cargo clippy --all-targets -- -D warnings~ runs extra checks and treats warnings as errors. Read each suggestion in context. Run the tests again after edits.
~cargo build --release~ makes an optimized build under target/release. Some checks and optimization settings differ between debug and release. Validate both with ~cargo test~ and ~cargo test --release~. Use explicit checked arithmetic when behavior must stay identical.
A handoff should include a manifest, source, application lockfile, README with sample inputs and outputs, and tests. Verify the instructions in a fresh directory before tagging a version.
> let n = 250u8;
println!("{:?}", n.checked_add(10));
println!("{}", n.saturating_add(10));
println!("{}", n.wrapping_add(10));
> Explain the three output values. Choose a policy for summing distances where silently losing data is unacceptable.
> What builds an optimized executable?|cargo build --release|cargo fmt|cargo tree|The release profile enables optimizations.
`,
)
unit(
  'Advanced Rust',
  'Explore concurrency, async execution, macros and the boundary of safe Rust.',
  String.raw`
Threads, move & join|8
> A thread is an independently scheduled path of execution. On desktop ~let h = std::thread::spawn(move || data.len());~ moves a vector into a new thread. ~let n = h.join().expect("worker panicked");~ waits for completion and retrieves the value. Dropping the handle alone detaches it.
Thread scheduling is unpredictable. Keep inputs independent and combine results explicitly. Send types can cross thread boundaries, and Sync types can be shared by reference across threads. Rc is neither. The browser target lacks native threads, so run the same owned closure directly here.
> let data = vec![2, 5, 9];
let worker = move || data.iter().sum::<i32>();
let total = worker();
println!("{total}");
> Try to use data after creating worker. Write the spawn and join version in your notes, passing worker to spawn.
> What retrieves a spawned thread’s result?|join|clone|Dropping the handle|Join waits for termination and reports success or a panic.
---
Channels & shared state|9
> A channel passes owned messages between tasks. ~std::sync::mpsc::channel()~ creates a sender and a receiver. Sending moves a non-Copy value. Receiver iteration stops after all senders drop and buffered messages drain. Waiting for a message while holding the last sender can block forever.
For shared updates across threads use ~Arc<Mutex<T>>~. Arc provides atomic reference counting. Mutex protects access while a lock guard lives. Keep lock scope short and acquire multiple locks in consistent order to avoid deadlocks. This example demonstrates the lock without native threads.
> !use std::sync::{Arc, Mutex};
fn main() {
    let count = Arc::new(Mutex::new(0));
    let other = Arc::clone(&count);
    {
        let mut guard = other.lock().unwrap();
        *guard += 1;
    }
    println!("{}", count.lock().unwrap());
}
> Add a second short update after the first guard is dropped. Explain which type shares ownership and which protects writes.
> What releases a Mutex lock normally?|Dropping the guard|Cloning the Arc|Printing the data|The guard owns the right to access the protected value.
---
Async, await & futures|10
> Calling an async function constructs a Future describing work. A future advances when polled by an executor. It returns Ready with a value or Pending until woken. Await can suspend the enclosing async task while other tasks make progress. Concurrency does not guarantee parallel CPU execution.
This small future needs no I/O and completes on the first poll. Pin keeps it at a stable location for polling. A no-op waker is appropriate for this single demonstration only. Real timers or sockets need an executor that handles wakeups. On desktop an async runtime such as Tokio provides that machinery.
> !use std::{future::Future, task::{Context, Waker}, pin::pin};
async fn twice(n: i32) -> i32 { n * 2 }
fn main() {
    let mut job = pin!(async { twice(8).await + 1 });
    let mut cx = Context::from_waker(Waker::noop());
    println!("{:?}", job.as_mut().poll(&mut cx));
}
> Change the calculation to await two calls. Predict the Ready value and explain why creating the future alone is insufficient.
> What advances a future?|Polling it|Declaring an async function|Creating a module|An executor polls the future and reacts to its state.
---
Declarative macros|8
> A function receives values. A macro can match source tokens and expand to new code. With macro_rules each arm has a pattern and an expansion. A metavariable like ~$x:expr~ matches one expression. Rust checks the expanded code.
Avoid evaluating arguments twice if they might have side effects. Bind to a local inside a block and reuse it. Derive macros such as Debug are a different family called procedural macros, implemented as code that processes token streams.
> !macro_rules! twice {
    ($x:expr) => {{
        let value = $x;
        value + value
    }};
}
fn main() { println!("{}", twice!(3 + 4)); }
> Make a triple macro and try an expression as its argument. When could a normal function be clearer?
> When does macro expansion happen?|During compilation|After the program exits|On each button click at runtime|Macros produce code that the compiler checks.
---
Unsafe Rust & API design|8
> Safe Rust relies on invariants established by the compiler and standard library. Unsafe operations include dereferencing raw pointers and calling unsafe functions. An unsafe block permits specific operations. It does not disable the ordinary type and borrow rules.
For example, a raw pointer might outlive its allocation. Before reading through one you would have to establish validity, alignment, initialization and compatible access. Prefer a checked slice operation when it expresses the same intent. Keep any necessary unsafe implementation small and document its safety contract. Foreign function interfaces also require matching calling conventions and ownership agreements.
> !fn lookup(data: &[u8], i: usize) -> Option<u8> {
    data.get(i).copied()
}
fn main() {
    println!("{:?}", lookup(&[1, 2], 9));
}
> Write assertions for the first, last and one-past-last indices. Explain why this interface needs no unsafe block.
> What does unsafe change?|Permits specific unchecked operations|Disables all type checking|Makes every operation fast|The programmer assumes responsibility for particular safety invariants.
`,
)
unit(
  'Capstone · Trail log',
  'Build a command-line trip tracker from a blank file, test it and package it.',
  String.raw`
Plan the command-line app|10
> Build a program called trail_log. Each input line is a place name, a comma and a whole distance in kilometers. Ignore blank lines, report the line number for bad records, and print the count and total for valid trips. An empty file should give zero trips. Limit each distance to 1 through 1000. Names can have spaces but no commas.
Separate the work into a Trip struct, a parser for one line, a report function for many lines and a main function for input and output. Start with a hard-coded sample. Decide expected results before writing logic. For Lake,4 and Ridge,7 the answer is 2 trips and 11 km.
> let input = "Lake,4\nRidge,7";
for (i, line) in input.lines().enumerate() {
    println!("{}: {line}", i + 1);
}
> Write three acceptance examples in Notes. Include an empty input, a malformed distance and an extra comma. Keep these for the final challenge.
> Why separate parsing from input?|Test parsing with plain strings|Eliminate all errors|Avoid defining a type|Separating I/O gives deterministic tests without a terminal.
---
Model & validate a record|12
> Give Trip an owned name so it can survive the input buffer. Use u32 for a nonnegative distance. Keep the record valid by checking before construction. split_once separates the first comma. A second comma will cause numeric parsing to fail.
Use a Result with short static messages for now. A missing field starts as None. Convert it to Err with ok_or. Trim before validation and convert a good name to owned text only after the checks.
> !#[derive(Debug)]
struct Trip { name: String, km: u32 }
fn parse(s: &str) -> Result<Trip, &'static str> {
    let (name, raw) = s.split_once(',').ok_or("missing comma")?;
    let name = name.trim();
    if name.is_empty() { return Err("missing place"); }
    let km = raw.trim().parse().map_err(|_| "bad number")?;
    if !(1..=1000).contains(&km) { return Err("out of range"); }
    Ok(Trip { name: name.to_owned(), km })
}
fn main() {
    let trip = parse(" Lake ,4").unwrap();
    println!("{}: {} km", trip.name, trip.km);
}
> Add assertions that parse rejects zero, an empty place and an extra comma. Replace static strings with an enum as a stretch task.
> Why create an owned name?|It can outlive the input buffer|It guarantees uniqueness|It parses the distance|An owned String decouples the record from the borrowed line.
---
Aggregate without losing errors|12
> Process one record at a time. Enumerate before skipping blanks to preserve original line numbers. A bad line should produce feedback and allow the next line to run. Using ? on parse directly in the outer loop would instead end a Result-returning function.
The example stands in for your parser with prepared Results. Replace them with calls to parse in your own version. Widen each u32 to u64 before summing. For a service processing unbounded input use checked_add and report overflow explicitly.
> let rows = [Ok(4u32), Err("bad number"), Ok(7)];
let (mut count, mut total) = (0usize, 0u64);
for (i, row) in rows.into_iter().enumerate() {
    match row {
        Ok(km) => { count += 1; total += u64::from(km); }
        Err(e) => eprintln!("Line {}: {e}", i + 1),
    }
}
println!("{count} trips, {total} km");
> Combine this with your parser and input.lines(). Write a function report returning the pair (count, total) for tests.
> Why enumerate before removing blank lines?|Keep original line numbers|Prevent integer overflow|Make iteration parallel|Skipping first would renumber later records.
---
Connect input & test cases|12
> Read standard input to a String using the Read trait. A terminal signals end of input with Ctrl+D on Unix or Ctrl+Z then Enter on Windows. The app passes the whole Input field at once. Use main only for I/O and call report on the borrowed string.
Compile after each change. Check the empty file, the lower and upper limits, malformed rows between good ones and leading spaces. Compare the result tuple to a literal with assert_eq. Correct results matter even when diagnostics are present. Put diagnostics on standard error to keep output usable in a pipeline.
> !use std::io::{self, Read};
fn main() -> io::Result<()> {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text)?;
    println!("Input lines: {}", text.lines().count());
    Ok(())
}
> Add your functions above main and replace the print with the report. Verify that the supplied input gives two valid trips and 11 km.
> Where should invalid-line messages go?|Standard error|The source file|Cargo.toml|This keeps standard output available for the summary.
> {"stdin":"Lake,4\nBad,x\nRidge,7"}
---
Ship your first Rust project|15
> Rebuild the tracker without copying the examples. Open Trail log in Practice for a blank editor, sample data, automatic checks and an optional reference solution. Download your source as a Cargo package when you are ready. Run the three sample cases again after any refactor.
On a desktop unpack the folder, enter it in a terminal and run ~cargo check~, ~cargo fmt~, ~cargo test~ and ~cargo run~. To feed a saved file use ~cargo run < trips.txt~ on Unix or ~Get-Content trips.txt | cargo run~ in PowerShell. For a library split, move Trip, parse and report to src/lib.rs. Make report public and call ~trail_log::report~ from main.
Finish with ~cargo build --release~. Document the exact input format and invalid record behavior. Extend it on your own with a BTreeMap of distance by place, add a regression test and update the README. Being able to make and verify that change independently is the milestone.
> let cases = [("Lake,4", (1, 4)), ("", (0, 0))];
for (input, expected) in cases {
    println!("{input:?} should yield {expected:?}");
}
> Open Practice and implement Trail log from scratch. Add tests for repeated places and a zero-length trip before packaging.
> What should you verify after a refactor?|The same acceptance cases still pass|Only the source length|Only the package name|Refactoring improves structure while preserving specified behavior.
`,
)
extend(unit)
// Present the capstone last while retaining its original module and lesson IDs.
export const path = [...modules.slice(0, 11), ...modules.slice(12), modules[11]]
const firstWebModule = modules.length
webCourse(unit)
export const webModuleIds = new Set(modules.slice(firstWebModule).map((m) => m.id))
path.push(...modules.slice(firstWebModule))
const firstExamplesModule = modules.length
examplesCourse(unit)
path.push(...modules.slice(firstExamplesModule))
export const order = path.flatMap((m) => m.items)
