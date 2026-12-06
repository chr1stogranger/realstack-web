// "What's inside": the four products drawn as a map. Each hub carries one dot
// per feature; the picked product's features fan out by name around it and are
// listed underneath, and the lines between hubs say what passes from one
// product to the next. On a phone the drawing steps aside for the pills and list.
import { useId, useMemo, useState } from 'react'
import { MAP_PRODUCTS, MAP_LINKS } from './featureMap.js'
import './FeatureMap.css'

const W = 1080
const H = 480
const RING = 13 // feature dots sit this far outside the hub

function curve(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const d = Math.hypot(dx, dy) || 1
  const ux = dx / d
  const uy = dy / d
  const x1 = a.x + ux * (a.r + RING + 8)
  const y1 = a.y + uy * (a.r + RING + 8)
  const x2 = b.x - ux * (b.r + RING + 11)
  const y2 = b.y - uy * (b.r + RING + 11)
  const bend = Math.min(30, d * 0.14)
  const cx = (x1 + x2) / 2 - uy * bend
  const cy = (y1 + y2) / 2 + ux * bend
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
}

export default function FeatureMap() {
  const uid = useId().replace(/:/g, '')
  const [pick, setPick] = useState('ops')
  const [lit, setLit] = useState(null) // index of the feature under the pointer
  const [link, setLink] = useState(null) // index of the connection under the pointer
  const byId = useMemo(() => Object.fromEntries(MAP_PRODUCTS.map((p) => [p.id, p])), [])
  const product = byId[pick]
  const total = MAP_PRODUCTS.reduce((n, p) => n + p.features.length, 0)
  const mine = MAP_LINKS.map((l, i) => ({ ...l, i })).filter((l) => l.from === pick || l.to === pick)
  const choose = (id) => { setPick(id); setLit(null) }

  return (
    <section id="inside" className="fmap-section">
      <div className="container">
        <div className="section-center">
          <div className="section-label animate">WHAT'S INSIDE</div>
          <h2 className="section-title animate delay-1">Every feature, on one map.</h2>
          <p className="section-desc animate delay-2">{MAP_PRODUCTS.length} products and {total} features that share one account and hand work to each other. Pick a product to see what it does.</p>
        </div>

        <div className="fmap-tabs animate delay-2" role="tablist" aria-label="Products">
          {MAP_PRODUCTS.map((p) => (
            <button key={p.id} type="button" role="tab" id={`${uid}-tab-${p.id}`} aria-selected={p.id === pick} aria-controls={`${uid}-panel`}
              tabIndex={p.id === pick ? 0 : -1}
              className={`fmap-tab${p.id === pick ? ' on' : ''}`} style={{ '--c': p.color, '--ink': p.ink }} onClick={() => choose(p.id)}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
                e.preventDefault()
                const i = MAP_PRODUCTS.findIndex((x) => x.id === p.id)
                const n = MAP_PRODUCTS[(i + (e.key === 'ArrowRight' ? 1 : MAP_PRODUCTS.length - 1)) % MAP_PRODUCTS.length]
                choose(n.id)
                document.getElementById(`${uid}-tab-${n.id}`)?.focus()
              }}>
              <i aria-hidden="true" />{p.short}<span>{p.features.length}</span>
            </button>
          ))}
        </div>

        <div className="fmap animate delay-3" style={{ '--c': product.color, '--ink': product.ink }}>
          <div className="fmap-stage">
            <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="The four products and what passes between them">
              <defs>
                <marker id={`${uid}-arrow`} viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M1 1.2 7 4 1 6.8" fill="none" stroke="context-stroke" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </marker>
              </defs>

              {MAP_LINKS.map((l, i) => {
                const a = byId[l.from]
                const b = byId[l.to]
                const d = curve(a, b)
                const on = link === i || (link === null && (l.from === pick || l.to === pick))
                return (
                  <g key={i} className={`fmap-link${on ? ' on' : ''}${link === i ? ' hot' : ''}`} style={{ '--lc': a.color }}
                    onMouseEnter={() => setLink(i)} onMouseLeave={() => setLink(null)}>
                    <path d={d} className="hit" />
                    <path d={d} className="wire" markerEnd={`url(#${uid}-arrow)`} markerStart={l.both ? `url(#${uid}-arrow)` : undefined} />
                    <path d={d} className="pulse" />
                  </g>
                )
              })}

              {MAP_PRODUCTS.map((p) => {
                const on = p.id === pick
                const n = p.features.length
                return (
                  <g key={p.id} className={`fmap-hub${on ? ' on' : ''}`} style={{ '--c': p.color, '--ink': p.ink }}>
                    <g className="core" role="button" tabIndex={0} aria-pressed={on} aria-label={`${p.name}, ${n} features`}
                      onClick={() => choose(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(p.id) } }}>
                      <circle cx={p.x} cy={p.y} r={p.r + RING + 6} fill="transparent" />
                      <circle cx={p.x} cy={p.y} r={p.r} className="disc" />
                      <text x={p.x} y={p.y - p.r * 0.08} className="count" style={{ fontSize: p.r * 0.56 }}>{n}</text>
                      <text x={p.x} y={p.y + p.r * 0.42} className="name" style={{ fontSize: p.r > 60 ? 12.5 : 11 }}>{p.name}</text>
                    </g>
                    {p.features.map(([name], k) => {
                      // Offset by half a step so no name sits on the 3 or 9 o'clock line, where the wires run.
                      const ang = -Math.PI / 2 + ((k + 0.5) / n) * Math.PI * 2
                      const cos = Math.cos(ang)
                      const sin = Math.sin(ang)
                      const cx = p.x + (p.r + RING) * cos
                      const cy = p.y + (p.r + RING) * sin
                      // Only a name right at 12 or 6 o'clock is centered: with an odd count the two
                      // names either side of the top are close to vertical and would run together.
                      const side = cos > 0.05 ? 'start' : cos < -0.05 ? 'end' : 'middle'
                      // The centered name sits one line further out, clear of the names either side of it.
                      const drop = side === 'middle' ? 12 * Math.sign(sin) : 0
                      return (
                        <g key={name} className={`dot${on && lit === k ? ' lit' : ''}`}
                          onMouseEnter={() => { if (on) setLit(k) }} onMouseLeave={() => setLit(null)} onClick={() => { setPick(p.id); setLit(k) }}>
                          <circle cx={cx} cy={cy} r="9" fill="transparent" />
                          <circle cx={cx} cy={cy} r="3.8" className="pip" style={{ transformOrigin: `${cx}px ${cy}px` }}>{!on && <title>{name}</title>}</circle>
                          {on && (
                            <text x={p.x + (p.r + RING + 12) * cos} y={p.y + (p.r + RING + 13) * sin + 0.5 + drop} textAnchor={side} className="tag" style={{ animationDelay: `${k * 28}ms` }}>{name}</text>
                          )}
                        </g>
                      )
                    })}
                  </g>
                )
              })}
            </svg>
            <p className="fmap-caption" aria-live="polite">
              {link !== null
                ? <><strong>{byId[MAP_LINKS[link].from].short} {MAP_LINKS[link].both ? 'and' : 'to'} {byId[MAP_LINKS[link].to].short}.</strong> {MAP_LINKS[link].text}</>
                : lit !== null
                  ? <><strong>{product.features[lit][0]}.</strong> {product.features[lit][1]}</>
                  : 'Each dot is a feature. Point at a name, or at a line between products, to read it here.'}
            </p>
          </div>

          <div className="fmap-panel" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${pick}`} key={pick}>
            <h3>{product.name}</h3>
            <p className="fmap-line">{product.line}</p>
            <ul className="fmap-list">
              {product.features.map(([name, text], k) => (
                <li key={name} className={lit === k ? 'lit' : ''} onMouseEnter={() => setLit(k)} onMouseLeave={() => setLit(null)}>
                  <i aria-hidden="true" /><div><strong>{name}</strong><span>{text}</span></div>
                </li>
              ))}
            </ul>
            <div className="fmap-works">
              <div className="label">WORKS WITH</div>
              {mine.map((l) => {
                const other = byId[l.from === pick ? l.to : l.from]
                return (
                  <p key={l.i} onMouseEnter={() => setLink(l.i)} onMouseLeave={() => setLink(null)}>
                    <strong style={{ color: other.ink }}>{other.name}.</strong> {l.text}
                  </p>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
