import { saveFile } from './state'
export async function runtime() {
  const path = '/engine/runner.js'
  return (await import(/* @vite-ignore */ path)).rustRuntime
}
export function manifestFor(name) {
  return (
    '[package]\nname = "' +
    name.replaceAll('-', '_') +
    '"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n'
  )
}
export async function cargoZip(
  name,
  files,
  description = 'RustTrail console app',
  manifest = manifestFor(name),
) {
  const { zipSync, strToU8 } = await import('fflate')
  const payload = Object.fromEntries(
    Object.entries(files).map(([path, source]) => ['src/' + path, strToU8(source)]),
  )
  payload['Cargo.toml'] = strToU8(manifest)
  payload['README.md'] = strToU8(
    '# ' +
      name +
      '\n\n' +
      description +
      '\n\nRun with cargo run from the folder containing Cargo.toml.\n',
  )
  saveFile(name + '.zip', zipSync(payload), 'application/zip')
}
export const codes = {
  E0382:
    'A value was moved. Locate its first use, then consider borrowing it with & if you only need to read it.',
  E0308:
    'Two types disagree. Compare the expected and found lines. Check for quotes around a number or a semicolon after a return expression.',
  E0425: 'That name is missing here. Check spelling and the braces around its declaration.',
  E0502: 'A shared borrow overlaps an exclusive one. Finish reading before you mutate the value.',
  E0499: 'Two exclusive borrows overlap. Finish using the first reference before taking another.',
  E0596: 'This operation needs mutable access. Check the binding and the type of the reference.',
  E0583:
    'A module source is missing. Create the matching .rs file beside the declaring file for a top-level module.',
  E0601: 'Add fn main() { } as the entry point in main.rs.',
  E0277: 'A required trait is missing. Look at the exact type and operation highlighted by rustc.',
  E0384: 'You assigned a second value to an immutable binding. Try let mut or a new let binding.',
}
export function explanation(stderr) {
  return codes[stderr?.match(/E\d{4}/)?.[0]]
}
