/* Hum, the hummingbird in the hero (added 2026-12-08, new flight 2026-12-09).
   Plain DOM + one canvas, no library. startHum() finds its marks inside the
   stage by data attribute (see Hum.jsx) and flies Hum once: from his perch
   right of "pocket." up over the headline, down its left side and then left
   to right along the line under it, where each letter of "humming." appears
   as his tail clears it. One counterclockwise loop, back onto the perch.
   Each `data-hum-rx` element is switched on (`data-hum-on`) as he passes.
   Afterwards a click on the hero or a pointer over a main button brings him
   over. Everything is one-shot: the frame loop stops when he is perched and
   nothing is fading.

   Never leave content hidden: every exit path (missing mark, hidden tab,
   reduced motion, a throw) ends in revealAll(). */

const COL = [[59, 107, 245], [45, 212, 191], [124, 92, 240], [157, 184, 255]]
const eo = (u) => 1 - Math.pow(1 - u, 3)
const ss = (u) => u * u * (3 - 2 * u)
const lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t

/* Flight time: seconds = path length / SPEED, kept inside MIN..MAX. The
   pace inside that time is not even: see mkPace. */
const SPEED = 1000, T_MIN = 1.9, T_MAX = 2.8
const LIFT_MS = 300, HUM_MS = 300, LAND_MS = 420
/* Perched, he faces left, toward the words. */
const HOME_TH = Math.PI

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
   distance out). He sweeps over the top at an easy pace, speeds up down the
   left side, is at full speed from dA to dB (the pass by "humming.") and
   slows into the landing. */
