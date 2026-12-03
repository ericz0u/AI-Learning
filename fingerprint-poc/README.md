# Fingerprint Smart Signals POC

A small web app to see [Fingerprint](https://docs.fingerprint.com/docs/smart-signals-introduction) visitor identification and Smart Signals in action.

## How it works

1. **Browser** (`public/app.js`) loads the Fingerprint JS agent with the **public** key and calls `get()`, which returns a `visitor_id` and an `event_id`.
2. The browser sends the `event_id` to **this server** (`server.mjs`).
3. The server calls the Fingerprint Server API, `GET /v4/events/{event_id}`, with the **secret** key and gets the full event, including Smart Signals (bot, VPN, incognito, tampering, IP blocklist, …). Smart Signals are never sent to the browser directly, so a bot can't read or fake them.
4. The page shows a table of signals (suspicious ones highlighted) and the raw event JSON.
5. **Mock sign-up:** the form gets a fresh `event_id` and posts it to `/api/signup`. The server decides based on the signals (`signals.mjs`):
   - **block:** bad bot, browser tampering, replayed event, Tor exit node, or an event older than 2 minutes
   - **allow_with_verification:** VPN, proxy, virtual machine, DevTools open, or a blocklisted IP
   - **allow:** everything else

## Setup

Needs Node 18+ and a Fingerprint account. Most Smart Signals need the Pro Plus plan or a trial that includes them; see [pricing](https://fingerprint.com/pricing/).

```bash
npm install
cp .env.example .env   # then fill in FP_PUBLIC_KEY, FP_SECRET_KEY and FP_REGION (us / eu / ap)
npm start              # http://localhost:3000
```

Keys are in the Fingerprint dashboard under App settings → API keys. Never put the secret key in the page.

## Things to try

| Do this | Watch |
| --- | --- |
| Reload normally, then in an incognito window | `incognito` becomes true; `visitor_id` should stay the same |
| Open DevTools and reload | `developer_tools` |
| Turn on a VPN | `vpn` / `proxy`, `ip_location` |
| Use Tor Browser | `tor_node`, `privacy_settings` |
| `npm run bot-test` (with the server running) | `bot` should become `bad`, and the sign-up gets blocked |
| Reload many times quickly | velocity counters in the raw event |

`npm run bot-test` drives headless Chromium with Playwright. Run `npx playwright install chromium` once first. `HEADLESS=false npm run bot-test` shows the browser window.

## Tests

`npm test` runs unit tests for the sign-up decision logic against hand-made events (no API key needed).

## Notes

- Fields are looked up by name anywhere in the event JSON (`findField` in `signals.mjs`), because the v4 event groups fields by source and the nesting can vary. Check the raw event on the page if a signal shows `—`.
- Signals a plan doesn't include are simply absent from the event and show as `—`.
