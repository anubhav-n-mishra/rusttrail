# RustTrail

RustTrail is an installable, static Rust course. The 12 modules contain 64 lessons with editable examples, exercises, quick quizzes and tutor prompts. Four programming challenges end with a command-line trail log that starts in a blank editor.

## Start locally

Use Node.js 22.12 or newer and npm. From the project root run

```sh
npm ci
npm run build
npm run preview
```

Open the localhost URL printed by Vite. The production preview enables the offline service worker. For development with live reloading use `npm run dev`. Open a development server on a different port to keep its storage separate from your production preview.

## Host on Vercel

1. Select the rusttrail repository and its main branch. Keep the project root at the repository root. The build generates public/engine from npm packages.
2. Import that repository into Vercel as a Vite project. Use `npm ci`, build with `npm run build` and serve the `dist` directory at the domain root over HTTPS.
3. No environment variables, database, functions, credentials or external execution service are needed. Hash routes keep navigation in the app.
4. Visit the deployed address on the phone. Install from Settings or the browser menu. On iPhone use Safari’s Share menu and Add to Home Screen. Open the installed app before downloading the compiler so it is saved in the correct storage context.
5. While online, check Settings for the lesson cache, then open Playground and press Run. Wait for the greeting and “Rust saved for offline use”. Enable airplane mode, reopen the app and change the greeting to confirm the compiler works on this device.

## How to study

- **Learn** begins with source code and syntax. Change one thing at a time, predict the output, then run it. Use the syntax guide under the editor. Marking a lesson complete and getting the quiz right are tracked independently.
- **Practice** offers quizzes by module and review of earlier mistakes. Project checks compare program output against sample inputs. Passing examples does not prove correctness. Try more cases in Input and inspect diagnostics too.
- **Playground** saves a separate scratch file. The download button in any editor produces a ZIP with a Cargo manifest, README and your current source under src/main.rs. Unpack it before using Cargo.
- **Progress** exports a plain-text study report suitable for sharing with an AI tutor. It excludes code and private notes. The JSON device backup includes both. Restore replaces your current progress after confirmation. Neither export includes cached compiler files.
- Activity is local to the browser and origin. Site data, including localStorage and Cache Storage, may be evicted or cleared. Save a backup periodically. Closing all open tabs of the app lets a pending service worker update activate.

## Execution and limits

The initial course and the editor are cached separately from the first-run compiler download. The compiler and linker payloads total about 74 MB before any hosting compression. Compilation needs additional working memory. On older or memory-constrained phones the tab may run slowly or be terminated.

The in-app compiler is code-playpad’s experimental modified rustc 1.99.1 with a WebAssembly backend. It is independent of the Rust Project and Rust Foundation. It may differ from native rustc. Enter standard input before running. Programs use the standard library and a sandboxed execution environment. External crates, persistent native files, sockets and native threads are outside this runner. The course teaches the corresponding desktop concepts and uses in-memory or single-threaded examples where needed.

The build copies only the Rust runtime and its dependencies, including notices under dist/engine. It changes two transport filenames to .bin to prevent the server from automatically unpacking compressed compiler assets. The runtime still verifies payload integrity. Keep code-playpad pinned or review the chunk list in tools/prepare.mjs when upgrading. Bump the engine asset directory and corresponding cache checks when changing compiler versions.

## Verify and maintain

`npm test` requires a local Chrome installation. It builds the app, checks the offline flow in Chrome with touch and narrow viewports, tests persistence and export, and runs all examples and reference project cases. Browser emulation cannot establish real device memory limits.

- src/course.js defines the curriculum. Existing lesson order determines saved IDs.
- src/projects.js holds project briefs, sample checks and solutions.
- src/Editor.jsx provides the editor, runner and Cargo export.
- src/state.js manages saved progress, backup validation and reports.
- tools/offline.mjs generates the precache list and service worker version after building.
- tools/preview.mjs captures responsive previews under .tmp after a build.
