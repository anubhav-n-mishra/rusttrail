import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
mkdirSync('.tmp', { recursive: true })
const server = await preview({ preview: { port: 4181 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log(e))
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('.hero')
  for (const [width, height] of [
    [1360, 960],
    [390, 844],
    [768, 900],
    [320, 680],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: '.tmp/' + width + '.png' })
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
