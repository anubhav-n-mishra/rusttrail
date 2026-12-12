import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { projects } from '../src/projects.js'
import { unzipSync } from 'fflate'
mkdirSync('.tmp', { recursive: true })
const server = await preview({ preview: { port: 4182 } })
const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  permissions: ['clipboard-read', 'clipboard-write'],
})
const page = await context.newPage(),
  errors = []
page.setDefaultTimeout(13000)
const shot = (name) => page.screenshot({ path: '.tmp/' + name + '.png', fullPage: true })
const button = (name) => page.getByRole('button', { name, exact: true })
const click = async (text) => page.getByText(text, { exact: true }).first().click()
const exportAs = async (label, file) => {
  const pending = page.waitForEvent('download')
  await button(label).click()
  await (await pending).saveAs('.tmp/' + file)
}
const checkWidth = async () =>
  assert(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Overflow on ' + page.url(),
  )
try {
  page.on('pageerror', (e) => {
    console.log(e)
    errors.push(e)
  })
  page.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) console.log(r.status(), r.url())
  })
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await click('Start learning')
  await page.waitForSelector('.cm-content')
  await click('Rust syntax guide')
  await page.locator('dl').waitFor()
  await click('Rust syntax guide')
  await checkWidth()
  await shot('lesson')
  await button('Run').click()
  await button('Run').waitFor({ timeout: 60000 })
  assert.match(await page.locator('.output pre').innerText(), /Starting the trail\s+One step/)
  await page.getByText(/Rust saved for offline/).waitFor()
  await page.getByText(/Checks and translates source code/).click()
  await click('AI tutor prompt')
  await click('Copy prompt')
  assert((await page.evaluate(() => navigator.clipboard.readText())).includes('What is Rust'))
  await click('My notes')
  await page.getByLabel('Lesson notes').fill('Verify persistence')
  await button('Bookmark What is Rust?').click()
  await click('Complete & continue')
  await page.waitForSelector('.cm-content')
  await page.getByRole('link', { name: 'Playground' }).click()
  await page.locator('.symbols button').nth(1).click()
  assert((await page.locator('.cm-content').innerText()).startsWith('{'))
  const edit = async (text) => {
    await page.locator('.cm-content').click()
    await page.keyboard.press('Control+a')
    await page.keyboard.insertText(text)
  }
  await edit('fn main() { println!("answer: {}", 6*7); }')
  await page.waitForTimeout(300)
  await context.setOffline(true)
  await page.reload()
  await button('Run').click()
  await page.getByText('answer: 42', { exact: true }).waitFor()
  console.log('Offline reload, stored code and compilation passed')
  await shot('playground')
  await edit('fn main() { let n: i32 = "hi"; }')
  await button('Run').click()
  await page.getByText(/mismatched types/).waitFor()
  await click('Practice')
  await checkWidth()
  await click('Trail log')
  await edit(projects[3].solution)
  await button('Check').click()
  await page.getByText(/All checks passed/).waitFor({ timeout: 60000 })
  await checkWidth()
  await exportAs('Download Cargo package', 'cargo.zip')
  assert(unzipSync(readFileSync('.tmp/cargo.zip'))['src/main.rs'])
  console.log('Compiler diagnostics, offline challenge checks and ZIP passed')
  await click('Progress')
  await checkWidth()
  await exportAs('Download report', 'report.txt')
  await exportAs('Export backup', 'backup.json')
  const data = JSON.parse(readFileSync('.tmp/backup.json', 'utf8'))
  assert.deepEqual(data.done, [0])
  assert.equal(data.notes[0], 'Verify persistence')
  assert.deepEqual(data.passed, [3])
  assert.deepEqual(data.saved, [0])
  assert.equal(data.answers[0].misses, 0)
  assert(!readFileSync('.tmp/report.txt', 'utf8').includes('Verify persistence'))
  page.once('dialog', (d) => d.accept())
  await page.locator('input[type=file]').setInputFiles('.tmp/backup.json')
  await page.getByText('Backup restored').waitFor()
  await page.getByTitle('Search lessons (Ctrl K)').click()
  await page.locator('.search').fill('borrowing')
  await page.getByText(/Shared references/).click()
  await page.waitForSelector('.editor')
  await page.getByTitle('Dark mode').click()
  await click('Learn')
  await page.waitForSelector('.hero')
  await shot('dark')
  for (const width of [320, 390, 610, 800, 810, 930, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await checkWidth()
  }
  assert.equal(errors.length, 0)
  console.log('Backup, report, search and responsive layout passed')
} catch (e) {
  await shot('failure')
  throw e
} finally {
  await browser.close()
  server.httpServer.close()
}
