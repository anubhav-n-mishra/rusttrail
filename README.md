# RustTrail by Amvelt <a href="https://github.com/sponsors/anubhav-n-mishra"><img src="public/github-sponsors.svg" alt="GitHub Sponsors" height="42"></a> <a href="https://buymeacoffee.com/anubhav_mishra"><img src="public/bmc-button.svg" alt="Buy me a coffee" height="42"></a>

An installable Rust course that runs in your browser. Learn from runnable examples, practice with a local judge and build projects in a multi-file workspace. Once the app and compiler are cached, you can study and run standard-library Rust offline.

Created by Anubhav Mishra. If RustTrail helped you learn Rust, you can support its development.

<a href="https://github.com/sponsors/anubhav-n-mishra"><img src="public/github-sponsors.svg" alt="GitHub Sponsors" height="42"></a>
<a href="https://buymeacoffee.com/anubhav_mishra"><img src="public/bmc-button.svg" alt="Buy me a coffee" height="42"></a>

## Start locally

Use Node.js 24 LTS and npm. Node.js 22.12 or later also works.

```sh
git clone https://github.com/anubhav-n-mishra/rusttrail.git
cd rusttrail
npm ci
npm run dev
```

Open the URL Vite prints. Choose Learn to start a lesson or Playground to run a program. For PWA installation and offline testing, run `npm run build` followed by `npm run preview`.

## What you can learn

- Follow 21 modules with examples, exercises, code drills and quizzes from Rust fundamentals to full-stack development.
- Solve 19 practice problems and use their cases to check your work.
- Build a console app in the playground. Export a Cargo project, then use your desktop Rust toolchain for crates and native features.
- Keep progress and projects on your device. Export a private backup or a study report. The first compiler download is about 74 MB.

[Read the learner guide](docs/using-rusttrail.md)

## Contribute and maintain

| I want to… | Start here |
| --- | --- |
| Fix a lesson, add an exercise or change the app | [Contributing guide](CONTRIBUTING.md) |
| See how compilation, offline access and storage fit together | [Architecture](docs/architecture.md) |
| Report a bug or ask for help | [Support](SUPPORT.md) |
| Report a vulnerability privately | [Security policy](SECURITY.md) |
| Review, deploy or release a change | [Maintainer guide](docs/maintainer.md) |
| See recent changes | [Changelog](CHANGELOG.md) |

Run `npm test` to build and verify the app in Chrome, or use managed Chromium as described in the [contributor testing guide](CONTRIBUTING.md#test-your-change). The curriculum suite runs every lesson example and practice solution. See the [code of conduct](CODE_OF_CONDUCT.md) for community expectations.

## Deploy

Import the repository as a Vite project in Vercel. Leave the root at the repository root, run `npm ci` to install and `npm run build` to build, and serve `dist/` over HTTPS. The existing `vercel.json` sets the headers for offline updates and live standard input. The public app uses no backend secrets and no server-side compiler. Keep the optional native Cargo helper local.

## License

The original code, lessons, examples and documentation are licensed under [Apache 2.0](LICENSE). See the [NOTICE](NOTICE) for attribution, the [branding policy](BRANDING.md) for reserved logos and app icons, and the [third-party notices](THIRD_PARTY_NOTICES.md) for the compiler, editor, fonts and other dependencies.

The original lessons take inspiration from [Rust by Example](https://doc.rust-lang.org/stable/rust-by-example/), [The Rust Book](https://doc.rust-lang.org/book/), [W3Schools](https://www.w3schools.com/rust/) and [GeeksforGeeks](https://www.geeksforgeeks.org/rust/introduction-to-rust-programming-language/).
