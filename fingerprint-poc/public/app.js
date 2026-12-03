const statusEl = document.getElementById('status')
const table = document.getElementById('signals')
const rawEl = document.getElementById('raw')
const signupResult = document.getElementById('signup-result')

function setStatus(text, state) {
  statusEl.textContent = text
  statusEl.dataset.state = state
}

// Signals where true / "bad" means something suspicious, so they get highlighted.
const RISKY = new Set(['bot', 'incognito', 'developer_tools', 'vpn', 'proxy', 'tor_node', 'ip_blocklisted',
  'tampering', 'virtual_machine', 'replayed', 'high_activity_device', 'rare_device', 'privacy_settings'])

function isFlagged(key, value) {
  if (!RISKY.has(key)) return false
  if (key === 'bot') return value === 'bad'
  if (value && typeof value === 'object' && 'result' in value) return value.result === true
  return value === true
}

function format(value) {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function renderSignals(summary) {
  const body = table.querySelector('tbody')
  body.replaceChildren(...Object.entries(summary).map(([key, value]) => {
    const tr = document.createElement('tr')
    if (isFlagged(key, value)) tr.className = 'flagged'
    const k = document.createElement('th')
    k.textContent = key
    const v = document.createElement('td')
    v.textContent = format(value)
    tr.append(k, v)
    return tr
  }))
  table.hidden = false
}

async function postJson(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const body = await res.json()
  if (!res.ok && !body.decision) {
    // Fingerprint errors look like { error: { code, message } }; this server's own are { error: "..." }
    const e = body.error
    const msg = typeof e === 'object' && e ? `${e.message} (${e.code})` : e || body.message
    throw new Error(`${msg || 'request failed'} [HTTP ${res.status}]`)
  }
  return body
}

async function main() {
  const config = await fetch('/config.json').then((r) => r.json())
  if (!config.publicKey) {
    throw new Error('FP_PUBLIC_KEY is not set. Add your keys to .env and restart the server.')
  }

  const Fingerprint = await import(`https://fpjscdn.net/v4/${config.publicKey}`)
  const fp = Fingerprint.start(config.region === 'us' ? {} : { region: config.region })
  await new Promise((r) => setTimeout(r, 1000)) // docs: wait at least 1s between start() and get()

  async function identify() {
    return fp.get()
  }

  const result = await identify()
  setStatus(`visitor_id ${result.visitor_id} · event_id ${result.event_id}`, 'ok')

  const check = await postJson('/api/check', { event_id: result.event_id })
  renderSignals(check.summary)
  rawEl.textContent = JSON.stringify(check.event, null, 2)
  window.__fpResult = check.summary // read by scripts/bot-test.mjs

  document.getElementById('signup').addEventListener('submit', async (e) => {
    e.preventDefault()
    signupResult.hidden = false
    signupResult.textContent = 'Checking…'
    try {
      // A fresh event per sign-up, so an old event_id can't be reused.
      const { event_id } = await identify()
      const email = new FormData(e.target).get('email')
      const r = await postJson('/api/signup', { event_id, email })
      const reasons = r.reasons.length ? `: ${r.reasons.join(', ')}` : ''
      signupResult.textContent = `${r.decision}${reasons}`
      signupResult.dataset.state = r.decision === 'block' ? 'error' : r.decision === 'allow' ? 'ok' : 'warn'
    } catch (err) {
      signupResult.textContent = `Error: ${err.message}`
      signupResult.dataset.state = 'error'
    }
  })
}

main().catch((err) => {
  setStatus(`Error: ${err.message}`, 'error')
  window.__fpError = err.message
})
