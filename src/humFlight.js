/* Hum, the hummingbird in the hero (added 2026-12-08).
   Plain DOM + one canvas, no library. startHum() finds its marks inside the
   stage by data attribute (see Hum.jsx), flies Hum once along a path through
   the hero, and switches each `data-hum-rx` element on (`data-hum-on`) as he
   passes it. Afterwards he sits on his perch; a click on the hero or a
   pointer over a main button brings him over. Everything is one-shot: the
   frame loop stops when he is perched and nothing is fading.

   Never leave content hidden: every exit path (missing mark, hidden tab,
   reduced motion, a throw) ends in revealAll(). */

const COL = [[59, 107, 245], [45, 212, 191], [124, 92, 240], [157, 184, 255]]
const eo = (u) => 1 - Math.pow(1 - u, 3)
const lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t

/* Flight time: seconds = path length / SPEED, kept inside MIN..MAX.
   Chris 2026-12-08: halfway between the first prototype (1150, 3.4-5.4s)
   and the fast one (1950, 2.3-3.3s). */
const SPEED = 1450, T_MIN = 2.85, T_MAX = 4.35
const LIFT_MS = 300, HUM_MS = 300, LAND_MS = 420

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
  }
}

export function flightSeconds(length) {
  return Math.max(T_MIN, Math.min(T_MAX, length / SPEED))
}

