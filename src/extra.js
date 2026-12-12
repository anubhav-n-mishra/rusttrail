export function extend(unit) {
  // Append IDs so earlier backups, lesson drafts and bookmarks keep their meaning.
  unit(
    'Object-oriented design in Rust',
    'Design a small library around private data, public behavior and replaceable implementations.',
    String.raw`
One problem, three paradigms|10
> A paradigm is a way of organizing a solution. Rust is a multi-paradigm systems language with object-oriented features. It lets you decide what to allocate, who owns it and where mutation happens. You can mix several styles in one function.
Suppose a rider records trips of 2, 5 and 3 km. An imperative solution updates a running total. A functional solution transforms a stream of values and reduces it to an answer. An object-oriented design gives a named type responsibility for recording each trip. In Rust a struct holds the data and an impl block provides its behavior. There is no class declaration or base-class constructor.
Which is easiest to change? If rides arrive one at a time, a Meter can keep state between calls. If you already have a complete list and only need a total, sum expresses the job directly. Compare the three answers before choosing a design.
> !#[derive(Default)]
struct Meter { km: u32 }
impl Meter {
    fn record(&mut self, distance: u32) { self.km += distance; }
}
fn main() {
    let rides = [2, 5, 3];
    let mut total = 0;
    let mut meter = Meter::default();
    for d in rides {
        total += d;
        meter.record(d);
    }
    let folded: u32 = rides.iter().sum();
    println!("{total} {folded} {}", meter.km);
}
> Ignore rides shorter than 3 km in all three styles. Check that all answers become 8, then explain which version you would keep.
> What makes Meter stateful?|It retains distance between calls|It uses a for loop|It has a capital letter|An instance keeps the accumulated distance after record returns.
---
Encapsulation & invariants|12
> A ticket office must never sell more seats than the room holds. That rule is an invariant, a property every valid instance must preserve. A public counter makes every caller responsible for the rule. Place the counter behind a tiny API so you need to check the rule in one place.
In Rust privacy is scoped to modules. Making Seats public allows callers to name it. Its field stays private outside the module. The constructor establishes the initial count, left observes it through a shared borrow, and sell changes it through an exclusive borrow.
Trace a sale of 3 from a count of 2. checked_sub returns None, ok_or turns it into Err, and ? returns before the assignment. No rollback is needed. The second print proves the original count survived.
> !mod venue {
    pub struct Seats { left: u32 }
    impl Seats {
        pub fn new(n: u32) -> Self { Self { left: n } }
        pub fn left(&self) -> u32 { self.left }
        pub fn sell(&mut self, n: u32) -> Result<(), &'static str> {
            self.left = self.left.checked_sub(n).ok_or("sold out")?;
            Ok(())
        }
    }
}
fn main() {
    let mut room = venue::Seats::new(2);
    println!("{:?}", room.sell(3));
    println!("{} seats", room.left());
}
> Try room.left = 100 in main. Read the privacy error, then implement a public reserve_one method that reuses sell.
> Which change would let callers bypass sell?|Making the field public|Adding a read-only getter|Returning Result|A public writable field lets other modules assign a count without validation.
---
Composition & delegation|10
> You want a truck and a bicycle to report distance. In class-based languages you might inherit an odometer from a Vehicle class. Rust has no struct inheritance. Put the odometer in each vehicle as a field instead. The vehicle has an odometer, and the odometer can also be tested independently.
Delegation is forwarding part of an operation. Here ride checks whether the bike is locked before asking the shared component to advance. The caller need not know how distance is recorded. If the component later switches to meters, its methods can keep the contract stable.
The first call is ignored. Unlocking changes a different field, so only the second trip contributes to distance. Sharing a component type does not share its stored value between instances.
> !#[derive(Default)]
struct Odometer(u32);
impl Odometer {
    fn add(&mut self, km: u32) { self.0 += km; }
}
struct Bike { meter: Odometer, locked: bool }
impl Bike {
    fn ride(&mut self, km: u32) {
        if !self.locked { self.meter.add(km); }
    }
}
fn main() {
    let mut bike = Bike { meter: Odometer::default(), locked: true };
    bike.ride(8);
    bike.locked = false;
    bike.ride(3);
    println!("{}", bike.meter.0);
}
> Add a Van with its own Odometer. Drive both and prove resetting one leaves the other untouched.
> Why does Bike contain an Odometer?|To reuse behavior through a field|To inherit all its methods automatically|To alias every other bike|Composition stores a component. The containing type chooses what to delegate.
---
Abstraction & runtime polymorphism|12
> Imagine a checkout that must price both regular and student tickets. The checkout only needs to ask for a price. A trait makes that small contract explicit. A different implementation supplies the rule for each ticket. This is abstraction.
Polymorphism means the same operation works across different concrete types. A generic function with a Fare bound works well when one call handles one known type. A mixed cart needs one uniform element type. A reference to dyn Fare stores a data pointer and information for finding that implementation’s methods at runtime.
The checkout below knows neither concrete type. A third ticket type can join without changing total. For a small fixed list of variants, an enum and exhaustive match may be clearer. Use the design that makes likely changes local.
> !trait Fare { fn price(&self) -> u32; }
struct Regular;
struct Student;
impl Fare for Regular { fn price(&self) -> u32 { 100 } }
impl Fare for Student { fn price(&self) -> u32 { 60 } }
fn total(cart: &[&dyn Fare]) -> u32 {
    cart.iter().map(|ticket| ticket.price()).sum()
}
fn main() {
    println!("{}", total(&[&Regular, &Student, &Student]));
}
> Add a FreePass with price zero. Make a separate generic function that doubles the cost of a single ticket.
> What selects price for each cart item?|Runtime dispatch through dyn Fare|The position in the array|The method name alone|Each trait object carries information identifying the right implementation.
---
State machines with enums|10
> A draft should remain invisible until it is reviewed. A pair of flags like approved and awaiting_review can both be true accidentally. An enum represents exactly one state and makes transitions easy to audit.
The transition function takes ownership of the current state and the next event. Matching the pair answers both questions at once. An approval in Draft falls through to the unchanged state. Submitting and then approving reaches Public.
Choose the fallback deliberately. Ignoring invalid events may be fine for repeated button taps. A workflow that needs an audit log should return a Result explaining the rejected transition.
> !#[derive(Debug)]
enum State { Draft, Review, Public }
enum Event { Submit, Approve }
fn step(s: State, e: Event) -> State {
    match (s, e) {
        (State::Draft, Event::Submit) => State::Review,
        (State::Review, Event::Approve) => State::Public,
        (same, _) => same,
    }
}
fn main() {
    let s = step(State::Draft, Event::Approve);
    println!("{s:?}");
    let s = step(s, Event::Submit);
    println!("{:?}", step(s, Event::Approve));
}
> Add Reject to return Review to Draft. Write assertions for a rejection followed by an attempted approval.
> What prevents Draft and Review from both being active?|A single enum value|Deriving Debug|A catch-all arm|A value belongs to exactly one variant at a time.
---
Typestate & a builder API|12
> Can we make a missing step a compiler error? Give each stage a separate type. Draft has no publish method. Only a Reviewed value can be published. A transition consumes self, which prevents accidental reuse of the old stage for these non-Copy types.
This is called typestate. Keep the inner fields private in a module so callers cannot manufacture a later stage directly. A builder uses a similar chain of methods to configure a value before construction. Each method can return an updated builder or a new type.
A typestate API is good when the sequence is known in code. For a workflow reloaded from a database the current state comes from runtime data, so an enum often fits better. Choosing between those designs is part of the exercise.
> !mod post {
    pub struct Draft(String);
    pub struct Reviewed(String);
    impl Draft {
        pub fn new() -> Self { Self(String::new()) }
        pub fn text(mut self, s: &str) -> Self {
            self.0.push_str(s);
            self
        }
        pub fn review(self) -> Reviewed { Reviewed(self.0) }
    }
    impl Reviewed {
        pub fn publish(self) -> String { self.0 }
    }
}
fn main() {
    let draft = post::Draft::new().text("Hello").text(" Rust");
    println!("{}", draft.review().publish());
}
> Remove review from the call chain. Explain the compiler error. Add reject on Reviewed that returns a Draft with its text preserved.
> Why can the old draft no longer be edited after review?|review consumes the draft|String is immutable|The program has exited|The method takes self by value and transfers the text into Reviewed.
`,
  )
  unit(
    'Types, conversions & APIs',
    'Design values that communicate their units, handle conversions and express failure.',
    String.raw`
Type aliases vs newtypes|8
> An invoice has cents and reward points. Both fit in a u32 but adding them is a mistake. A type alias improves readability while still allowing mixing. A tuple struct creates a separate type, so the function signature can reject the wrong unit.
Read the constructor as wrapping a number and .0 as taking the inner field. In a library keep the field private and supply named constructors such as from_cents. Choose an alias for a long existing type and a newtype for a new meaning.
> !type Points = u32;
struct Cents(u32);
fn bill(cost: Cents) { println!("{} cents", cost.0); }
fn main() {
    let points: Points = 20;
    let raw: u32 = points;
    bill(Cents(raw * 5));
}
> Call bill(points) and inspect the mismatch. Wrap Points in its own struct and give it a redeem method returning Cents.
> Which declaration creates a distinct type?|struct Cents(u32);|type Cents = u32;|let cents = 5u32;|A tuple struct introduces a separate nominal type.
---
TryFrom & safe narrowing|9
> A screen channel can hold 0 to 255. If the user types 300, a narrowing cast to u8 discards the higher bits. The result is 44, a valid but unintended color. A fallible conversion forces you to handle that case explicitly.
Implement TryFrom when the source can represent values your domain excludes. Define the Error type and return a Result. First validate the representation and then the domain rule. This example excludes zero even though it fits in a byte.
> !#[derive(Debug)]
struct Level(u8);
impl TryFrom<i32> for Level {
    type Error = &'static str;
    fn try_from(x: i32) -> Result<Self, Self::Error> {
        let n = u8::try_from(x).map_err(|_| "outside byte")?;
        if n == 0 { Err("zero") } else { Ok(Self(n)) }
    }
}
fn main() {
    for n in [0, 7, 300] {
        println!("{:?}", Level::try_from(n).map(|x| x.0));
    }
}
> Accept only 1 through 100. Test 0, 1, 100, 101 and −1. Decide which failures deserve different messages.
> What does 300i32 as u8 produce?|44|255|A Result|Only the low eight bits remain. TryFrom reports the out-of-range input.
---
Custom parsing with FromStr|9
> When a user types coordinates, parse should either construct a valid point or explain the problem. FromStr lets your own type work with the same parse method as integers. The type annotation or turbofish tells Rust which parser to call.
First locate the separator. Then trim and parse each side. Each question mark stops at its own failure, so a missing separator can be distinguished from invalid digits. Reuse the parser for input files and command-line arguments.
> !use std::str::FromStr;
#[derive(Debug)]
struct Point { x: i32, y: i32 }
impl FromStr for Point {
    type Err = &'static str;
    fn from_str(s: &str) -> Result<Self, Self::Err> {
        let (x,y) = s.split_once(',').ok_or("missing comma")?;
        Ok(Self {
            x:x.trim().parse().map_err(|_| "bad x")?,
            y:y.trim().parse().map_err(|_| "bad y")?,
        })
    }
}
fn main() {
    let p = " 3,4".parse::<Point>().unwrap();
    println!("{}", p.x + p.y);
}
> Print parse results for 3,4, then a missing coordinate, then a third coordinate. Replace unwrap with match.
> Which trait enables parsing text as Point?|FromStr|Display|Default|The target type supplies from_str and its error type.
---
Display, Debug & formatting|9
> A customer wants a price such as 3.05 while a developer diagnosing an issue wants to know that the raw value was 305 cents. Implement Display for the first audience and derive Debug for the second.
Display receives a formatter. Write into that formatter and return its result. This lets println and format reuse the implementation. The width specifier 02 pads the remainder to at least two digits. Keeping integer cents avoids fractional rounding for this representation.
> !use std::fmt;
#[derive(Debug)]
struct Price(u32);
impl fmt::Display for Price {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}.{:02}", self.0 / 100, self.0 % 100)
    }
}
fn main() {
    let p = Price(305);
    println!("{p} / {p:?}");
}
> Test 0, 5, 99, 100 and 109. Store a sentence with format instead of printing immediately.
> Which trait does the plain {} placeholder request?|Display|Debug|FromStr|Debug uses a question mark in the placeholder.
---
Overloading operators|10
> Adding two vectors is meaningful because each component has a matching component. Rust allows some operators to be defined through traits in std::ops. Add specifies an Output type and the add method.
The expression a + b is shorthand for a trait call. This implementation takes both operands by value. A large type might instead implement addition on borrowed operands. Choose a named method when the effect would surprise a reader, such as silently combining values with different units.
> !use std::ops::Add;
#[derive(Debug)]
struct Delta(i32, i32);
impl Add for Delta {
    type Output = Self;
    fn add(self, rhs: Self) -> Self {
        Self(self.0 + rhs.0, self.1 + rhs.1)
    }
}
fn main() {
    println!("{:?}", Delta(2, 5) + Delta(3, -1));
}
> Implement Sub and verify that subtracting the same delta reverses the effect. Choose a strategy for reusing moved operands.
> What decides the result type of +?|Add::Output|Debug|Both field names|The associated type defines what the operation produces.
---
Traits, supertraits & ambiguity|10
> A badge renderer needs to print any type with a label. Make Display a supertrait of Badge. An implementation now requires Display, and the default method can use its formatting directly. Supertraits require capabilities without inheriting stored fields.
Two traits can define a method with the same name. Name the trait explicitly to choose which implementation you mean. Fully qualified syntax also helps when a method has no receiver for type inference.
> !use std::fmt::Display;
trait Badge: Display {
    fn label(&self) -> String { format!("[{self}]") }
}
trait Shout { fn label(&self) -> String; }
impl Badge for i32 {}
impl Shout for i32 {
    fn label(&self) -> String { format!("{self}!") }
}
fn main() {
    println!("{}", Badge::label(&7));
    println!("{}", <i32 as Shout>::label(&7));
}
> Try 7i32.label() where both traits are in scope. Implement Badge for String and call its default method.
> What does Badge: Display guarantee?|A Badge can be displayed|Badge stores a Display field|All strings are badges|The supertrait bound is a requirement for implementers.
`,
  )
  unit(
    'Algorithms & data structures',
    'Use Rust to implement searches, queues, stack machines and graph traversal.',
    String.raw`
Two pointers & sorted pairs|9
> Find two different entries whose sum is 10 in a sorted list. Trying every pair needs quadratic work. Instead keep one index at each end. Their sum is the smallest remaining number plus the largest.
If the sum is too small, pairing the left value with anything else only makes it smaller. Discard that value. If it is too large, discard the right value by the symmetric argument. This proof depends on sorted input.
Each move shrinks the search interval. Widen before adding to avoid overflow. An exclusive end index avoids subtracting one from the length of an empty list. Stop when fewer than two candidates remain.
> !fn pair(a: &[i32], goal: i64) -> Option<(usize,usize)> {
    let (mut lo, mut end) = (0, a.len());
    while end - lo >= 2 {
        let hi = end - 1;
        let sum = i64::from(a[lo]) + i64::from(a[hi]);
        if sum == goal { return Some((lo,hi)); }
        if sum < goal { lo += 1; } else { end -= 1; }
    }
    None
}
fn main() { println!("{:?}", pair(&[1,3,4,7,11],10)); }
> Trace each discarded number. Test two equal values, one value and an empty slice. Explain why the loop takes O(n) time.
> When the sum is too small, which value can we discard?|The smallest remaining one|The largest remaining one|Both endpoints|Even its largest possible partner was too small.
---
A stack for balanced brackets|10
> The latest opening bracket must close first. This last-in, first-out rule is exactly what a stack provides. Use a Vec and push the expected closing bracket. Then each closing character must equal the result of pop.
If the stack is empty, pop returns None and the comparison fails safely. If a bracket is still pending at the end, the input is also invalid. Count alone cannot detect incorrectly nested pairs.
> !fn valid(s: &str) -> bool {
    let mut stack = Vec::new();
    for ch in s.chars() {
        match ch {
            '(' => stack.push(')'),
            '[' => stack.push(']'),
            ')' | ']' => if stack.pop() != Some(ch) { return false; },
            _ => {}
        }
    }
    stack.is_empty()
}
fn main() {
    println!("{} {}", valid("([])"), valid("([)]"));
}
> Add braces. Test an extra closing bracket at the start, extra opening bracket at the end and a nested expression.
> Why check is_empty after the loop?|Some openings may remain|To count whitespace|To allocate the stack|Matching each closer alone misses unclosed openings.
---
Queues with VecDeque|8
> A print queue should process the first document that arrived. Removing position zero in a Vec shifts all later items. VecDeque uses a ring buffer, so it can move the logical start instead.
Push jobs at the back and pop at the front. Popping transfers ownership of that job, so you can process it or enqueue it again. Both end operations are amortized constant time. A ring buffer may wrap across the end of its allocation.
> !use std::collections::VecDeque;
fn main() {
    let mut jobs = VecDeque::from(["mail","print","save"]);
    if let Some(first) = jobs.pop_front() {
        jobs.push_back(first);
    }
    while let Some(job) = jobs.pop_front() {
        println!("{job}");
    }
}
> Give each job one retry by storing a boolean beside its name. Ensure no failing job can loop forever.
> Which method takes the oldest item after push_back?|pop_front|pop_back|front|front only borrows the item. pop_front removes it.
---
Priority queues & heaps|9
> A priority queue gives you the most important job next without sorting all jobs on each insertion. BinaryHeap is a max-heap by default. Peek borrows the largest element, while pop removes it and restores the heap.
Wrap items in Reverse to retrieve the smallest first. A tuple compares by its first field and then later fields to break ties. Use a sequence number if equal priorities need arrival order. Heap iteration itself does not promise sorted order.
> !use std::{cmp::Reverse, collections::BinaryHeap};
fn main() {
    let mut q = BinaryHeap::new();
    for t in [15, 2, 9] { q.push(Reverse(t)); }
    while let Some(Reverse(t)) = q.pop() { println!("{t}"); }
}
> Store (time, name) instead of just time. Insert two names with equal times and predict their order.
> Why wrap the times in Reverse?|To pop the smallest first|To reverse insertion history|To remove duplicates|Reverse flips comparisons so a max-heap acts like a min-heap.
---
Breadth-first graph search|12
> A graph records vertices and the edges between them. Here each vector at index i lists the neighbors reachable from i. To find the fewest hops in an unweighted graph, visit nearby vertices before distant ones.
Start with the source at distance zero. When processing a vertex, give each unseen neighbor one more hop and enqueue it. Mark it before enqueueing so two parents cannot schedule it twice. The queue processes distance layers in order.
Every reachable vertex enters the queue once, and each outgoing edge is examined once. The time bound is O(V + E) including initialization. Different edge costs would require a different algorithm.
> !use std::collections::VecDeque;
fn main() {
    let edges = [vec![1,2], vec![3], vec![0,3], vec![], vec![]];
    let mut dist = vec![None; edges.len()];
    dist[0] = Some(0usize);
    let mut q = VecDeque::from([0usize]);
    while let Some(v) = q.pop_front() {
        for &u in &edges[v] {
            if dist[u].is_none() {
                dist[u] = Some(dist[v].unwrap() + 1);
                q.push_back(u);
            }
        }
    }
    println!("{dist:?}");
}
> Connect vertex 3 to vertex 4. Track the queue after each pop. Store a predecessor for each discovery and reconstruct a path.
> What does None mean at the end?|Unreachable from the source|Zero hops|The starting vertex|Only discovered vertices receive distances.
---
Dynamic programming|12
> You can climb one or two steps at a time. How many ordered ways reach step n? The last move came from n minus one or n minus two. These groups cannot overlap because the final moves differ. Add their counts.
There is one way to reach step zero, taking no steps. There is one way to reach step one. Keep only the previous two answers because the recurrence never needs earlier values. That changes repeated recursive work into a single linear pass with constant extra space.
The values grow quickly. checked_add lets the function report that the mathematical answer no longer fits in a u64. A correct algorithm still needs a representation that can hold its answer.
> !fn ways(n: u32) -> Option<u64> {
    let (mut prev, mut curr) = (1u64, 1u64);
    for _ in 2..=n {
        let next = prev.checked_add(curr)?;
        prev = curr;
        curr = next;
    }
    Some(curr)
}
fn main() { println!("{:?}", ways(5)); }
> List the three ways to reach step 3 by hand. Verify the counts for 0 through 5 and try 100.
> Why can the algorithm discard old values?|Only two previous counts are needed|Every count is equal|The results are sorted|The recurrence refers only to the two immediately preceding states.
`,
  )
  unit(
    'Memory & borrowing in depth',
    'See how lifetimes, layout and smart pointers affect real interface choices.',
    String.raw`
Borrowed structs & lifetime elision|10
> A parser can describe part of an input without copying its bytes. A struct holding a string slice needs a lifetime parameter to say how long its borrowed data must remain valid. The source must stay alive for every use of the struct.
In the function below, the single input lifetime is inferred for the returned view. The underscore requests inference. If you need a record to outlive the source, change the field to an owned String and allocate while parsing.
> !struct Header<'a> { key: &'a str }
fn header(line: &str) -> Header<'_> {
    let key = line.split(':').next().unwrap_or("");
    Header { key }
}
fn main() {
    let input = String::from("color:green");
    let h = header(&input);
    println!("{}", h.key);
}
> Move input into a smaller block and try returning h to the outer scope. Repair the error using ownership.
> What keeps the bytes of h.key alive?|The original input owner|The lifetime label|The split iterator|The label constrains uses but never retains the allocation.
---
Splitting a mutable slice|9
> Suppose you need to update two portions of a buffer simultaneously. Two independent index expressions may look disjoint to a reader, but Rust cannot assume arbitrary runtime indices are distinct.
Use split_at_mut to establish one checked boundary. It returns two exclusive slices with no overlap. A boundary equal to the length is legal and produces an empty right side. A larger boundary panics, so check an untrusted position first.
> let mut a = [1,2,3,4];
let (left,right) = a.split_at_mut(2);
left[1] += 10;
right[0] *= 2;
println!("{a:?}");
> Predict the original index of right[0]. Swap left[0] and right[0] with std::mem::swap and check the result.
> Why are two mutable slices allowed?|The ranges do not overlap|The array is immutable|Rust disables borrow checks here|Each element belongs to at most one of the returned slices.
---
Copy on write with Cow|9
> A normalizer often returns an unchanged string. Allocating a new String for every call wastes work when most inputs are already valid. Cow can hold borrowed data or its owned counterpart behind one return type.
Here the fast path borrows an existing slice. The other path allocates a lowercase string. Calling into_owned later supplies a String either way, cloning only when needed. This example deliberately handles ASCII case only.
> !use std::borrow::Cow;
fn lower(text: &str) -> Cow<'_, str> {
    if text.bytes().any(|b| b.is_ascii_uppercase()) {
        Cow::Owned(text.to_ascii_lowercase())
    } else { Cow::Borrowed(text) }
}
fn main() {
    for s in ["rust","Rust"] {
        let out = lower(s);
        println!("{} {}", out, matches!(out, Cow::Owned(_)));
    }
}
> Try an empty string and all uppercase text. Rewrite the check so the function replaces underscores with spaces only if present.
> When is a new String made here?|When ASCII uppercase is present|On every return|Only for empty text|The unchanged path returns a borrowed view.
---
Drop order & early release|9
> Cleanup is behavior tied to ownership. Implement Drop to run a method automatically when a value is destroyed. Local variables normally drop in reverse declaration order within their scope. Fields of a struct drop in declaration order after its own Drop method.
Use std::mem::drop to end ownership deliberately, for example to release a lock before slow work. It takes the value by move. Calling a destructor directly could leave a value scheduled for a second destruction, so Rust prevents it.
> !struct Guard(&'static str);
impl Drop for Guard {
    fn drop(&mut self) { println!("release {}", self.0); }
}
fn main() {
    let first = Guard("one");
    let _second = Guard("two");
    drop(first);
    println!("working");
}
> Remove the explicit drop and compare the order. Move the second guard into a block that ends before working.
> Why is first unavailable after drop(first)?|Ownership moved into drop|Its name was shadowed|It is now a shared borrow|The function consumes the value and it is destroyed.
---
Size, alignment & padding|10
> A value’s alignment restricts the addresses where it may start. In a sequence of records the compiler may insert padding to keep each field properly aligned. A one-byte tag and four-byte number often require more than five bytes together.
repr(C) requests the platform C layout rules for the fields. The default Rust representation can reorder fields. Inspect the current target with size_of and align_of instead of guessing. A WebAssembly pointer may be narrower than one on a laptop.
The size of a Vec value measures its handle only. Its separate element buffer is excluded. For a portable file format, encode fields explicitly using a chosen byte order rather than writing object memory directly.
> !use std::mem::{size_of, align_of};
#[repr(C)]
struct Packet { tag: u8, size: u32 }
fn main() {
    println!("{} {}", size_of::<Packet>(), align_of::<Packet>());
    println!("{:?}", 258u16.to_be_bytes());
}
> Add two more u8 fields before size. Check whether the record grows. Compare little-endian bytes for 258.
> Why might a struct exceed the sum of its fields?|Alignment padding|All fields are boxed|Every type stores a name|Padding can align a field or the next array element.
---
Interior mutability with Cell|9
> A cache lookup may need to count hits even when callers hold only shared references. Cell permits replacing a contained value through a shared reference. It avoids handing out references to that inner value, so an update cannot invalidate such a reference.
Use get for Copy values, set to replace, or replace to receive the old value. For temporary borrows of non-Copy contents, RefCell may fit better. Cell is intended for a single thread. Shared concurrent counters need synchronization.
> !use std::cell::Cell;
struct Hits(Cell<u32>);
impl Hits {
    fn visit(&self) { self.0.set(self.0.get() + 1); }
}
fn main() {
    let hits = Hits(Cell::new(0));
    let viewer = &hits;
    hits.visit();
    viewer.visit();
    println!("{}", hits.0.get());
}
> Implement reset returning the previous count with replace. Show that both references observe the reset.
> Why does get work on Cell<u32>?|u32 implements Copy|Cell returns a mutable reference|The value is global|A copy can leave the cell without borrowing its contents.
`,
  )
  unit(
    'Iterators & reliable concurrency',
    'Build reusable pipelines and reason about work that happens over time.',
    String.raw`
Implementing Iterator|10
> A custom iterator is a small state machine. Decide which value to yield, what information survives until the next call and when to signal completion. The associated type Item describes one value. next takes a mutable borrow so it can advance internal state.
This countdown stops at zero. Decrementing only after checking avoids unsigned underflow. Once next works, the default adaptor methods and for loops become available. You do not need a Vec containing the entire sequence.
> !struct Countdown(u8);
impl Iterator for Countdown {
    type Item = u8;
    fn next(&mut self) -> Option<u8> {
        if self.0 == 0 { return None; }
        let n = self.0;
        self.0 -= 1;
        Some(n)
    }
}
fn main() {
    let mut timer = Countdown(3);
    println!("{:?}", timer.next());
    println!("{:?}", timer.collect::<Vec<_>>());
}
> Make a countdown from five, skip the first item and collect the next two. Try an initial value of zero.
> Why is 3 absent from the final vector?|The first next already consumed it|collect drops odd values|The value was copied twice|The iterator retains its changed position between calls.
---
Iterator errors & short-circuiting|9
> A total should be rejected if even one requested amount is invalid. filter_map can quietly skip it, which would produce a convincing but wrong answer. Use try_fold when the combining operation can fail.
Each step receives the accumulator and the next text token. Convert the token or stop. Add it with overflow checking or stop. If the input is empty, the initial value is a successful result. The iterator consumes the failing item and leaves later ones available.
> let mut values = ["4","x","3"].into_iter();
let total = values.try_fold(0u32, |sum, s| {
    let n = s.parse::<u32>().ok()?;
    sum.checked_add(n)
});
println!("{total:?}");
println!("{:?}", values.next());
> Replace x with 5. Explain both changes in output. Use Result to distinguish invalid digits from overflow.
> Which item is still available after failure on x?|3|4|x|The failing item was consumed but no later items were requested.
---
Function pointers & strategies|9
> A function pointer lets a caller supply behavior without introducing a new trait implementation. The signature includes the inputs and output. Ordinary functions and noncapturing closures can coerce to a matching fn pointer.
A closure that captures a local value also needs storage for that environment. Use a generic parameter with an Fn bound for that case. Think about what your caller needs to vary and pass just that operation.
> !fn apply(x: i32, op: fn(i32) -> i32) -> i32 { op(x) }
fn square(x: i32) -> i32 { x * x }
fn main() {
    println!("{}", apply(4, square));
    println!("{}", apply(4, |n| n + 1));
}
> Capture a local bonus inside the second closure. Change the signature to accept impl Fn(i32) -> i32 and compare diagnostics.
> Which value needs more than a plain fn pointer?|A closure borrowing a local|The square function|A noncapturing closure|A capturing closure must retain its environment.
---
Message passing & shutdown|10
> Think of senders as handles to the same mailbox. Receiving one message tells you nothing about whether another may arrive. When all sender handles are dropped, the receiver can distinguish completion from a temporarily empty queue.
On a thread-capable target recv can block. In this browser exercise send everything first and use try_recv, which returns immediately. Empty means a sender still exists. Disconnected after draining the queue signals that no future message can arrive. A bounded channel can also slow fast producers when a consumer falls behind.
> !use std::sync::mpsc::channel;
fn main() {
    let (tx, rx) = channel();
    tx.send(7).unwrap();
    println!("{:?}", rx.try_recv());
    println!("{:?}", rx.try_recv());
    drop(tx);
    println!("{:?}", rx.try_recv());
}
> Clone tx before dropping it and inspect the final message. Then drop the clone and check once more.
> When is a drained receiver disconnected?|All senders were dropped|One message was read|The queue is temporarily empty|A live sender could still send another value.
---
Atomic counters & ordering|11
> Two concurrent workers might both read 5 and write 6, losing an increment. An atomic read-modify-write operation makes the increment indivisible relative to other atomic operations on the same counter. fetch_add returns the previous value.
Relaxed ordering is appropriate when the count itself is all that matters. It does not publish unrelated writes. If a flag signals that other data is ready, the protocol needs stronger coordination, often a mutex or a channel. This browser example illustrates the operation on one thread.
> !use std::sync::atomic::{AtomicUsize, Ordering};
fn main() {
    let count = AtomicUsize::new(5);
    let before = count.fetch_add(1, Ordering::Relaxed);
    println!("{} {}", before, count.load(Ordering::Relaxed));
}
> Use fetch_add twice and record the returned values. Explain why load followed by store is a different operation.
> What does fetch_add return?|The previous value|The new value|A mutable reference|The change is atomic and the return value is the old contents.
---
Pending, waking & cancellation|12
> An executor asks a future whether it can make progress. Returning Pending is a promise to arrange a wake when another poll could help. Without a wake, an executor may never try again. A wake is a request for another poll, not the final answer.
Here the first poll sets a flag, requests another poll and yields. The second poll sees the flag and finishes. The driver calls poll manually twice with a no-op waker for illustration. A real executor schedules that later poll. Do not poll again after completion without an explicit guarantee from the future.
Dropping a future stops polling it. Resources it owns are dropped, but an external effect already performed might persist. Design operations so a cancelled step cannot silently leave a business rule half applied.
> !use std::{future::Future, pin::Pin, task::{Context, Poll, Waker}};
struct Twice(bool);
impl Future for Twice {
    type Output = u8;
    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<u8> {
        if self.0 { return Poll::Ready(7); }
        self.0 = true;
        cx.waker().wake_by_ref();
        Poll::Pending
    }
}
fn main() {
    let mut task = Twice(false);
    let mut cx = Context::from_waker(Waker::noop());
    println!("{:?}", Pin::new(&mut task).poll(&mut cx));
    println!("{:?}", Pin::new(&mut task).poll(&mut cx));
}
> Make the future require three polls with a numeric counter. Trace which values produce Pending and which produce Ready.
> What does a wake signal?|The executor should poll again|The output is definitely ready|The future has been cancelled|A wake indicates possible progress and can be followed by another Pending.
`,
  )
  unit(
    'Building real console tools',
    'Develop a console tool with a command language, tests, persistence formats and a reusable core.',
    String.raw`
Design a command language|10
> Build a task list people can use without restarting the program. Start with a small grammar. The command add takes a nonempty title. list and quit take no arguments. Decide how to handle whitespace and invalid instructions before writing a loop.
Separate parsing from changing state. The parser can borrow the input for a single command. Only the code that stores a title needs to allocate a String. Splitting at the first space preserves the rest of a multiword title.
> !#[derive(Debug)]
enum Cmd<'a> { Add(&'a str), List, Quit }
fn parse(line: &str) -> Result<Cmd<'_>, &'static str> {
    match line.trim() {
        "list" => Ok(Cmd::List),
        "quit" => Ok(Cmd::Quit),
        text => text.strip_prefix("add ")
            .map(str::trim).filter(|s| !s.is_empty())
            .map(Cmd::Add).ok_or("unknown or incomplete command"),
    }
}
fn main() {
    for line in ["add buy milk", "add", "list"] {
        println!("{:?}", parse(line));
    }
}
> Add a Done variant carrying a one-based number. Distinguish a missing number from invalid digits.
> Why split only the command prefix?|To preserve spaces inside a title|To sort the tasks|To avoid all validation|Everything after the first command word can belong to the title.
---
Interactive input & flushing|10
> A console prompt without a newline may stay buffered. Call flush after print so the user sees it before read_line waits. A read appends to the String and returns the number of bytes received. Zero means end of input. Break then to avoid spinning forever.
In this lesson the editor passes a prepared transcript. Open the playground in Live mode to type one reply at a time. Use the same loop in both places. The standard input device changes but your program’s logic stays the same.
> !use std::io::{self, Write};
fn main() -> io::Result<()> {
    loop {
        print!("Name? ");
        io::stdout().flush()?;
        let mut line = String::new();
        if io::stdin().read_line(&mut line)? == 0 { break; }
        let name = line.trim();
        if name == "quit" { break; }
        println!("Hello, {name}");
    }
    Ok(())
}
> Send an empty line and then quit. Change the program to ignore blank names. Try the same code in the live console.
> What does a successful read of zero bytes indicate here?|End of input|A blank line containing a newline|A valid name|Even an empty submitted line includes a newline byte.
> {"stdin":"Ari\nquit\n"}
---
Separate I/O from business logic|11
> Test a whole conversation without typing it by hand. Write a function that accepts anything implementing BufRead for input and Write for output. A file, a terminal lock or an in-memory byte buffer can satisfy these contracts.
Passing a mutable reference to a Vec of bytes captures output. The function owns the reference for the call and releases it on return. Converting the bytes to a String then validates UTF-8, so the assertion checks exactly what the user would see.
> !use std::io::{self, BufRead, Write};
fn session(input: impl BufRead, mut out: impl Write) -> io::Result<()> {
    for line in input.lines() {
        let line = line?;
        if line == "quit" { break; }
        writeln!(out, "{}", line.to_uppercase())?;
    }
    Ok(())
}
fn main() -> io::Result<()> {
    let mut out = Vec::new();
    session(&b"tea\nquit\ncoffee\n"[..], &mut out)?;
    assert_eq!(out, b"TEA\n");
    print!("{}", String::from_utf8(out).unwrap());
    Ok(())
}
> Add two lines before quit and update the assertion. In the playground call session with stdin().lock() and stdout().
> Why can a Vec capture text here?|Vec<u8> implements Write|The compiler redirects print automatically|Every vector is a terminal|writeln sends bytes to the supplied writer.
---
Text formats & round trips|11
> Define a storage format before writing the save command. Here each record has a numeric ID, a tab and a title. A title may contain spaces or tabs but no newline. Split only once when loading so later tabs stay inside the title.
A round trip checks that decoding an encoded value recovers the original. This catches trimming that accidentally removes meaningful spaces. For long-lived files, add a version header and reject unsupported versions before changing state.
On desktop you can read the data using std::fs. In the workspace, create an extra tasks.txt file and load sample data at compile time with ~include_str!("tasks.txt")~. Saved source files persist locally. Runtime file changes do not persist in the sandbox.
> !fn encode(id: u32, name: &str) -> Option<String> {
    if name.contains('\n') { return None; }
    Some(format!("{id}\t{name}"))
}
fn decode(line: &str) -> Option<(u32, &str)> {
    let (id, title) = line.split_once('\t')?;
    Some((id.parse().ok()?, title))
}
fn main() {
    let task = (7, "buy tea");
    let line = encode(task.0, task.1).unwrap();
    assert_eq!(decode(&line), Some(task));
    println!("{line:?}");
}
> Test a title with a tab and another with a newline. Extend the rule to reject carriage returns too.
> Which property should a round trip preserve?|The original valid record|The buffer address|Only its length|Decoding should recover each original field.
---
Refactor into multiple files|10
> A growing project is easier to navigate when each file has a reason to change. Put the price calculation in pricing.rs and keep reading and printing in main.rs. Expose just the function called from outside the module.
Run the inline example first. In the playground create pricing.rs and put only the contents between the module braces there. Replace the old block in main.rs with ~mod pricing;~. Rust loads that file as a module, so the call path stays the same. Files in the explorer are relative to the source directory.
Export the package and inspect the src directory. For a shared library put the public module declaration in lib.rs on desktop and import the crate from the binary. Keep a regression test in the module that owns the rule.
> !mod pricing {
    pub fn cents(items: u32) -> u64 {
        u64::from(items) * 125
    }
}
fn main() {
    assert_eq!(pricing::cents(0), 0);
    println!("{}", pricing::cents(3));
}
> Move the example into two files. Add a ten percent discount for ten or more items and test 9, 10 and 11.
> What loads pricing.rs from main.rs?|mod pricing;|use pricing; alone|pub fn pricing()|A module declaration includes the source. A use statement brings names into scope.
---
Regression tests & release decisions|12
> A customer reports that deleting task zero removed the first task. First reproduce the issue with a small failing case. A one-based user index must be converted to a zero-based position. Subtracting before validation can underflow. Saturating subtraction would silently map zero to the first item.
Use checked_sub to reject zero and then compare the converted index with the collection length. Keep the index conversion separate so it is easy to test. Verify both edges, the empty collection and a very large input.
Before release, rerun acceptance examples against a fresh project. Include expected errors in the instructions. A passing test suite covers the cases you thought of. Ask a second person to try a sequence you did not design, and turn any newly found defect into a regression test.
> !fn index(user: usize, len: usize) -> Option<usize> {
    let i = user.checked_sub(1)?;
    (i < len).then_some(i)
}
fn main() {
    for (user, len, expected) in [
        (0,3,None), (1,3,Some(0)), (3,3,Some(2)),
        (4,3,None), (1,0,None), (usize::MAX,3,None),
    ] {
        assert_eq!(index(user, len), expected);
    }
    println!("6 checks passed");
}
> Replace checked_sub with saturating_sub and locate the failing case. Restore the rule and use it to implement deleting a numbered task.
> Why is saturating_sub wrong here?|It maps an invalid zero to a valid index|It returns a floating point number|It always panics|The user must receive an error for zero instead of losing the first task.
`,
  )
}
