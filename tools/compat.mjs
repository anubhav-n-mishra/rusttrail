import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { projects } from '../src/projects.js'

const server = await preview({ preview: { port: 4185 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const base = server.resolvedUrls.local[0]
  const button = (name) => page.getByRole('button', { name, exact: true })
  const legacy = {
    done: [1],
    saved: [3],
    passed: [0],
    last: 2,
    answers: {},
    notes: { 1: 'Older' },
    drafts: {
      pad: 'use std::io::{self,Read}; fn main(){let mut s=String::new();io::stdin().read_to_string(&mut s).unwrap();println!("prefilled: {s}");}',
      padInput: 'hello',
    },
    days: [],
    dark: false,
  }
  await page.route('**/*', async (route) => {
    if (!route.request().isNavigationRequest()) return route.continue()
    const response = await route.fetch()
    await route.fulfill({
      response,
      headers: {
        ...response.headers(),
        'cross-origin-opener-policy': 'unsafe-none',
        'cross-origin-embedder-policy': 'unsafe-none',
      },
    })
  })
  await page.addInitScript(
    (legacy) => localStorage.setItem('rusttrail-v1', JSON.stringify(legacy)),
    legacy,
  )
  await page.goto(base + '#playground')
  assert.equal(await page.evaluate(() => crossOriginIsolated), false)
  assert.equal(await page.getByLabel('Standard input').inputValue(), 'hello')
  await button('Run').click()
  await page.locator('.console pre').filter({ hasText: 'prefilled: hello' }).waitFor()
  await button('Run').waitFor()
  console.log('Legacy scratchpad and prefilled input without isolation passed')
  await page.goto(base + '#project/4')
  async function edit(source) {
    await page.locator('.cm-content').click()
    await page.keyboard.press('Control+a')
    await page.keyboard.insertText(source)
  }
  await edit('fn main(){println!("bad");}')
  await button('Test').click()
  const out = page.locator('.output')
  await out.getByText('Needs work · 0/2').waitFor()
  assert.match(await out.innerText(), /Your output\s+bad/i)
  await edit(
    projects[4].solution.replace(
      'let n: u32',
      'if text.trim()=="0" {println!("wrong"); return;} let n: u32',
    ),
  )
  await button('Submit').click()
  await out.getByText('Needs work · 4/5').waitFor()
  assert.match(await out.innerText(), /Hidden test failed/)
  assert.doesNotMatch(await out.innerText(), /wrong|00:00:00/)
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem('rusttrail-v1')).attempts?.[4]?.count === 1,
  )
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('rusttrail-v1')))
  assert.deepEqual(s.passed, [0])
  assert.deepEqual(s.done, [1])
  assert.equal(s.notes[1], 'Older')
  console.log('Visible mismatch, hidden failure, preserved progress and verdict passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
