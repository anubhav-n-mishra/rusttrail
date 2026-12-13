import { chromium } from 'playwright-core'

export function launchBrowser() {
  // The full Chromium browser supports notification delivery in headless mode.
  return chromium.launch({ channel: process.env.RUSTTRAIL_BROWSER ?? 'chrome' })
}
