import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './Flow.css'

/* ───────────────────────────────────────────────────────────────────────────
   "Follow one borrower through the stack": the scroll-driven flow section.

   A curved path runs down the section through a numbered node per stop and
   is drawn as far as the page has scrolled. One house rides along it (pinned,
   so it stays in view, swaying with the curve) and gains a stage each time a
   stop crosses the reading line at 60% of the viewport: a For Sale sign,
   plans, lot, foundation, framing, walls and roof, keys, and after the
   refinance a stack of savings. When a stop is reached, its product scene also plays once. The
   same made-up borrower (Maya Ellison) is in every scene, so the numbers have
   to stay consistent from step to step:
     open-house flyer at $850,000 (20% down, $5,237/mo) → the same numbers in
     Blueprint, raised to a $925,000 plan → finds a home listed at $949,000 → 20% down, $759,200 loan
     at 6.250% → funded → a year later 5.625% would save $355/mo.

   Without JS-driven state (first paint, reduced motion) every scene shows its
   finished state and the house is finished: the "before" states exist only
   under .is-armed.
   ─────────────────────────────────────────────────────────────────────────── */

const sv = { 'aria-hidden': true, focusable: 'false', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' }
const Ic = {
  Check: ({ s = 12, w = 3 }) => <svg {...sv} width={s} height={s} strokeWidth={w}><polyline points="20 6 9 17 4 12" pathLength="1" /></svg>,
  Arrow: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  Grid: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>,
  Target: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></svg>,
  Layers: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  Calc: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="11" x2="8" y2="11" /><line x1="12" y1="11" x2="12" y2="11" /><line x1="16" y1="11" x2="16" y2="11" /><line x1="8" y1="15" x2="8" y2="15" /><line x1="12" y1="15" x2="12" y2="15" /><line x1="16" y1="15" x2="16" y2="18" /><line x1="8" y1="18" x2="12" y2="18" /></svg>,
  Mail: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><rect x="2" y="4" width="20" height="16" rx="2" /><polyline points="22 6 12 13 2 6" /></svg>,
  Gift: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></svg>,
  Calendar: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  Users: ({ s = 14 }) => <svg {...sv} width={s} height={s} strokeWidth="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  Lock: ({ s = 12 }) => <svg {...sv} width={s} height={s} strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  Pin: () => <svg aria-hidden="true" focusable="false" width="30" height="38" viewBox="0 0 30 38"><path d="M15 37C15 37 28 23.5 28 14A13 13 0 0 0 2 14C2 23.5 15 37 15 37Z" fill="#0B7577" stroke="#fff" strokeWidth="2" /><circle cx="15" cy="14" r="4.5" fill="#fff" /></svg>,
}

const fmt = (n) => Math.round(n).toLocaleString('en-US')
const d = (s) => ({ '--d': `${s}s` })

/* Eased count from → to while `play`; `instant` (reduced motion) shows the end value. */
function useCount(play, from, to, ms, delay, instant) {
  const [v, setV] = useState(to)
  useEffect(() => {
    if (instant) { setV(to); return undefined }
    if (!play) { setV(from); return undefined }
    let raf = 0
    const t0 = performance.now() + delay
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms))
      setV(from + (to - from) * (1 - Math.pow(1 - p, 4)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [play, instant, from, to, ms, delay])
  return v
}

const Shell = ({ glyph, name, meta, label, children }) => (
  <figure className="fs" role="img" aria-label={label}>
    <div aria-hidden="true">
      <div className="fs-bar">
        <span className="fs-app"><span className="fs-glyph">{glyph}</span>{name}</span>
        <span className="fs-meta">{meta}</span>
      </div>
      <div className="fs-body">{children}</div>
    </div>
  </figure>
)

/* ─── 1. Ops Marketing: the Financing Flyer on the open-house table, and its QR ─── */
// A stand-in for a QR code: three finder squares and a scatter of modules (it does not scan).
const QR_DOTS = [[9,1],[11,1],[13,2],[10,3],[12,4],[9,5],[13,5],[11,6],[1,9],[3,9],[5,10],[2,11],[6,11],[4,12],[1,13],[5,13],[9,9],[11,9],[13,9],[10,10],[12,11],[9,12],[11,12],[13,13],[10,13],[15,10],[16,12],[15,14],[17,9],[17,13],[9,15],[11,16],[13,15],[15,16],[17,17],[12,17],[9,17],[16,15]]
const Qr = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 19 19" shapeRendering="crispEdges">
    <rect width="19" height="19" fill="#fff" />
    {[[1, 1], [13, 1], [1, 13]].map(([x, y]) => (
      <g key={`${x}-${y}`}><rect x={x} y={y} width="5" height="5" fill="#0B2545" /><rect x={x + 1} y={y + 1} width="3" height="3" fill="#fff" /><rect x={x + 2} y={y + 2} width="1" height="1" fill="#0B2545" /></g>
    ))}
    {QR_DOTS.map(([x, y]) => <rect key={`${x}.${y}`} x={x} y={y} width="1" height="1" fill="#0B2545" />)}
  </svg>
)
function FlyerScene() {
  return (
    <Shell glyph={<Ic.Layers />} name="RealStack Ops" meta="Financing Flyer"
      label="RealStack Ops Marketing: a Financing Flyer for an open house at $850,000, co-branded with the agent Nora Castillo, showing 20% down at $5,237 a month and 10% down at $6,014 a month, with a QR code that opens the same numbers in Mortgage Blueprint.">
      <div className="fl-sheet">
        <div className="fl-top">
          <div><strong>Open House</strong><span>1418 Alder Way, Oakland, CA</span></div>
          <span className="fl-price"><span className="fs-label">Offered at</span>$850,000</span>
        </div>
        <div className="fl-mid">
          <div className="fl-photo">
            <svg aria-hidden="true" focusable="false" viewBox="0 0 120 70" preserveAspectRatio="xMidYMid slice">
              <rect width="120" height="70" fill="#DCEBFA" /><circle cx="98" cy="16" r="7" fill="#fff" opacity="0.9" />
              <path d="M0 56h120v14H0z" fill="#BFE3D0" /><path d="M34 56V36h52v20z" fill="#fff" /><path d="M28 37 60 16l32 21z" fill="#0B2545" />
              <rect x="55" y="42" width="10" height="14" fill="#3B6BF5" /><rect x="40" y="41" width="9" height="8" fill="#FFD470" /><rect x="71" y="41" width="9" height="8" fill="#FFD470" />
            </svg>
          </div>
          <ul className="fl-feat"><li>3 bed, 2 bath</li><li>Remodeled kitchen</li><li>Two-car garage</li></ul>
        </div>
        <div className="fl-people">
          <span><i>NC</i>Nora Castillo<em>Realtor</em></span>
          <span><i className="you">You</i>Your name<em>NMLS #</em></span>
        </div>
        <div className="fl-table">
          <span /><span className="fl-h">20% down</span><span className="fl-h">10% down</span>
          <span className="fl-l">Rate</span><span className="fx fx-rise" style={d(0.5)}>6.250%</span><span className="fx fx-rise" style={d(0.62)}>6.375%</span>
          <span className="fl-l tot">Monthly payment</span><span className="tot fx fx-rise" style={d(0.8)}>$5,237</span><span className="tot fx fx-rise" style={d(0.92)}>$6,014</span>
        </div>
        <div className="fl-promo">
          <span className="fl-qr fx fx-pop" style={d(1.2)}><Qr /><b className="fl-scan" /></span>
          <span><b>Scan to explore these scenarios</b> in Mortgage Blueprint. Free, no sign-up.</span>
        </div>
      </div>
      <div className="ll-toast fl-toast fx fx-rise" style={d(2.5)}><span className="ll-toast-ic"><Ic.Grid /></span><span>Maya scanned it at the open house. <b>Blueprint opened at $850,000.</b></span></div>
    </Shell>
  )
}

/* ─── 1. Mortgage Blueprint: the borrower moves the price, everything follows ─── */
function BlueprintScene({ play, instant }) {
  const price = useCount(play, 850000, 925000, 1200, 250, instant)
  const pay = useCount(play, 5237, 5685, 1200, 250, instant)
  const ctc = useCount(play, 183260, 199430, 1200, 250, instant)
  const pct = 56 + ((price - 850000) / 75000) * 18
  return (
    <Shell glyph={<Ic.Grid />} name="Mortgage Blueprint" meta="Maya's Blueprint"
      label="Mortgage Blueprint: a $925,000 purchase with 20% down shows a $5,685 monthly payment, $199,430 cash to close, and pre-qualified.">
      <div className="bp-row">
        <span className="fs-label">Purchase price</span>
        <span className="bp-price">${fmt(price)}</span>
      </div>
      <div className="bp-slider"><span className="bp-fill" style={{ width: `${pct}%` }} /><span className="bp-thumb" style={{ left: `${pct}%` }} /></div>
      <div className="bp-fields">
        <span><em>Down</em>20%</span><span><em>Rate</em>6.250%</span><span><em>Term</em>30-yr fixed</span>
      </div>
      <div className="bp-pay">
        <span className="fs-label">Monthly payment</span>
        <span className="bp-pay-num">${fmt(pay)}<small>/mo</small></span>
      </div>
      <div className="bp-bar">
        <span className="fx fx-grow" style={{ flex: 4556, background: '#3B6BF5', ...d(0.3) }} />
        <span className="fx fx-grow" style={{ flex: 964, background: '#5CC9C1', ...d(0.55) }} />
        <span className="fx fx-grow" style={{ flex: 165, background: '#A99BF2', ...d(0.7) }} />
      </div>
      <div className="bp-legend">
        <span><i style={{ background: '#3B6BF5' }} />Principal &amp; interest</span>
        <span><i style={{ background: '#5CC9C1' }} />Property tax</span>
        <span><i style={{ background: '#A99BF2' }} />Insurance</span>
      </div>
      <div className="bp-tiles">
        <div><span className="fs-label">Cash to close</span><strong>${fmt(ctc)}</strong></div>
        <div><span className="fs-label">Pre-qualified?</span><strong className="bp-yes fx fx-pop" style={d(1.3)}><span className="tick"><Ic.Check /></span>Yes</strong></div>
      </div>
    </Shell>
  )
}

/* ─── 2. PricePoint: guess a real listing, then run its numbers ─── */
function PricePointScene({ play, instant }) {
  const guess = useCount(play, 0, 915000, 900, 300, instant)
  return (
    <Shell glyph={<Ic.Target />} name="PricePoint" meta="For sale · Rockridge"
      label="PricePoint: a guess of $915,000 on a home listed at $949,000 is 96.4% accurate, with a Run Numbers in Blueprint button.">
      <div className="pp-map">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="150" fill="#EAF0F6" />
          <path d="M-10 118 C 60 96, 110 132, 190 108 S 330 84, 410 104 L 410 160 L -10 160 Z" fill="#D5E8F5" />
          <path d="M250 -10 L 330 -10 L 352 44 L 274 58 Z" fill="#D9EEDD" />
          <g stroke="#fff" strokeLinecap="round" fill="none">
            <path d="M-10 46 L 410 22" strokeWidth="9" />
            <path d="M-10 92 L 410 70" strokeWidth="6" />
            <path d="M58 -10 L 96 160" strokeWidth="6" />
            <path d="M150 -10 L 182 160" strokeWidth="9" />
            <path d="M236 -10 L 262 160" strokeWidth="5" />
            <path d="M330 -10 L 372 160" strokeWidth="6" />
            <path d="M-10 132 L 150 122" strokeWidth="4" />
          </g>
        </svg>
        <span className="pp-pin fx fx-drop" style={d(0.15)}><Ic.Pin /></span>
        <span className="pp-hidden"><Ic.Lock /> Address hidden until you guess</span>
      </div>
      <div className="pp-facts"><span>3 bd</span><span>2 ba</span><span>1,640 sqft</span></div>
      <div className="pp-guess">
        <div><span className="fs-label">Your guess</span><span className="pp-amount">${fmt(guess)}</span></div>
        <span className="pp-locked fx fx-pop" style={d(1.25)}><span className="tick"><Ic.Check /></span>Locked in</span>
      </div>
      <div className="pp-reveal fx fx-wipe" style={d(1.55)}>
        <div><span className="fs-label">List price</span><strong>$949,000</strong></div>
        <div className="pp-acc"><strong>96.4%</strong><span>accurate</span></div>
      </div>
      <div className="pp-run fx fx-rise" style={d(2.05)}><Ic.Calc /> Run Numbers in Blueprint <Ic.Arrow s={13} /></div>
    </Shell>
  )
}

/* ─── 3. Ops Leads: the pre-approval request lands with its numbers ─── */
const LeadRow = ({ initials, name, tag, tone, line, when, fresh }) => (
  <div className={`ld-row${fresh ? ' fresh' : ''}`}>
    <span className="ld-av">{initials}</span>
    <div className="ld-main">
      <div className="ld-top"><strong>{name}</strong><span className={`ld-tag ${tone}`}>{tag}</span></div>
      <div className="ld-sub">{line}</div>
    </div>
    <span className="ld-when">{when}</span>
  </div>
)
function LeadsScene() {
  return (
    <Shell glyph={<Ic.Layers />} name="RealStack Ops" meta="Leads"
      label="RealStack Ops Leads: Maya Ellison arrives as a Blueprint lead with her $949,000, 20% down scenario and a pre-approval request.">
      <div className="ld-open fx fx-open" style={d(0.2)}>
        <div><LeadRow fresh initials="ME" name="Maya Ellison" tag="BP Lead" tone="bp" line="$949,000 · 20% down · scenario attached" when="Just now" /></div>
      </div>
      <LeadRow initials="TB" name="Tom Brandt" tag="Pre-Approved" tone="ok" line="$680,000 · 10% down" when="2 days ago" />
      <LeadRow initials="LP" name="Lena Park" tag="App Intake" tone="mute" line="$1,200,000 · 25% down" when="Yesterday" />
      <div className="ld-feed">
        <span className="fs-label">Blueprint activity</span>
        <div className="ld-act"><i />Maya opened her Blueprint</div>
        <div className="ld-act fx fx-rise" style={d(0.9)}><i />Changed price <b>$925,000</b><Ic.Arrow s={11} /><b>$949,000</b></div>
        <div className="ld-act fx fx-rise" style={d(1.25)}><i className="hot" />Tapped <b>Get Pre-Approved</b></div>
      </div>
    </Shell>
  )
}

/* ─── 4. Ops CRM: the stage changes, the right flow starts, nobody goes quiet ─── */
const FLOW_EMAILS = [
  { t: 'How Long Is Your Pre-Approval Good For?', n: 'Sent · day 1', done: true },
  { t: "Don't Lose Your Pre-Approval", n: 'Sent · day 2', done: true },
  { t: "Found a Home You Love? Here's What to Do Next", n: 'Up next · day 3', draft: true },
]
function CrmScene() {
  return (
    <Shell glyph={<Ic.Layers />} name="RealStack Ops" meta="CRM · Email flows"
      label="RealStack Ops CRM: Maya Ellison moves to Pre-Approved and is enrolled in the Pre-Approved email flow; 13 emails over 7 months, two sent and the third up next, and her last reply and her agent are shown.">
      <div className="ll-head">
        <div><strong>Maya Ellison</strong><span>$949,000 · 20% down</span></div>
        <span className="cl-pill"><span className="cl-a">Pre-Qualified</span><span className="cl-b"><Ic.Check s={11} /> Pre-Approved</span></span>
      </div>
      <div className="crm-enroll fx fx-rise" style={d(0.55)}><span className="ll-toast-ic"><Ic.Mail /></span><span>Enrolled in the <b>Pre-Approved</b> flow</span><em>13 emails · 7 months</em></div>
      <div className="cl-list crm-list">
        {FLOW_EMAILS.map((c, i) => (
          <div key={c.t} className={`cl-row${c.done ? ' done' : ''}`} style={d(0.95 + i * 0.25)}>
            <span className="tick"><Ic.Check /></span>
            <span className="cl-t">{c.t}</span>
            <span className={`cl-n${c.draft ? ' draft fx fx-pop' : ''}`} style={c.draft ? d(1.7) : undefined}>{c.n}</span>
          </div>
        ))}
      </div>
      <div className="rf-dates crm-foot">
        <div className="fx fx-rise" style={d(2.1)}><span className="rf-ic"><Ic.Mail /></span>Last reply from Maya<em>2 hours ago</em></div>
        <div className="fx fx-rise" style={d(2.3)}><span className="rf-ic"><Ic.Users /></span>Her agent, Nora Castillo<em>Partner</em></div>
      </div>
    </Shell>
  )
}

/* ─── 5. Ops Live Loans: stages advance, trackers clear, everyone hears ─── */
const STAGES = ['Setup', 'Disclosed', 'UW', 'CTC', 'Closing']
const TRACKERS = ['Appraisal', 'Title', 'Insurance', 'Lock', 'CD']
function LiveScene() {
  return (
    <Shell glyph={<Ic.Layers />} name="RealStack Ops" meta="Live Loans · synced with Arive"
      label="RealStack Ops Live Loans: Maya Ellison's $759,200 loan moves from Setup to clear to close, with appraisal, title, insurance and lock trackers done and a Timeline email sent.">
      <div className="ll-head">
        <div><strong>Maya Ellison</strong><span>$759,200 · Conventional 30-yr · Purchase</span></div>
        <span className="ll-lock"><Ic.Lock /> 21 days</span>
      </div>
      <div className="ll-rail">
        <b className="ll-rail-fill" />
        {STAGES.map((s, i) => (
          <span key={s} className={`ll-stage${i < 4 ? ' done' : ''}${i === 3 ? ' now' : ''}`} style={d(0.3 + i * 0.5)}><i />{s}</span>
        ))}
      </div>
      <div className="ll-trackers">
        {TRACKERS.map((t, i) => (
          <span key={t} className={`ll-tk${i < 4 ? ' done' : ''}`} style={d(1.0 + i * 0.22)}>
            <span className="tick"><Ic.Check /></span>{t}
          </span>
        ))}
      </div>
      <div className="ll-toast fx fx-rise" style={d(2.3)}><span className="ll-toast-ic"><Ic.Mail /></span><span>Timeline email sent to <b>Maya, both agents and escrow</b></span></div>
    </Shell>
  )
}

/* ─── 6. Ops Closed: funded, and the follow-through checks itself off ─── */
const CHECKS = [
  { t: 'Funding email', n: 'Sent', done: true },
  { t: 'Call to Maya', n: 'Done', done: true },
  { t: 'Calls to both agents', n: 'Done', done: true },
  { t: 'Review request', n: 'Draft ready for your OK', draft: true },
  { t: 'Six-month check-in', n: 'On the list' },
]
function ClosedScene() {
  return (
    <Shell glyph={<Ic.Layers />} name="RealStack Ops" meta="Closed"
      label="RealStack Ops Closed: Maya Ellison's loan is funded; the funding email and thank-you calls are checked off and a review request is drafted, waiting for approval.">
      <div className="ll-head">
        <div><strong>Maya Ellison</strong><span>$759,200 · Purchase</span></div>
        <span className="cl-pill"><span className="cl-a">Closing</span><span className="cl-b"><Ic.Check s={11} /> Funded</span></span>
      </div>
      <div className="cl-list">
        {CHECKS.map((c, i) => (
          <div key={c.t} className={`cl-row${c.done ? ' done' : ''}`} style={d(0.5 + i * 0.22)}>
            <span className="tick"><Ic.Check /></span>
            <span className="cl-t">{c.t}</span>
            <span className={`cl-n${c.draft ? ' draft fx fx-pop' : ''}`} style={c.draft ? d(1.5) : undefined}>{c.n}</span>
          </div>
        ))}
      </div>
    </Shell>
  )
}

/* ─── 7. After closing: Refi Hunter flags her, the dates take care of themselves ─── */
function RefiScene({ play, instant }) {
  const today = useCount(play, 6.25, 5.625, 1400, 300, instant)
  const save = useCount(play, 0, 355, 800, 1750, instant)
  return (
    <Shell glyph={<Ic.Layers />} name="RealStack Ops" meta="Refi Hunter"
      label="RealStack Ops Refi Hunter: a year after closing, today's 5.625% against Maya's 6.250% would save $355 a month, with birthday and loan anniversary emails already approved.">
      <div className="ll-head">
        <div><strong>Maya Ellison</strong><span>Funded 12 months ago</span></div>
      </div>
      <div className="rf-rates">
        <div><span className="fs-label">Her rate</span><span className="rf-rate">6.250%</span></div>
        <span className="rf-arrow"><Ic.Arrow s={16} /></span>
        <div><span className="fs-label">Today</span><span className="rf-rate now">{today.toFixed(3)}%</span></div>
      </div>
      <div className="rf-flag fx fx-wipe" style={d(1.6)}>
        <div><span className="fs-label">A refinance would save</span><strong>${fmt(save)}<small>/mo</small></strong><span className="rf-be">Pays for itself in 11 months</span></div>
        <span className="rf-open">Open in Blueprint <Ic.Arrow s={12} /></span>
      </div>
      <div className="rf-dates">
        <div className="fx fx-rise" style={d(2.15)}><span className="rf-ic"><Ic.Gift /></span>Birthday email<em>Approved</em></div>
        <div className="fx fx-rise" style={d(2.35)}><span className="rf-ic"><Ic.Calendar /></span>Loan anniversary, year 1<em>Approved</em></div>
      </div>
    </Shell>
  )
}

const BP = { color: '#3B6BF5', deep: '#2B4FCE' }
const PP = { color: '#13A5A5', deep: '#0B7577' }
const OPS = { color: '#12A150', deep: '#0E7A3C' }

const STEPS = [
  {
    ...OPS, glyph: <Ic.Layers />, product: 'RealStack Ops · Marketing', Scene: FlyerScene,
    title: 'It starts at the open house.',
    body: "You build a Financing Flyer for your agent's listing in a couple of minutes: the photo, the features and up to three ways to buy it, with the payments worked out. The QR code on it opens those same numbers in Mortgage Blueprint.",
    points: ['Type the address and the photo, price and features fill in', 'Up to three financing options, payments calculated for you', 'Co-branded with your agent, ready to print or email'],
  },
  {
    ...BP, glyph: <Ic.Grid />, product: 'Mortgage Blueprint', Scene: BlueprintScene,
    title: 'One scan turns it into real numbers.',
    body: 'Your borrower scans the flyer, opens the Blueprint you sent, or finds the free calculator on their own, and sees what the home actually costs before they fall in love with it.',
    points: ['Payment, cash to close and what they qualify for', 'Options side by side: FHA against Conventional, a buy-down against none', 'Your name, phone and NMLS on their screen'],
  },
  {
    ...PP, glyph: <Ic.Target />, product: 'PricePoint', Scene: PricePointScene,
    title: 'Then they go house hunting.',
    body: 'A real home for sale in their ZIP shows up inside their Blueprint. They guess the price, see how close they got, and learn the market one listing at a time.',
    points: ['Real listings, with the price hidden until they guess', 'Run Numbers in Blueprint turns any home into a payment', 'They can challenge a spouse or their agent on the same house'],
  },
  {
    ...OPS, glyph: <Ic.Layers />, product: 'RealStack Ops · Leads', Scene: LeadsScene,
    title: 'One tap, and they are in your pipeline.',
    body: 'Get Pre-Approved sends the exact scenario they were looking at to your Leads tab. You pick up the conversation where their math left off.',
    points: ['The lead arrives with their numbers attached', 'Blueprint Activity shows every open and every change', 'Arive files and hand-added leads sit in the same list'],
  },
  {
    ...OPS, glyph: <Ic.Layers />, product: 'RealStack Ops · CRM', Scene: CrmScene,
    title: 'The follow-up runs itself.',
    body: 'Between hello and a signed contract is where leads go quiet. The CRM starts the right email flow each time the file changes stage, and shows you who has stopped answering.',
    points: ['Flows start on their own at Application Sent, Pre-Qualified and Pre-Approved', 'Set a flow to Review and every email waits for your OK', 'Last email in and out, from your Gmail or Outlook'],
  },
  {
    ...OPS, glyph: <Ic.Layers />, product: 'RealStack Ops · Live Loans', Scene: LiveScene,
    title: 'Ops tracks it to the closing table.',
    body: 'The file moves into Live Loans, synced with Arive, from Setup through clear to close. You see what is stuck without opening your LOS.',
    points: ['Appraisal, title, insurance, lock and CD trackers', 'One Timeline email updates the borrower, both agents and escrow', 'Lender conditions pulled in from your inbox'],
  },
  {
    ...OPS, glyph: <Ic.Layers />, product: 'RealStack Ops · Closed', Scene: ClosedScene,
    title: 'Funded is not the finish line.',
    body: 'The Closed checklist keeps the follow-through from slipping, and Ops drafts the emails you always mean to send. Nothing goes out without your click.',
    points: ['Funding email and thank-you calls, checked off', 'A review request drafted five business days after funding', 'Commission tracked until it is paid'],
  },
  {
    ...OPS, glyph: <Ic.Layers />, product: 'RealStack Ops · Refi Hunter', Scene: RefiScene,
    title: 'And it keeps working for years.',
    body: "Refi Hunter watches every past client's rate. When the market would save them real money, Ops flags them with the monthly savings.",
    points: ['Refi alerts with the monthly savings attached', 'Birthday and loan-anniversary emails, approved ahead of time', 'A refi proposal that reads their mortgage statement'],
  },
]
const READ_LINE = 0.6 // a stop counts as reached when it crosses this far down the viewport
const MARK = 44       // ...measured this many px below the stop's top edge

/* ─── The build: one house, one stage per stop ───
   1 the flyer puts a For Sale sign on the lot · 2 Blueprint draws the plans ·
   3 PricePoint drops a pin · 4 Leads pours the foundation · 5 CRM frames it ·
   6 Live Loans puts on walls and roof · 7 Closed hands over the keys (the sign
   turns into a green check) · 8 Refi Hunter stacks the savings beside it.
   Each part is hidden until its stage class (.s1 … .s8) is on, so the house
   builds going down the page and comes apart again going back up. */
const BUILD = ['Empty lot', 'For sale', 'Plans drawn', 'Lot picked', 'Foundation poured', 'Framing up', 'Walls and roof', 'Keys in hand']
const PLAN = ['M38 108H122', 'M44 108V72H116V108', 'M32 72L80 34L128 72Z', 'M73 108V84H87V108', 'M52 80H66V94H52Z', 'M94 80H108V94H94Z']
const FRAME = ['M46 108V72', 'M58 108V72', 'M70 108V72', 'M90 108V72', 'M102 108V72', 'M114 108V72', 'M44 72H116', 'M36 72L80 37L124 72', 'M80 72V37', 'M63 58H97']
function House({ stage, instant }) {
  const done = stage >= STEPS.length
  const save = useCount(done, 0, 355, 900, 450, instant)
  const cls = `hb${Array.from({ length: stage }, (_, i) => ` s${i + 1}`).join('')}`
  return (
    <div className={cls}>
      <svg className="hb-svg" viewBox="0 0 160 132" focusable="false">
        <defs>
          {/* The plans are solid lines drawn through a dashed mask, so they can draw themselves and still read as dashed. */}
          <mask id="hb-dash" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="132">
            {PLAN.map((p) => <path key={p} d={p} fill="none" stroke="#fff" strokeWidth="2.4" strokeDasharray="3.4 2.8" />)}
          </mask>
        </defs>
        <path className="hb-lot" d="M8 116H152" />
        <g className="hp hp-plan" mask="url(#hb-dash)">
          {PLAN.map((p, i) => <path key={p} className="hp-draw" d={p} pathLength="1" style={d(i * 0.1)} />)}
        </g>
        <path className="hp hp-dim" d="M44 125H116M44 122v6M116 122v6" />
        <rect className="hp hp-ground" x="8" y="115" width="144" height="2" rx="1" />
        <rect className="hp hp-slab" x="38" y="108" width="84" height="8" rx="1.5" />
        <g className="hp hp-frame">
          {FRAME.map((p, i) => <path key={p} className="hp-draw" d={p} pathLength="1" style={d(i * 0.07)} />)}
        </g>
        <rect className="hp hp-wall" x="44" y="72" width="72" height="36" />
        <rect className="hp hp-roof hp-chim" x="100" y="42" width="10" height="24" rx="1" />
        <path className="hp hp-roof" d="M32 73L80 35L128 73Z" />
        <rect className="hp hp-door" x="73" y="84" width="14" height="24" rx="1.5" />
        <circle className="hp hp-knob" cx="84" cy="97" r="1.1" />
        <g className="hp hp-win"><rect x="52" y="80" width="14" height="14" rx="1.5" /><path d="M59 80v14M52 87h14" /></g>
        <g className="hp hp-win b"><rect x="94" y="80" width="14" height="14" rx="1.5" /><path d="M101 80v14M94 87h14" /></g>
        <g className="hp hp-sign"><path className="post" d="M140 116V93" /><rect x="130" y="82" width="20" height="13" rx="2.5" /><path className="hp-forsale" d="M134 86.5h12M134 90.5h8" /><polyline className="hp-sold" points="135.5 88.5 138.8 91.6 144.5 85.6" pathLength="1" /></g>
        <circle className="hp hp-smoke" cx="106" cy="33" r="3.2" />
        <circle className="hp hp-smoke b" cx="111" cy="24" r="4.4" />
        <g className="hp hp-pin">
          <g transform="translate(68.75 84) scale(0.75)">
            <path d="M15 37C15 37 28 23.5 28 14A13 13 0 0 0 2 14C2 23.5 15 37 15 37Z" fill="#13A5A5" stroke="#fff" strokeWidth="2.4" />
            <circle cx="15" cy="14" r="4.5" fill="#fff" />
          </g>
        </g>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} className="hp hp-coin" style={{ '--i': i }}>
            <ellipse className="c-side" cx="19" cy={114.2 - i * 4.2} rx="9.5" ry="3.3" />
            <ellipse className="c-top" cx="19" cy={112.6 - i * 4.2} rx="9.5" ry="3.3" />
          </g>
        ))}
      </svg>
      <div className="hb-cap" key={stage}>
        <span className="hb-n">{stage ? `0${stage} / 0${STEPS.length}` : 'Scroll'}</span>
        <span className="hb-name">{done ? `Saving $${fmt(save)}/mo` : BUILD[stage]}</span>
      </div>
    </div>
  )
}

