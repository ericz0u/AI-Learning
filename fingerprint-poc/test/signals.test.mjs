// Unit tests for the decision logic, using hand-made events (no API key needed).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decide, findField, summarize } from '../signals.mjs'

const now = Date.UTC(2026, 11, 3, 12, 0, 0)

function event(overrides = {}) {
  return {
    event_id: 'evt_1',
    timestamp: now - 5_000,
    identification: { visitor_id: 'vis_1', visitor_found: true },
    bot: 'not_detected',
    incognito: false,
    developer_tools: false,
    vpn: false,
    proxy: false,
    tampering: false,
    virtual_machine: false,
    replayed: false,
    ip_blocklist: { email_spam: false, attack_source: false, tor_node: false },
    ...overrides,
  }
}

test('findField searches nested objects', () => {
  assert.equal(findField({ a: { b: { vpn: true } } }, 'vpn'), true)
  assert.equal(findField({ a: 1 }, 'vpn'), undefined)
})

test('clean visit is allowed', () => {
  assert.equal(decide(event(), now).decision, 'allow')
})

test('bad bot is blocked', () => {
  const r = decide(event({ bot: 'bad' }), now)
  assert.equal(r.decision, 'block')
  assert.match(r.reasons.join(), /automated/)
})

test('good bots (e.g. search engines) are not blocked by the bot rule', () => {
  assert.equal(decide(event({ bot: 'good' }), now).decision, 'allow')
})

test('tampering, replay, Tor and stale events are blocked', () => {
  assert.equal(decide(event({ tampering: true }), now).decision, 'block')
  assert.equal(decide(event({ replayed: true }), now).decision, 'block')
  assert.equal(decide(event({ ip_blocklist: { tor_node: true } }), now).decision, 'block')
  assert.equal(decide(event({ timestamp: now - 10 * 60_000 }), now).decision, 'block')
})

test('VPN only asks for verification', () => {
  const r = decide(event({ vpn: true }), now)
  assert.equal(r.decision, 'allow_with_verification')
  assert.deepEqual(r.reasons, ['VPN in use'])
})

test('older { result: ... } shaped fields still work', () => {
  const r = decide(event({ bot: { result: 'bad' }, vpn: { result: true } }), now)
  assert.equal(r.decision, 'block')
  assert.equal(summarize(event({ bot: { result: 'bad' } })).bot, 'bad')
})

test('signals nested under a source object are found', () => {
  const nested = { event_id: 'e', timestamp: now, device: { bot: 'bad', vpn: true } }
  assert.equal(decide(nested, now).decision, 'block')
})

test('v4 geolocation under ip_info.v4 is summarized', () => {
  const e = event({ ip_info: { v4: { geolocation: { city_name: 'Springfield', country_name: 'Testland' } } } })
  assert.equal(summarize(e).ip_location, 'Springfield, Testland')
})
