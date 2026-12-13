export function examplesCourse(unit) {
  unit('Patterns, names & formatting', 'Read the Rust syntax that comes up once your programs grow.', String.raw`
Declare now, initialize later|5|let ticket|2
> Imagine a counter that issues either a regular ticket or a priority ticket. You can name the result before you know which branch will fill it in.
The rule is simple. Every path that reaches the print must assign a value first. Both branches below do that. The compiler can check the paths without running your program.
> let priority = true;
let ticket;
if priority { ticket = 2; } else { ticket = 1; }
println!("{ticket}");
> Delete the else branch and read the error. Restore it and change priority to false.
> Why is ticket readable after the if?|Both branches initialize it|All integers start at zero|Declaring it initializes it|Rust checks that a value was assigned on every path.
> Follow the true branch. It writes 2 into ticket. If you flip priority, the other branch writes 1 instead.
---
Freezing a binding & moving part of a struct|7|let route = route|Lake: 4
> You can start with a value you are allowed to edit and then shadow it with a binding you can only read. That is what happens when the second route below omits mut.
You can also take one field out of a struct. Rust calls this a partial move. You can still read a field you left behind. You cannot use the whole struct after taking one of its owned fields. Use ref in a pattern to borrow the matching field instead.
> !struct Route { name: String, km: u32 }
fn main() {
    let mut route = Route { name: String::from("Lake"), km: 3 };
    route.km += 1;
    let route = route;
    let Route { name, ref km } = route;
    println!("{name}: {km}");
}
> Borrow name with ref instead of moving it. Then print route.name too.
> What happens to name in the original pattern?|Its String moves|Its String is cloned|It becomes a static string|The pattern takes ownership of name and borrows km.
> The distance becomes 4 before shadowing. The name is moved out and km is read through a reference.
---
Enum names & numeric discriminants|6|repr(u8)|Trail code: 2
> Imagine a trail device that stores one small number for each difficulty. A fieldless enum lets you give each of those numbers an understandable name.
The chosen number is called a discriminant. A use declaration can bring variants into scope so you can write Hard directly. Casting an enum variant to a number is allowed here because the variants carry no extra data. To read unknown numbers back, use match and handle invalid values.
> !#[repr(u8)]
enum Grade { Easy = 1, Hard = 2 }
fn main() {
    use Grade::{Easy, Hard};
    assert_eq!(Easy as u8, 1);
    println!("Trail code: {}", Hard as u8);
}
> Add a Moderate variant with its own code. Write a match that accepts the three known codes.
> How should you decode a number that might be invalid?|Match known numbers and handle the rest|Assume every byte is a grade|Clone the number|Only explicitly recognized values should become a Grade.
> Hard has the explicit discriminant 2. The cast reads that number, and the print adds the label.
---
Binding in match & repeating with while let|7|while let|8
> Suppose your stack holds distances you still need to record. Pop hands you Some while there is another number and None when the stack is empty. A while let loop keeps going as long as its pattern fits.
An at sign in a pattern gives a name to the value that matched. Here n is available only in the arm that accepts numbers from 5 through 9. A leading ampersand pattern can match a reference to a value.
> let mut distances = vec![3, 8];
while let Some(distance) = distances.pop() {
    match &distance {
        &(n @ 5..=9) => println!("{n}"),
        _ => {}
    }
}
> Add 5 and 10 to the stack. Predict which values print and in what order.
> When does while let stop here?|When pop returns None|When the wildcard arm runs|After the first print|The loop ends as soon as the Some pattern fails.
> A stack returns its latest item first. Eight passes the range test, three does not, and the following pop returns None.
---
Format numbers & display a list|8|write!(f|[01:4, 02:7]
> You want a report people can scan without reading Rust's debug output. Give your own type a Display implementation that chooses the brackets, commas and number padding.
A formatting call can write into the formatter with write!. The question mark forwards any formatting error. The formatter accepts flags, so 02 means zero padding to at least two characters. Other useful flags include x for hexadecimal and .2 for two decimal places on a float.
> !use std::fmt;
struct Readings(Vec<u32>);
impl fmt::Display for Readings {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "[")?;
        for (i, value) in self.0.iter().enumerate() {
            if i > 0 { write!(f, ", ")?; }
            write!(f, "{:02}:{value}", i + 1)?;
        }
        write!(f, "]")
    }
}
fn main() { println!("{}", Readings(vec![4, 7])); }
> Try an empty list. Then print the values in hexadecimal with lower-case letters.
> Why use a wrapper type here?|It lets us define our own Display format|Formatting can only print structs|Vec has no iterator|The wrapper is defined in our crate and can implement Display.
> The first item skips the comma. The second inserts one before its number. Every item gets a one-based index.
---
Literal suffixes, casts & inference|6|300u16|44 300
> When Rust sees 300, it asks what kind of number you need. A suffix such as u16 answers directly. A later operation can also give the compiler enough information to infer the type.
A narrowing as cast can discard bits. Compare it with u8::try_from when a value outside the range should give you an error. For 300, the low eight bits contain 44. TryInto performs the same checked conversion from the input side. Into likewise gives you the input-side spelling of a From conversion.
You may also see literals like ~0xff~, ~0b1111~ or ~1_000~. The first two use hexadecimal and binary. The underscores just make a number easier to read.
> let original = 300u16;
let narrow = original as u8;
let mut items = Vec::new();
items.push(original);
println!("{narrow} {}", items[0]);
> Replace the as cast with u8::try_from and print its Result with Debug formatting.
> What type will items contain?|u16|u8|Any numeric type at once|The push tells Rust the vector element type.
> Only narrow is a byte. The vector receives original, so it keeps the full 300.
`)
  unit('Functions, generics & lifetimes', 'Choose the right relationship between inputs, outputs and types.', String.raw`
Pass a closure or a function|8|FnMut|7
> A higher-order function takes or returns another function. Think of it as a recipe where you hand in one step, such as the rule for picking a score.
Rust gives every closure its own type. Use Fn when the callable only needs shared access to what it captures, FnMut when it needs mutable access, and FnOnce when it may consume something it captures. A plain function fits these bounds too. Use iterator any for a yes or no answer and find when you need the matching item.
> !fn first_match(mut keep: impl FnMut(&u32) -> bool) -> Option<u32> {
    [2, 7, 9].into_iter().find(|value| keep(value))
}
fn main() {
    let cutoff = 5;
    let mut checks = 0;
    let result = first_match(|value| { checks += 1; *value > cutoff });
    assert_eq!(checks, 2);
    println!("{}", result.unwrap());
}
> Swap find for any and change the result type. Try passing a plain predicate function.
> Why is FnMut appropriate for this closure?|It updates checks|It consumes cutoff|It returns Option|Updating the captured counter requires mutable access.
> Two fails. Seven passes. Find stops immediately, so the closure never sees nine.
---
Return a closure with impl Trait|7|impl Fn|9
> Say you want a reusable function that adds one fixed bonus. Build the rule once, then call it for each score. The function returns a closure that remembers the bonus.
The return type impl Fn tells the caller what the value can do. Rust knows the concrete closure type even though you do not need its name. Move makes this closure own the captured value so it can still use it after with_bonus returns.
> !fn with_bonus(bonus: i32) -> impl Fn(i32) -> i32 {
    move |score| score + bonus
}
fn main() {
    let boost = with_bonus(4);
    println!("{}", boost(5));
}
> Create two different bonus functions and call both with the same score.
> Where does 4 live after with_bonus returns?|Inside the returned closure|In the caller's score variable|In a global constant|Move captures the bonus into the returned value.
> The first call makes a callable that carries 4. The second call passes 5 to that callable and gets 9.
---
Functions that never return|6|-> !|5
> What value comes back from a function that always panics? None. Rust spells the return type of a function that cannot return normally with an exclamation mark.
A diverging branch can sit beside a branch that produces a number. Rust knows the diverging branch will never need to produce that number. An unconditional loop with no break is another example.
> !fn missing() -> ! { panic!("a distance is required") }
fn main() {
    let distance = match Some(5) {
        Some(value) => value,
        None => missing(),
    };
    println!("{distance}");
}
> Change Some to None and inspect the failure. Try returning a Result instead if missing data is expected.
> What does the return type ! promise?|The function never returns normally|The function returns false|The function returns an empty tuple|There is no value to pass back to the caller.
> The Some arm yields 5. The error arm can fit this match because it can never return a competing value.
---
Generic implementations & marker bounds|7|impl<T>|2
> Say you have a reusable shelf that can hold a book or a number. An impl with a type parameter gives every shelf the same method. A separate impl for a concrete type can add a method only that shelf should have.
Trait bounds describe what a generic operation requires. A marker trait has no methods. It still lets the compiler check that a type has the property your API expects. You can combine bounds with a plus sign or put them in a where clause.
> !struct Shelf<T>(T);
trait Countable {}
impl Countable for u32 {}
impl<T> Shelf<T> { fn item(&self) -> &T { &self.0 } }
impl Shelf<u32> { fn doubled(&self) -> u32 { self.0 * 2 } }
fn inspect<T>(shelf: &Shelf<T>) -> &T where T: Countable + Copy { shelf.item() }
fn main() {
    let shelf = Shelf(1u32);
    assert_eq!(*inspect(&shelf), 1);
    println!("{}", shelf.doubled());
}
> Try calling doubled on a Shelf containing text. Decide which method belongs on all shelves.
> Can a marker trait constrain a type without methods?|Yes|Only if it has a return value|Only for structs|The bound checks which types implement the trait.
> Shelf can store any T. The doubled method only exists for Shelf of u32, and inspect also checks its bounds.
---
PhantomData & separate units|8|PhantomData<U>|5
> Have you ever added two numbers that looked alike but had different units? Let Rust reject that mistake before the program runs. Give each measurement a type parameter for its unit.
PhantomData marks a type parameter that your struct uses for type checking without storing a value of that type. The add function below requires both values to use the same U.
> !use std::marker::PhantomData;
struct Km;
struct Miles;
struct Distance<U>(u32, PhantomData<U>);
fn add<U>(a: Distance<U>, b: Distance<U>) -> Distance<U> { Distance(a.0 + b.0, PhantomData) }
fn main() {
    let a = Distance::<Km>(2, PhantomData);
    let b = Distance::<Km>(3, PhantomData);
    let _other = Distance::<Miles>(3, PhantomData);
    println!("{}", add(a, b).0);
}
> Replace b with _other in the call. Read the mismatch, then restore kilometers.
> What does the marker buy us?|A compiler check for matching units|Automatic conversion to kilometers|An extra stored unit value|The type parameter distinguishes the units without storing a unit instance.
> Both arguments choose Km, so add works on their two stored numbers and returns another kilometer distance.
---
Lifetime bounds, coercion & static|9|T: 'a|ridge
> A lifetime is a promise about how long a borrow can be used. When a function accepts T: 'a, any borrows inside T must stay valid for at least 'a. The bound does not make the value live longer.
A long-lived reference can often be used for a shorter borrow. That is lifetime coercion. A string literal gives you a &'static str. A T: 'static bound is different from a static reference. Owned data such as String can satisfy the bound because it carries no short-lived borrows.
> !trait Label<'a> { fn text(&self) -> &'a str; }
struct Sign<'a>(&'a str);
impl<'a> Label<'a> for Sign<'a> { fn text(&self) -> &'a str { self.0 } }
fn shorten<'a, T: 'a>(_: &'a T, text: &'static str) -> &'a str { text }
fn main() {
    let marker = String::from("start");
    let sign = Sign(shorten(&marker, "ridge"));
    println!("{}", sign.text());
}
> Move sign outside the block that owns marker. Try to use it after that block and read the error.
> Does a lifetime annotation extend a value's life?|No|Yes, for literals only|Yes, until program exit|The annotation records a relationship the compiler must verify.
> The literal is valid for the whole program. The return signature still limits the borrow you receive to the lifetime chosen with marker.
`)
  unit('Macros, options & errors', 'Reduce repetition and keep failures understandable.', String.raw`
Match different macro inputs|7|macro_rules!|7
> Imagine you want one shortcut for two shapes of input. A declarative macro can recognize a single expression or a named form such as bonus followed by an expression.
The matcher is syntax. A fragment specifier like expr, ident or ty describes what can fill the slot. Arms are tried in order. Match a distinctive form before a more general one. Keep the expansion readable so diagnostics still make sense.
> !macro_rules! score {
    (bonus $value:expr) => { $value + 2 };
    ($value:expr) => { $value };
}
fn main() {
    assert_eq!(score!(4), 4);
    println!("{}", score!(bonus 5));
}
> Add a penalty arm. Call the macro with an arithmetic expression to see what expr accepts.
> What does expr ask the macro to match?|A Rust expression|Only an integer literal|A type name|An expression can be a literal, a variable or a larger computation.
> The bonus token picks the first arm. The expansion adds two to five and then the program prints the result.
---
Macro repetition, variadics & small DSLs|8|macro_rules!|9
> Want to pass an arbitrary number of steps without repeating the same print or addition yourself? A macro repetition turns each matched step into another copy of the expansion.
This macro defines a tiny domain-specific language for a route. Each entry looks like step followed by an expression. The plus quantifier requires at least one entry. A star allows none. You can also generate repeated function definitions from a list of identifiers when only the names differ.
> !macro_rules! route {
    ($(step $n:expr),+ $(,)?) => { 0 $(+ $n)+ };
}
fn main() { println!("{}", route!(step 2, step 3, step 4,)); }
> Add another step. Then change the repetition to allow an empty route.
> What does the first plus after the parenthesis mean?|At least one match|Add the first item twice|The entries must be positive|The quantifier belongs to the macro pattern, not arithmetic.
> The three step expressions expand into 0 + 2 + 3 + 4. The final comma is allowed by the optional trailing separator.
---
Chain optional values & choose defaults|8|and_then|7
> Start with a route setting that might be missing. You want to turn the text into a number and use a fallback when either step fails.
Use map if your next step returns a plain value. Use and_then if it already returns an Option. Or and get_or_insert evaluate their fallback arguments eagerly. Or_else and get_or_insert_with call their fallback only if they need it. The get_or_insert forms also write into the original option.
> !fn configured(raw: Option<&str>) -> Option<u32> {
    let text = raw?;
    Some(text).and_then(|s| s.parse().ok()).map(|n: u32| n + 1)
}
fn main() {
    let mut cached = configured(Some("bad"));
    assert_eq!(cached.or(Some(2)), Some(2));
    assert_eq!(cached.or_else(|| Some(3)), Some(3));
    cached.get_or_insert_with(|| 7);
    println!("{}", cached.unwrap());
}
> Try valid text and then None. Use get_or_insert with a precomputed value.
> Which method avoids creating Option inside Option?|and_then|map|unwrap|And_then flattens the optional result of the next step.
> Parsing bad text gives None. The first two fallback calls do not update cached, then get_or_insert_with stores 7.
---
Combine Option and Result deliberately|7|transpose|3
> A missing setting and a badly typed setting are two different situations. You want to use a default when the setting is absent and report an error when it is present but invalid.
When you map a parser over an Option, the result is an Option that may contain a Result. Transpose swaps the layers into a Result that may contain an Option. It makes the error easy to propagate with a question mark. Use a type alias when several functions share a long Result type.
> !type Parsed<T> = Result<T, std::num::ParseIntError>;
fn distance(raw: Option<&str>) -> Parsed<u32> {
    let value = raw.map(str::parse::<u32>).transpose()?;
    Ok(value.unwrap_or(3))
}
fn main() { println!("{}", distance(None).unwrap()); }
> Print the result for Some of a valid number and Some of invalid text. Explain why only None uses the default.
> What does transpose do here?|Swaps the Option and Result layers|Parses text into a number|Turns every error into None|The outer Result preserves a parse error.
> None becomes Ok(None) after transpose. The question mark unwraps Ok and the fallback turns the missing value into 3.
---
Wrap errors with useful context|9|map_err|line 2: invalid digit found in string
> An error that says the number was invalid is a start. A learner using your tool also needs to know which line failed. Add that context right where you parse the line.
Choose a custom error for callers who need to match specific cases. A boxed error can hold different error types when the caller only needs to report them. Implement Error::source on a wrapper to preserve the original cause. Use map_err to add context, or map to transform only successful values.
> !use std::{error::Error, fmt, num::ParseIntError};
#[derive(Debug)]
struct RowError { line: usize, source: ParseIntError }
impl fmt::Display for RowError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "line {}: {}", self.line, self.source)
    }
}
impl Error for RowError {
    fn source(&self) -> Option<&(dyn Error + 'static)> { Some(&self.source) }
}
fn load() -> Result<u32, Box<dyn Error>> {
    let n = "oak".parse::<u32>().map_err(|source| RowError { line: 2, source })?;
    Ok(n * 2)
}
fn main() { println!("{}", load().unwrap_err()); }
> Change oak to a number and print the success. Add a validation error without discarding the parse error's context.
> Which method exposes the original error?|source|clone|unwrap|Error::source preserves the causal chain.
> Parsing fails. Map_err adds the line number, the question mark converts the wrapper into a boxed error, and Display prints the context.
---
Unwind, abort & choosing Result|7|panic = "abort"|use Result for bad input
> What should happen if someone types a distance that is not a number? Give them a Result they can handle. Save panics for bugs or broken assumptions.
On native targets that support unwinding, a panic can walk back up the stack and drop local values. A profile configured to abort stops the process immediately. Catch_unwind cannot catch an abort. A browser runner may stop execution differently, so compare the strategies in a local Cargo project.
> let profile = r#"panic = "abort""#;
assert!(profile.contains("abort"));
assert!("lake".parse::<u32>().is_err());
println!("use Result for bad input");
> In a throwaway local project, add a type with Drop and a main that panics. Compare a normal debug run with a profile that aborts.
> Can catch_unwind catch a panic that aborts?|No|Only in release mode|Only if the error is boxed|An abort ends the process without unwinding.
> The browser sample displays the recommended handling for bad input. The local experiment lets you observe what the runtime does with a panic.
> # Cargo.toml
[profile.release]
panic = "abort"

# src/main.rs
struct Trace;
impl Drop for Trace { fn drop(&mut self) { eprintln!("dropped"); } }
fn main() {
    let _trace = Trace;
    panic!("unexpected state");
}

# Compare cargo run and cargo run --release.
`)
  unit('Crates, attributes & compatibility', 'Build libraries and control what gets compiled.', String.raw`
Library crates, visibility & imports|8|super::|4
> Put the route calculation in a library so a command-line program and an integration test can both use it. Cargo convention puts the library in src/lib.rs and the executable in src/main.rs.
A public struct can keep its fields private. Let callers build it through a constructor so you control the rules. Inside a module, self points to that module and super points to its parent. To split a module into a file, declare it with mod name; and move its body to name.rs beside the declaring file.
> !mod trails {
    pub struct Trip { km: u32 }
    impl Trip {
        pub fn new(km: u32) -> Self { Self { km } }
        pub fn km(&self) -> u32 { self.km }
    }
    pub mod math {
        use super::Trip;
        pub fn round_trip(trip: &Trip) -> u32 { trip.km() * 2 }
    }
}
fn main() {
    use self::trails::{math::round_trip, Trip};
    println!("{}", round_trip(&Trip::new(2)));
}
> Create a local package named trail_tools. Move trails to src/lib.rs, expose the module, and import it from main with use trail_tools::trails.
> Can a caller access km directly here?|No, the field is private|Yes, because Trip is public|Only if km is zero|The visibility of a type and its fields can differ.
> Main creates a trip through the constructor. The child module uses super to find Trip, and the function doubles its distance.
---
Lint, crate & conditional attributes|8|cfg!|test build: false
> An attribute is a note to the compiler attached to a piece of code. For example, allow(dead_code) tells the compiler an unused item is intentional. A hash with an exclamation mark applies to the item that contains the attribute, such as the whole crate.
Use cfg to include an item only when a condition holds. Use cfg! to get a bool, which still requires both ordinary branches to compile. Cargo features can set feature conditions. A custom condition can be passed to rustc with --cfg, and --check-cfg can declare the accepted condition names. At crate level crate_name and crate_type configure direct rustc builds. Cargo generally sets those from the manifest and build target.
> !#![warn(dead_code)]
#[allow(dead_code)]
fn reserved() {}
#[cfg(test)]
fn only_in_tests() {}
fn main() { println!("test build: {}", cfg!(test)); }
> Add #[cfg(target_os = "windows")] to a function. Decide which version the browser should compile, and why.
> Which form can remove a function before type checking?|The cfg attribute|The cfg! expression|The derive attribute|The attribute controls whether the item enters compilation.
> The regular browser run has no test harness, so the test-only function is excluded and cfg! prints false.
---
Cargo build scripts & generated values|8|option_env!|browser
> Sometimes your package needs a small preparation step before compiling. Cargo runs build.rs from the package root when that file exists. Use it for work such as generating code and reporting configuration values to the compiler.
Cargo provides paths through environment variables such as OUT_DIR. Print Cargo directives from the script to set a compile-time variable or declare an input that should trigger a rebuild. The browser sample has no separate build script, so it shows the fallback value.
> println!("{}", option_env!("TRAIL_LABEL").unwrap_or("browser"));
> Create a local Cargo project. Put each snippet in its own file, then change native to something else and run Cargo again.
> When does Cargo run build.rs?|Before compiling the package|Each time main prints|After every executable exits|Build scripts prepare inputs for compilation.
> Option_env reads a compile-time setting. No TRAIL_LABEL is defined in the browser, so the sample prints browser.
> // build.rs
fn main() {
    println!("cargo::rerun-if-changed=build.rs");
    println!("cargo::rustc-env=TRAIL_LABEL=native");
}

// src/main.rs
fn main() { println!("{}", env!("TRAIL_LABEL")); }
---
Raw identifiers & Rust editions|5|r#gen|4
> Say an older crate named a function gen, and a newer Rust edition now treats gen as a keyword. You can still refer to that name by adding r# in front of it.
The prefix is syntax for the compiler. It does not rename the item. Rust reserves a few special names such as self and crate even in raw identifiers.
> !fn r#gen() -> u32 { 4 }
fn main() { println!("{}", r#gen()); }
> Rename the function to r#type and update the call. Then remove the prefix to see what changes.
> What does r# let you do here?|Use a keyword as an identifier|Create a raw string|Disable edition checks for the crate|The prefix applies to one identifier.
> The function has the name gen. The caller uses the raw spelling to refer to that same function.
---
Unit tests, doctests & dev-dependencies|8|normalize|lake
> Which promise could break when you edit a function? Write an example a reader can run, then turn the edge cases into tests. A documentation test shows the public API in use. A unit test can reach private helpers. An integration test in tests/ calls the library from outside.
Use dev-dependencies for packages that are only needed by tests, examples or benchmarks. A Rust code fence in a doc comment normally gets checked by cargo test. A line beginning with a hash and a space can supply setup that rustdoc hides from the rendered example. Use should_panic for a test whose intended behavior is a panic, and ignore for a test you run separately with cargo test -- --ignored.
> !/// Trim spaces and put a trail name in lower case.
fn normalize(name: &str) -> String { name.trim().to_lowercase() }
fn main() { println!("{}", normalize(" Lake ")); }
> Move normalize to a local package library. Add a doctest for an ordinary name and an integration test for an empty name.
> Which test should import the library as a user would?|An integration test|A private unit test only|A release build|An integration test compiles as a separate crate.
> The starter runs one check by example. Cargo can run an equivalent assertion from a doc comment every time you run cargo test.
> // src/lib.rs in a package named trail_tools
/// Normalize a trail name.
///
/// \`\`\`
/// # use trail_tools::normalize;
/// assert_eq!(normalize(" Lake "), "lake");
/// \`\`\`
pub fn normalize(name: &str) -> String { name.trim().to_lowercase() }

// tests/names.rs
#[test]
fn empty_stays_empty() { assert_eq!(trail_tools::normalize(" "), ""); }
---
Publish docs with runnable examples|7|///|4
> Give the next person one short example they can try immediately. Put it beside the public function so it stays close to the code. Run cargo doc --open to see what the reader will see.
To add a Rust Playground Run link to rustdoc, set the crate-level html_playground_url doc attribute. In mdBook, mark a Rust code block editable and use ignore only when there is a good reason to skip checking the snippet. For performance measurements, keep benchmarks separate from tests that check correctness.
> !/// Return twice the one-way distance.
pub fn round_trip(km: u32) -> u32 { km * 2 }
fn main() { println!("{}", round_trip(2)); }
> Add a runnable doc example. Change its assertion on purpose, then run cargo test --doc and put it right.
> Which command generates local documentation?|cargo doc --open|cargo fmt|cargo tree|Cargo doc builds rustdoc pages for the package.
> The runnable example uses the function exactly as a reader would. Keep it small enough that the reader can identify the input and result.
> // src/lib.rs in a package named trail_tools
#![doc(html_playground_url = "https://play.rust-lang.org/")]
/// Return twice the one-way distance.
///
/// \`\`\`
/// assert_eq!(trail_tools::round_trip(2), 4);
/// \`\`\`
pub fn round_trip(km: u32) -> u32 { km * 2 }
`)
  unit('Collections, files & command-line tools', 'Work with custom keys, paths, arguments and processes.', String.raw`
Hash maps with your own keys|7|Hash, Eq|2
> Instead of using a string for a cabin's location, give the map a key with two fields. That makes it clear what counts as the same cabin.
HashMap needs equality and a hash for its key type. Deriving PartialEq, Eq and Hash together is an easy way to keep their rules consistent. If you implement them yourself, equal keys must hash the same way. A map can also use a tuple as its key.
> !use std::collections::HashMap;
#[derive(Hash, Eq, PartialEq)]
struct Cabin { zone: u32, number: u32 }
fn main() {
    let mut bookings = HashMap::new();
    let key = Cabin { zone: 1, number: 3 };
    *bookings.entry(key).or_insert(0) += 2;
    println!("{}", bookings[&Cabin { zone: 1, number: 3 }]);
}
> Insert cabin 3 in zone 2 as a separate key. Try using a tuple for the same lookup.
> What must equal keys do?|Produce the same hash|Be stored in insertion order|Share a memory address|The map uses the hash to locate candidates for an equality check.
> The lookup constructs a new key. Both field values match, so the map returns the entry you inserted.
---
Arc & collecting results across workers|8|Arc::clone|6
> Give several workers access to the same read-only route without copying the whole route each time. Arc is a shared owner whose reference count supports cross-thread use. Arc does not automatically make unsafe inner data safe to share.
For map-reduce work, split the input, let each worker perform the same calculation and combine their results. The browser example works through both chunks directly. In a native program, use spawn and join or scoped threads. Combine results in a known order when the output needs to be predictable.
> !use std::sync::Arc;
fn main() {
    let trail = Arc::new([1, 2, 3]);
    let shared = Arc::clone(&trail);
    let total: u32 = shared.chunks(2).map(|chunk| chunk.iter().sum::<u32>()).sum();
    println!("{total}");
}
> Change the chunk size to one then three. Explain why the total stays the same. Try the native version locally.
> What does cloning an Arc clone?|The ownership handle|All the values in the array|The operating system thread|The handles share an allocation and maintain a thread-safe count.
> The first chunk gives 3 and the second gives 3. Adding both partial totals gives 6.
> use std::{sync::Arc, thread};
fn main() {
    let trail = Arc::new([1, 2, 3]);
    let workers: Vec<_> = [0..2, 2..3].into_iter().map(|range| {
        let shared = Arc::clone(&trail);
        thread::spawn(move || shared[range].iter().sum::<u32>())
    }).collect();
    let total: u32 = workers.into_iter().map(|w| w.join().unwrap()).sum();
    println!("{total}");
}
---
Paths, line reading & filesystem operations|9|Path::new|3
> Treat a file path as a path, even when it looks like plain text. Path and PathBuf help you join parts and find a filename without assuming every system uses the same separator.
On a local computer, File::open reads an existing file. File::create creates or truncates a file, so be careful where you point it. BufRead::lines returns one Result per line. Use std::fs for directory creation, metadata, listing and cleanup. The browser example reads the same bytes from memory.
> !use std::{io::{BufRead, Cursor}, path::Path};
fn main() {
    let path = Path::new("routes.txt");
    assert_eq!(path.extension().and_then(|s| s.to_str()), Some("txt"));
    let lines = Cursor::new(b"oak\nash\nfir\n").lines();
    println!("{}", lines.collect::<Result<Vec<_>, _>>().unwrap().len());
}
> Add an empty line. Decide whether a blank line counts for your program and implement that rule.
> What can File::create do to an existing file?|Truncate it|Only read it|Append by default|Opening for create this way discards the previous contents.
> Cursor exposes the bytes through the same BufRead interface. The three newline-delimited rows each yield one item.
> use std::{fs::{self, File}, io::{self, BufRead, BufReader, Write}};
fn main() -> io::Result<()> {
    fs::create_dir_all("rusttrail-demo")?;
    let path = std::path::Path::new("rusttrail-demo").join("routes.txt");
    let mut file = File::options().write(true).create_new(true).open(&path)?;
    writeln!(file, "oak\nash\nfir")?;
    drop(file);
    let reader = BufReader::new(File::open(&path)?);
    for line in reader.lines() { println!("{}", line?); }
    println!("{} bytes", fs::metadata(&path)?.len());
    Ok(())
}
---
Read & validate program arguments|7|parse::<u32>|3
> A command-line tool should explain what it expects when you run it with missing or invalid arguments. Arguments arrive as text. Match the command first, then parse and validate the value.
The first item from std::env::args is normally the executable name, so skip it before passing the rest into your parser. For paths or other values that may be non-UTF-8, use args_os. The browser passes a fixed argument list here so you can test the parsing without a shell.
> !fn parse(args: &[&str]) -> Result<u32, &'static str> {
    match args {
        ["hike", distance] => distance.parse::<u32>().map_err(|_| "expected a distance"),
        _ => Err("usage: hike DISTANCE"),
    }
}
fn main() { println!("{}", parse(&["hike", "3"]).unwrap()); }
> Test an empty slice and a nonnumeric distance. Then make a --help arm return an explicit help message.
> Why skip the first item from env::args?|It is normally the executable name|It is always the distance|It is the current directory|Your parser expects the first user-supplied argument.
> The slice has both expected items. The second item parses as 3, so the result is Ok(3).
> use std::process::ExitCode;
fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if let [command, value] = args.as_slice() {
        if command == "hike" {
            if let Ok(distance) = value.parse::<u32>() {
                println!("{distance}");
                return ExitCode::SUCCESS;
            }
        }
    }
    eprintln!("usage: hike DISTANCE (a whole number)");
    ExitCode::FAILURE
}
// Try cargo run -- hike 3
---
Child processes, pipes & wait|9|split_whitespace|rustc
> If your tool wants to ask the installed Rust compiler for its version, start a child process with Command. Supply the executable and each argument separately. Check the exit status even when you successfully captured output.
Use output to capture stdout and stderr when the command finishes. Use spawn with piped streams when you need to talk to a running child. Close its input when finished writing so it can see end of file. Use wait or wait_with_output to finish collecting the child. The browser can show command parts but cannot start an operating system process.
> let instruction = "rustc --version";
let mut parts = instruction.split_whitespace();
println!("{}", parts.next().unwrap());
> Run the local version, then pass an invalid flag. Describe the difference between failing to launch and exiting with an error status. For a pipe exercise, start an executable that reads standard input with stdin set to Stdio::piped(). Take the child's stdin handle, write a short line, drop the handle and collect stdout.
> What does wait return?|The child's exit status|The program's Rust source|Only the child's stdout|Wait finishes collecting the child and reports its status.
> The browser prints the executable name. In the local version Command launches that executable and wait_with_output returns its status and captured output.
> use std::{io, process::{Command, Stdio}};
fn main() -> io::Result<()> {
    let child = Command::new("rustc")
        .arg("--version")
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()?;
    let out = child.wait_with_output()?;
    println!("status: {}", out.status);
    print!("{}", String::from_utf8_lossy(&out.stdout));
    eprint!("{}", String::from_utf8_lossy(&out.stderr));
    Ok(())
}
`)
  unit('Unsafe Rust & native boundaries', 'See the guarantees Rust expects at lower-level boundaries.', String.raw`
Raw pointers & unsafe functions|8|as_ptr|4
> A slice normally keeps bounds checks and borrowing rules close to the data. A raw pointer is a handle with fewer guarantees attached. Making a pointer is often safe. Reading through one requires you to show that it is valid.
The unsafe block assigns that proof to you. For from_raw_parts, the pointer must meet the alignment and validity rules, the range must contain initialized elements in one allocation, and the slice must not outlive its storage. Unsafe traits likewise have contracts the implementing type must satisfy. Mutable statics need extra care because shared access can lead to aliasing or data races.
> let data = [4u32];
let ptr = data.as_ptr();
// SAFETY: ptr comes from one initialized element in data, which outlives the slice.
let slice = unsafe { std::slice::from_raw_parts(ptr, data.len()) };
println!("{}", slice[0]);
> Replace the raw reconstruction with &data[..]. Compare what you had to prove in each version.
> What makes this slice reconstruction valid?|The original array lives long enough and supplies the exact pointer and length|Unsafe fixes invalid pointers|The first element is positive|The safety comes from facts about the live array.
> The address comes from data, the length is one, and data stays alive through the read. The resulting slice sees the same value.
---
Call C code with FFI|9|extern "C"|6
> Think of a library written in C and a program written in Rust. They can call across that boundary if both agree on the calling convention, types and ownership rules. That agreement is the application binary interface.
Use an unsafe extern block to declare an imported function. The link attribute can name a required library. Repr(C) gives a struct C-compatible layout when its fields also make sense in C. Keep the unsafe call inside a wrapper with a clear contract. The browser example uses a Rust-defined function with the C calling convention. Try linking the native example separately.
> !extern "C" fn twice(value: i32) -> i32 { value * 2 }
fn main() {
    let call: extern "C" fn(i32) -> i32 = twice;
    println!("{}", call(3));
}
> Call the local C function with a small negative value. Explain which value must be excluded for abs.
> What must the Rust declaration match?|The C signature and calling convention|Only the function's printed text|The library's file length|A mismatch breaks the contract before either language can help.
> The callable uses the C convention and returns six. The browser does not link a separate C library.
> use std::ffi::c_int;
unsafe extern "C" { fn abs(value: c_int) -> c_int; }
fn main() {
    let value: c_int = -6;
    assert_ne!(value, c_int::MIN);
    // SAFETY: the signature matches C abs and the magnitude is representable.
    println!("{}", unsafe { abs(value) });
}
---
Inline assembly on a native target|8|wrapping_add|4
> Inline assembly asks the compiler to insert specific processor instructions. Use it only when you need something Rust and its intrinsics cannot express. The compiler needs to know which registers are read or written and what the instruction does to memory and flags.
The local example uses the x86-64 instruction inc. Inout feeds the value to the instruction and brings back the changed value. Nomem promises no memory access and nostack promises no stack use. The browser runs WebAssembly, so use the ordinary Rust equivalent here and the guarded example on a matching desktop.
Use in for an input and out for an output. Use lateout only when all inputs have already been read by the time you write that output. Reg lets the compiler choose a register. Some instructions need an explicit register, and operand modifiers select the right size. If a block overwrites registers, declare them as outputs. If it calls another function, clobber_abi can describe the registers that call may overwrite. Numeric local labels let you branch inside a block without defining a global name. A label suffix b or f looks backward or forward.
> let before = 3u32;
let after = before.wrapping_add(1);
println!("{after}");
> Predict what happens at u32::MAX. Compare wrapping_add and the local instruction on x86-64.
> Why use cfg on the native example?|The instruction is specific to a CPU architecture|Rust cannot print registers|Every compiler uses x86 instructions|The attribute excludes the assembly on other targets.
> Both demonstrations add one and wrap at the integer boundary. The normal Rust expression communicates the intent without a CPU-specific instruction.
> #[cfg(target_arch = "x86_64")]
fn bump(mut value: u32) -> u32 {
    // SAFETY: inc updates only the named register and flags.
    unsafe { std::arch::asm!("inc {value:e}", value = inout(reg) value, options(nomem, nostack)); }
    value
}
#[cfg(not(target_arch = "x86_64"))]
fn bump(value: u32) -> u32 { value.wrapping_add(1) }
fn main() { println!("{}", bump(3)); }
`)
}