export function mkPace(L, dA, dB) {
  const N = 260, ts = [0]
  const a = Math.max(1, Math.min(dA, L)), b = Math.max(a, Math.min(dB, L))
  const mult = (d) => {
    if (d < a) return 0.6 + 0.95 * ss(d / a)
    if (d <= b) return 1.55
    return 1.55 - 1.1 * ss((d - b) / Math.max(1, L - b))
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

export function startHum(stage, live) {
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
  /* "pocket.": the last word of the gradient text, which he perches beside. */
  const gws = M.grad.querySelectorAll('.hum-gw')
  const lastWord = gws.length ? gws[gws.length - 1] : M.grad

  let dead = false, raf = 0, started = false
  const timers = []
  const later = (fn, ms) => { const id = setTimeout(() => { if (!dead) fn() }, ms); timers.push(id); return id }

  let W = 110, s = W / 320, dpr = 1, home = { x: 0, y: 0 }, R = []
  const rect = (el) => {
    const r = el.getBoundingClientRect(), h = stage.getBoundingClientRect()
    return { l: r.left - h.left, t: r.top - h.top, r: r.right - h.left, b: r.bottom - h.top, w: r.width, h: r.height, cx: r.left - h.left + r.width / 2, cy: r.top - h.top + r.height / 2 }
  }

  function layout() {
    W = Math.max(84, Math.min(120, window.innerWidth * 0.09)); s = W / 320
    hum.style.width = W + 'px'; hum.style.height = (W * 270 / 320) + 'px'
    hum.style.transformOrigin = (150 * s) + 'px ' + (122 * s) + 'px'
    /* Right of "pocket." when there is room; on a phone, top right, above
       the overline. Facing left, his beak reaches 153 to the left of his
       middle and his tail 66 to the right (in the bird's own 320 units). */
    const SW = stage.clientWidth
    let pk = rect(lastWord)
    /* Also when "pocket." has wrapped under "stack": beside it he would sit on the line above. */
    const top = pk.r + 14 + 219 * s + 8 > SW || pk.cy > rect(M.stack).b
    if (top) stage.setAttribute('data-hum-top', ''); else stage.removeAttribute('data-hum-top')
    let hx, hy
    if (top) { const lb = rect(M.label); hx = SW - 22 - 66 * s; hy = lb.t - 18 - 87 * s }
    else { pk = rect(lastWord); hx = pk.r + 14 + 153 * s; hy = pk.t + pk.h * 0.8 - 87 * s }
    home = { x: hx, y: hy }
    perch.style.left = (hx - 50 * s) + 'px'; perch.style.top = (hy + 87 * s) + 'px'; perch.style.width = (108 * s) + 'px'
    perch.style.opacity = '1'
    dpr = Math.min(2, window.devicePixelRatio || 1)
    fx.width = Math.round(SW * dpr); fx.height = Math.round(stage.clientHeight * dpr)
    R = all('[data-hum-rx]').map((el) => {
      const r = rect(el), wake = el.hasAttribute('data-hum-wake')
      return { el, cx: r.cx, cy: r.cy, hw: wake ? r.w / 2 : Math.max(26, r.w / 2), ry: +(el.getAttribute('data-hum-rx') || 115), wake, on: el.hasAttribute('data-hum-on') }
    })
  }

  /* One counterclockwise loop. yt is the height of the pass by "humming.":
     his body just above the letters, so they show under him as they land. */
  let passA = 0, passB = 0, wakeFrom = 0
  function buildPath() {
    const SW = stage.clientWidth, H = home
    const tp = rect(M.top), st = rect(M.stack), lb = rect(M.label), w = rect(M.word), pk = rect(lastWord)
    const Lx = Math.min(tp.l, st.l), Rx = Math.max(tp.r, pk.r), Tt = tp.t, yt = w.t - 6, midY = (Tt + yt) / 2
    let P
    if (stage.hasAttribute('data-hum-top')) {
      P = [
        { x: H.x - 8, y: H.y - 24 }, { x: SW * 0.5, y: H.y - 12 }, { x: 50, y: lb.t + 2 },
        { x: 30, y: midY }, { x: 46, y: yt - 10 }, { x: w.l - 8, y: yt }, { x: w.r + 34, y: yt },
        { x: SW - 26, y: midY + 30 }, { x: SW - 24, y: H.y + 120 }, { x: H.x + 6, y: H.y - 18 },
      ]
    } else {
      const yTop = Math.max(lb.t - 26, 96), mx = (Lx + Rx) / 2
      P = [
        { x: H.x - 8, y: H.y - 24 }, { x: H.x - 70, y: Tt - 4 }, { x: mx + (Rx - mx) * 0.4, y: yTop + 8 }, { x: mx - (mx - Lx) * 0.4, y: yTop },
        { x: Lx - 24, y: Tt + 4 }, { x: Lx - 92, y: midY }, { x: Lx - 36, y: yt - 16 },
        { x: Math.min(w.l - 60, Math.max(Lx + 40, w.l - 260)), y: yt }, { x: w.l - 10, y: yt }, { x: w.r + 50, y: yt },
        { x: H.x + 96, y: (yt + H.y) / 2 + 8 }, { x: H.x + 84, y: H.y - 44 }, { x: H.x + 8, y: H.y - 18 },
      ]
    }
    const p = mkPath(P.map((c) => ({ x: Math.max(30, Math.min(SW - 30, c.x)), y: c.y })))
    const dw = p.near(w.l - 8, yt)
    passA = Math.max(0, dw - 120); passB = p.near(w.r + 34, yt); wakeFrom = Math.max(0, dw - 80)
    return p
  }

  let pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, theta = HOME_TH, pose = '', mode = 'idle', t0 = 0, T = 3, path = null, pace = null
  let from = null, target = null, holdUntil = 0, face = -1, lastT = 0, emitAcc = 0, lastPos = null, lastD = 0
  let trail = [], parts = []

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
      if (o.wake) { if (d >= wakeFrom && tx > o.cx - o.hw && Math.abs(ty - o.cy) < o.ry) activate(o) }
      else if (Math.abs(nx - o.cx) < o.hw && Math.abs(ny - o.cy) < o.ry) activate(o)
    }
  }
  const allOn = (quiet) => R.forEach((o) => activate(o, quiet))

  function star(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, -r)
    ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r); ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r)
    ctx.fill(); ctx.restore()
  }
  function drawFx(now, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, fx.width, fx.height)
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
    if (mode === 'wait') { if (now - t0 > 200) { mode = 'lift'; t0 = now; setPose('hover') } }
    else if (mode === 'lift') {
      const u = Math.min(1, (now - t0) / LIFT_MS), e = eo(u)
      pos.x = home.x - 8 * e; pos.y = home.y - 24 * e; bob = Math.sin(now / 85) * 2
      if (u >= 1) { mode = 'hum'; t0 = now }
    }
    else if (mode === 'hum') {
      bob = Math.sin(now / 85) * 3
      if (now - t0 > HUM_MS) {
        const a = path.at(0), b = path.at(14)
        mode = 'fly'; t0 = now; setPose('dart'); theta = Math.atan2(b.y - a.y, b.x - a.x)
      }
    }
    else if (mode === 'fly') {
      const v = (now - t0) / (T * 1000)
      if (v >= 1) { layout(); mode = 'land'; t0 = now; from = { x: pos.x, y: pos.y }; setPose('hover') }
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
      theta = lerpA(theta, HOME_TH, Math.min(1, dt * 14)); bob = Math.sin(now / 85) * 2 * (1 - u)
      if (u >= 1) { pos.x = home.x; pos.y = home.y; theta = HOME_TH; face = -1; setPose('perch'); mode = 'idle'; allOn(false) }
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
        const want = !target ? HOME_TH : (target.th != null ? target.th : (face < 0 ? Math.PI : 0))
        theta = lerpA(theta, want, Math.min(1, dt * 12)); bob = Math.sin(now / 85) * 2.5
        if (target && target.hold && dist < 6) { if (!holdUntil) holdUntil = now + target.hold; else if (now > holdUntil) { target = null; holdUntil = 0 } }
        if (!target && dist < 1.5 && sp < 12) { pos.x = home.x; pos.y = home.y; vel.x = vel.y = 0; theta = HOME_TH; face = -1; bob = 0; setPose('perch'); mode = 'idle' }
      }
    }
    place(pos.x, pos.y + bob, theta)
    drawFx(now, dt)
    if (mode !== 'idle' || trail.length || parts.length) raf = requestAnimationFrame(frame)
  }
  const kick = () => { if (!raf && !dead) { lastT = performance.now(); raf = requestAnimationFrame(frame) } }

  function sit() {
    layout()
    pos = { x: home.x, y: home.y }; vel = { x: 0, y: 0 }; theta = HOME_TH; face = -1
    setPose('perch'); place(pos.x, pos.y, HOME_TH)
  }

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
    if (ev.target.closest && ev.target.closest('a,button,input,select,textarea,video,label')) return
    if (mode !== 'idle' && mode !== 'free') return
    const h = stage.getBoundingClientRect(), x = ev.clientX - h.left, y = ev.clientY - h.top, right = x >= pos.x
    go(right ? { x: x - 142 * s, y: y + 46 * s, th: 0, hold: 1400 } : { x: x + 142 * s, y: y + 46 * s, th: Math.PI, hold: 1400 })
    burst(x, y, 8); kick()
  }
  let rz = 0
  const onResize = () => {
    clearTimeout(rz)
    rz = setTimeout(() => { if (dead || !started) return; if (mode === 'idle') sit(); else layout() }, 140)
  }

  function boot() {
    if (dead || started) return
    started = true
    try {
      if (!live) { revealAll(); sit(); mode = 'idle'; return }
      layout()
      all('[data-hum-all]').forEach((el) => el.removeAttribute('data-hum-on'))
      R.forEach((o) => { o.on = false; o.el.removeAttribute('data-hum-on'); o.el.removeAttribute('data-hum-done') })
      path = buildPath(); T = flightSeconds(path.L); pace = mkPace(path.L, passA, passB); lastD = 0
      pos = { x: home.x, y: home.y }; theta = HOME_TH; setPose('perch'); place(pos.x, pos.y, HOME_TH)
      mode = 'wait'; t0 = performance.now()
      /* A hidden tab gets no frames: show the page anyway. */
      later(() => allOn(true), (T + 2.5) * 1000)
      ctas.forEach((b) => { b.addEventListener('pointerenter', onEnter); b.addEventListener('pointerleave', onLeave) })
      stage.addEventListener('click', onClick)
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
    stage.removeEventListener('click', onClick)
    ctas.forEach((b) => { b.removeEventListener('pointerenter', onEnter); b.removeEventListener('pointerleave', onLeave) })
  }
}
