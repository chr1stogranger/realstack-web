import { useEffect, useRef, useState } from 'react'
import Flow from './Flow.jsx'

const LINKS = {
  blueprint: 'https://blueprint.realstack.app?theme=dark',
  pricepoint: 'https://blueprint.realstack.app/pricepoint?theme=dark',
  markets: 'https://blueprint.realstack.app/markets?theme=dark',
  ops: 'https://ops.realstack.app',
  calendly: 'https://calendly.com/chrisgranger',
  substack: 'https://chrisgranger.substack.com',
  linkedin: 'https://www.linkedin.com/in/christogranger/',
}

/* ─── Icon components (Feather-style, 24x24) ─── */
const I = {
  Grid: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>,
  Target: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
  TrendUp: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  Layers: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  Users: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Home: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Briefcase: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  Bolt: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  Shield: (p) => <svg aria-hidden="true" focusable="false" width={p.s||20} height={p.s||20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  ArrowRight: (p) => <svg aria-hidden="true" focusable="false" width={p.s||16} height={p.s||16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  Menu: () => <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  X: () => <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Play: () => <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>,
  Pause: () => <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>,
  SoundOn: () => <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>,
  SoundOff: () => <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>,
}

/* ─── Product films (public/videos/, scored). They start muted so autoplay works; "Sound on" unmutes. "tall" = 9:16 for phones. ─── */
const FILMS = [
  { key: 'blueprint', label: 'Mortgage Blueprint', short: 'Blueprint', caption: 'Payment, cash to close, what you qualify for, what you can afford, the tax savings nobody tells you about, and PricePoint. Know before you buy.' },
  { key: 'ops', label: 'RealStack Ops', short: 'Ops', caption: 'Your whole book on one screen: live pipeline, one-click status updates, refi radar, and follow-up on autopilot.' },
  { key: 'together', label: 'Together', short: 'Together', caption: 'Clients plan in Blueprint. You run the deal in Ops. One platform.' },
]

const useMedia = (query) => {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

function Showreel() {
  const [active, setActive] = useState(FILMS[0].key)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const tall = useMedia('(max-width: 768px)')
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')
  const videoRef = useRef(null)
  const visible = useRef(false)
  const userPaused = useRef(reducedMotion)
  const shape = tall ? 'tall' : 'wide'
  const src = `/videos/${active}-${shape}`

  // Play only while on screen (and never on its own under reduced motion).
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting
      if (e.isIntersecting && !userPaused.current) v.play().catch(() => {})
      else v.pause()
    }, { threshold: 0.35 })
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { userPaused.current = false; v.play().catch(() => {}) }
    else { userPaused.current = true; v.pause() }
  }

  // React only sets `muted` when a <video> mounts, so keep the property in step
  // ourselves; the choice carries over when another film is picked.
  useEffect(() => { if (videoRef.current) videoRef.current.muted = muted }, [src, muted])

  const toggleSound = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !muted
    setMuted(!muted)
    if (muted && v.paused) { userPaused.current = false; v.play().catch(() => {}) }
  }

  const film = FILMS.find((f) => f.key === active)
  return (
    <section id="watch">
      <div className="container">
        <div className="section-center">
          <div className="section-label animate">SEE IT IN ACTION</div>
          <h2 className="section-title animate delay-1">Watch the stack work.</h2>
        </div>
        <div className="reel-tabs animate delay-2" role="tablist" aria-label="Product films">
          {FILMS.map((f) => (
            <button key={f.key} role="tab" id={`reel-tab-${f.key}`} aria-label={f.label} aria-selected={active === f.key} aria-controls="reel-panel"
              tabIndex={active === f.key ? 0 : -1}
              className={`reel-tab${active === f.key ? ' active' : ''}`} onClick={() => setActive(f.key)}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                const i = FILMS.findIndex((x) => x.key === f.key);
                const n = FILMS[(i + (e.key === 'ArrowRight' ? 1 : FILMS.length - 1)) % FILMS.length];
                setActive(n.key);
                document.getElementById(`reel-tab-${n.key}`)?.focus();
              }}>
              <span className="reel-label-full">{f.label}</span><span className="reel-label-short">{f.short}</span>
            </button>
          ))}
        </div>
        <div id="reel-panel" role="tabpanel" aria-labelledby={`reel-tab-${active}`} className="animate delay-3">
          <div className={`reel-frame reel-${shape}`}>
            <video key={src} ref={videoRef} poster={`${src}.jpg`} muted={muted} loop playsInline preload="metadata"
              aria-label={`${film.label} product film`} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onClick={toggle}>
              <source src={`${src}.mp4`} type="video/mp4" />
            </video>
            <div className="reel-controls">
              <button type="button" className="reel-toggle" onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
                {muted ? <I.SoundOn /> : <I.SoundOff />}<span>{muted ? 'Sound on' : 'Sound off'}</span>
              </button>
              <button type="button" className="reel-toggle" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>
                {playing ? <I.Pause /> : <I.Play />}<span>{playing ? 'Pause' : 'Play'}</span>
              </button>
            </div>
          </div>
          <p className="reel-caption">{film.caption}</p>
          <p className="reel-caption"><a href="/guides" style={{color:'var(--accent-light)',fontWeight:600}}>See the whole flow, step by step <I.ArrowRight /></a></p>
        </div>
      </div>
    </section>
  )
}

