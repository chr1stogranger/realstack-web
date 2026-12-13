/* Hum, the hummingbird in the hero (added 2026-12-08, this flight 2026-12-09).
   Plain DOM + one canvas, no library. startHum() finds its marks inside the
   stage by data attribute (see Hum.jsx) and flies Hum once: from his perch
   left of "The full" he lifts off and hovers for two seconds, bobbing,
   while "in your pocket." takes its color (time to read the headline).
   Then "Keep", "your", "pipeline" light up one beat at a time, he drops to
   that line and shoots across it left to right, and each letter of
   "humming." appears as his tail clears it. Then he climbs the right side
   and comes back over the top to his perch.
   Each `data-hum-rx` element is switched on (`data-hum-on`) as he passes.
   Afterwards he follows the reader down the page: as each section heading
   scrolls into view he flies to a perch beside it (see spotFor / follow).
   A click on the page or a pointer over a main hero button brings him over. Everything is one-shot: the frame loop stops when he is perched and
   nothing is fading.

   Never leave content hidden: every exit path (missing mark, hidden tab,
   reduced motion, a throw) ends in revealAll(). */

const COL = [[59, 107, 245], [45, 212, 191], [124, 92, 240], [157, 184, 255]]
const eo = (u) => 1 - Math.pow(1 - u, 3)
const ss = (u) => u * u * (3 - 2 * u)
const lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t

/* Flight time: seconds = path length / SPEED, kept inside MIN..MAX. The
   pace inside that time is not even: see mkPace. */
const SPEED = 1000, T_MIN = 1.9, T_MAX = 3.0
/* Chris 2026-12-09: he lifts off at once, then hovers for two seconds,
   bobbing up and down twice, so there is time to read the headline before
   the fly-by. BEAT_MS is the gap between "Keep", "your", "pipeline" and
   the first letter of "humming.". */
const WAIT_MS = 80, LIFT_MS = 260, HOVER_MS = 2000, BOBS = 2, BEAT_MS = 380, LAND_MS = 420
/* How far down the screen a section heading must have come before he flies to it. */
const FOLLOW_LINE = 0.72
/* A hovering bird turns round on the spot; it never rolls over to do it. */
const pivot = (th, want) => (Math.cos(th) * Math.cos(want) < 0 ? Math.PI - th : th)

function seg(p0, p1, p2, p3, n, out) {
  const dd = (a, b) => Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)) || 0.001
  const t0 = 0, t1 = t0 + dd(p0, p1), t2 = t1 + dd(p1, p2), t3 = t2 + dd(p2, p3)
  const L = (a, b, ta, tb, t) => {
    const d = (tb - ta) || 0.001
    return { x: a.x * (tb - t) / d + b.x * (t - ta) / d, y: a.y * (tb - t) / d + b.y * (t - ta) / d }
  }
  for (let i = 0; i < n; i++) {
    const t = t1 + (t2 - t1) * i / n
    const A1 = L(p0, p1, t0, t1, t), A2 = L(p1, p2, t1, t2, t), A3 = L(p2, p3, t2, t3, t)
    out.push(L(L(A1, A2, t0, t2, t), L(A2, A3, t1, t3, t), t1, t2, t))
  }
}

/* A smooth curve through the points, with a lookup by distance travelled. */
export function mkPath(P) {
  const n = P.length
  const a = [{ x: 2 * P[0].x - P[1].x, y: 2 * P[0].y - P[1].y }, ...P, { x: 2 * P[n - 1].x - P[n - 2].x, y: 2 * P[n - 1].y - P[n - 2].y }]
  const S = []
  for (let i = 0; i < a.length - 3; i++) seg(a[i], a[i + 1], a[i + 2], a[i + 3], 28, S)
  S.push(P[n - 1])
  const D = [0]
  for (let j = 1; j < S.length; j++) D[j] = D[j - 1] + Math.hypot(S[j].x - S[j - 1].x, S[j].y - S[j - 1].y)
  const Lt = D[D.length - 1]
  return {
    L: Lt,
    at(d) {
      d = Math.max(0, Math.min(Lt, d))
      let lo = 0, hi = D.length - 1
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (D[m] <= d) lo = m; else hi = m }
      const f = (d - D[lo]) / ((D[hi] - D[lo]) || 1)
      return { x: S[lo].x + (S[hi].x - S[lo].x) * f, y: S[lo].y + (S[hi].y - S[lo].y) * f }
    },
    /* Distance along the path of its closest point to (x, y). */
    near(x, y) {
      let best = 0, bd = Infinity
      for (let j = 0; j < S.length; j++) { const q = Math.hypot(S[j].x - x, S[j].y - y); if (q < bd) { bd = q; best = D[j] } }
      return best
    },
  }
}

