import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
const server = await preview({ preview: { port: 4188 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({ permissions: ['notifications'] })
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  const url = server.resolvedUrls.local[0]
  const click = async (title) => page.getByTitle(title, { exact: true }).click()
  const button = (name) => page.getByRole('button', { name, exact: true })
  const download = async (locator) => {
    const event = page.waitForEvent('download')
    await locator.click()
    return readFileSync(await (await event).path())
  }
  const shot = (name) => page.screenshot({ path: '.tmp/' + name + '.png' })
  mkdirSync('.tmp', { recursive: true })
  await page.goto(url)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await page.waitForTimeout(800)
  await shot('new-home')
  await click('Study reminders')
  await page.getByLabel('Sessions per day').selectOption('3')
  await page.getByLabel('Number of days').fill('7')
  await page.getByLabel('Minutes per session').fill('25')
  const cal = (await download(button('Save calendar'))).toString()
  assert.equal(cal.match(/RRULE:FREQ=DAILY;COUNT=7/g).length, 3)
  assert(cal.includes('PT25M'))
  await button('Enable & test').click()
  await page.getByText('Test notification sent.').waitFor()
  await page.evaluate(async () => {
    for (const n of await (await navigator.serviceWorker.ready).getNotifications()) n.close()
  })
  await shot('new-plan')
  await page.clock.setFixedTime(new Date(2026, 11, 13, 12, 14))
  await page.getByLabel('First day').fill('2026-12-13')
  await page.getByLabel('Reminder 1', { exact: true }).fill('12:14')
  await button('Save reminders').click()
  await page.getByText(/Ready for 25 minutes/).waitFor()
  await click('Dismiss')
  await page.reload()
  await click('Study reminders')
  assert.equal(await page.getByLabel('Minutes per session').inputValue(), '25')
  await button('Start now').click()
  await page.locator('.studyNotice').waitFor()
  await page.clock.setFixedTime(new Date(2026, 11, 13, 12, 41))
  await page.getByText(/Session complete/).waitFor()
  await click('Dismiss')
  console.log('Notification, timed plan, calendar and focus timer passed')
  await page.goto(url + '#lesson/18')
  await button('Play trace').click()
  await page.getByLabel('Playback speed').selectOption('2')
  await page
    .getByText('a = moved', { exact: true })
    .or(page.locator('.cells b').filter({ hasText: 'moved' }))
    .first()
    .waitFor()
  await button('Pause').click()
  await shot('new-trace')
  await page.goto(url + '#playground')
  const term = page.getByLabel('Terminal input')
  const send = async (text) => {
    await term.fill(text)
    await term.press('Enter')
  }
  const wait = async (text) => {
    await page.locator('.console pre').filter({ hasText: text }).waitFor()
    await button('Run').waitFor()
  }
  await send('cargo new hello')
  await wait('Created hello')
  await page.locator('.cm-content').click()
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText(
    'fn main(){println!("main executed");}\n#[test] fn sum(){assert_eq!(2+3,5);}',
  )
  await send('cargo check')
  await wait('Check passed')
  assert(!(await page.locator('.console pre').innerText()).includes('main executed'))
  await context.setOffline(true)
  await send('cargo test')
  await wait('1 passed')
  await send('cargo build --release')
  await wait('Built hello.wasm')
  assert(WebAssembly.validate(await download(page.getByTitle('Download build'))))
  await send('cargo run')
  await wait('main executed')
  await send('touch extra.rs')
  await click('Find in project')
  await page.getByLabel('Search project').fill('fn sum')
  await page.locator('.fileMenu button').filter({ hasText: 'fn sum' }).click()
  await page
    .getByText('Ln 2, Col 1', { exact: false })
    .or(page.locator('.statusLine').getByText(/Ln 2,/))
    .first()
    .waitFor()
  await click('Save project')
  await page.waitForFunction(async () => {
    const dir = await navigator.storage.getDirectory()
    try {
      const f = await (await dir.getFileHandle('rusttrail-progress.json')).getFile()
      return JSON.parse(await f.text()).workspace?.projects.hello?.files['extra.rs'] === ''
    } catch (error) {
      if (error.name === 'NotReadableError') return false
      throw error
    }
  })
  await page.evaluate(() => {
    localStorage.removeItem('rusttrail-v1')
    window.addEventListener('pagehide', () => localStorage.removeItem('rusttrail-v1'))
  })
  await page.reload()
  await page.locator('.cm-content').waitFor()
  assert.equal(await page.getByLabel('Project', { exact: true }).inputValue(), 'hello')
  await shot('new-editor')
  console.log('Cargo new/check/test/build/run, WASM binary, offline search and device recovery passed')
  await page.goto(url + '#lesson/114')
  await button('Add book').click()
  await page.getByText('201 1').waitFor()
  await button('Read').click()
  await page.getByText('200 Dune').waitFor()
  await button('Remove').click()
  await page.getByText('204').waitFor()
  await page.getByText('Inspect the full project').click()
  const zip = unzipSync(await download(button('Download full stack ZIP')))
  assert(zip['src/main.rs'] && zip['src/index.html'] && zip['Cargo.toml'])
  mkdirSync('.tmp/shelf-import/src', { recursive: true })
  for (const f of ['src/main.rs', 'src/index.html', 'Cargo.toml'])
    writeFileSync('.tmp/shelf-import/' + f, zip[f])
  await page.goto(url + '#playground')
  await page.locator('input[webkitdirectory]').setInputFiles('.tmp/shelf-import')
  await page.waitForFunction(
    () => document.querySelector('select[aria-label=Project]').value === 'shelf-import',
  )
  await page.locator('.fileTabs').getByText('index.html').click()
  assert((await page.locator('.cm-content').innerText()).includes('doctype'))
  // Use an isolated directory handle in place of a human-operated folder picker.
  await page.evaluate(() => {
    window.showDirectoryPicker = () => navigator.storage.getDirectory()
  })
  await click('Save device copy')
  await page.getByText(/Saved shelf-import-/).waitFor()
  const snapshot = await page.evaluate(async () => {
    const disk = await navigator.storage.getDirectory()
    for await (const [name, entry] of disk.entries()) {
      if (!name.startsWith('shelf-import-')) continue
      const src = await entry.getDirectoryHandle('src')
      const file = await src.getFileHandle('main.rs')
      return (await file.getFile()).text()
    }
  })
  assert.equal(snapshot, new TextDecoder().decode(zip['src/main.rs']))
  console.log('Reading list, package export, folder import, tab switch and device snapshot passed')
  // Exercise the exported HTML against a fixture for its HTTP contract.
  const web = await browser.newPage()
  let books = []
  await web.route('http://localhost:3000/**', async (route) => {
    const req = route.request()
    if (req.url().endsWith('/'))
      return route.fulfill({ contentType: 'text/html', body: Buffer.from(zip['src/index.html']) })
    if (req.method() === 'POST') {
      books.push({ id: 1, title: req.postDataJSON().title })
      return route.fulfill({ status: 201, json: books[0] })
    }
    if (req.method() === 'DELETE') {
      books = []
      return route.fulfill({ status: 204 })
    }
    return route.fulfill({ json: books })
  })
  await web.goto('http://localhost:3000/')
  await web.getByText('0 books').waitFor()
  await web.getByLabel('Title').fill('Tea & <Milk>')
  await web.getByRole('button', { name: 'Add' }).click()
  await web.getByText('Tea & <Milk>').waitFor()
  await web.getByRole('button', { name: 'Remove' }).click()
  await web.getByText('0 books').waitFor()
  await web.close()
  console.log('Exported web frontend passed against fixture responses')
  for (const width of [320, 390, 810, 1280]) {
    await page.setViewportSize({ width, height: 805 })
    for (const section of ['playground', 'learn', 'lesson/114', 'lesson/18', 'progress']) {
      await page.goto(url + '#' + section)
      await page.waitForTimeout(220)
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        width + ' ' + section,
      )
      if (width === 390) await shot('mobile-' + section.replace('/', ''))
    }
  }
  assert.equal(errors.length, 0)
} catch (e) {
  const page = browser.contexts()[0].pages()[0]
  await page.screenshot({ path: '.tmp/feature-failure.png' })
  throw e
} finally {
  await browser.close()
  server.httpServer.close()
}
