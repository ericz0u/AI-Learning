// Turns a Fingerprint Server API event into a short signal summary and an allow/block decision.
//
// The v4 event JSON groups fields by source, and the exact nesting can differ between
// workspaces and API versions, so fields are looked up by name anywhere in the event
// instead of by a fixed path.

/** Depth-first search for the first property called `key`. Returns undefined if absent. */
export function findField(obj, key) {
  if (obj === null || typeof obj !== 'object') return undefined
  if (Object.prototype.hasOwnProperty.call(obj, key)) return obj[key]
  for (const value of Object.values(obj)) {
    const found = findField(value, key)
    if (found !== undefined) return found
  }
  return undefined
}

/** True for `true`, or for objects like { result: true } that older formats used. */
function truthy(value) {
  if (value && typeof value === 'object' && 'result' in value) return truthy(value.result)
  return value === true
}

/** The signals the demo page shows, in display order. */
export function summarize(event) {
  const bot = findField(event, 'bot')
  const botResult = bot && typeof bot === 'object' ? bot.result : bot
  const blocklist = findField(event, 'ip_blocklist') || {}
  const geo = findField(event, 'geolocation') || {}
  const identification = findField(event, 'identification') || {}

  return {
    visitor_id: findField(event, 'visitor_id') ?? null,
    visitor_found: identification.visitor_found ?? null,
    first_seen_at: identification.first_seen_at ?? null,
    bot: botResult ?? null, // "not_detected" | "good" | "bad"
    bot_name: findField(event, 'bot_info')?.name ?? null,
    incognito: findField(event, 'incognito') ?? null,
    developer_tools: findField(event, 'developer_tools') ?? null,
    vpn: findField(event, 'vpn') ?? null,
    proxy: findField(event, 'proxy') ?? null,
    tor_node: blocklist.tor_node ?? null,
    ip_blocklisted: Boolean(blocklist.email_spam || blocklist.attack_source || blocklist.tor_node),
    tampering: findField(event, 'tampering') ?? null,
    virtual_machine: findField(event, 'virtual_machine') ?? null,
    privacy_settings: findField(event, 'privacy_settings') ?? null,
    high_activity_device: findField(event, 'high_activity_device') ?? null,
    rare_device: findField(event, 'rare_device') ?? null,
    replayed: findField(event, 'replayed') ?? null,
    suspect_score: findField(event, 'suspect_score') ?? null,
    // v4 uses flat city_name / country_name; older responses used city.name / country.name
    ip_location: [geo.city_name ?? geo.city?.name, geo.country_name ?? geo.country?.name].filter(Boolean).join(', ') || null,
  }
}

/** Events older than this are rejected so an old event_id can't be replayed. */
export const MAX_EVENT_AGE_MS = 2 * 60 * 1000

/**
 * The demo sign-up policy: block automation and tampering, block reused or stale events,
 * and flag (but allow) softer signals that would justify extra friction such as email verification.
 */
export function decide(event, now = Date.now()) {
  const s = summarize(event)
  const block = []
  const review = []

  if (s.bot === 'bad') block.push('automated browser detected')
  if (truthy(s.tampering)) block.push('browser tampering detected')
  if (truthy(s.replayed)) block.push('event was already used (replay)')
  if (s.tor_node) block.push('request came from a Tor exit node')

  const ts = findField(event, 'timestamp')
  if (typeof ts === 'number' && now - ts > MAX_EVENT_AGE_MS) block.push('event is too old')

  if (truthy(s.vpn)) review.push('VPN in use')
  if (truthy(s.proxy)) review.push('proxy in use')
  if (truthy(s.virtual_machine)) review.push('virtual machine')
  if (truthy(s.developer_tools)) review.push('developer tools open')
  if (s.ip_blocklisted && !s.tor_node) review.push('IP is on a spam/attack blocklist')

  const decision = block.length ? 'block' : review.length ? 'allow_with_verification' : 'allow'
  return { decision, reasons: [...block, ...review], signals: s }
}