export function flightSeconds(length) {
  return Math.max(T_MIN, Math.min(T_MAX, length / SPEED))
}

/* How far along the path he is at each moment of the flight (0..1 in, a
   distance out). He gathers speed in the drop, is at full speed from dA to
   dB (the shot across the line with "humming." on it), cruises home at an
   easy pace and slows into the landing. */
export function mkPace(L, dA, dB) {
  const N = 260, ts = [0]
  const a = Math.max(1, Math.min(dA, L)), b = Math.max(a, Math.min(dB, L))
  const mult = (d) => {
    if (d < a) return 0.7 + 0.85 * ss(d / a)
    if (d <= b) return 1.55
    const r = (d - b) / Math.max(1, L - b)
    if (r < 0.3) return 1.55 - 0.55 * ss(r / 0.3)
    if (r < 0.78) return 1
    return 1 - 0.5 * ss((r - 0.78) / 0.22)
  }
  for (let i = 1; i <= N; i++) ts[i] = ts[i - 1] + 1 / mult(L * (i - 0.5) / N)
  const tot = ts[N]
  return (v) => {
    const t = Math.max(0, Math.min(1, v)) * tot
    let lo = 0, hi = N
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m; else hi = m }
    return L * (lo + (t - ts[lo]) / ((ts[hi] - ts[lo]) || 1)) / N
  }
}

