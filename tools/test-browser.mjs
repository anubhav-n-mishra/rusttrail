import { chromium } from 'playwright-core'

export function launchBrowser() {
  const browser = process.env.RUSTTRAIL_BROWSER ?? 'chrome'
  return chromium.launch(browser === 'chromium' ? {} : { channel: browser })
}