/* ─── Logo SVG ─── */
const LogoIcon = ({ size = 32 }) => (
  <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false" style={{width:size,height:size,borderRadius:size*0.22,overflow:'hidden',flexShrink:0}}>
    <defs><linearGradient id="rs-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#3B6BF5"/><stop offset="100%" stopColor="#2B4FCE"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#rs-bg)"/>
    <polygon points="50,12 8,30 50,25 92,30" fill="rgba(255,255,255,0.95)"/>
    <polygon points="50,25 92,30 92,34 50,29" fill="rgba(255,255,255,0.48)"/>
    <polygon points="50,25 8,30 8,34 50,29" fill="rgba(255,255,255,0.68)"/>
    <polygon points="8,38 50,33 92,38 50,43" fill="rgba(255,255,255,0.90)"/>
    <polygon points="8,38 50,43 50,46 8,41" fill="rgba(255,255,255,0.58)"/>
    <polygon points="50,43 92,38 92,41 50,46" fill="rgba(255,255,255,0.40)"/>
    <polygon points="8,52 50,47 92,52 50,57" fill="rgba(255,255,255,0.70)"/>
    <polygon points="8,52 50,57 50,60 8,55" fill="rgba(255,255,255,0.45)"/>
    <polygon points="50,57 92,52 92,55 50,60" fill="rgba(255,255,255,0.28)"/>
    <polygon points="8,66 50,61 92,66 50,71" fill="rgba(255,255,255,0.50)"/>
    <polygon points="8,66 50,71 50,74 8,69" fill="rgba(255,255,255,0.32)"/>
    <polygon points="50,71 92,66 92,69 50,74" fill="rgba(255,255,255,0.18)"/>
    <polygon points="8,80 50,75 92,80 50,85" fill="rgba(255,255,255,0.34)"/>
    <polygon points="8,80 50,85 50,88 8,83" fill="rgba(255,255,255,0.20)"/>
    <polygon points="50,85 92,80 92,83 50,88" fill="rgba(255,255,255,0.10)"/>
  </svg>
)

const products = [
  {
    name: 'Mortgage Blueprint',
    desc: 'The mortgage calculator that shows every dollar. Payment breakdowns, tax savings, amortization, side-by-side comparisons. Built for the conversation between broker and client.',
    icon: <I.Grid s={22} />,
    color: '#3B6BF5',
    ctaColor: '#2B4FCE', // link text on white needs the deeper shade for AA (6.6:1)
    tag: 'Live',
    tagClass: 'tag-live',
    link: LINKS.blueprint,
    cta: 'Try Free',
  },
  {
    name: 'PricePoint',
    desc: 'A gamified real estate price guessing experience. Browse real listings, guess the price, see how close you get. Addictive engagement meets market education.',
    icon: <I.Target s={22} />,
    color: '#13A5A5',
    ctaColor: '#0B7577',
    tag: 'Live',
    tagClass: 'tag-live',
    link: LINKS.pricepoint,
    cta: 'Play Now',
  },
  {
    name: 'Markets',
    desc: 'Real estate prediction markets. Forecast home prices, rate movements, and housing policy. Crowd intelligence meets real estate data.',
    icon: <I.TrendUp s={22} />,
    color: '#8b7bf0',
    ctaColor: '#5B42C9',
    tag: 'Live',
    tagClass: 'tag-live',
    // Markets lives inside Blueprint at /markets (realstack.app/markets
    // 301s there via vercel.json).
    link: LINKS.markets,
    cta: 'Make a Call',
  },
  {
    name: 'RealStack Ops',
    desc: 'The mortgage CRM built on your LOS. Live pipeline synced with Arive, Gmail integration, realtor partners, email flows, commission tracking. One dashboard for your entire business.',
    icon: <I.Layers s={22} />,
    color: '#12a150',
    ctaColor: '#0E7A3C',
    tag: 'Live',
    tagClass: 'tag-live',
    link: null,
    anchor: 'pricing',
    cta: 'Start free trial',
  },
]

const audiences = [
  { icon: <I.Users s={24} />, color: '#3B6BF5', title: 'Loan Officers', desc: 'White-label Blueprint for your clients. Run your book from the Ops mortgage CRM. Stand out with technology your competitors don\'t have.' },
  { icon: <I.Home s={24} />, color: '#13A5A5', title: 'Homebuyers', desc: 'See every dollar before you commit. Compare scenarios, understand tax savings, and make the biggest purchase of your life with total clarity.' },
  { icon: <I.Briefcase s={24} />, color: '#12a150', title: 'Real Estate Agents', desc: 'Send clients a Blueprint instead of a rate sheet. PricePoint drives engagement at open houses. Real tools that close deals faster.' },
]

