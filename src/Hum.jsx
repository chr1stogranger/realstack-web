import { useEffect, useRef, useState } from 'react'
import './Hum.css'
import { startHum } from './humFlight.js'

/* Hum, the hummingbird (added 2026-12-08; follows the page since 2026-12-09).
   <HumStage> wraps the whole home page and draws the bird, his perch and
   the trail canvas over it. He opens in the hero, then flies to a perch
   beside each section heading (every `section h2`) as it scrolls in. The flight itself is in humFlight.js; it finds what to
   fly past by data attribute:
     data-hum="label|top|stack|grad|word"   places the path is built from
     data-hum-rx="<px>"    switched on when Hum passes within that many px
     data-hum-wake         switched on by his tail, not his beak (appears behind him)
     data-hum-cue="lift|beat"  switched on by the clock: "lift" ones sweep in as
                           he lifts off, "beat" ones one beat apart before the fly-by
     data-hum-all          switched on once every data-hum-rx inside it is on
     data-hum-rb           starts hidden, springs in when switched on
     data-hum-burst        throws sparkles when switched on
     data-hum-cta          Hum flies over when the pointer is on it
   With reduced motion, or when the page opens already scrolled, nothing is
   hidden and Hum just sits on his perch. */

/* The headline gradient (App.css `.hero .gradient`), one flat color per
   letter, so each letter can light up by itself as Hum passes. */
const STOPS = [[0, [43, 79, 206]], [0.35, [59, 107, 245]], [0.65, [31, 162, 214]], [1, [15, 179, 158]]]
export function gradAt(t) {
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0]) {
      const [t0, a] = STOPS[i - 1], [t1, b] = STOPS[i], u = (t - t0) / (t1 - t0)
      return 'rgb(' + a.map((v, k) => Math.round(v + (b[k] - v) * u)).join(',') + ')'
    }
  }
  return 'rgb(15,179,158)'
}

/* The letters on screen are the real text (so the line selects, copies and
   reads to a crawler once), but one span per letter is read out letter by
   letter by some screen readers. So the letters are aria-hidden and a
   `.hum-sr` span says the whole line from CSS (`content: attr(data-text)`),
   which a screen reader reads and a copy never picks up. */