// One color per node down the path, then back to Blueprint blue where the house comes to rest.
const THREAD = [...STEPS.map((s) => s.color), BP.color]

export default function Flow({ onTrial }) {
  const trackRef = useRef(null)
  const svgRef = useRef(null)
  const baseRef = useRef(null)
  const progRef = useRef(null)
  const gradRef = useRef(null)
  const geo = useRef(null)   // the curved path's geometry (desktop only)
  const marks = useRef([])
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [armed, setArmed] = useState(false)
  const [live, setLive] = useState(false)    // one frame after arming: the house may animate from here on
  const [reached, setReached] = useState(-1) // follows the reading line, both ways
  const [on, setOn] = useState(-1)           // latched: a scene plays once

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => {
    const track = trackRef.current
    const prog = progRef.current
    if (!track || !prog) return undefined
    setArmed(!reduced)
    setLive(false)

    // Where along the path (length and x) a given height is.
    const at = (g, y) => {
      const t = g.table
      let lo = 0
      let hi = t.length - 1
      if (y <= t[0].y) return t[0]
      if (y >= t[hi].y) return t[hi]
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t[m].y <= y) lo = m; else hi = m }
      const a = t[lo]
      const b = t[hi]
      const k = (y - a.y) / Math.max(0.0001, b.y - a.y)
      return { l: a.l + (b.l - a.l) * k, x: a.x + (b.x - a.x) * k, y }
    }

    // Stops are measured for every layout; the curved path only where its
    // nodes are on screen (desktop). It runs through each node's real position
    // with vertical tangents, so it reads as one S-curve.
    const measure = () => {
      const r = track.getBoundingClientRect()
      marks.current = [...track.querySelectorAll('[data-flow-mark]')].map((n) => n.getBoundingClientRect().top - r.top + MARK)
      const nodes = [...track.querySelectorAll('[data-flow-node]')].filter((n) => n.offsetParent !== null).map((n) => {
        const b = n.getBoundingClientRect()
        return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 }
      })
      if (nodes.length < 2 || !r.width) { geo.current = null; return }
      const sx = r.width / 2
      let path = `M ${sx} 0 C ${sx} ${nodes[0].y * 0.55}, ${nodes[0].x} ${nodes[0].y * 0.45}, ${nodes[0].x} ${nodes[0].y}`
      for (let i = 1; i < nodes.length; i++) {
        const a = nodes[i - 1]
        const b = nodes[i]
        const k = (b.y - a.y) * 0.5
        path += ` C ${a.x} ${a.y + k}, ${b.x} ${b.y - k}, ${b.x} ${b.y}`
      }
      svgRef.current.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`)
      baseRef.current.setAttribute('d', path)
      prog.setAttribute('d', path)
      const L = prog.getTotalLength()
      const n = Math.max(2, Math.ceil(L / 6))
      const table = []
      for (let i = 0; i <= n; i++) { const l = (L * i) / n; const pt = prog.getPointAtLength(l); table.push({ l, x: pt.x, y: pt.y }) }
      geo.current = { L, table, cx: sx }
      gradRef.current.setAttribute('y2', r.height)
      ;[...gradRef.current.children].forEach((stop, i) => stop.setAttribute('offset', nodes[i] ? nodes[i].y / r.height : 1))
    }

    const update = () => {
      const r = track.getBoundingClientRect()
      const hb = track.querySelector('.hb')
      const g = geo.current
      if (g && hb) {
        // The path is drawn as far as the house, and the house follows its curve.
        const b = hb.getBoundingClientRect()
        const p = reduced ? g.table[g.table.length - 1] : at(g, b.top - r.top + b.height / 2)
        prog.style.strokeDasharray = `${p.l} ${g.L + 10}`
        prog.style.opacity = p.l < 1 ? 0 : 1
        // Half the curve's swing: enough to ride it, without leaving the middle column.
        hb.style.setProperty('--hx', `${((p.x - g.cx) * 0.5).toFixed(1)}px`)
      } else if (hb) {
        hb.style.setProperty('--hx', '0px')
      }
      if (reduced) return
      const y = window.innerHeight * READ_LINE - r.top
      let idx = -1
      marks.current.forEach((m, i) => { if (y >= m) idx = i })
      setReached(idx)
      setOn((o) => Math.max(o, idx))
    }

    let raf = 0
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update() }) }
    const ro = new ResizeObserver(() => { measure(); update() })
    ro.observe(track)
    measure()
    update()
    // The first armed paint snaps the house to its stage; only later changes animate.
    let raf2 = reduced ? 0 : requestAnimationFrame(() => { raf2 = requestAnimationFrame(() => setLive(true)) })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      if (raf2) cancelAnimationFrame(raf2)
    }
  }, [reduced])

  const stage = armed ? Math.min(STEPS.length, reached + 1) : STEPS.length
  return (
    <section id="flow" className={`flow${armed ? ' is-armed' : ''}${live ? ' is-live' : ''}`}>
      <div className="container">
        <div className="section-center">
          <div className="section-label">HOW IT FLOWS</div>
          <h2 className="section-title">Follow one borrower through the whole stack.</h2>
          <p className="section-desc">From the open-house flyer to the refinance years later, one file moves through every product. Scroll and watch it get built.</p>
        </div>

        <div className="flow-track" ref={trackRef}>
          <svg className="flow-path" ref={svgRef} aria-hidden="true" focusable="false" preserveAspectRatio="none">
            <defs>
              <linearGradient ref={gradRef} id="flow-thread" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
                {THREAD.map((c, i) => <stop key={i} offset={i / (THREAD.length - 1)} stopColor={c} />)}
              </linearGradient>
            </defs>
            <path ref={baseRef} className="flow-path-base" />
            <path ref={progRef} className="flow-path-prog" stroke="url(#flow-thread)" />
          </svg>

          <div className="flow-run">
            <div className="flow-rail" aria-hidden="true"><House stage={stage} instant={reduced} /></div>
            <ol className="flow-steps">
              {STEPS.map((s, i) => {
                const play = !armed || on >= i
                return (
                  <li key={s.title} data-flow-mark className={`flow-step${i % 2 ? ' flip' : ''}${play ? ' is-on' : ''}${!armed || reached >= i ? ' is-reached' : ''}`} style={{ '--pc': s.color, '--pd': s.deep }}>
                    <div className="flow-copy">
                      <div className="flow-tag"><span className="flow-num">0{i + 1}</span><span className="flow-chip">{s.glyph}{s.product}</span></div>
                      <h3>{s.title}</h3>
                      <p>{s.body}</p>
                      <ul>
                        {s.points.map((pt) => <li key={pt}><span className="tick"><Ic.Check s={11} /></span>{pt}</li>)}
                      </ul>
                    </div>
                    <div className="flow-nodecol"><span className="flow-node" data-flow-node aria-hidden="true">{i + 1}</span></div>
                    <div className="flow-scene"><s.Scene play={play} instant={reduced} /></div>
                  </li>
                )
              })}
            </ol>
          </div>

          <div className="flow-end" data-flow-mark>
            <span className="flow-anchor" data-flow-node aria-hidden="true" />
            <div className="flow-end-copy">
              <h3>Then the next one breaks ground.</h3>
              <p>Their refinance opens as a new Blueprint, and the same client moves through the stack a second time. That is how a closed loan becomes a client for life.</p>
              <div className="btn-group">
                <a href="#pricing" onClick={onTrial} className="btn btn-shimmer">Start free trial</a>
                <a href="/guides" className="btn btn-secondary">See it step by step <Ic.Arrow /></a>
              </div>
              <p className="flow-fine">Sample file. Every client shown is made up.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