export function startHum(stage, live) {
  if (!stage) return () => {}
  const q = (s) => stage.querySelector(s)
  const all = (s) => Array.from(stage.querySelectorAll(s))
  const revealAll = () => all('[data-hum-rx]').forEach((el) => el.setAttribute('data-hum-on', ''))

  const hum = q('.hum-bird'), fx = q('.hum-fx'), perch = q('.hum-perch')
  const M = { stack: q('[data-hum="stack"]'), grad: q('[data-hum="grad"]'), tag: q('[data-hum="tag"]'), btns: q('[data-hum="btns"]'), stats: q('[data-hum="stats"]'), label: q('[data-hum="label"]') }
  const poses = { perch: q('.hum-p-perch'), hover: q('.hum-p-hover'), dart: q('.hum-p-dart') }
  const ctx = fx && fx.getContext && fx.getContext('2d')
  if (!hum || !perch || !ctx || Object.values(M).some((m) => !m) || Object.values(poses).some((p) => !p)) {
    revealAll()
    return () => {}
  }

  let dead = false, raf = 0, started = false
  const timers = []
  const later = (fn, ms) => { const id = setTimeout(() => { if (!dead) fn() }, ms); timers.push(id); return id }

  /* The stats count up from 0 to the text React rendered; keep that text so
     the last frame, and cleanup, put back exactly what was there. */
  const statText = new Map()
  all('.stat-value').forEach((b) => statText.set(b, b.textContent))
  const statParts = (b) => {
    const m = /^([\d,]+)(.*)$/.exec(statText.get(b) || '')
    return m ? { to: parseInt(m[1].replace(/,/g, ''), 10), suf: m[2] } : null
  }

  let W = 110, s = W / 320, dpr = 1, home = { x: 0, y: 0 }, R = []
  const rect = (el) => {
    const r = el.getBoundingClientRect(), h = stage.getBoundingClientRect()
    return { l: r.left - h.left, t: r.top - h.top, r: r.right - h.left, b: r.bottom - h.top, w: r.width, h: r.height, cx: r.left - h.left + r.width / 2, cy: r.top - h.top + r.height / 2 }
  }

  function layout() {
    W = Math.max(84, Math.min(120, window.innerWidth * 0.09)); s = W / 320
    hum.style.width = W + 'px'; hum.style.height = (W * 270 / 320) + 'px'
    hum.style.transformOrigin = (150 * s) + 'px ' + (122 * s) + 'px'
    /* Beside "stack" when there is room; on a phone, above the overline. */
    let st = rect(M.stack)
    const top = st.l - 16 - 219 * s < 8
    if (top) stage.setAttribute('data-hum-top', ''); else stage.removeAttribute('data-hum-top')
    let hx, hy
    if (top) { const lb = rect(M.label); hx = stage.clientWidth / 2 - 43 * s; hy = lb.t - 18 - 87 * s }
    else { st = rect(M.stack); hx = st.l - 16 - 153 * s; hy = st.t + st.h * 0.8 - 87 * s }
    home = { x: hx, y: hy }
    perch.style.left = (hx - 58 * s) + 'px'; perch.style.top = (hy + 87 * s) + 'px'; perch.style.width = (108 * s) + 'px'
    perch.style.opacity = '1'
    dpr = Math.min(2, window.devicePixelRatio || 1)
    fx.width = Math.round(stage.clientWidth * dpr); fx.height = Math.round(stage.clientHeight * dpr)
    R = all('[data-hum-rx]').map((el) => {
      const r = rect(el)
      return { el, cx: r.cx, cy: r.cy, hw: Math.max(26, r.w / 2), ry: +(el.getAttribute('data-hum-rx') || 115), on: el.hasAttribute('data-hum-on') }
    })
  }

  function buildPath() {
    const g = rect(M.grad), tg = rect(M.tag), bt = rect(M.btns), sr = rect(M.stats), H = home
    const yh = g.t + g.h * 0.1, yt = tg.t - 6, yb = bt.t - 14, ys = sr.t - 12
    return mkPath([
      { x: H.x + 8, y: H.y - 24 }, { x: g.l - 20, y: yh }, { x: g.r + 40, y: yh }, { x: g.r + 120, y: (yh + yt) / 2 },
      { x: tg.r + 34, y: yt }, { x: tg.l - 40, y: yt }, { x: tg.l - 120, y: (yt + yb) / 2 },
      { x: bt.l - 30, y: yb }, { x: bt.r + 40, y: yb }, { x: bt.r + 140, y: (yb + ys) / 2 },
      { x: sr.r - 10, y: ys }, { x: sr.l + 10, y: ys }, { x: sr.l - 90, y: ys - 80 },
      { x: H.x - 110, y: (ys + H.y) / 2 }, { x: H.x - 70, y: H.y - 70 }, { x: H.x - 6, y: H.y - 16 },
    ])
  }

  let pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, theta = 0, pose = '', mode = 'idle', t0 = 0, T = 4, path = null
  let from = null, target = null, holdUntil = 0, face = 1, lastT = 0, emitAcc = 0, lastPos = null, lastD = 0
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
  function count(b) {
    const p = statParts(b)
    if (!p) return
    const st = performance.now()
    const step = (now) => {
      if (dead) return
      const u = Math.min(1, (now - st) / 1000)
      b.textContent = u < 1 ? Math.round(p.to * eo(u)).toLocaleString('en-US') + p.suf : statText.get(b)
      if (u < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  function activate(o, quiet) {
    if (o.on) return
    o.on = true
    o.el.setAttribute('data-hum-on', '')
    /* Once it has sprung in, hand the element back to its own hover styles. */
    later(() => o.el.setAttribute('data-hum-done', ''), 900)
    const b = o.el.querySelector('.stat-value')
    if (quiet) { if (b) b.textContent = statText.get(b); return }
    if (o.el.hasAttribute('data-hum-burst')) burst(o.cx, o.cy, b ? 10 : 14)
    if (b) count(b)
  }
  function probe(px, py) {
    for (let i = 0; i < R.length; i++) { const o = R[i]; if (!o.on && Math.abs(px - o.cx) < o.hw && Math.abs(py - o.cy) < o.ry) activate(o) }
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
      pos.x = home.x + 8 * e; pos.y = home.y - 24 * e; bob = Math.sin(now / 85) * 2
      if (u >= 1) { mode = 'hum'; t0 = now }
    }
    else if (mode === 'hum') { bob = Math.sin(now / 85) * 3; if (now - t0 > HUM_MS) { mode = 'fly'; t0 = now; setPose('dart'); theta = 0 } }
    else if (mode === 'fly') {
      const v = (now - t0) / (T * 1000)
      if (v >= 1) { layout(); mode = 'land'; t0 = now; from = { x: pos.x, y: pos.y }; setPose('hover') }
      else {
        const d = path.L * (0.7 * v + 0.3 * (3 * v * v - 2 * v * v * v)), p = path.at(d), a = path.at(d + 10), b = path.at(d - 10)
        pos.x = p.x; pos.y = p.y; theta = lerpA(theta, Math.atan2(a.y - b.y, a.x - b.x), Math.min(1, dt * 23))
        leave(now, theta)
        /* Step along the path so a slow frame never skips a letter. */
        let sd = lastD
        while (sd < d) { sd = Math.min(d, sd + 14); const sq = path.at(sd); probe(sq.x + Math.cos(theta) * W * 0.3, sq.y + Math.sin(theta) * W * 0.3) }
        lastD = d
      }
    }
    else if (mode === 'land') {
      const u = Math.min(1, (now - t0) / LAND_MS), e = eo(u)
      pos.x = from.x + (home.x - from.x) * e; pos.y = from.y + (home.y - from.y) * e
      theta = lerpA(theta, 0, Math.min(1, dt * 14)); bob = Math.sin(now / 85) * 2 * (1 - u)
      if (u >= 1) { pos.x = home.x; pos.y = home.y; theta = 0; face = 1; setPose('perch'); mode = 'idle'; allOn(false) }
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
        const want = target && target.th != null ? target.th : (face < 0 ? Math.PI : 0)
        theta = lerpA(theta, want, Math.min(1, dt * 12)); bob = Math.sin(now / 85) * 2.5
        if (target && target.hold && dist < 6) { if (!holdUntil) holdUntil = now + target.hold; else if (now > holdUntil) { target = null; holdUntil = 0 } }
        if (!target && dist < 1.5 && sp < 12) { pos.x = home.x; pos.y = home.y; vel.x = vel.y = 0; theta = 0; face = 1; setPose('perch'); mode = 'idle' }
      }
    }
    place(pos.x, pos.y + bob, theta)
    drawFx(now, dt)
    if (mode !== 'idle' || trail.length || parts.length) raf = requestAnimationFrame(frame)
  }
  const kick = () => { if (!raf && !dead) { lastT = performance.now(); raf = requestAnimationFrame(frame) } }

  function sit() {
    layout()
    pos = { x: home.x, y: home.y }; vel = { x: 0, y: 0 }; theta = 0; face = 1
    setPose('perch'); place(pos.x, pos.y, 0)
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
      R.forEach((o) => { o.on = false; o.el.removeAttribute('data-hum-on'); o.el.removeAttribute('data-hum-done') })
      statText.forEach((_, b) => { const p = statParts(b); if (p) b.textContent = '0' + p.suf })
      path = buildPath(); T = flightSeconds(path.L); lastD = 0
      pos = { x: home.x, y: home.y }; setPose('perch'); place(pos.x, pos.y, 0)
      mode = 'wait'; t0 = performance.now()
      /* A hidden tab gets no frames: show the page anyway. */
      later(() => allOn(true), (T + 2.5) * 1000)
      ctas.forEach((b) => { b.addEventListener('pointerenter', onEnter); b.addEventListener('pointerleave', onLeave) })
      stage.addEventListener('click', onClick)
      kick()
    } catch (e) {
      revealAll()
      statText.forEach((txt, b) => { b.textContent = txt })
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
    statText.forEach((txt, b) => { b.textContent = txt })
  }
}
