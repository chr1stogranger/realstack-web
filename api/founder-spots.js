/**
 * /api/founder-spots.js: how many founding-member spots are left.
 *
 * Asks RealStack Ops for the live count (the same one checkout enforces) with
 * the shared key /api/waitlist and /api/signup use, and lets Vercel's edge
 * cache the answer for five minutes so page views don't reach Ops.
 *
 * Answers { remaining, cap, open }. If Ops can't be reached it answers
 * { remaining: null } and the page shows the offer without a number: this
 * endpoint never makes one up.
 *
 * Env: WAITLIST_API_KEY (same value as in the Ops Vercel project).
 */

// Per-IP limit, the same shape as /api/signup and /api/waitlist. The edge cache
// answers most page views; this only stops someone hammering the function.
const RATE_WINDOW_MS = 10 * 60 * 1000 // 10 min
const RATE_MAX = 30
const rateMap = new Map()
function rateLimited(ip) {
  const now = Date.now()
  if (rateMap.size > 5000) rateMap.clear() // cap memory
  const entry = rateMap.get(ip)
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    rateMap.set(ip, { start: now, count: 1 })
    return false
  }
  entry.count++
  return entry.count > RATE_MAX
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const unknown = () => {
    res.setHeader('Cache-Control', 'public, s-maxage=60')
    return res.status(200).json({ remaining: null })
  }
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  if (rateLimited(ip)) {
    res.setHeader('Retry-After', '600')
    return res.status(429).json({ remaining: null })
  }
  const key = process.env.WAITLIST_API_KEY
  if (!key) {
    console.error('[founder-spots] WAITLIST_API_KEY not configured')
    return unknown()
  }
  try {
    const r = await fetch('https://ops.realstack.app/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Waitlist-Key': key },
      body: JSON.stringify({ action: 'founder-spots' }),
      signal: AbortSignal.timeout(6000),
    })
    const j = await r.json().catch(() => null)
    if (!r.ok || !j || !Number.isInteger(j.remaining) || !Number.isInteger(j.cap) || j.remaining < 0 || j.remaining > j.cap) {
      console.error('[founder-spots] Ops answered', r.status)
      return unknown()
    }
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    return res.status(200).json({ remaining: j.remaining, cap: j.cap, open: j.open === true })
  } catch (err) {
    console.error('[founder-spots] Fetch error:', err.message)
    return unknown()
  }
}