// Founder offer: first 25 LOs or through March 31, 2027 (Pacific), whichever
// comes first. Ops enforces both; the site hides the offer after the date.
const FOUNDER_DEADLINE = Date.parse('2027-04-01T07:00:00Z')
const founderOpen = () => Date.now() < FOUNDER_DEADLINE

// Live founder spots from Ops (/api/founder-spots, the count checkout enforces).
// null until it answers, and it stays null if Ops can't be reached: the offer
// then shows without a number. `npm run dev` has no /api, so ?spots=24 fakes
// the answer there (dev builds only).
function useFounderSpots() {
  const [spots, setSpots] = useState(null)
  useEffect(() => {
    const dev = import.meta.env.DEV && new URLSearchParams(window.location.search).get('spots')
    if (dev != null && dev !== false) {
      const n = Math.max(0, Math.min(25, parseInt(dev, 10) || 0))
      setSpots({ remaining: n, cap: 25, open: n > 0 })
      return undefined
    }
    let live = true
    fetch('/api/founder-spots')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (live && j && Number.isInteger(j.remaining) && Number.isInteger(j.cap)) setSpots(j) })
      .catch(() => {})
    return () => { live = false }
  }, [])
  return spots
}

/* The counter in the founder offer: the number rolls down from the cap to
   what is left when it scrolls into view, and one pip per spot fills in for
   the ones already taken. */
function FounderSpots({ spots }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const { remaining, cap } = spots
  const taken = cap - remaining
  const width = String(cap).length
  const digits = String(seen ? remaining : cap).padStart(width, ' ').split('')
  return (
    <div className={`spots${seen ? ' is-seen' : ''}`} ref={ref}>
      <p className="spots-line">
        <span className="sr-only">{remaining} of {cap} founder spots left.</span>
        <span className="spots-num" aria-hidden="true">
          {digits.map((ch, i) => (
            <span key={i} className={`spots-digit${ch === ' ' ? ' blank' : ''}`}>
              <span style={{ transform: `translateY(-${(ch === ' ' ? 0 : Number(ch)) * 10}%)` }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <i key={n}>{n}</i>)}
              </span>
            </span>
          ))}
        </span>
        <span aria-hidden="true">of {cap} founder {remaining === 1 ? 'spot' : 'spots'} left</span>
      </p>
      <div className="spots-pips" aria-hidden="true">
        {Array.from({ length: cap }, (_, i) => <span key={i} className={i < taken ? 'taken' : ''} style={{ '--i': i }} />)}
      </div>
    </div>
  )
}

// "How RealStack compares": only prices each vendor publishes itself, dated.
// Re-check before editing a number (see the pricing page artifact's sources).
const COMPARE_AS_OF = 'November 15, 2026'
const comparisons = [
  { need: 'Mortgage CRM', tools: 'RAD CRM Expert, BNTouch Individual', price: '$165–$197/mo', ours: 'Included, synced live with Arive' },
  { need: 'Borrower scenarios and refi proposals', tools: 'MortgageCoach, MBS Highway', price: '$150–$199.95/mo', ours: 'Included (Mortgage Blueprint)' },
  { need: 'Co-branded flyers', tools: 'ListReports', price: '$150/mo', ours: 'Included, with payment and buydown math' },
  { need: 'Past-client refi alerts', tools: 'Homebot', price: '$125–$300/mo', ours: 'Included (Refi Hunter and refi-check emails)' },
  { need: 'Setup fee', tools: 'BNTouch, LoanOfficer.ai', price: '$125–$299 once', ours: 'None' },
  { need: 'Assistant seats', tools: 'RAD CRM', price: '$25/mo each', ours: '2 included per LO' },
]

const SIGNUP_PLANS = [
  { plan: 'founder', label: 'Founding member, $99/mo per LO (through Mar 31, 2027)' },
  { plan: 'ops_monthly', label: 'Ops + Blueprint, $179/mo per LO' },
  { plan: 'ops_yearly', label: 'Ops + Blueprint, $1,790/yr per LO' },
  { plan: 'team', label: 'Team (3+ LOs), $149/mo per LO' },
  { plan: 'blueprint', label: 'Blueprint only, $79/mo' },
]

/* Pricing is per loan officer (one workspace = one LO's book). Blueprint
   stays free for homebuyers; the $79 plan is the LO-branded version. */
