# RustTrail by Amvelt

Original developer · Anubhav Mishra

RustTrail is an installable Rust course and console workspace. Its 21 modules contain 115 lessons, each with a runnable example, a prediction, a code drill, an exercise, a quiz and a tutor prompt. Nineteen practice problems range from small algorithms to command-line applications. All teaching, judging and execution happen in the app.

## Start locally

Use Node.js 22.12 or newer and npm. Run these commands from the repository root.

```sh
npm ci
npm run build
npm run preview
```

Open the localhost URL printed by Vite. The production preview enables the offline service worker. For development with live reloading use `npm run dev` on a separate port.

## Host on Vercel

1. Import the rusttrail repository and select main. Keep the root at the repository root. Use the Vite preset, install with `npm ci`, build with `npm run build` and serve `dist` at the domain root over HTTPS.
2. Keep the headers in vercel.json. They enable cross-origin isolation for live input. No environment variables, database, functions or remote compiler are required.
3. Open the deployed address on the phone. Install from Settings or the browser menu. On iPhone use Safari’s Share menu and Add to Home Screen. Launch the installed app before downloading the compiler so it uses the right storage context.
4. While online, check Settings for the lesson cache. Select Download compiler or run a program once. Wait for all four files. Enable airplane mode, reopen the app, change the greeting and run again.

## Learn and practise

- **Learn** starts with source code and syntax. Read the example, predict the output, then run your own version. Selected lessons include step-by-step visual traces. Lesson completion, drills and quiz results are tracked independently.
- **Object-oriented design** compares imperative, functional and object-oriented approaches to the same problem. Use a ticket office to explore encapsulation, then study composition, polymorphism, state machines and typestate.
- **Practice** includes module quizzes and review of earlier mistakes. Run uses custom input. Test shows comparisons for public cases. Submit adds hidden cases and records a verdict. Comparisons normalize CRLF and ignore trailing whitespace at the end of the output. The 46 examples and 64 hidden cases run locally. Hidden cases are inspectable in the bundle, so the judge is for self-study.
- **Progress** exports a text study report for an AI tutor that excludes code and private notes. The private JSON backup includes projects, code and notes. Restore replaces your current progress after confirmation. Earlier scratchpad drafts open in the scratch project. Neither export includes compiler files.

## Study tools

Use the bell in the header for up to 24 unique local reminder times per day. Pick a start date, number of days and session length. Save the plan and choose Enable & test to request notification permission. The timer also works independently via Start now. Reminder preferences are specific to each installation and stay outside the progress backup.

