// Continue from the original capstone. Each lesson uses Rust that also runs on WASI.
export function webCourse(unit) {
  unit(
    'Web foundations & Rust APIs',
    'Follow one request from a browser form to a typed Rust handler.',
    String.raw`
The journey of an HTTP request|12
> You are building a tiny reading list. Click Add. The browser knows which title you typed, but another tab cannot see it yet. A client asks a server to store the title, waits for a reply and updates its view. The rule they agree on is called an API.
An HTTP request carries a method, a target, headers and sometimes a body. In ~POST /books HTTP/1.1~, POST describes a submission and /books names the collection. A Content-Type header tells the server how to interpret the bytes after the blank line. A successful creation can return 201 and the new record. A later GET reads the list.
The example focuses on the request line. It deliberately leaves transport, body framing and header parsing to a web framework in the finished project. The lab below lets you follow a real Rust decision without running a server.
> let request = "POST /books HTTP/1.1";
let parts: Vec<_> = request.split_whitespace().collect();
match parts.as_slice() {
    ["POST", "/books", "HTTP/1.1"] => println!("create"),
    ["GET", "/books", "HTTP/1.1"] => println!("list"),
    _ => println!("unknown"),
}
> Add a GET request for /health. Check how changing only the method changes the selected branch.
> What distinguishes reading and creating on one path?|The HTTP method|The font on the button|The database filename|The method and the path together select a handler.
---
Route parameters and status codes|12
> A collection lives at /books. One record might live at /books/7. The route template ~/books/{id}~ captures the last segment. In Axum, a Rust web framework, a handler can ask for ~Path<i64>~ so the framework converts text into a number before the handler runs.
Draw the boundary between invalid input and missing data. The text seven is malformed for a numeric ID, so return 400. A valid number that refers to a missing book deserves 404. A valid record gives 200. If the database itself fails, avoid claiming the record is missing.
The question mark in a handler can return a mapped error. Here ~ok_or~ turns absence into a status and ~map_err~ translates a parsing failure. The return type documents both paths.
> !fn lookup(path: &str) -> Result<&'static str, u16> {
    let raw = path.strip_prefix("/books/").ok_or(404u16)?;
    let id = raw.parse::<u32>().map_err(|_| 400u16)?;
    if id == 7 { Ok("Dune") } else { Err(404) }
}
fn main() {
    for path in ["/books/7", "/books/x", "/books/3"] {
        println!("{:?}", lookup(path));
    }
}
> Add a second book and decide whether zero is a valid identifier. Test both a missing slash and an empty id.
> Which response best describes a valid lookup with no record?|404|201|500|The identifier is valid but there is no matching resource.
---
JSON and validation with Serde|14
> A browser might send ~{"title":"  Dune  "}~. JSON defines strings, numbers, booleans, arrays, objects and null. A Rust struct gives these fields types. With Serde, ~#[derive(Deserialize)]~ lets a JSON extractor build a NewBook. Use ~Serialize~ on the response type to travel the other way.
Separate the incoming data from the stored record. The client supplies a title. The database assigns an id. Even after a successful conversion the title might contain only spaces. That is a domain decision, so check it inside the application too.
The lab begins after decoding. Trim first, then count Unicode scalar values so a non-ASCII letter is not charged for each UTF-8 byte. This limit is a policy for our example. A production API also needs a request byte limit.
> !fn title(raw: &str) -> Result<&str, &'static str> {
    let value = raw.trim();
    match value.chars().count() {
        1..=80 => Ok(value),
        _ => Err("Use 1 to 80 characters"),
    }
}
fn main() {
    println!("{:?}", title("  Dune  "));
    println!("{:?}", title("   "));
}
> Try an accented word and a title of 81 letters. Explain which layer should reject a JSON array where a title is expected.
> What is still possible after decoding a String?|A blank title|An integer stored in the String without conversion|An uninitialized field|Conversion establishes a type. Your business rules establish an acceptable value.
---
Handlers, shared state and Tokio|16
> A handler turns a request into a response. Axum connects them with ~Router::new().route("/books", get(list).post(create))~. The function passed to get is called for each matching request. Tokio polls the futures that do the work.
What if one request waits for disk? At an await point, the executor can run a different ready task. A blocking operation in that task would still occupy the executor thread. Use an asynchronous driver for I/O and keep expensive CPU work off the request path.
The example models two requests sharing one repository. Create takes exclusive access briefly, then list borrows the same value. In the native app a cloneable SQLx pool replaces this vector. Each handler asks for ~State<SqlitePool>~ and awaits a query. Never keep a synchronous mutex guard across a wait for an unrelated operation.
> !#[derive(Default)]
struct Shelf(Vec<String>);
impl Shelf {
    fn create(&mut self, title: String) -> usize {
        self.0.push(title);
        self.0.len()
    }
    fn list(&self) -> &[String] { &self.0 }
}
fn main() {
    let mut db = Shelf::default();
    println!("stored {}", db.create("Dune".into()));
    println!("{:?}", db.list());
}
> Create a second record and list both. Then construct a fresh shelf before listing. What went missing and why?
> What should survive across requests?|The shared repository|A borrow of a finished request body|The last client’s response|A fresh repository per request would lose previously created data.
---
API contracts and safe retries|13
> A client sends POST, the server commits, and the connection closes before the response arrives. The client sees a failure even though the row exists. Retrying blindly can create a duplicate. Decide what repeated requests mean before adding retries.
A request key identifies one logical attempt. Store that key with the response, scoped to the caller and operation. When the same request arrives again, return the earlier id. A reused key with a different body should produce a conflict. A real database needs a uniqueness constraint to settle simultaneous attempts safely.
Here the map stores the title and id. The key is independent of the title, so two readers could intentionally add the same book with different keys.
> !use std::collections::HashMap;
fn main() {
    let mut seen = HashMap::new();
    for (key, title) in [("a","Dune"),("a","Dune"),("a","Sea")] {
        let next = seen.len() + 1;
        let (old, id) = seen.entry(key).or_insert((title,next));
        if *old == title { println!("id {id}"); }
        else { println!("conflict"); }
    }
}
> Submit the title Dune again under key b. Should it get a new id? Explain your policy to a client developer.
> What should a retry of a committed request return under the same key and body?|The stored result|A duplicate record|A random status|Returning the earlier result makes a lost response recoverable.
`,
  )
  unit(
    'SQL, persistence & data design',
    'Turn in-memory records into durable, queryable application data.',
    String.raw`
Tables, rows and keys|12
> A table describes records with the same fields. Each row represents one book. A primary key is a unique, stable identity. Two books can have the same title, and titles can change. Neither fact should break a bookmark.
In SQLite write ~CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0)~. When inserting only a title, SQLite chooses the integer id and fills the default. NOT NULL blocks missing values but still accepts empty text. Keep your validation rule.
The vector below models the table. Notice that the book id is independent of the position in the vector. Sorting changes positions. It must preserve identities. A SQL query needs ORDER BY whenever order matters to the view.
> let mut rows = vec![(7, "Dune"), (12, "Arrival")];
rows.sort_by_key(|row| row.1);
for (id, name) in rows {
    println!("{id} {name}");
}
> Rename Dune to A. Predict the new order and verify that the IDs stayed stable.
> Which field is safe to use in a bookmark here?|The primary key|The current sort position|The editable title|A stable identifier keeps pointing at the same row after a rename.
---
CRUD and parameter binding|14
> CRUD stands for create, read, update and delete. Start with one write. In SQLx, ~sqlx::query("INSERT INTO books(title) VALUES (?)").bind(title).execute(&pool).await?~ sends the SQL and the value separately. The placeholder stands for data, even when the title contains punctuation.
Read explicitly with ~SELECT id, title FROM books ORDER BY id~. To change one record use ~UPDATE books SET read = 1 WHERE id = ?~. Removing the WHERE clause would change every row. Check the affected row count before reporting success.
For the exercise, a map represents the database. Compare the first and second calls to remove. The second finds no row. Map that situation to an explicit API response.
> !use std::collections::BTreeMap;
fn main() {
    let mut db = BTreeMap::new();
    db.insert(5, "Ocean's Edge");
    println!("{}", db[&5]);
    if let Some(title) = db.get_mut(&5) { *title = "Ocean"; }
    println!("{:?}", db.remove(&5));
    println!("{:?}", db.remove(&5));
}
> Replace the id in the update with 9. Observe how a missing update differs from an insert.
> How should a title reach a SQL placeholder?|Through a bound parameter|By replacing punctuation manually|By concatenating a SQL string|A driver can encode a bound value separately from the query structure.
---
Relationships and joins|14
> Imagine 500 books by the same author. Repeating a biography 500 times makes a correction expensive. Store an author once and give each book an author_id. A foreign key can require that the referenced author exists. In SQLite ensure foreign key enforcement is enabled for each connection.
A join reunites related rows for a view. ~SELECT books.title, authors.name FROM books JOIN authors ON books.author_id = authors.id~ includes only matching pairs. A LEFT JOIN keeps unmatched books and gives the author columns a null value. In Rust that nullable column can be an Option.
The example builds a tiny lookup table. A missing author is displayed explicitly. Think about the difference between a legitimate unknown author and broken data before picking a fallback.
> !use std::collections::HashMap;
fn main() {
    let authors = HashMap::from([(1,"Le Guin"),(2,"Herbert")]);
    for (book,id) in [("Dune",2),("Mystery",9)] {
        let name = authors.get(&id).copied().unwrap_or("Unknown");
        println!("{book} by {name}");
    }
}
> Make the loop behave like an inner join. Which book disappears?
> Which join retains books without a matching author?|LEFT JOIN from books|An inner join|No join ever can|The left side supplies the rows to preserve.
---
Transactions and rollback|16
> Lending a book changes two things. The available count decreases and a loan record appears. If only the first write succeeds, a copy seems to vanish. A transaction gives these writes one outcome.
Use ~let mut tx = pool.begin().await?~ and send both queries through ~&mut *tx~. Decrement only where the count is positive, check that one row changed, then insert the loan. Call ~tx.commit().await?~ after both writes succeed. Roll back on failure. An operation executed against the pool separately may use another connection outside the transaction.
Here a local copy represents uncommitted state. Only assign it back when all the checks pass. A database transaction also coordinates competing requests and durable writes, which a copy by itself cannot provide.
> !fn lend(stock: &mut u32, member: bool) -> Result<(), &'static str> {
    let next = stock.checked_sub(1).ok_or("unavailable")?;
    if !member { return Err("unknown member"); }
    *stock = next;
    Ok(())
}
fn main() {
    let mut n = 1;
    for member in [false,true,true] {
        println!("{:?} {n}", lend(&mut n,member));
    }
}
> Move the assignment above the membership check. Which line exposes the lost book? Restore the original ordering.
> When should the transaction commit?|After both writes succeed|Before inserting the loan|Immediately after reading stock|The count and the loan must agree even when the second operation fails.
---
Indexes and cursor pagination|14
> A long reading list should arrive in pages. An index keeps search keys in a structure the database can navigate without scanning every row. It takes space and adds work to writes. Check a query plan before adding one for every field.
For an ascending id list, the next page is ~SELECT id, title FROM books WHERE id > ? ORDER BY id LIMIT ?~. Bind the last id seen and the page size. This works even if some smaller ids disappear. For a non-unique sort field such as publication date, include the id as a tie breaker.
The exercise uses a sorted slice. partition_point finds the first element beyond the cursor. Take only two results. Keep the last returned id for your next call.
> let ids = [2,4,7,9,14];
let cursor = 4;
let start = ids.partition_point(|&x| x <= cursor);
let page: Vec<_> = ids[start..].iter().take(2).collect();
println!("{page:?}");
> Use 9 as the next cursor, then 14. What tells the client it can stop?
> Why must the next page exclude the cursor itself?|That row was already displayed|IDs start at zero|Indexes forbid equality|A strict comparison prevents repeating the last item on the previous page.
`,
  )
  unit(
    'Frontend to production',
    'Connect accessible views to the API, test a feature and prepare a release.',
    String.raw`
HTML forms and accessible views|13
> Build a form before adding behavior. Write ~<label for="title">Book title</label>~, then ~<input id="title" required>~ and a submit button inside a form. Matching for and id gives the field an accessible name. A submit event covers both Enter and the button.
Use a list for the results and a status paragraph with ~aria-live="polite"~ for updates. On a narrow screen, let the field shrink and the controls wrap. Use CSS ~display: flex~ with ~flex-wrap: wrap~ and enough space for a finger to tap each control.
Titles come from people. The browser should treat them as text. In JavaScript assign textContent. A server-rendered template should escape special characters for the current context. The example demonstrates only HTML text nodes.
> !fn text(title: &str) -> String {
    title.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;")
}
fn main() {
    println!("<li>{}</li>", text("A & B < C"));
}
> Change the replacement order so ampersands come last. Why does the result contain extra amp text?
> What gives a form field a persistent accessible name?|An associated label|A background color|A disappearing placeholder alone|Labels remain meaningful after text has been entered.
---
Fetch, events and UI state|14
> In the form submit listener call ~event.preventDefault()~ to keep the page open. Build JSON with ~JSON.stringify({title: input.value})~. Call ~fetch("/books", {method:"POST", headers:{"Content-Type":"application/json"}, body})~ and await the response.
A completed fetch can still carry an HTTP error. Check response.ok before using the success body. Catch network failures separately. Keep the original title on failure so a retry does not require retyping. Re-enable the submit button in a finally block.
Represent loading, success and error as distinct states. The program below makes each screen explicit. If you add a new state, match asks you how it should look. This approach also works in Rust frontends compiled to WebAssembly.
> !enum View { Loading, Loaded(usize), Failed }
fn main() {
    for view in [View::Loading, View::Failed, View::Loaded(2)] {
        match view {
            View::Loading => println!("Saving"),
            View::Failed => println!("Retry"),
            View::Loaded(n) => println!("{n} books"),
        }
    }
}
> Add a special empty state for zero books and a message inviting the first entry. Keep the error state separate.
> What should you check before treating a fetch as successful?|The response status|Whether the button was clicked|How fast the server replied|A server may respond successfully at the network level while reporting an application error.
---
Rust frontend components and WebAssembly|16
> A component is a view with inputs, state and events. Imagine a row receiving a book title and a read flag. Clicking its checkbox produces a Toggle event. An update function changes the model and the view derives its label again. Store one source of truth for the flag.
With a Rust frontend such as Yew, a component renders HTML and connects a callback to a button. A state handle from ~use_state(|| false)~ can update the value with ~read.set(!*read)~. Compile for ~wasm32-unknown-unknown~ and use a browser binding layer to reach the DOM. A WASI console program uses a different host interface.
The example extracts the update logic. It runs unchanged in the console and can be tested without a browser. In the reading-list lab below the host draws the view and compiled Rust decides how the records change.
> !enum Event { Add, Remove }
fn update(n: usize, event: Event) -> usize {
    match event {
        Event::Add => n + 1,
        Event::Remove => n.saturating_sub(1),
    }
}
fn main() {
    let events = [Event::Remove, Event::Add, Event::Add];
    println!("{}", events.into_iter().fold(0, update));
}
> Add a Reset event and apply it between the two additions. Predict the final count first.
> Why extract a pure update function?|To test changes without drawing a page|To remove every user event|To make data persist automatically|A pure function accepts explicit input and produces a result you can check in a unit test.
---
Identity, ownership and integration tests|18
> Authentication establishes who is making a request. Authorization decides what that identity can do. A session on the server can associate a random cookie value with a user. Use an established session library, HTTPS and appropriate cookie protections. Never trust a browser-supplied owner id as proof of identity.
For a personal reading list, filter rows by both the trusted account id and the requested book id. A shared list needs a separate permission model. In the sample below, None represents an absent session. The server deliberately gives the same missing response for inaccessible and absent rows.
Test your handler as a complete request. Seed two accounts, create a book for one, read it as each, and check both the status and the body. Keep this test even if a refactor moves the ownership check into SQL. The local demo uses a single shared list and must gain real sessions before hosting personal data.
> !fn read(user: Option<u32>, owner: u32) -> u16 {
    match user {
        None => 401,
        Some(id) if id == owner => 200,
        Some(_) => 404,
    }
}
fn main() {
    for user in [None, Some(1), Some(2)] {
        println!("{}", read(user, 1));
    }
}
> Write three unit tests for the status choices and run cargo test in Playground. Explain why hiding a button is insufficient.
> Where must ownership be checked?|At the trusted server boundary|Only in a CSS rule|Only in a disabled control|The server must enforce who can read a record on every request.
---
Ship a reading list end to end|25
> Start with an empty project. Write a schema, an Add form and a GET route. Connect POST only after you can list a seeded row. Check the empty state, a title with punctuation and a failed write. The sources below are a complete local example to compare with your implementation.
A release needs a repeatable build. Use cargo test and cargo build --release. Put the SQLite file on a persistent volume, plan schema changes with migrations and verify a backup can be restored. A static host can serve the frontend. A long-running Tokio listener and writable database need a compatible service. RustTrail itself remains a static PWA.
Observe the service with a health route, status counts and latency logs. Leave private titles out of the logs. Decide your rollback rule before deploying. In this exercise pause if any request fails with 5xx or takes more than 500 ms. A real threshold should follow your service objectives.
> let checks = [(200,40), (201,98), (503,810)];
let failed = checks.iter().filter(|&&(status,ms)| status>=500 || ms>500).count();
println!("Checks needing attention: {failed}");
> Build the list without copying the reference, then add a read flag and a PATCH route. Reload after a change, test two different users and write your own release checklist.
> Which resource needs durable storage across restarts?|The database file|An in-flight button animation|A local variable in one handler|A durable database preserves committed records when the server process exits.
`,
  )
}
