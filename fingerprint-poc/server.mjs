import dotenv from 'dotenv'
import express from 'express'
import { decide, summarize } from './signals.mjs'

dotenv.config({ path: new URL('.env', import.meta.url).pathname })

if (typeof fetch !== 'function') {
  console.error(`Node ${process.version} has no built-in fetch. Use Node 18 or newer.`)
  process.exit(1)
}

const { FP_PUBLIC_KEY, FP_SECRET_KEY, FP_REGION = 'us', PORT = 3000 } = process.env

const API_BASE = {
  us: 'https://api.fpjs.io/v4',
  eu: 'https://eu.api.fpjs.io/v4',
  ap: 'https://ap.api.fpjs.io/v4',
}[FP_REGION]

if (!API_BASE) throw new Error(`FP_REGION must be us, eu or ap (got "${FP_REGION}")`)
if (!FP_PUBLIC_KEY || !FP_SECRET_KEY) {
  console.warn('Missing FP_PUBLIC_KEY or FP_SECRET_KEY: copy .env.example to .env and fill in your keys.')
}

const app = express()
app.use(express.json())
app.use(express.static(new URL('public', import.meta.url).pathname))

// The browser needs the public key and region to load the agent. The secret key never leaves the server.
app.get('/config.json', (_req, res) => {
  res.json({ publicKey: FP_PUBLIC_KEY || null, region: FP_REGION })
})

/** Fetch the full event (with Smart Signals) for an event_id from the Server API. */
async function getEvent(eventId) {
  if (typeof eventId !== 'string' || !/^[\w.-]{1,100}$/.test(eventId)) {
    return { status: 400, body: { error: 'missing or malformed event_id' } }
  }
  if (!FP_SECRET_KEY) return { status: 500, body: { error: 'FP_SECRET_KEY is not set on the server' } }

  const r = await fetch(`${API_BASE}/events/${encodeURIComponent(eventId)}`, {
    headers: { Authorization: `Bearer ${FP_SECRET_KEY}` },
  })
  const body = await r.json().catch(() => ({ error: `Server API returned ${r.status} with a non-JSON body` }))
  return { status: r.status, body }
}

// Show everything Fingerprint knows about this page load.
app.post('/api/check', async (req, res) => {
  try {
    const { status, body } = await getEvent(req.body?.event_id)
    if (status !== 200) return res.status(status).json(body)
    res.json({ summary: summarize(body), event: body })
  } catch (err) {
    res.status(502).json({ error: `could not reach the Fingerprint Server API: ${err.message}` })
  }
})

// A mock sign-up endpoint: the decision is made on the server from server-side signals,
// so a bot can't see or fake the result by editing the page.
app.post('/api/signup', async (req, res) => {
  try {
    const { status, body } = await getEvent(req.body?.event_id)
    if (status !== 200) return res.status(status).json(body)
    const result = decide(body)
    console.log(`signup ${req.body?.email ?? '(no email)'}: ${result.decision}`, result.reasons)
    res.status(result.decision === 'block' ? 403 : 200).json(result)
  } catch (err) {
    res.status(502).json({ error: `could not reach the Fingerprint Server API: ${err.message}` })
  }
})

app.listen(PORT, () => console.log(`Fingerprint POC on http://localhost:${PORT} (region: ${FP_REGION})`))