In-app and system alerts are triggered by the running page. Browsers can suspend background tabs. A closed PWA normally needs a separate [push service](https://developer.mozilla.org/en-US/docs/Web/API/Push_API) for background delivery. This static version includes Save calendar, which creates a recurring iCalendar schedule with alarms. Import it once and check the device calendar’s alert settings. Pausing the app plan leaves the calendar copy untouched.

Play trace steps through examples at three speeds. Drag the slider to revisit an operation. Diagrams cover ownership, borrowing, recursion, iterator pipelines, state transitions, graph searches and more. XP comes from completing lessons and solving drills, quizzes and projects. Open Progress to inspect the eight badges.

## Full-stack track

The last three modules teach HTTP, typed handlers, validation, SQL, UI state, accessibility, authorization and release checks. In the reading-list lab you can add, fetch and delete books. The offline demo compiles the source of the Reading list API challenge and replays a log of commands in memory. Inspect the full project shows a separate native example combining [Axum](https://docs.rs/axum/0.8/axum/), Tokio, [SQLx and SQLite](https://docs.rs/sqlx/0.8/sqlx/sqlite/struct.SqliteConnectOptions.html), HTML and browser JavaScript.

Download the full stack ZIP, extract the folder, and use a desktop Rust toolchain with a C compiler. Run `cargo test` and `cargo run`. The first build requires downloading dependencies. The sample listens on the loopback address printed by Cargo and writes shelf.db in the working directory. It is a local single-user exercise. Add access controls and deployment-specific storage before using it as a shared application.

## Build a console app

In Playground, select `todos` and press Run. Enter a task, press Enter, then try `list` and `quit`. Inspect main.rs and list.rs to see how the program splits input handling and display. The list lives in memory for one run. The workspace persists your source files and preset input.

Use the file controls or type these commands while no program is running.

| Command | Effect |
| --- | --- |
| `cargo new workshop`, `cd scratch` | Create a project or switch to a saved one |
| `touch math.rs`, `open main.rs` | Create or open a file |
| `ls`, `cat math.rs` | Inspect files |
| `cargo check`, `cargo test` | Compile without linking, or execute Rust unit tests with the test harness |
| `cargo build --release` | Compile and link a WASI binary, then use Download build to save it |
| `cargo clean`, `cargo package` | Discard the last in-memory build or export the source ZIP |
| `run`, `cargo run -- one two` | Compile main.rs and pass optional arguments |
| `save`, `export` | Save locally or download a Cargo ZIP |
| `help`, `clear` | Show commands or clear terminal output |

Declare `mod math;` in main.rs to use math.rs. Files may include relative directories and the extensions rs, txt, md, csv, json, html, css, js or sql. Use `include_str!("data/names.txt")` to embed a text file. The ZIP puts the project files under src and adds a Cargo.toml and README. Unpack it before using desktop Cargo.

Live mode sends each line to standard input. Use EOF to close input or Stop to end a run. Flush stdout after prompts without a newline. Live mode requires a cross-origin isolated context with [shared memory](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer). Other browsers use Input mode, which supplies the saved text before execution. The timeout is ten minutes in Live mode and thirty seconds for ordinary runs.

The browser provides Cargo-style shortcuts for a single standard-library binary using the 2024 edition. Its check command compiles without linking. Package exports a ZIP. Custom manifest settings, crate resolution, integration tests, plugins and other Cargo flags require native mode. The browser runner invokes an experimental modified rustc 1.99.1 WebAssembly toolchain from code-playpad. It is independent of the Rust Project and Rust Foundation. Programs use the standard library in a sandbox. Native Cargo, external crates, device filesystem access, sockets, native threads and a host shell are outside this runner. Desktop concepts are taught with in-memory or single-threaded exercises where needed.

Use Ctrl+P to search files and text, Ctrl+B to toggle the sidebar, Ctrl+Enter to run and Ctrl+S to save a snapshot in app storage. Drag the top edge of the terminal to resize it. Save to folder writes a fresh, uniquely named Cargo directory where [directory picking](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker) is available. Other browsers download a ZIP. Open folder copies supported src files and Cargo.toml into a new browser draft. Extra top-level files and existing build outputs stay on disk.

## Optional installed Cargo mode

After `npm run build`, run `npm run native -- "path/to/trusted-project"` from this checkout in an interactive desktop terminal. Supply the path to an existing Cargo project folder on disk. Open the printed local URL and use `native cargo --version`, `native cargo test`, `native cargo fmt` or other [Cargo commands](https://doc.rust-lang.org/cargo/commands/). This invokes installed Cargo and its installed extensions in the folder selected at startup. Browser drafts are separate. Save to folder first if you need a desktop copy.

The optional helper listens only on 127.0.0.1:4199 and checks the request origin. Review the working directory and complete arguments in the launching terminal for each operation. Type yes there only for code you trust. Native commands can run build scripts, access your computer, contact registries and modify files. Standard output and errors stream back into the playground. Native interactive input goes in the launching terminal. Close the helper with Ctrl+C. No native execution endpoint is included in dist or hosted on Vercel.

## Storage and updates

The service worker caches the app and lessons. The runtime separately stores about 73.5 MB of compiler assets in browser Cache Storage. Settings sums known byte sizes for cached files and also displays the browser’s [site storage estimate](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/estimate). Installed app size may be reported separately. Compilation requires additional working memory, which can limit use on older phones.

Progress and workspace data use localStorage per browser and origin. Where supported, a second JSON snapshot in the [origin-private file system](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) allows recovery if the localStorage record is missing or unreadable. Both copies are separate from the compiler cache. Clearing all site data can remove both copies. Download backups and project folders to keep independent copies. Site storage is finite and browsers may evict it. Request persistence in Settings if available and export a backup periodically. To apply a pending update, close all tabs and installed windows of the app and reopen while online.

## Verify and maintain

Run `npm test` with Chrome installed. The tests build the PWA, exercise offline reloads and mobile layouts, verify live and prefilled input, check backups and failure verdicts, then compile all examples and run every reference solution against its cases. Browser emulation cannot establish physical phone memory limits.

- src/course.js, src/extra.js and src/webCourse.js define the curriculum. Keep IDs stable for old backups. Use path and order for display order.
- src/guidance.js, src/Walkthrough.jsx and src/outputs.json contain drills, visual traces and expected output.
- src/projects.js, src/challenges.js and src/Lab.jsx hold the problems and local judge.
- src/Workspace.jsx, src/CodeArea.jsx and src/runner.js provide editing, execution and Cargo export.
- tools/prepare.mjs copies the pinned runtime and notices. It renames two compressed payloads to .bin to preserve their bytes. tools/terminal.mjs adds worker input and argument handling. Review all guarded replacements and chunk names on dependency upgrades. Version the compiler directory and update cache checks in src/state.js when changing payloads.
- tools/offline.mjs generates the precache and service worker version after the build. tools/preview.mjs captures responsive previews under .tmp.

The original lessons draw on the example-driven style of [Rust by Example](https://doc.rust-lang.org/stable/rust-by-example/), [W3Schools](https://www.w3schools.com/rust/) and [GeeksforGeeks](https://www.geeksforgeeks.org/rust/introduction-to-rust-programming-language/). [The Rust Book’s object-oriented design chapter](https://doc.rust-lang.org/book/ch18-00-oop.html) informs the treatment of traits and state.
