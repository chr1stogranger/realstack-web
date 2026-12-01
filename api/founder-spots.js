/**
 * /api/founder-spots.js: how many founding-member spots are left.
 *
 * Asks RealStack Ops for the live count (the same one checkout enforces) with
 * the shared key /api/waitlist and /api/signup use, and lets Vercel's edge
 * cache the answer for five minutes so page views don't reach Ops.
 *
 * Answers { remaining, cap, open } once at least one spot is taken. Before
 * that, or if Ops can't be reached, it answers { remaining: null } and the
 * page shows the offer without a number: this endpoint never makes one up.
 *
 * Env: WAITLIST_API_KEY (same value as in the Ops Vercel project).
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const unknown = () => {
    res.setHeader('Cache-Control', 'public, s-maxage=60')
    return res.status(200).json({ remaining: null })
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
    // While every spot is still open, don't publish the count at all, not even
    // here: a full count says nobody has claimed one yet (Chris, 2026-12-01).
    if (j.remaining >= j.cap) return res.status(200).json({ remaining: null })
    return res.status(200).json({ remaining: j.remaining, cap: j.cap, open: j.open === true })
  } catch (err) {
    console.error('[founder-spots] Fetch error:', err.message)
    return unknown()
  }
}