export function startHum(stage, live, roam) {
  if (!stage) return () => {}
  const q = (s) => stage.querySelector(s)
  const all = (s) => Array.from(stage.querySelectorAll(s))
  const revealAll = () => all('[data-hum-rx],[data-hum-all]').forEach((el) => el.setAttribute('data-hum-on', ''))

  const hum = q('.hum-bird'), fx = q('.hum-fx'), perch = q('.hum-perch')
  const M = { label: q('[data-hum="label"]'), top: q('[data-hum="top"]'), stack: q('[data-hum="stack"]'), grad: q('[data-hum="grad"]'), word: q('[data-hum="word"]') }
  const poses = { perch: q('.hum-p-perch'), hover: q('.hum-p-hover'), dart: q('.hum-p-dart') }
  const ctx = fx && fx.getContext && fx.getContext('2d')
  if (!hum || !perch || !ctx || Object.values(M).some((m) => !m) || Object.values(poses).some((p) => !p)) {
    revealAll()
    return () => {}
  }
  /* "pocket.": the last word of the gradient text, the right end of the headline. */
  const gws = M.grad.querySelectorAll('.hum-gw')
  const lastWord = gws.length ? gws[gws.length - 1] : M.grad

  let dead = false, raf = 0, started = false
  const timers = []
  const later = (fn, ms) => { const id = setTimeout(() => { if (!dead) fn() }, ms); timers.push(id); return id }

  let W = 110, s = W / 320, dpr = 1, home = { x: 0, y: 0, th: 0, face: 1 }, R = [], spots = [], cur = 0, away = false
  const rect = (el) => {
    const r = el.getBoundingClientRect(), h = stage.getBoundingClientRect()
    return { l: r.left - h.left, t: r.top - h.top, r: r.right - h.left, b: r.bottom - h.top, w: r.width, h: r.height, cx: r.left - h.left + r.width / 2, cy: r.top - h.top + r.height / 2 }
  }

  /* The first or last line of an element's text (a centered heading's box is
     the whole column; he sits beside the words). */
  function lineBox(el, last) {
    const rg = document.createRange(); rg.selectNodeContents(el)
    const rs = Array.from(rg.getClientRects()).filter((r) => r.width > 1 && r.height > 1)
    if (!rs.length) return null
    const key = last ? Math.max(...rs.map((r) => r.bottom)) : Math.min(...rs.map((r) => r.top))
    const ln = rs.filter((r) => Math.abs((last ? r.bottom : r.top) - key) < r.height * 0.5)
    const h = stage.getBoundingClientRect()
    const l = Math.min(...ln.map((r) => r.left)), r = Math.max(...ln.map((r) => r.right)), t = Math.min(...ln.map((r) => r.top)), b = Math.max(...ln.map((r) => r.bottom))
    return { l: l - h.left, r: r - h.left, t: t - h.top, b: b - h.top, h: b - t }
  }
  /* A perch beside a section heading: left of its first line facing the
     words, else right of its last line, else beside the small label above
     it; none when there is no clear room (he then stays where he was). */
  function spotFor(el) {
    const SW = stage.clientWidth, a = lineBox(el), z = lineBox(el, true)
    if (!a || !z) return null
    const sec = el.closest('section'), LAB = '.section-label, .label'
    const lab = (el.parentElement && el.parentElement.querySelector(LAB)) || (sec && sec.querySelector(LAB))
    /* Only a label that comes before the heading (4 = "el follows lab"). */
    const lb = lab && (lab.compareDocumentPosition(el) & 4) ? lineBox(lab) : null
    /* Every line of the heading, and its label: he must not sit on any of them. */
    const h = stage.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(el)
    const words = Array.from(rg.getClientRects()).filter((r) => r.width > 1 && r.height > 1)
      .map((r) => ({ l: r.left - h.left, r: r.right - h.left, t: r.top - h.top, b: r.bottom - h.top }))
    if (lb) words.push(lb)
    /* His body, beak to tail and crown to tail tip, in the bird's own 320 units. */
    const fits = (x, y, face) => {
      const l = x - (face > 0 ? 66 : 153) * s, r = x + (face > 0 ? 153 : 66) * s, t = y - 92 * s, b = y + 104 * s
      return l >= 8 && r <= SW - 8 && !words.some((w) => l < w.r - 2 && r > w.l + 2 && t < w.b - 3 && b > w.t + 3)
    }
    const tries = [
      [a.l - 14 - 153 * s, a.t + a.h * 0.8 - 87 * s, 1],
      [z.r + 14 + 153 * s, z.t + z.h * 0.8 - 87 * s, -1],
    ]
    if (lb) tries.push([lb.l - 10 - 153 * s, lb.b + 2 - 87 * s, 1], [lb.r + 10 + 153 * s, lb.b + 2 - 87 * s, -1])
    for (const [x, y, face] of tries) if (fits(x, y, face)) return { x, y, th: face > 0 ? 0 : Math.PI, face, el }
    return null
  }
  function placePerch() {
    perch.style.left = (home.x - (home.face > 0 ? 58 : 50) * s) + 'px'; perch.style.top = (home.y + 87 * s) + 'px'; perch.style.width = (108 * s) + 'px'
    perch.style.opacity = '1'
  }

  function layout() {
    W = Math.max(84, Math.min(120, window.innerWidth * 0.09)); s = W / 320
    hum.style.width = W + 'px'; hum.style.height = (W * 270 / 320) + 'px'
    hum.style.transformOrigin = (150 * s) + 'px ' + (122 * s) + 'px'
    /* Left of "The full" when there is room; on a phone, top left, above
       the overline. Facing right, his beak reaches 153 to the right of his
       middle and his tail 66 to the left (in the bird's own 320 units). */
    const SW = stage.clientWidth
    let tp = rect(M.top)
    const top = tp.l - 14 - 219 * s < 8
    if (top) stage.setAttribute('data-hum-top', ''); else stage.removeAttribute('data-hum-top')
    let hx, hy
    if (top) { const lb = rect(M.label); hx = 22 + 66 * s; hy = lb.t - 18 - 87 * s }
    else { tp = rect(M.top); hx = tp.l - 14 - 153 * s; hy = tp.t + tp.h * 0.8 - 87 * s }
    /* Spot 0 is the hero perch (facing right, toward the words); the rest
       are beside the section headings, top to bottom. */
    spots = [{ x: hx, y: hy, th: 0, face: 1, el: null }]
    if (roam) {
      all('section:not(.hero) h2').forEach((el) => { const sp = spotFor(el); if (sp) spots.push(sp) })
      spots.sort((a, b) => (a.el ? a.y : -1e9) - (b.el ? b.y : -1e9))
    }
    if (cur >= spots.length) cur = 0
    home = spots[cur]
    if (!away) placePerch()
    /* The trail canvas is fixed to the screen, not the page: the page is far too tall for one canvas. */
    dpr = Math.min(2, window.devicePixelRatio || 1)
    fx.width = Math.round(window.innerWidth * dpr); fx.height = Math.round(window.innerHeight * dpr)
    R = all('[data-hum-rx]').map((el) => {
      const r = rect(el), wake = el.hasAttribute('data-hum-wake')
      return { el, cx: r.cx, cy: r.cy, hw: wake ? r.w / 2 : Math.max(26, r.w / 2), ry: +(el.getAttribute('data-hum-rx') || 115), wake, cue: el.getAttribute('data-hum-cue'), on: el.hasAttribute('data-hum-on') }
    })
  }

  /* Lift, drop down the left side, shoot across at yt (his body just above
     the letters of the line under the headline, so they show under him as
     they land), climb the right side and come home over the top. */
  let passA = 0, passB = 0, wakeFrom = 0, wordD = 0, liftY = 24, bobA = 11
  function buildPath() {
    const SW = stage.clientWidth, H = home
    const tp = rect(M.top), st = rect(M.stack), lb = rect(M.label), w = rect(M.word), pk = rect(lastWord)
    const Lx = Math.min(tp.l, st.l), Rx = Math.max(tp.r, pk.r), Tt = tp.t, yt = w.t - 6, midY = (Tt + yt) / 2
    let P, A, B
    /* On a phone he hovers just under the page header: a lower lift, a smaller bob. */
    const top = stage.hasAttribute('data-hum-top')
    liftY = top ? 18 : 24; bobA = top ? 7 : 11
    if (top) {
      A = { x: 48, y: yt - 10 }; B = { x: w.r + 34, y: yt }
      P = [
        { x: H.x + 6, y: H.y - liftY }, { x: 30, y: Tt + 10 }, { x: 30, y: midY + 20 }, A,
        { x: w.l - 8, y: yt }, B, { x: SW - 26, y: midY + 24 }, { x: SW - 28, y: lb.t + 6 },
        { x: SW * 0.6, y: H.y - 16 }, { x: H.x + 70, y: H.y - 26 }, { x: H.x + 14, y: H.y - 20 },
      ]
    } else {
      const yTop = Math.max(lb.t - 26, 96), mx = (Lx + Rx) / 2, dropX = Math.min(H.x, Lx - 34)
      A = { x: Math.min(dropX + 100, w.l - 70), y: yt }; B = { x: Rx + 30, y: yt - 4 }
      P = [
        { x: H.x + 6, y: H.y - liftY }, { x: dropX, y: midY }, { x: dropX + 30, y: yt - 20 }, A,
        { x: w.l - 10, y: yt }, { x: w.r + 50, y: yt }, B,
        { x: Rx + 104, y: midY + 6 }, { x: Rx + 60, y: Tt - 6 }, { x: mx + (Rx - mx) * 0.4, y: yTop }, { x: mx - (mx - Lx) * 0.35, y: yTop + 6 },
      ]
      /* Room to his left: swing round behind the perch and land facing the words.
         No room: come straight in and turn round on the spot. */
      if (H.x - 124 >= 30) P.push({ x: H.x + 40, y: H.y - 74 }, { x: H.x - 66, y: H.y - 62 }, { x: H.x - 106, y: H.y - 8 }, { x: H.x - 62, y: H.y + 16 }, { x: H.x - 8, y: H.y - 10 })
      else P.push({ x: H.x + 96, y: H.y - 66 }, { x: H.x + 14, y: H.y - 20 })
    }
    const cl = (c) => ({ x: Math.max(30, Math.min(SW - 30, c.x)), y: c.y })
    const p = mkPath(P.map(cl))
    passA = p.near(cl(A).x, A.y); passB = Math.max(passA, p.near(cl(B).x, B.y))
    wordD = p.near(w.l - 8, yt); wakeFrom = Math.max(0, wordD - 80)
    return p
  }

  let pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, theta = home.th, pose = '', mode = 'idle', t0 = 0, T = 3, path = null, pace = null
  let from = null, target = null, holdUntil = 0, face = home.face, lastT = 0, emitAcc = 0, lastPos = null, lastD = 0
  let trail = [], parts = [], cues = [], c0 = 0

  function setPose(p) {
    if (p === pose) return
    pose = p
    for (const k in poses) poses[k].style.display = k === p ? '' : 'none'
    hum.classList.toggle('hum-moving', p !== 'perch')
  }
  function place(x, y, th) {
    let dir = 1, a = th
    if (Math.cos(th) < 0) { dir = -1; a = th - Math.PI }
    a = Math.atan2(Math.sin(a), Math.cos(a))
    hum.style.transform = 'translate(' + (x - 150 * s) + 'px,' + (y - 122 * s) + 'px) rotate(' + a + 'rad) scaleX(' + dir + ')'
    hum.style.opacity = '1'
  }

  function burst(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 190
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0, max: 0.7 + Math.random() * 0.6, size: 3 + Math.random() * 6, c: COL[(Math.random() * COL.length) | 0], rot: Math.random() * 3 })
    }
  }
  function activate(o, quiet) {
    if (o.on) return
    o.on = true
    o.el.setAttribute('data-hum-on', '')
    /* Once it has sprung in, hand the element back to its own hover styles. */
    later(() => o.el.setAttribute('data-hum-done', ''), 900)
    if (!quiet && o.el.hasAttribute('data-hum-burst')) burst(o.cx, o.cy, 14)
    /* A `data-hum-all` parent is on once every piece inside it is on
       (the word "humming.": its underline and sparkles wait for the last letter). */
    const g = o.el.parentElement && o.el.parentElement.closest('[data-hum-all]')
    if (g && !g.hasAttribute('data-hum-on') && !g.querySelector('[data-hum-rx]:not([data-hum-on])')) {
      g.setAttribute('data-hum-on', '')
      if (!quiet && g.hasAttribute('data-hum-burst')) { const r = rect(g); burst(r.cx, r.cy, 16) }
    }
  }
  /* Most things switch on as his beak reaches them. A `data-hum-wake` one
     (a letter of "humming.") waits for the left-to-right pass and switches
     on once his tail is past its left edge, so it appears behind him; that
     test has no upper limit, so a turn right after the word cannot skip one. */
  function probe(nx, ny, tx, ty, d) {
    for (let i = 0; i < R.length; i++) {
      const o = R[i]
      if (o.on) continue
      if (o.cue === 'lift') continue
      if (o.wake) { if (d >= wakeFrom && tx > o.cx - o.hw && Math.abs(ty - o.cy) < o.ry) activate(o) }
      else if (Math.abs(nx - o.cx) < o.hw && Math.abs(ny - o.cy) < o.ry) activate(o)
    }
  }
  const allOn = (quiet) => R.forEach((o) => activate(o, quiet))

  /* Things that switch on by the clock, not by where he is (ms after
     lift-off): the letters of "in your pocket." sweep in while he hovers,
     and "Keep", "your", "pipeline" land one beat apart, the last of them a
     beat before he reaches "humming.". */
  function buildCues() {
    let lo = 0, hi = 1
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (pace(m) < wordD) lo = m; else hi = m }
    const atWord = LIFT_MS + HOVER_MS + hi * T * 1000
    const lifts = R.filter((o) => o.cue === 'lift'), beats = R.filter((o) => o.cue === 'beat')
    cues = lifts.map((o, i) => ({ at: 160 + i * 45, el: o.el }))
      .concat(beats.map((o, i) => ({ at: Math.max(LIFT_MS + 700, atWord - (beats.length - i) * BEAT_MS), el: o.el })))
      .sort((a, b) => a.at - b.at)
  }
  function runCues(now) {
    while (cues.length && c0 && now - c0 >= cues[0].at) {
      const el = cues.shift().el, o = R.find((r) => r.el === el)
      if (o) activate(o)
    }
  }

  function star(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, -r)
    ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r)
    ctx.fill(); ctx.restore()
  }
  function drawFx(now, dt) {
    const sh = stage.getBoundingClientRect()
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, fx.width, fx.height)
    ctx.setTransform(dpr, 0, 0, dpr, sh.left * dpr, sh.top * dpr)
    const life = 0.75
    while (trail.length && now - trail[0].t > life * 1000) trail.shift()
    ctx.lineCap = 'round'
    for (let k = -1; k <= 1; k++) {
      const c = COL[k + 1]
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i], age = (now - b.t) / 1000, f = 1 - age / life
        if (f <= 0) continue
        const off = k * (3 + 5 * f) * (W / 120) + Math.sin(age * 16 + k) * 2.5
        ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (f * f * 0.75) + ')'; ctx.lineWidth = Math.max(0.6, f * W * 0.045)
        ctx.beginPath(); ctx.moveTo(a.x + a.nx * off, a.y + a.ny * off); ctx.lineTo(b.x + b.nx * off, b.y + b.ny * off); ctx.stroke()
      }
    }
    for (let j = parts.length - 1; j >= 0; j--) {
      const p = parts[j]; p.life += dt
      if (p.life > p.max) { parts.splice(j, 1); continue }
      p.vy += 120 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 3
      const g = 1 - p.life / p.max
      ctx.fillStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + g + ')'; star(p.x, p.y, p.size * (0.5 + g * 0.7), p.rot)
    }
  }
  function leave(now, th) {
    trail.push({ x: pos.x - Math.cos(th) * W * 0.3, y: pos.y - Math.sin(th) * W * 0.3, nx: -Math.sin(th), ny: Math.cos(th), t: now })
    if (lastPos) {
      emitAcc += Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y)
      if (emitAcc > 34) {
        emitAcc = 0
        parts.push({ x: pos.x - Math.cos(th) * W * 0.35, y: pos.y - Math.sin(th) * W * 0.35, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.3) * 60, life: 0, max: 0.5 + Math.random() * 0.5, size: 2 + Math.random() * 4, c: COL[(Math.random() * COL.length) | 0], rot: Math.random() * 3 })
      }
    }
    lastPos = { x: pos.x, y: pos.y }
  }

  function frame(now) {
    raf = 0
    if (dead) return
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now
    let bob = 0
    runCues(now)
    if (mode === 'wait') { if (now - t0 > WAIT_MS) { mode = 'lift'; t0 = now; c0 = now; setPose('hover') } }
    else if (mode === 'lift') {
      const u = Math.min(1, (now - t0) / LIFT_MS), e = eo(u)
      pos.x = home.x + 6 * e; pos.y = home.y - liftY * e; bob = Math.sin(now / 85) * 1.5
      if (u >= 1) { mode = 'hum'; t0 = now }
    }
    else if (mode === 'hum') {
      /* Up first, BOBS full bobs, and level again as he leaves. */
      const u = Math.min(1, (now - t0) / HOVER_MS)
      bob = -Math.sin(u * BOBS * Math.PI * 2) * bobA + Math.sin(now / 85) * 1.5
      if (u >= 1) {
        const a = path.at(0), b = path.at(14)
        mode = 'fly'; t0 = now; setPose('dart'); theta = Math.atan2(b.y - a.y, b.x - a.x)
      }
    }
    else if (mode === 'fly') {
      const v = (now - t0) / (T * 1000)
      if (v >= 1) { layout(); mode = 'land'; t0 = now; from = { x: pos.x, y: pos.y }; setPose('hover'); theta = pivot(theta, home.th) }
      else {
        const d = pace(v), p = path.at(d), a = path.at(d + 10), b = path.at(d - 10)
        /* On a slow frame he covers a lot of path: lay the ribbon along the
           curve he flew, not straight across the corner he cut. */
        for (let td = lastD + 22; td < d - 12; td += 22) {
          const m = path.at(td), m1 = path.at(td + 8), m0 = path.at(td - 8), mt = Math.atan2(m1.y - m0.y, m1.x - m0.x)
          trail.push({ x: m.x - Math.cos(mt) * W * 0.3, y: m.y - Math.sin(mt) * W * 0.3, nx: -Math.sin(mt), ny: Math.cos(mt), t: now - dt * 1000 * (d - td) / Math.max(1, d - lastD) })
        }
        pos.x = p.x; pos.y = p.y; theta = lerpA(theta, Math.atan2(a.y - b.y, a.x - b.x), Math.min(1, dt * 23))
        leave(now, theta)
        /* Step along the path so a slow frame never skips a letter. */
        const cs = Math.cos(theta) * W * 0.3, sn = Math.sin(theta) * W * 0.3
        let sd = lastD
        while (sd < d) { sd = Math.min(d, sd + 6); const sq = path.at(sd); probe(sq.x + cs, sq.y + sn, sq.x - cs, sq.y - sn, sd) }
        lastD = d
      }
    }
    else if (mode === 'land') {
      const u = Math.min(1, (now - t0) / LAND_MS), e = eo(u)
      pos.x = from.x + (home.x - from.x) * e; pos.y = from.y + (home.y - from.y) * e
      theta = lerpA(theta, home.th, Math.min(1, dt * 14)); bob = Math.sin(now / 85) * 2 * (1 - u)
      if (u >= 1) { pos.x = home.x; pos.y = home.y; theta = home.th; face = home.face; setPose('perch'); mode = 'idle'; allOn(false); follow() }
    }
    else if (mode === 'free') {
      const tg = target || home, dx = tg.x - pos.x, dy = tg.y - pos.y, dist = Math.hypot(dx, dy)
      vel.x += (dx * 58 - vel.x * 13) * dt; vel.y += (dy * 58 - vel.y * 13) * dt
      pos.x += vel.x * dt; pos.y += vel.y * dt
      const sp = Math.hypot(vel.x, vel.y)
      if (sp > 300 || (pose === 'dart' && sp > 150)) {
        setPose('dart'); theta = lerpA(theta, Math.atan2(vel.y, vel.x), Math.min(1, dt * 18)); face = Math.cos(theta) < 0 ? -1 : 1; leave(now, theta)
      } else {
        setPose('hover')
        const want = !target ? home.th : (target.th != null ? target.th : (face < 0 ? Math.PI : 0))
        theta = lerpA(pivot(theta, want), want, Math.min(1, dt * 12)); bob = Math.sin(now / 85) * 2.5
        if (target && target.hold && dist < 6) { if (!holdUntil) holdUntil = now + target.hold; else if (now > holdUntil) { target = null; holdUntil = 0 } }
        if (!target && dist < 1.5 && sp < 12) { pos.x = home.x; pos.y = home.y; vel.x = vel.y = 0; theta = home.th; face = home.face; bob = 0; setPose('perch'); mode = 'idle'; away = false; placePerch() }
      }
    }
    place(pos.x, pos.y + bob, theta)
    drawFx(now, dt)
    if (mode !== 'idle' || trail.length || parts.length) raf = requestAnimationFrame(frame)
  }
  const kick = () => { if (!raf && !dead) { lastT = performance.now(); raf = requestAnimationFrame(frame) } }

  function sit() {
    layout()
    pos = { x: home.x, y: home.y }; vel = { x: 0, y: 0 }; theta = home.th; face = home.face
    setPose('perch'); place(pos.x, pos.y, home.th)
  }

  /* Following the reader: his home is the lowest heading that has come
     FOLLOW_LINE of the way up the screen (the hero perch until one has).
     When that changes he flies there; the spring in 'free' mode does the
     flying, since with no target it heads for home. */
  function follow() {
    if (!roam || dead || !started || (mode !== 'idle' && mode !== 'free')) return
    const top = stage.getBoundingClientRect().top, line = window.innerHeight * FOLLOW_LINE
    let k = 0
    for (let i = 1; i < spots.length; i++) if (spots[i].y + top < line) k = i
    /* At the very bottom of the page the last heading may never get that high. */
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      for (let i = k + 1; i < spots.length; i++) if (spots[i].y + top < window.innerHeight - 40) k = i
    }
    /* On a tall screen the next heading is past the line while he is still
       in plain view: he does not leave a perch for one further down until
       his own has reached the page header. */
    if (k > cur && home.y + top - 122 * s > 64) k = cur
    /* Back at the very top of the page he is home in the hero, however tall the screen. */
    if (window.scrollY <= 4) k = 0
    if (k !== cur) {
      cur = k; home = spots[cur]; away = true; perch.style.opacity = '0'
      if (mode === 'idle') { mode = 'free'; target = null; holdUntil = 0 }
      kick()
    } else if (mode === 'idle' && home.el) {
      /* A heading that moved under him (a pinned section, late layout): stay on it. */
      const sp = spotFor(home.el)
      if (sp && (Math.abs(sp.x - home.x) > 0.5 || Math.abs(sp.y - home.y) > 0.5)) {
        spots[cur] = home = sp; pos.x = sp.x; pos.y = sp.y; theta = sp.th; face = sp.face
        place(pos.x, pos.y, theta); placePerch()
      }
    }
  }
  let sc = 0
  const onScroll = () => { if (!sc) sc = requestAnimationFrame(() => { sc = 0; if (!dead) follow() }) }

  function go(t) {
    if (mode !== 'idle' && mode !== 'free') return
    target = t; holdUntil = 0; mode = 'free'; kick()
  }
  const ctas = all('[data-hum-cta]')
  const onEnter = (ev) => {
    const r = rect(ev.currentTarget), left = r.cx < stage.clientWidth / 2
    go(left ? { x: r.l + 26 - 149 * s, y: r.t - 2, th: 0.3 } : { x: r.r - 26 + 149 * s, y: r.t - 2, th: Math.PI - 0.3 })
  }
  const onLeave = () => { if (mode === 'free') { target = null; holdUntil = 0 } }
  const onClick = (ev) => {
    // Real controls keep their click. That includes the SVG product cores in the
    // feature map, which are <g role="button">, not <button>.
    if (ev.target.closest && ev.target.closest('a,button,input,select,textarea,video,label,[role="button"],[role="tab"],summary')) return
    if (mode !== 'idle' && mode !== 'free') return
    const h = stage.getBoundingClientRect(), x = ev.clientX - h.left, y = ev.clientY - h.top, right = x >= pos.x
    go(right ? { x: x - 142 * s, y: y + 46 * s, th: 0, hold: 1400 } : { x: x + 142 * s, y: y + 46 * s, th: Math.PI, hold: 1400 })
    burst(x, y, 8); kick()
  }
  let rz = 0, ro = null
  const onResize = () => {
    clearTimeout(rz)
    rz = setTimeout(() => { if (dead || !started) return; if (mode === 'idle') sit(); else layout(); follow() }, 140)
  }

  function boot() {
    if (dead || started) return
    started = true
    try {
      if (roam) {
        ctas.forEach((b) => { b.addEventListener('pointerenter', onEnter); b.addEventListener('pointerleave', onLeave) })
        stage.addEventListener('click', onClick)
        window.addEventListener('scroll', onScroll, { passive: true })
        if (window.ResizeObserver) { ro = new ResizeObserver(onResize); ro.observe(stage) }
      }
      if (!live) { revealAll(); sit(); mode = 'idle'; follow(); return }
      layout()
      all('[data-hum-all]').forEach((el) => el.removeAttribute('data-hum-on'))
      R.forEach((o) => { o.on = false; o.el.removeAttribute('data-hum-on'); o.el.removeAttribute('data-hum-done') })
      path = buildPath(); T = flightSeconds(path.L); pace = mkPace(path.L, passA, passB); lastD = 0; buildCues(); c0 = 0
      pos = { x: home.x, y: home.y }; theta = home.th; setPose('perch'); place(pos.x, pos.y, home.th)
      mode = 'wait'; t0 = performance.now()
      /* A hidden tab gets no frames: show the page anyway. */
      later(() => allOn(true), (T + 2.5) * 1000 + LIFT_MS + HOVER_MS)
      kick()
    } catch (e) {
      revealAll()
    }
  }

  window.addEventListener('resize', onResize)
  /* Measure after the webfont is in, but never wait long for it. */
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(boot, boot); later(boot, 450) } else boot()

  return () => {
    dead = true
    if (raf) cancelAnimationFrame(raf)
    timers.forEach(clearTimeout); clearTimeout(rz)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', onScroll)
    if (sc) cancelAnimationFrame(sc)
    if (ro) ro.disconnect()
    stage.removeEventListener('click', onClick)
    ctas.forEach((b) => { b.removeEventListener('pointerenter', onEnter); b.removeEventListener('pointerleave', onLeave) })
  }
}
