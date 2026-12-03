// Loads the POC page in a headless Chromium driven by Playwright (an automated browser,
// which Fingerprint's bot detection should flag), then tries the mock sign-up.
//
// Usage: start the server (`npm start`) in another terminal, then `npm run bot-test`.
// Optional: BASE_URL=http://localhost:3000 HEADLESS=false npm run bot-test
import { chromium } from 'playwright'

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000'
const headless = process.env.HEADLESS !== 'false'

const browser = await chromium.launch({ headless })
try {
  const page = await browser.newPage()
  await page.goto(BASE_URL)

  // app.js sets one of these once identification and the server check finish
  await page.waitForFunction(() => window.__fpResult || window.__fpError, null, { timeout: 30_000 })
  const error = await page.evaluate(() => window.__fpError)
  if (error) throw new Error(`page reported: ${error}`)

  const summary = await page.evaluate(() => window.__fpResult)
  console.log(`Automated ${headless ? 'headless' : 'headed'} Chromium via Playwright`)
  console.log('  visitor_id:', summary.visitor_id)
  console.log('  bot:       ', summary.bot, summary.bot_name ? `(${summary.bot_name})` : '')
  console.log('  tampering: ', JSON.stringify(summary.tampering))
  console.log('  suspect_score:', summary.suspect_score)

  await page.fill('input[name=email]', 'bot@example.com')
  await page.click('button[type=submit]')
  await page.waitForFunction(() => {
    const el = document.getElementById('signup-result')
    return el && !el.hidden && el.textContent !== 'Checking…'
  }, null, { timeout: 30_000 })
  console.log('  sign-up:   ', await page.textContent('#signup-result'))
} finally {
  await browser.close()
}
