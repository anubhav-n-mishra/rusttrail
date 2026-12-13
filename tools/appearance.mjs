import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { preview } from 'vite'
import { launchBrowser } from './test-browser.mjs'
mkdirSync('.tmp', { recursive: true })
const server = await preview({ preview: { port: 4186 } })
const browser = await launchBrowser()
const page = await browser.newPage({ viewport: { width: 1530, height: 836 } })
const url = server.resolvedUrls.local[0]
const shot = (name) => page.screenshot({ path: '.tmp/' + name + '.png' })
async function checkSupportPrompt() {
  const tab = await browser.newPage({ viewport: { width: 1279, height: 800 } })
  const popup = tab.getByRole('dialog', { name: 'Support RustTrail' })
  const resize = (width) => tab.setViewportSize({ width, height: 800 })
  await tab.clock.install()
  await tab.goto(url + '#progress')
  await tab.locator('#start').waitFor({ state: 'hidden' })
  await tab.clock.fastForward(3000)
  assert.equal(await popup.isVisible(), false)
  await resize(1280)
  await popup.waitFor()
  const destinations = (links) => links.evaluateAll((items) => items.map((a) => a.href))
  assert.deepEqual(
    await destinations(popup.getByRole('link')),
    await destinations(tab.locator('nav .supportLinks a')),
  )
  await tab.screenshot({ path: '.tmp/support-popup.png' })
  await popup.getByRole('button', { name: 'Dismiss support prompt' }).click()
  await popup.waitFor({ state: 'hidden' })
  await tab.goto(url + '#learn')
  await tab.reload()
  await tab.waitForSelector('.header')
  const hour = 60 * 60 * 1000
  await tab.clock.fastForward(71 * hour)
  assert.equal(await popup.isVisible(), false)
  await tab.clock.fastForward(hour)
  await popup.waitFor()
  await tab.keyboard.press('Escape')
  await popup.waitFor({ state: 'hidden' })
  await resize(390)
  await tab.clock.fastForward(72 * hour)
  assert.equal(await popup.isVisible(), false)
  await resize(1440)
  await popup.waitFor()
  await resize(1024)
  await popup.waitFor({ state: 'hidden' })
  await resize(1440)
  await tab.clock.fastForward(72 * hour)
  await popup.waitFor()
  await tab.locator('.hero h1').click()
  await popup.waitFor({ state: 'hidden' })
  await tab.close()
  console.log('Wide-screen support prompt and 72-hour cooldown passed')
}
async function contrast(target) {
  const ratio = await target.evaluate((el) => {
    const style = getComputedStyle(el)
    const luminance = (rgb) =>
      rgb
        .match(/\d+/g)
        .slice(0, 3)
        .map((n) => n / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
        .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
    const fg = luminance(style.color),
      bg = luminance(style.backgroundColor)
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
  })
  assert(ratio >= 4.5, (await target.innerText()) + ' contrast ' + ratio)
  return ratio
}
async function checkButton(selector) {
  const target = page.locator(selector).first()
  await page.mouse.move(0, 0)
  await target.waitFor()
  await page.waitForTimeout(180)
  await contrast(target)
  await target.hover()
  await page.waitForTimeout(72)
  await contrast(target)
  await page.waitForTimeout(130)
  const ratio = await contrast(target)
  await page.mouse.down()
  await contrast(target)
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await target.focus()
  await contrast(target)
  console.log(selector, (await target.innerText()).trim(), ratio.toFixed(2))
}
try {
  await page.goto(url + '#lesson/1')
  await page.waitForSelector('.header')
  await shot('splash')
  await page.locator('#start').waitFor({ state: 'hidden' })
  const logo = page.locator('.brand img')
  assert(await logo.evaluate((el) => el.getAnimations().some((a) => a.animationName === 'crab-walk')))
  for (const theme of ['light', 'dark']) {
    await page.getByRole('button', { name: 'Predict', exact: true }).click()
    await checkButton('.lessonFoot .primary')
    await page.getByText('Try it', { exact: true }).hover()
    await page.waitForTimeout(230)
    await shot('predict-' + theme)
    if (theme === 'light') {
      const widths = [1920, 1361, 1280, 1279, 1171, 1101, 1051, 981, 980, 926, 925, 801, 800, 390, 320]
      for (const width of widths) {
        await page.setViewportSize({ width, height: 836 })
        const layout = await page.evaluate(() => {
          const rect = (s) => document.querySelector(s).getBoundingClientRect()
          const brand = rect('.brand'),
            util = rect('.utilities'),
            nav = rect('nav')
          return {
            left: brand.left,
            right: innerWidth - util.right,
            center: (nav.left + nav.right) / 2,
            gap:
              innerWidth > 800
                ? Math.min(nav.left - brand.right, util.left - nav.right)
                : util.left - brand.right,
            overflow: document.documentElement.scrollWidth - innerWidth,
          }
        })
        assert(await logo.isVisible())
        assert(
          layout.left > 0 && layout.right > 0 && layout.gap >= 0 && layout.overflow <= 0,
          width + ' ' + JSON.stringify(layout),
        )
        if (width >= 1101) assert(Math.abs(layout.center - width / 2) < 1 && layout.left <= 56)
        if (width === 320 || width === 390) await shot('header' + width)
      }
      await page.setViewportSize({ width: 1530, height: 836 })
    }
    await page.goto(url + '#learn')
    await checkButton('.hero .primary')
    const support = page.locator('nav').getByRole('group', { name: 'Support RustTrail' })
    for (const [name, href] of [
      ['GitHub Sponsors', 'https://github.com/sponsors/anubhav-n-mishra'],
      ['Buy me a coffee', 'https://buymeacoffee.com/anubhav_mishra'],
    ]) {
      const link = support.getByRole('link', { name })
      assert.equal(await link.getAttribute('href'), href)
      assert.equal(await link.getAttribute('target'), '_blank')
      await link.locator('img').evaluateAll((images) => Promise.all(images.map((img) => img.decode())))
    }
    for (const width of [1530, 801, 800, 390, 320]) {
      await page.setViewportSize({ width, height: 650 })
      const [github, coffee] = await support.getByRole('link').evaluateAll((links) =>
        links.map((link) => link.getBoundingClientRect().toJSON()),
      )
      assert(github.left >= 0 && github.right <= coffee.left && coffee.right <= width)
      assert.equal(github.top, coffee.top)
      assert(github.height >= 44 && coffee.height >= 44)
      if (width <= 800) {
        assert.deepEqual(await support.locator('span:visible').allTextContents(), ['Sponsor', 'Coffee'])
      }
      const bounds = await page.evaluate(() => {
        window.scrollTo(0, 280)
        const header = document.querySelector('header').getBoundingClientRect()
        const nav = document.querySelector('nav').getBoundingClientRect()
        return { scroll: scrollY, top: header.top, navBottom: nav.bottom }
      })
      assert(bounds.scroll > 0)
      if (width > 800) assert.equal(bounds.top, 0)
      else {
        assert(bounds.top < 0)
        assert.equal(bounds.navBottom, 650)
      }
      for (const link of await support.getByRole('link').all()) await link.click({ trial: true })
    }
    await page.setViewportSize({ width: 1530, height: 836 })
    await page.goto(url + '#playground')
    await checkButton('.studioBar .primary')
    await page.goto(url + '#project/0')
    await checkButton('.tools .run')
    if (theme === 'light') {
      await page.getByTitle('Dark mode').click()
      await page.goto(url + '#lesson/1')
    }
  }
  for (const width of [1440, 1024, 320]) {
    await page.setViewportSize({ width, height: 780 })
    for (const route of ['lesson/1', 'practice', 'project/0', 'progress', 'playground']) {
      await page.goto(url + '#' + route)
      await page.waitForSelector('.page-' + route.split('/')[0])
      const links = page.locator('nav .supportLinks a')
      assert.equal(await links.count(), 2)
      for (const link of await links.all()) await link.click({ trial: true })
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await page.waitForSelector('.brand img')
  assert.equal(await logo.evaluate((el) => el.getAnimations().length), 0)
  await page.locator('#start').waitFor({ state: 'hidden' })
  console.log('Header, contrast and reduced motion passed')
  await checkSupportPrompt()
} finally {
  await browser.close()
  server.httpServer.close()
}
