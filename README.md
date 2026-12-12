# RustTrail

RustTrail is an installable Rust course and console workspace. Its 18 modules contain 100 lessons, each with a runnable example, a prediction, a code drill, an exercise, a quiz and a tutor prompt. Sixteen practice problems range from small algorithms to command-line applications. All teaching, judging and execution happen in the app.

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
- **Practice** includes module quizzes and review of earlier mistakes. Run uses custom input. Test shows comparisons for public cases. Submit adds hidden cases and records a verdict. Comparisons normalize CRLF and ignore trailing whitespace at the end of the output. The 39 examples and 53 hidden cases run locally. Hidden cases are inspectable in the bundle, so the judge is for self-study.
- **Progress** exports a text study report for an AI tutor that excludes code and private notes. The private JSON backup includes projects, code and notes. Restore replaces your current progress after confirmation. Earlier scratchpad drafts open in the scratch project. Neither export includes compiler files.

## Build a console app

In Playground, select `todos` and press Run. Enter a task, press Enter, then try `list` and `quit`. Inspect main.rs and list.rs to see how the program splits input handling and display. The list lives in memory for one run. The workspace persists your source files and preset input.

Use the file controls or type these commands while no program is running.

| Command | Effect |
| --- | --- |
| `new workshop`, `use scratch` | Create a project or switch to a saved one |
| `touch math.rs`, `open main.rs` | Create or open a file |
| `ls`, `cat math.rs` | Inspect files |
| `run`, `cargo run -- one two` | Compile main.rs and pass optional arguments |
| `save`, `export` | Save locally or download a Cargo ZIP |
| `help`, `clear` | Show commands or clear terminal output |

Declare `mod math;` in main.rs to use math.rs. Files may include relative directories and the extensions rs, txt, md, csv or json. Use `include_str!("data/names.txt")` to embed a text file. The ZIP puts the project files under src and adds a Cargo.toml and README. Unpack it before using desktop Cargo.

Live mode sends each line to standard input. Use EOF to close input or Stop to end a run. Flush stdout after prompts without a newline. Live mode requires a cross-origin isolated context with [shared memory](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer). Other browsers use Input mode, which supplies the saved text before execution. The timeout is ten minutes in Live mode and thirty seconds for ordinary runs.

The terminal supports built-in commands. Its cargo run alias invokes an experimental modified rustc 1.99.1 WebAssembly toolchain from code-playpad. It is independent of the Rust Project and Rust Foundation. Programs use the standard library in a sandbox. Native Cargo, external crates, device filesystem access, sockets, native threads and a host shell are outside this runner. Desktop concepts are taught with in-memory or single-threaded exercises where needed.

## Storage and updates

The service worker caches the app and lessons. The runtime separately stores about 73.5 MB of compiler assets in browser Cache Storage. Settings sums known byte sizes for cached files and also displays the browser’s [site storage estimate](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/estimate). Installed app size may be reported separately. Compilation requires additional working memory, which can limit use on older phones.

Progress and workspace data use localStorage per browser and origin. Site storage is finite and browsers may evict it. Request persistence in Settings if available and export a backup periodically. To apply a pending update, close all tabs and installed windows of the app and reopen while online.

## Verify and maintain

Run `npm test` with Chrome installed. The tests build the PWA, exercise offline reloads and mobile layouts, verify live and prefilled input, check backups and failure verdicts, then compile all examples and run every reference solution against its cases. Browser emulation cannot establish physical phone memory limits.

- src/course.js and src/extra.js define the curriculum. Keep IDs stable for old backups. Use path and order for display order.
- src/guidance.js, src/Walkthrough.jsx and src/outputs.json contain drills, visual traces and expected output.
- src/projects.js, src/challenges.js and src/Lab.jsx hold the problems and local judge.
- src/Workspace.jsx, src/CodeArea.jsx and src/runner.js provide editing, execution and Cargo export.
- tools/prepare.mjs copies the pinned runtime and notices. It renames two compressed payloads to .bin to preserve their bytes. tools/terminal.mjs adds worker input and argument handling. Review all guarded replacements and chunk names on dependency upgrades. Version the compiler directory and update cache checks in src/state.js when changing payloads.
- tools/offline.mjs generates the precache and service worker version after the build. tools/preview.mjs captures responsive previews under .tmp.

The original lessons draw on the example-driven style of [Rust by Example](https://doc.rust-lang.org/stable/rust-by-example/), [W3Schools](https://www.w3schools.com/rust/) and [GeeksforGeeks](https://www.geeksforgeeks.org/rust/introduction-to-rust-programming-language/). [The Rust Book’s object-oriented design chapter](https://doc.rust-lang.org/book/ch18-00-oop.html) informs the treatment of traits and state.
