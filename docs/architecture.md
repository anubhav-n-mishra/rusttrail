# Architecture

RustTrail is a React and Vite progressive web app. A production host serves static files from `dist/`. The standard learning flow runs without accounts, a database or an application server.

## From lesson to result

1. Curriculum modules supply the lesson, starter code, quiz and hints. Display order is independent of stable lesson IDs.
2. The browser’s workspace and judge send source and input to a Web Worker through the runtime prepared by `tools/prepare.mjs`.
3. The experimental code-playpad compiler and linker produce WebAssembly, then run it under WASI. The app renders output and diagnostics. Live input uses shared memory when the host isolates the page.
4. The learner’s progress, drafts and projects stay in local browser storage. Where supported, the app keeps a second snapshot in the origin-private file system. Exports create files learners can keep separately.

## Offline deployment

`tools/offline.mjs` creates a versioned service worker from the production asset list. The compiler payloads are versioned separately under `/engine/1/` and fetched on demand. The production response headers in `vercel.json` keep the service worker refreshable and support shared memory. Vite uses matching cross-origin isolation headers for development and preview.

Update the compiler’s asset directory, integrity checks and affected test fixtures together when changing upstream binaries. The build patches pinned code-playpad chunks for live input and Cargo-style actions. The patch script checks that each expected source fragment occurs exactly once.

## Native tools

The opt-in helper under `tools/native.mjs` starts a loopback server on the developer’s machine and uses their local Cargo. It is separate from production hosting. The full-stack lesson’s exported sample is also a separate project and has its own runtime dependencies.

See the [learner guide](using-rusttrail.md) for product behavior and [maintainer guide](maintainer.md) for upgrades and deployment.
