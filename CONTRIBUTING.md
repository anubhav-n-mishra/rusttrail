# Contributing to RustTrail

Lesson fixes, new exercises, translations, accessibility improvements and browser fixes are welcome. For a large curriculum change or a rewrite of how code runs, open an issue first so we can agree on the intended behavior.

## Run a local copy

1. Fork the repository on GitHub and clone your fork.
2. Install Node.js 24 LTS and npm. The tests also run on Node.js 22.
3. Run `npm ci` and `npm run dev`. Open the URL Vite prints. The first install downloads the WebAssembly toolchain through npm.
4. Use `npm run build` followed by `npm run preview` for offline and service worker changes. Build and preview from the repository root.

```sh
git switch -c fix/lesson-title
npm ci
npm run dev
```

## Find the right file

| Change | Starting point |
| --- | --- |
| Lesson wording, starter code or quiz | `src/course.js`, `src/extra.js`, `src/webCourse.js` |
| Worked explanation or drill | `src/guidance.js` |
| Expected output | `src/outputs.json` |
| Practice prompt, starter, solution or cases | `src/projects.js`, `src/challenges.js` |
| Workspace or editor behavior | `src/Workspace.jsx`, `src/CodeArea.jsx`, `src/runner.js` |
| Offline cache, stored progress or compiler delivery | [Architecture](docs/architecture.md) |

Follow the existing formatting in the files you touch. Keep unrelated formatting out of a pull request.

### Add or change a lesson

- Teach one concept, state the prerequisites and include one runnable example. Explain what changes line by line when that helps a learner predict the result.
- Write your own prose and examples. Link to source material when you draw on it. Disclose copied or adapted material, identify its license and retain the required attribution.
- Preserve existing lesson and problem IDs. Device backups use them. Add new entries according to their definitions and adjust the displayed learning order separately. Update guidance and expected output when the example changes.
- Include a realistic exercise and quiz feedback that explains the reasoning. Use browser-compatible Rust for the runnable example and label any native-only extension clearly.

### Add or change a practice problem

State the input, output, constraints and edge cases. Include a starter, reference solution, understandable examples and additional cases covering the boundaries. All judging runs in the browser.

## Test your change

| Command | What it covers |
| --- | --- |
| `npm run build` | Production build, offline files and redistribution notices |
| `npm run test:browser` | Browser workflow, accessibility signals, storage and editor behavior |
| `npm run test:curriculum` | Every runnable lesson and reference solution |
| `npm test` | Build and both test groups |

Browser tests use the current `dist/`. Run `npm run build` before running either group directly. The default uses installed Google Chrome. To use Playwright’s managed Chromium, run `npx playwright-core install chromium` and set the environment variable `RUSTTRAIL_BROWSER` to `chromium`. On Linux you may need `npx playwright-core install --with-deps chromium`.

For interface changes, include narrow and wide viewport screenshots when useful. For offline changes, run the affected flow after disconnecting and check that existing progress still opens. Use a separate browser profile if you need to clear local data.

## Submit a pull request

Describe the problem, what changed and the checks you ran. Link the relevant issue if there is one. Please flag any changes to dependencies, stored data, branding or third-party material. Feedback may include requests for changes before merge.

By intentionally submitting material for inclusion, you contribute it under the project’s Apache 2.0 terms unless you explicitly state a different license for identified third-party material and it is accepted. Submit only material you have the right to share. See the [license](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [code of conduct](CODE_OF_CONDUCT.md).
