# License and third-party notices

RustTrail’s original source code, lessons, examples and documentation are available under the [Apache License 2.0](LICENSE). Read the [NOTICE](NOTICE) and [branding policy](BRANDING.md) for attribution and the scope of the logo and app icons. Third-party components keep their own terms.

## What a production build includes

| Component | License information | Notice location in the build |
| --- | --- | --- |
| React, React DOM and Scheduler | MIT | `/third-party/bundled.txt` |
| CodeMirror, Lezer and editor utilities | MIT | `/third-party/bundled.txt` |
| Lucide icons | ISC and component notices | `/third-party/bundled.txt` |
| Buy Me a Coffee button and icon | Brand artwork from Buy Me a Coffee | `/bmc-button.svg`, `/bmc-logo.svg` |
| fflate | MIT | `/third-party/bundled.txt` |
| DM Sans and Syne | SIL Open Font License 1.1 | `/engine/licenses.txt` |
| code-playpad runtime | MIT and bundled dependency notices | `/engine/licenses.txt` and `/engine/RUSTTRAIL-MODIFICATIONS.txt` |
| Experimental Rust compiler and sysroot | Rust upstream uses MIT or Apache 2.0. See the packaged inventory for linked components and patches. | `/engine/1/toolchain-for-rust-THIRD-PARTY-NOTICES.txt` and `/engine/1/toolchain-for-rust-provenance.json` |
| LLD and its browser glue | LLVM uses Apache 2.0 with LLVM exceptions. See the upstream notices for linked components. | `/engine/1/cpp-toolchain-COMPILER-NOTICES.txt`, `/engine/1/cpp-toolchain-THIRD-PARTY-NOTICES.txt` and the corresponding provenance and input lock |

`package-lock.json` records installed package versions. The site build carries the original package notices for its bundled JavaScript and fonts. Build and test tools such as Playwright, Vite and Sharp have their own licenses in the npm installation.

RustTrail generates the browser runtime from published npm artifacts. Its local worker changes are in `tools/terminal.mjs` and `tools/prepare.mjs`. The compiler package’s provenance describes the upstream Rust revision and code-playpad build inputs. The code-playpad package documents that its upstream source repository is unpublished. RustTrail’s application source is available independently of that runtime.

The Rust Book and Rust by Example are learning references. Retain attribution and applicable license notices for any material copied or adapted into a contribution. See [Contributing](CONTRIBUTING.md).

[code-playpad browser compiler](https://code-playpad.swengr.com/rust.html) · [Rust compiler package](https://www.npmjs.com/package/@code-playpad/toolchain-for-rust) · [Linker package](https://www.npmjs.com/package/@code-playpad/cpp-toolchain)