const plans = [
  {
    name: 'Blueprint',
    plan: 'blueprint',
    tagline: 'Branded mortgage calculator',
    price: 79,
    per: '/mo',
    note: 'For loan officers not on Arive yet',
    features: ['Your personal Blueprint link', 'Refi proposals that read the borrower\'s statement', 'PricePoint', 'Share links and listing QR codes', 'Co-branded flyers'],
  },
  {
    name: 'Ops + Blueprint',
    plan: 'ops_monthly',
    tagline: 'Mortgage CRM + calculator app',
    price: 179,
    per: '/mo',
    note: 'or $1,790 a year (2 months free)',
    featured: true,
    features: ['Mortgage CRM synced live with Arive', 'Leads, partners and your Gmail or Outlook in one place', 'Email flows and campaigns', 'Refi-check emails to past clients', 'Lender conditions from your Gmail', 'Lender program limits and guidelines', 'Signature Studio', 'Everything in Blueprint', '2 assistant seats included'],
  },
  {
    name: 'Team',
    plan: 'team',
    tagline: 'Mortgage CRM for teams',
    price: 149,
    per: '/LO/mo',
    note: 'For teams of 3 or more loan officers',
    features: ['Everything in Ops + Blueprint', 'Manager view across every LO\'s book', 'Commission sharing controls', '2 assistant seats per LO'],
  },
]

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('') // honeypot, stays empty for humans
  const [waitlistStatus, setWaitlistStatus] = useState(null) // null | 'loading' | 'success' | 'error'
  // "Start free trial": a dialog that emails a link; clicking it in Ops creates
  // the workspace (api/signup.js → Ops api/_signupCore.js).
  const [signup, setSignup] = useState(null) // null | { plan, name, email, phone, company, status, error }
  // Founder offer: open by date, and (once Ops answers) while spots remain.
  const spots = useFounderSpots()
  const founderOn = founderOpen() && (!spots || spots.open)

  const openSignup = (plan, e) => {
    if (e) e.preventDefault()
    setMobileMenuOpen(false)
    setSignup({ plan, name: '', email: '', phone: '', company: '', status: null, error: '' })
  }
  useEffect(() => {
    if (!signup) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setSignup(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [signup])
  const submitSignup = async (e) => {
    e.preventDefault()
    if (!signup || signup.status === 'loading') return
    setSignup(s => ({ ...s, status: 'loading', error: '' }))
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: signup.plan, name: signup.name, email: signup.email, phone: signup.phone, company: signup.company }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not start your trial. Please try again.')
      setSignup(s => ({ ...s, status: 'sent' }))
    } catch (err) {
      setSignup(s => ({ ...s, status: null, error: err.message }))
    }
  }

  const handleWaitlist = async (e) => {
    e.preventDefault()
    if (!email) return
    setWaitlistStatus('loading')
    try {
      // POST to /api/waitlist (server-side proxy), which forwards to Ops with shared key
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, firstName, lastName, phone, company })
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || `Server error ${res.status}`)
      }
      setWaitlistStatus('success')
      setEmail('')
      setFirstName('')
      setLastName('')
      setPhone('')
      setTimeout(() => setWaitlistStatus(null), 5000)
    } catch (err) {
      console.error('Waitlist error:', err)
      setWaitlistStatus('error')
      setTimeout(() => setWaitlistStatus(null), 5000)
    }
  }

  const scrollTo = (id, e) => {
    if (e) e.preventDefault()
    setMobileMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      {/* ─── HEADER ─── */}
      <header className="header">
        <div className="container">
          <a href="#hero" className="logo" onClick={(e) => scrollTo('hero', e)} aria-label="RealStack home" style={{textDecoration:'none'}}>
            <LogoIcon size={30} />
            <span className="logo-text"><span className="real">Real</span><span className="stack">Stack</span></span>
          </a>
          <nav className="nav">
            <a href="#flow" onClick={(e) => scrollTo('flow', e)}>How it works</a>
            <a href="#watch" onClick={(e) => scrollTo('watch', e)}>Watch</a>
            <a href="#products" onClick={(e) => scrollTo('products', e)}>Products</a>
            <a href="#for-who" onClick={(e) => scrollTo('for-who', e)}>For Who</a>
            <a href="#pricing" onClick={(e) => scrollTo('pricing', e)}>Pricing</a>
            <a href="#about" onClick={(e) => scrollTo('about', e)}>About</a>
            <a href="/guides">Guides</a>
            <a href={LINKS.blueprint} target="_blank" rel="noopener noreferrer" className="nav-cta">Try Blueprint</a>
          </nav>
          <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu" aria-expanded={mobileMenuOpen} aria-controls="mobile-menu">
            {mobileMenuOpen ? <I.X /> : <I.Menu />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div id="mobile-menu" style={{background:'var(--bg-elevated)',borderBottom:'1px solid var(--border)',padding:'16px 24px',display:'flex',flexDirection:'column',gap:'12px'}}>
            <a href="#flow" onClick={(e) => scrollTo('flow', e)} style={{color:'var(--text-secondary)',fontSize:'0.9rem',cursor:'pointer'}}>How it works</a>
            <a href="#watch" onClick={(e) => scrollTo('watch', e)} style={{color:'var(--text-secondary)',fontSize:'0.9rem',cursor:'pointer'}}>Watch</a>
            <a href="#products" onClick={(e) => scrollTo('products', e)} style={{color:'var(--text-secondary)',fontSize:'0.9rem',cursor:'pointer'}}>Products</a>
            <a href="#for-who" onClick={(e) => scrollTo('for-who', e)} style={{color:'var(--text-secondary)',fontSize:'0.9rem',cursor:'pointer'}}>For Who</a>
            <a href="#pricing" onClick={(e) => scrollTo('pricing', e)} style={{color:'var(--text-secondary)',fontSize:'0.9rem',cursor:'pointer'}}>Pricing</a>
            <a href="#about" onClick={(e) => scrollTo('about', e)} style={{color:'var(--text-secondary)',fontSize:'0.9rem',cursor:'pointer'}}>About</a>
            <a href="/guides" style={{color:'var(--text-secondary)',fontSize:'0.9rem'}}>Guides</a>
            <a href={LINKS.blueprint} target="_blank" rel="noopener noreferrer" className="btn btn-accent" style={{marginTop:'8px',textAlign:'center'}}>Try Blueprint</a>
          </div>
        )}
      </header>
      <main id="main">

      {/* ─── HERO ─── */}
      <section className="hero" id="hero">
        <div className="hero-aurora">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
        </div>
        <div className="hero-grid"></div>
        <div className="container animate">
          <div className="label" style={{marginBottom:24}}>MORTGAGE TECHNOLOGY PLATFORM</div>
          <h1>The full real estate<br/>stack <span className="gradient">in your pocket.</span></h1>
          <p className="subtitle">Mortgage calculator. Deal management. Price discovery. Everything a modern mortgage professional needs, in one platform.</p>
          <div className="btn-group" style={{justifyContent:'center'}}>
            <a href={LINKS.blueprint} target="_blank" rel="noopener noreferrer" className="btn btn-shimmer btn-lg">Try Blueprint Free</a>
            <a href="#waitlist" onClick={(e) => scrollTo('waitlist', e)} className="btn btn-secondary btn-lg" style={{cursor:'pointer'}}>Join the Waitlist <I.ArrowRight /></a>
          </div>
          <div className="hero-badges">
            <div className="hero-chip"><div className="dot"></div>4 Live.</div>
            <div className="hero-chip"><div className="dot" style={{background:'var(--accent)'}}></div>Built by a Broker</div>
            {founderOn && spots && (
              <a href="#pricing" onClick={(e) => scrollTo('pricing', e)} className="hero-chip hero-chip-link"><div className="dot" style={{background:'var(--navy)'}}></div>{spots.remaining} founder {spots.remaining === 1 ? 'spot' : 'spots'} left at $99<I.ArrowRight s={12} /></a>
            )}
          </div>
        </div>
      </section>

      {/* ─── STATS ─── */}
      <div className="container animate delay-2">
        <div className="stats-bar">
          <div className="stat-item">
            <div className="stat-value">1,000+</div>
            <div className="stat-label">Loans Closed</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">14yr</div>
            <div className="stat-label">Bay Area Network</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">8</div>
            <div className="stat-label">States Licensed</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">4</div>
            <div className="stat-label">Products</div>
          </div>
        </div>
      </div>

      {/* ─── THE FLOW: one borrower, Blueprint → PricePoint → Ops → after closing ─── */}
      <Flow onTrial={(e) => openSignup(founderOn ? 'founder' : 'ops_monthly', e)} />

      <div className="glow-divider"></div>

      {/* ─── PRODUCT FILMS ─── */}
      <Showreel />

      <div className="glow-divider"></div>

      {/* ─── PRODUCTS ─── */}
      <section id="products">
        <div className="container">
          <div className="section-center">
            <div className="section-label animate">THE STACK</div>
            <h2 className="section-title animate delay-1">Four products. One platform.</h2>
            <p className="section-desc animate delay-2">Each tool solves a real problem in the mortgage workflow. Together, they create an ecosystem no competitor can replicate.</p>
          </div>
          <div className="products-grid">
            {products.map((p, i) => (
              <div key={p.name} className={`product-card animate delay-${i+1}`} style={{'--card-accent': p.color}}>
                <div className="card-icon" style={{background:`${p.color}15`}}>
                  <span style={{color: p.color}}>{p.icon}</span>
                </div>
                <h3>{p.name}</h3>
                <p className="card-desc">{p.desc}</p>
                <div style={{display:'flex',alignItems:'center',gap:12}}>
                  <span className={`card-tag ${p.tagClass}`}>{p.tag}</span>
                  {p.link ? (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" style={{padding:'4px 0',fontSize:'0.82rem',color:p.ctaColor || p.color}}>
                      {p.cta} <I.ArrowRight />
                    </a>
                  ) : (
                    <a href={`#${p.anchor || 'waitlist'}`} onClick={(e) => scrollTo(p.anchor || 'waitlist', e)} className="btn btn-ghost" style={{padding:'4px 0',fontSize:'0.82rem',color:p.ctaColor || p.color,cursor:'pointer'}}>
                      {p.cta} <I.ArrowRight />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="glow-divider"></div>

      {/* ─── FOR WHO ─── */}
      <section id="for-who">
        <div className="container">
          <div className="section-center">
            <div className="section-label animate">BUILT FOR</div>
            <h2 className="section-title animate delay-1">Technology that serves everyone in the transaction.</h2>
            <p className="section-desc animate delay-2">Whether you originate loans, buy homes, or sell them, RealStack gives you an unfair advantage.</p>
          </div>
          <div className="audience-grid">
            {audiences.map((a, i) => (
              <div key={a.title} className={`audience-card animate delay-${i+1}`}>
                <div className="audience-icon" style={{background:`${a.color}15`}}>
                  <span style={{color: a.color}}>{a.icon}</span>
                </div>
                <h3>{a.title}</h3>
                <p>{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="glow-divider"></div>

      {/* ─── PRICING ─── */}
      <section id="pricing">
        <div className="container">
          <div className="section-center">
            <div className="section-label animate">PRICING</div>
            <h2 className="section-title animate delay-1">One price per loan officer.</h2>
            <p className="section-desc animate delay-2">A mortgage CRM and a borrower calculator app in one plan. No setup fees. No per-loan fees. Two assistant seats included.</p>
          </div>
          {founderOn && <div className="founder-offer animate delay-2">
            <div>
              <div className="label">FOUNDING MEMBER OFFER</div>
              <p className="founder-offer-title"><strong>$99/mo</strong> for Ops + Blueprint, locked in for as long as you stay subscribed.</p>
              {spots && <FounderSpots spots={spots} />}
              <p className="founder-offer-desc">{spots ? 'After that it is $179/mo. The offer ends March 31, 2027. Try it free for 14 days.' : 'Open to the first 25 loan officers, through March 31, 2027. Try it free for 14 days.'}</p>
            </div>
            <a href="#pricing" onClick={(e) => openSignup('founder', e)} className="btn btn-accent">Claim a founder spot <I.ArrowRight /></a>
          </div>}
          <div className="pricing-grid">
            {plans.map((p, i) => (
              <div key={p.name} className={`price-card animate delay-${i+1}${p.featured ? ' featured' : ''}`}>
                {p.featured && <span className="card-tag tag-beta price-badge">Most popular</span>}
                <h3>{p.name}</h3>
                <div className="price-tagline">{p.tagline}</div>
                <div className="price-amount">${p.price.toLocaleString('en-US')}<span>{p.per}</span></div>
                <p className="price-note">{p.note}</p>
                <ul className="price-features">
                  {p.features.map(f => <li key={f}>{f}</li>)}
                </ul>
                <a href="#pricing" onClick={(e) => openSignup(p.plan, e)} className={`btn ${p.featured ? 'btn-accent' : 'btn-secondary'}`} style={{cursor:'pointer'}}>Start free trial</a>
              </div>
            ))}
          </div>
          <div className="pricing-fine">
            <p>Extra assistant or processor seats are $25/mo each. Ops connects to your own Arive account.</p>
            <p>14 days free, no card needed. Billed monthly, or yearly on Ops + Blueprint. Cancel anytime; no refunds for partial months. <a href="/billing">Billing and cancellation policy</a>.</p>
            <p>Blueprint is always free for homebuyers. 10 or more loan officers? <a href={LINKS.calendly} target="_blank" rel="noopener noreferrer">Let's talk</a>.</p>
          </div>
        </div>
      </section>

      {/* ─── COMPARE ─── */}
      <section id="compare" className="compare-section">
        <div className="container">
          <div className="section-center">
            <div className="section-label">HOW REALSTACK COMPARES</div>
            <h2 className="section-title">One plan instead of four subscriptions.</h2>
            <p className="section-desc">Most loan officers piece this together from separate tools. Here is what each piece costs on its own, and what comes with Ops + Blueprint at $179 a month.</p>
          </div>
          <div className="compare-wrap" role="region" aria-label="Price comparison" tabIndex={0}>
            <table className="compare-table">
              <thead>
                <tr><th scope="col">What you need</th><th scope="col">Bought separately</th><th scope="col">Their price</th><th scope="col" className="ours">RealStack</th></tr>
              </thead>
              <tbody>
                {comparisons.map(c => (
                  <tr key={c.need}><th scope="row">{c.need}</th><td data-label="Bought separately">{c.tools}</td><td data-label="Their price" className="num">{c.price}</td><td data-label="RealStack" className="ours">{c.ours}</td></tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th scope="row">Monthly total</th><td data-label="Bought separately">CRM + scenarios + flyers + refi alerts</td><td data-label="Their price" className="num">From $590/mo</td><td data-label="RealStack" className="ours"><strong>$179/mo</strong> ($99 for founders)</td></tr>
              </tfoot>
            </table>
          </div>
          <p className="compare-fine">Prices from each vendor's public pricing page on {COMPARE_AS_OF}, per loan officer, before tax; they can change. Some of these tools do things RealStack doesn't yet, like built-in calling and texting. Product names belong to their owners.</p>
        </div>
      </section>

      <div className="glow-divider"></div>

      {/* ─── FOUNDER / ABOUT ─── */}
      <section id="about">
        <div className="container">
          <div className="founder-section">
            <div className="animate">
              <div className="section-label">THE BUILDER</div>
              <h2 className="section-title" style={{marginTop:16}}>Built by a broker who closes loans every day.</h2>
              <p style={{color:'var(--text-secondary)',lineHeight:1.7,marginTop:16,fontSize:'0.95rem'}}>
                RealStack isn't a VC-backed experiment from people who've never originated a loan. It's built by Chris Granger, a mortgage broker with 1,000+ loans closed, a 14-year realtor network across the Bay Area, and the daily frustration of using tools that weren't built for how deals actually work.
              </p>
              <p style={{color:'var(--text-secondary)',lineHeight:1.7,marginTop:12,fontSize:'0.95rem'}}>
                Every feature exists because it solved a real problem on a real deal. That's the difference.
              </p>
              <div style={{marginTop:24,display:'flex',gap:12,flexWrap:'wrap'}}>
                <a href={LINKS.substack} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{fontSize:'0.82rem',padding:'8px 18px'}}>Three Point Thursday</a>
                <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{fontSize:'0.82rem',padding:'8px 18px'}}>LinkedIn</a>
              </div>
            </div>
            <div className="animate delay-2">
              <div className="founder-stats">
                <div className="founder-stat"><div className="value">1,000+</div><div className="label">Loans Closed</div></div>
                <div className="founder-stat"><div className="value">290+</div><div className="label">Five-Star Reviews</div></div>
                <div className="founder-stat"><div className="value">14yr</div><div className="label">Bay Area Network</div></div>
                <div className="founder-stat"><div className="value">8</div><div className="label">States Licensed</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── WAITLIST CTA ─── */}
      <section className="cta-section" id="waitlist">
        <div className="container animate">
          <div className="label" style={{marginBottom:16}}>EARLY ACCESS</div>
          <h2>The platform is live.<br/>The waitlist is for what's next.</h2>
          <p>Blueprint is free to use today, and Ops is open for 14-day trials. Join the waitlist for new products and platform updates before anyone else.</p>
          <form className="waitlist-form" onSubmit={handleWaitlist}>
            <input type="text" name="company" value={company} onChange={e => setCompany(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:'absolute',left:'-9999px'}} />
            <label htmlFor="wl-first" className="sr-only">First name</label>
            <input id="wl-first" type="text" placeholder="First name" autoComplete="given-name" maxLength={100} value={firstName} onChange={e => setFirstName(e.target.value)} disabled={waitlistStatus === 'loading'} />
            <label htmlFor="wl-last" className="sr-only">Last name</label>
            <input id="wl-last" type="text" placeholder="Last name" autoComplete="family-name" maxLength={100} value={lastName} onChange={e => setLastName(e.target.value)} disabled={waitlistStatus === 'loading'} />
            <label htmlFor="wl-email" className="sr-only">Email address</label>
            <input id="wl-email" type="email" placeholder="you@email.com" autoComplete="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} required disabled={waitlistStatus === 'loading'} />
            <label htmlFor="wl-phone" className="sr-only">Phone number (optional)</label>
            <input id="wl-phone" type="tel" placeholder="Phone (optional)" autoComplete="tel" maxLength={30} value={phone} onChange={e => setPhone(e.target.value)} disabled={waitlistStatus === 'loading'} />
            <button type="submit" className="btn btn-accent waitlist-submit" style={{opacity: waitlistStatus === 'loading' ? 0.6 : 1, pointerEvents: waitlistStatus === 'loading' ? 'none' : 'auto'}} disabled={waitlistStatus === 'loading'}>
              {waitlistStatus === 'loading' ? 'Joining...' : 'Join Waitlist'}
            </button>
          </form>
          {waitlistStatus === 'success' && (
            <p role="status" aria-live="polite" style={{color:'var(--green)',fontSize:'0.85rem',marginTop:16,fontFamily:'var(--mono)'}}>You're on the list. We'll be in touch.</p>
          )}
          {waitlistStatus === 'error' && (
            <p role="alert" style={{color:'var(--red, #EF4444)',fontSize:'0.85rem',marginTop:16,fontFamily:'var(--mono)'}}>Something went wrong. Try again or email <a href="mailto:support@realstack.app" style={{color:'inherit',textDecoration:'underline'}}>support@realstack.app</a>.</p>
          )}
          <div style={{marginTop:40,display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
            <a href={LINKS.blueprint} target="_blank" rel="noopener noreferrer" className="btn btn-white">Try Blueprint Free</a>
            <a href={LINKS.calendly} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">Schedule a Demo</a>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      </main>

      {signup && (
        <div className="signup-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setSignup(null) }}>
          <div className="signup-dialog" role="dialog" aria-modal="true" aria-labelledby="signup-title">
            <button type="button" className="signup-close" aria-label="Close" onClick={() => setSignup(null)}><I.X /></button>
            {signup.status === 'sent' ? (
              <div role="status" aria-live="polite">
                <div className="label">CHECK YOUR EMAIL</div>
                <h3 id="signup-title">One more step</h3>
                <p className="signup-copy">We sent a link to <strong>{signup.email}</strong>. Open it to create your workspace. Your 14-day trial starts then, and the link expires in an hour.</p>
                <button type="button" className="btn btn-secondary" onClick={() => setSignup(null)}>Done</button>
              </div>
            ) : (
              <form onSubmit={submitSignup}>
                <div className="label">START FREE TRIAL</div>
                <h3 id="signup-title">14 days free. No card needed.</h3>
                <input type="text" name="company" value={signup.company} onChange={e => setSignup(s => ({ ...s, company: e.target.value }))} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{position:'absolute',left:'-9999px'}} />
                <label htmlFor="su-plan">Plan</label>
                <select id="su-plan" value={signup.plan} onChange={e => setSignup(s => ({ ...s, plan: e.target.value }))}>
                  {SIGNUP_PLANS.filter(o => o.plan !== 'founder' || founderOn).map(o => <option key={o.plan} value={o.plan}>{o.label}</option>)}
                </select>
                <label htmlFor="su-name">Your name</label>
                <input id="su-name" type="text" autoComplete="name" maxLength={120} required value={signup.name} onChange={e => setSignup(s => ({ ...s, name: e.target.value }))} />
                <label htmlFor="su-email">Work email</label>
                <input id="su-email" type="email" autoComplete="email" maxLength={254} required value={signup.email} onChange={e => setSignup(s => ({ ...s, email: e.target.value }))} />
                <label htmlFor="su-phone">Phone (optional)</label>
                <input id="su-phone" type="tel" autoComplete="tel" maxLength={30} value={signup.phone} onChange={e => setSignup(s => ({ ...s, phone: e.target.value }))} />
                {signup.error && <p role="alert" className="signup-error">{signup.error}</p>}
                <button type="submit" className="btn btn-accent" disabled={signup.status === 'loading'} style={{opacity: signup.status === 'loading' ? 0.6 : 1}}>
                  {signup.status === 'loading' ? 'Sending...' : 'Email me the link'}
                </button>
                <p className="signup-fine">Sign in with the Google or Microsoft account for this email, or with an emailed link. Ops connects to your own Arive account. <a href="/billing">Billing policy</a></p>
              </form>
            )}
          </div>
        </div>
      )}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <LogoIcon size={24} />
                <span style={{fontSize:'1rem',fontWeight:700,letterSpacing:'-0.03em'}}><span style={{color:'var(--text-primary)'}}>Real</span><span style={{color:'var(--accent)'}}>Stack</span></span>
              </div>
              <p>Mortgage technology platform. Built in the Bay Area by a broker who closes loans every day.</p>
            </div>
            <div className="footer-links">
              <div className="footer-col">
                <h3>Products</h3>
                <a href={LINKS.blueprint} target="_blank" rel="noopener noreferrer">Blueprint</a>
                <a href={LINKS.pricepoint} target="_blank" rel="noopener noreferrer">PricePoint</a>
                <a href={LINKS.markets} target="_blank" rel="noopener noreferrer">Markets</a>
                <a href="#pricing" onClick={(e) => scrollTo('pricing', e)} style={{cursor:'pointer'}}>Ops</a>
                <a href="#pricing" onClick={(e) => scrollTo('pricing', e)} style={{cursor:'pointer'}}>Pricing</a>
                <a href="#compare" onClick={(e) => scrollTo('compare', e)} style={{cursor:'pointer'}}>Compare</a>
              </div>
              <div className="footer-col">
                <h3>Guides</h3>
                <a href="/guides">How it works</a>
                <a href="/guides/loan-officer">For loan officers</a>
                <a href="/guides/borrower">For borrowers</a>
              </div>
              <div className="footer-col">
                <h3>Company</h3>
                <a href="https://www.chrisgrangermortgage.com/" target="_blank" rel="noopener noreferrer">Work with Chris</a>
                <a href={LINKS.substack} target="_blank" rel="noopener noreferrer">Newsletter</a>
                <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                <a href={LINKS.calendly} target="_blank" rel="noopener noreferrer">Schedule a Call</a>
              </div>
              <div className="footer-col">
                <h3>Legal</h3>
                <a href="/privacy">Privacy</a>
                <a href="/terms">Terms</a>
                <a href="/billing">Billing &amp; refunds</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} RealStack. All rights reserved.</p>
            <span className="nmls">Chris Granger NMLS #952015 &middot; Xpert Home Lending, Inc. NMLS #2179191</span>
          </div>
        </div>
      </footer>
    </>
  )
}
