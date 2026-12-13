import { launchBrowser } from './test-browser.mjs'
import { lessons } from '../src/course.js'
import { guidance } from '../src/guidance.js'
import outputs from '../src/outputs.json' with { type: 'json' }
import { projects } from '../src/projects.js'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const server = await preview({ preview: { port: 5188 } })
const browser = await launchBrowser()
try {
  const page = await browser.newPage()
  page.on('pageerror', console.log)
  await page.goto(server.resolvedUrls.local[0] + 'crab.svg')
  await page.evaluate(async () => {
    window.engine = (await import('/engine/runner.js')).rustRuntime
  })
  let errors = 0
  async function run(title, code, stdin = '', expected) {
    const result = await page.evaluate(
      ([code, stdin]) => window.engine.run(code, { stdin }),
      [code, stdin],
    )
    if (result.failed || (expected !== undefined && result.stdout.trim() !== expected)) {
      errors++
      console.log(title, result)
    }
  }
  for (const l of lessons) {
    assert(l.options.includes(l.right) && l.why)
    assert(l.code.includes((l.guide ?? guidance[l.id]).token))
    const expected = l.output ?? outputs[l.id]
    assert.equal(typeof expected, 'string')
    await run(l.title, l.code, l.stdin, expected.trim())
    if (l.id === 0) {
      console.log('First run complete. Disconnecting for remaining examples.')
      await page.context().setOffline(true)
    }
  }
  for (const p of projects)
    for (const [stdin, out] of [...p.cases, ...p.hidden]) await run(p.title, p.solution, stdin, out)
  // Run the capstone's two native #[test] bodies with the browser target as well.
  const checks = projects
    .at(3)
    .solution.replace('fn main()', 'fn cli()')
    .replace('#[cfg(test)]', '')
    .replaceAll('#[test]', '')
    .replace('fn limits()', 'pub fn limits()')
    .replace('fn mixed()', 'pub fn mixed()')
  await run(
    'Capstone unit tests',
    checks + '\nfn main(){tests::limits(); tests::mixed(); println!("ok");}',
    '',
    'ok',
  )
  console.log(lessons.length, 'lessons and', projects.length, 'projects checked')
  assert.equal(errors, 0)
} finally {
  await browser.close()
  server.httpServer.close()
}