export function HumLetters({ text }) {
  const words = text.split(' ')
  const total = text.replace(/ /g, '').length
  const starts = words.map((_, i) => words.slice(0, i).join('').length)
  return (
    <>
      <span className="hum-sr" data-text={text}></span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="hum-gw">
              {w.split('').map((ch, ci) => (
                <span key={ci} className="hum-gl" data-hum-rx="340" data-hum-cue="lift" style={{ '--c': gradAt(total > 1 ? (starts[wi] + ci) / (total - 1) : 0) }}>{ch}</span>
              ))}
            </span>
            {wi < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </>
  )
}

/* "Keep your pipeline": whole words, so they are ordinary page text. Each
   lights up on its own beat just before Hum flies by. */
export function HumBeats({ text }) {
  const words = text.split(' ')
  return words.map((w, i) => (
    <span key={i}><span className="hum-kw" data-hum-rx="60" data-hum-cue="beat">{w}</span>{' '}</span>
  ))
}

export function HumWord({ text = 'humming.' }) {
  return (
    <span className="hum-word" data-hum="word" data-hum-all="" data-hum-burst="">
      <span className="hum-sr" data-text={text}></span>
      <span aria-hidden="true">
        {text.split('').map((ch, i) => <span key={i} className="hum-hl" data-hum-rx="110" data-hum-wake="">{ch}</span>)}
      </span>
      <span className="hum-u" aria-hidden="true"></span>
    </span>
  )
}

/* All three poses share one 320 x 270 box and face right (the flight mirrors
   him when he heads left; he perches facing right, toward the words). Literal character
   colors (the Grange blues, violet and aqua at the throat), like the agent
   robots in Ops. */
const BIRD = `
<g class="hum-p-perch" transform="translate(-24 -69) scale(1.74)">
<polygon points="84,140 104,150 86,186" fill="#2A4FC4"/><polygon points="84,140 86,186 72,180" fill="#1E3A9E"/>
<polygon points="112,70 78,100 100,110" fill="#3B6BF5"/><polygon points="78,100 84,140 100,110" fill="#3454D1"/>
<polygon points="100,110 84,140 104,150" fill="#6C8FF8"/><polygon points="100,110 104,150 128,120" fill="#8AA8FB"/>
<polygon class="hum-ir1" points="112,70 126,84 128,120" fill="#7C5CF0"/><polygon class="hum-ir2" points="112,70 128,120 100,110" fill="#2DD4BF"/>
<polygon points="106,82 74,104 92,128" fill="#6C8FF8"/><polygon points="74,104 62,150 92,128" fill="#4F7BF7"/>
<polygon points="104,68 108,44 124,60" fill="#3B6BF5"/><polygon points="108,44 132,46 124,60" fill="#8AA8FB"/>
<polygon points="132,46 142,60 124,60" fill="#6C8FF8"/><polygon points="104,68 124,60 142,60 142,68 126,84 112,72" fill="#2A4FC4"/>
<polygon points="142,59 188,54 142,63.5" fill="#0E1A3A"/><polygon points="142,63.5 188,54 142,68" fill="#24345F"/>
<circle cx="130" cy="55" r="3" fill="#0E1A3A"/><circle cx="131" cy="54" r="1" fill="#fff"/>
</g>
<g class="hum-p-hover" style="display:none">
<g class="hum-ghost" transform="rotate(26 165 100)"><polygon points="165,100 118,46 22,34 125,120" fill="#9DB8FF"/></g>
<g class="hum-ghost" transform="rotate(-24 165 100)"><polygon points="165,100 118,46 22,34 125,120" fill="#6C8FF8"/></g>
<g class="hum-wing">
<polygon points="162,96 150,8 125,14" fill="#1E3A9E"/><polygon points="162,96 125,14 100,30" fill="#2A4FC4"/>
<polygon points="162,96 100,30 112,66" fill="#3454D1"/><polygon points="162,96 112,66 135,100" fill="#2A4FC4"/>
</g>
<polygon points="122,122 112,150 62,200" fill="#1E3A9E"/><polygon points="112,150 62,200 84,212" fill="#3454D1"/><polygon points="112,150 136,157 84,212" fill="#2A4FC4"/>
<polygon points="170,92 160,118 122,122" fill="#3B6BF5"/><polygon points="160,118 112,150 122,122" fill="#3454D1"/>
<polygon points="160,118 186,130 150,160" fill="#8AA8FB"/><polygon points="160,118 150,160 112,150" fill="#6C8FF8"/>
<polygon class="hum-ir1" points="170,92 206,108 186,130" fill="#7C5CF0"/><polygon class="hum-ir2" points="170,92 186,130 160,118" fill="#2DD4BF"/>
<g class="hum-wing">
<polygon points="165,100 118,46 70,40" fill="#C7D6FF"/><polygon points="165,100 70,40 22,34" fill="#9DB8FF"/>
<polygon points="165,100 22,34 52,62" fill="#8AA8FB"/><polygon points="165,100 52,62 88,88" fill="#6C8FF8"/><polygon points="165,100 88,88 125,120" fill="#4F7BF7"/>
</g>
<polygon points="170,92 182,60 196,84" fill="#3B6BF5"/><polygon points="182,60 210,68 196,84" fill="#8AA8FB"/>
<polygon points="210,68 222,86 196,84" fill="#6C8FF8"/><polygon points="170,92 196,84 222,86" fill="#4F7BF7"/>
<polygon points="170,92 222,86 222,94 206,108" fill="#2A4FC4"/>
<polygon points="222,84 292,76 222,88.5" fill="#0E1A3A"/><polygon points="222,88.5 292,76 222,93" fill="#24345F"/>
<circle cx="205" cy="79" r="3.5" fill="#0E1A3A"/><circle cx="206" cy="78" r="1" fill="#fff"/>
</g>
<g class="hum-p-dart" style="display:none" transform="translate(0 -12)">
<polygon points="170,118 178,62 150,14" fill="#1E3A9E"/><polygon points="170,118 150,14 128,30" fill="#2A4FC4"/>
<polygon points="170,118 128,30 132,70" fill="#3454D1"/><polygon points="170,118 132,70 148,118" fill="#2A4FC4"/>
<polygon points="120,122 96,134 30,128" fill="#1E3A9E"/><polygon points="96,134 30,128 40,146" fill="#3454D1"/><polygon points="96,134 118,145 40,146" fill="#2A4FC4"/>
<polygon points="182,118 170,140 120,122" fill="#3B6BF5"/><polygon points="170,140 96,134 120,122" fill="#3454D1"/>
<polygon points="170,140 190,148 140,156" fill="#8AA8FB"/><polygon points="170,140 140,156 96,134" fill="#6C8FF8"/>
<polygon class="hum-ir1" points="182,118 214,134 190,148" fill="#7C5CF0"/><polygon class="hum-ir2" points="182,118 190,148 170,140" fill="#2DD4BF"/>
<polygon points="172,122 150,70 110,50" fill="#C7D6FF"/><polygon points="172,122 110,50 70,30" fill="#9DB8FF"/>
<polygon points="172,122 70,30 92,64" fill="#8AA8FB"/><polygon points="172,122 92,64 116,96" fill="#6C8FF8"/><polygon points="172,122 116,96 138,126" fill="#4F7BF7"/>
<polygon points="182,118 196,96 206,114" fill="#3B6BF5"/><polygon points="196,96 218,102 206,114" fill="#8AA8FB"/>
<polygon points="218,102 228,116 206,114" fill="#6C8FF8"/><polygon points="182,118 206,114 228,116" fill="#4F7BF7"/>
<polygon points="182,118 228,116 228,124 214,134" fill="#2A4FC4"/>
<polygon points="228,115 292,118 228,120" fill="#0E1A3A"/><polygon points="228,120 292,118 228,125" fill="#24345F"/>
<circle cx="214" cy="110" r="3.5" fill="#0E1A3A"/><circle cx="215" cy="109" r="1" fill="#fff"/>
</g>`

export function HumStage({ children }) {
  const ref = useRef(null)
  /* Decided once, before first paint, so nothing flashes and then hides. */
  const [live] = useState(() => {
    if (typeof window === 'undefined') return false
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return !calm && window.scrollY < 200
  })
  /* The opening flight needs the page at the top; following the reader
     down the page only needs motion to be allowed. */
  const [roam] = useState(() => typeof window !== 'undefined' && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches))
  useEffect(() => startHum(ref.current, live, roam), [live, roam])
  return (
    <div ref={ref} className={'hum-stage' + (live ? ' hum-live' : '')}>
      {children}
      <canvas className="hum-fx" aria-hidden="true"></canvas>
      <div className="hum-perch" aria-hidden="true"></div>
      <svg className="hum-bird" viewBox="0 0 320 270" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: BIRD }} />
    </div>
  )
}
