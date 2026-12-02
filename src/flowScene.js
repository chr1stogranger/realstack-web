/* The scene engine for the Flow section (see Flow.jsx for the markup, Flow.css for the look).

   It builds the isometric lot and house as SVG once, then on every scroll frame turns the
   section's progress p (0 to 8, one unit per stop) into CSS variables: each build part reads
   --k (how far in it is) and --x (how far gone), the scene reads the sky, night and lot colors.
   Nothing here goes through React state; React only renders the static markup.

   initFlow(root) takes the <section> and returns a cleanup function. */
export function initFlow(root) {
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const N = 8;
  const OPS = ['#12A150', '#0E7A3C'], BP = ['#3B6BF5', '#2B4FCE'], PP = ['#13A5A5', '#0B7577'];
  // rail label, caption under the house, product color
  const STEPS = [
    ['New lead', 'A new lead stakes out the lot', OPS],
    ['Blueprint', 'Blueprint draws the plans', BP],
    ['PricePoint', 'PricePoint drops a pin on the lot', PP],
    ['Leads', 'Leads pours the foundation', OPS],
    ['CRM', 'The CRM frames it up', OPS],
    ['Live Loans', 'Live Loans adds walls and roof', OPS],
    ['Closed', 'Closed hands over the keys', OPS],
    ['Refi', 'Refi Hunter stacks the savings', OPS],
  ];
  const EASE = {
    lin: (t) => t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    back: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  // value of a keyframed track at p: stops are [p, v] with v a number or an [r,g,b]
  const at = (stops, p) => {
    if (p <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      if (p <= stops[i][0]) {
        const [p0, v0] = stops[i - 1], [p1, v1] = stops[i], t = (p - p0) / (p1 - p0);
        return typeof v0 === 'number' ? v0 + (v1 - v0) * t : mix(v0, v1, t);
      }
    }
    return stops[stops.length - 1][1];
  };
  const track3 = (rows, col) => rows.map((r) => [r[0], hex(r[col])]);

  const how = root, track = $('#track'), stage = $('#stage'), scene = $('#scene');
  const svg = $('#iso'), world = $('#world');
  const NS = 'http://www.w3.org/2000/svg';
  const ac = new AbortController(), sig = { signal: ac.signal };
  // start from a clean slate: React's StrictMode mounts twice in development
  [world, $('#bridge'), $('#stars'), $('#rail')].forEach((n) => n.replaceChildren());

  /* ─────────── the isometric world ─────────── */
  const U = 19, OX = 330, OY = 152, CX = Math.cos(Math.PI / 6) * U, CY = 0.5 * U;
  const P = (x, y, z = 0) => [OX + (x - y) * CX, OY + (x + y) * CY - z * U];
  const f1 = (n) => Math.round(n * 10) / 10;
  const pts = (a) => a.map((q) => { const s = P(q[0], q[1], q[2] || 0); return f1(s[0]) + ',' + f1(s[1]); }).join(' ');
  const mk = (tag, a, parent) => { const n = document.createElementNS(NS, tag); if (a) for (const k in a) n.setAttribute(k, a[k]); (parent || world).appendChild(n); return n; };
  const G = (a, parent) => mk('g', a, parent);
  const poly = (a, at2, parent) => mk('polygon', Object.assign({ points: pts(a) }, at2), parent);
  const ln = (a, b, at2, parent) => { const s = P(a[0], a[1], a[2] || 0), e = P(b[0], b[1], b[2] || 0); return mk('line', Object.assign({ x1: f1(s[0]), y1: f1(s[1]), x2: f1(e[0]), y2: f1(e[1]), pathLength: 1 }, at2), parent); };
  const K = (s, a, b, e) => `${s}:${a.toFixed(3)}:${b.toFixed(3)}${e ? ':' + e : ''}`;
  const PAL = {};
  const col = (name, day, f = 0.6) => { PAL[name] = { d: hex(day), f }; return `var(--c-${name})`; };
  const face = (a, c, parent, extra) => poly(a, Object.assign({ class: 'face', style: `fill:${c};stroke:${c}` }, extra), parent);
  const box = (parent, xs, ys, zs, cT, cL, cR) => {
    const [x0, x1] = xs, [y0, y1] = ys, [z0, z1] = zs;
    face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], cL, parent);
    face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], cR, parent);
    face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], cT, parent);
  };
  const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const SHADOW = 'drop-shadow(0 6px 10px rgba(11,37,69,.22))';

  const hx0 = 2.8, hx1 = 8.4, hy0 = 3.4, hy1 = 8.2, B0 = 0.35, H = 4, R = 2.5;
  const W = hx1 - hx0, D = hy1 - hy0, yc = (hy0 + hy1) / 2, ov = 0.38, zE = H - ov * (R / (D / 2));
  const glowPanes = [];

  // the lot: a floating slab that goes from bare ground to blueprint paper to lawn
  poly([[0, 12, 0], [12, 12, 0], [12, 12, -1], [0, 12, -1]], { style: 'fill:var(--lotL,#93C9A9)' });
  poly([[12, 0, 0], [12, 12, 0], [12, 12, -1], [12, 0, -1]], { style: 'fill:var(--lotR,#7DB894)' });
  poly([[0, 0], [12, 0], [12, 12], [0, 12]], { style: 'fill:var(--lot,#C7EBD4)' });
  const grid = G({ class: 'grid' });
  for (let i = 1; i < 12; i++) { ln([i, 0], [i, 12], {}, grid); ln([0, i], [12, i], {}, grid); }
  ln([0, 12], [12, 12], { stroke: '#fff', 'stroke-width': 1.2, opacity: 0.55 });
  ln([12, 12], [12, 0], { stroke: '#fff', 'stroke-width': 1.2, opacity: 0.3 });

  // 8 · Refi Hunter keeps watch: rings on the lawn around the house
  const radar = G({ class: 'radar p-fade', 'data-k': K(8, 0.55, 0.8, 'lin') });
  const rc = P(5.6, 5.8);
  for (let i = 0; i < 3; i++) mk('ellipse', { cx: f1(rc[0]), cy: f1(rc[1]), rx: f1(1.2247 * U * 5.3), ry: f1(0.7071 * U * 5.3) }, radar);

  // 3 · PricePoint marks the lot: a search ring on the ground under the pin
  mk('ellipse', { cx: f1(rc[0]), cy: f1(rc[1]), rx: f1(1.2247 * U * 4.7), ry: f1(0.7071 * U * 4.7), class: 'pinring p-fade', 'data-k': K(3, 0.34, 0.56, 'lin'), 'data-x': K(4, 0, 0.18) });
  mk('ellipse', { cx: f1(rc[0]), cy: f1(rc[1]), rx: f1(1.2247 * U * 3.4), ry: f1(0.7071 * U * 3.4), class: 'pinpuff p-puff', 'data-k': K(3, 0.34, 0.8, 'lin') });

  // 1 · the empty lot: a staked-out footprint, waiting
  const site = G({ 'data-x': K(2, 0.02, 0.2) });
  poly([[hx0, hy0], [hx1, hy0], [hx1, hy1], [hx0, hy1]], { class: 'site p-fade' }, site);
  [[hx0, hy0], [hx1, hy0], [hx1, hy1], [hx0, hy1]].forEach((c) => ln([c[0], c[1], 0], [c[0], c[1], 0.5], { class: 'peg p-fade' }, site));

  // 2 · the plans: drawn on the lot in white, then raised as a wireframe
  const plan = G({ class: 'plan', 'data-x': K(6, 0, 0.2) });
  const z = 0.01;
  [
    [[hx0, hy1], [hx1, hy1]], [[hx1, hy1], [hx1, hy0]], [[hx1, hy0], [hx0, hy0]], [[hx0, hy0], [hx0, hy1]],
    [[5.9, hy0], [5.9, hy1]], [[hx0, 6], [5.9, 6]], [[5.9, 5.2], [hx1, 5.2]],
  ].forEach((s, i) => ln([s[0][0], s[0][1], z], [s[1][0], s[1][1], z], { class: 'p-draw', 'data-k': K(2, 0.06 + i * 0.035, 0.3 + i * 0.035) }, plan));
  const arc = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; arc.push([hx1 + Math.sin(a) * 1.1, 6.3 + Math.cos(a) * 1.1, z]); }
  mk('polyline', { points: pts(arc), pathLength: 1, class: 'p-draw thin', 'data-k': K(2, 0.3, 0.5) }, plan);
  ln([hx1, 6.3, z], [hx1 + 1.1, 6.3, z], { class: 'p-draw thin', 'data-k': K(2, 0.3, 0.45) }, plan);
  const dim = (a, b, k) => {
    ln([a[0], a[1], z], [b[0], b[1], z], { class: 'p-draw thin', 'data-k': k }, plan);
    const dx = a[0] === b[0] ? 0.22 : 0, dy = a[0] === b[0] ? 0 : 0.22;
    [a, b].forEach((q) => ln([q[0] - dx, q[1] - dy, z], [q[0] + dx, q[1] + dy, z], { class: 'p-draw thin', 'data-k': k }, plan));
  };
  dim([hx0, hy1 + 0.9], [hx1, hy1 + 0.9], K(2, 0.34, 0.56));
  dim([hx1 + 0.9, hy1], [hx1 + 0.9, hy0], K(2, 0.38, 0.6));
  const t1 = P(5.6, hy1 + 1.62), t2 = P(hx1 + 1.6, yc);
  mk('text', { transform: `matrix(.866,.5,-.866,.5,${f1(t1[0])},${f1(t1[1])})`, 'text-anchor': 'middle', class: 'plan-t p-fade', 'data-k': K(2, 0.48, 0.62, 'lin') }, plan).textContent = '28′-0″';
  mk('text', { transform: `matrix(.866,-.5,.866,.5,${f1(t2[0])},${f1(t2[1])})`, 'text-anchor': 'middle', class: 'plan-t p-fade', 'data-k': K(2, 0.52, 0.66, 'lin') }, plan).textContent = '24′-0″';

  // 4 · the foundation
  const slab = G({ class: 'p-drop', 'data-k': K(4, 0.1, 0.52), style: '--from:-74px' });
  box(slab, [hx0 - 0.25, hx1 + 0.25], [hy0 - 0.25, hy1 + 0.25], [0, B0], col('slabT', '#F2F4F8'), col('slabL', '#D5DBE6'), col('slabR', '#C0C9D7'));
  [[hx0 - 0.25, hy1 + 0.25], [hx1 + 0.25, hy1 + 0.25], [hx1 + 0.25, hy0 - 0.25]].forEach((c) => {
    const s = P(c[0], c[1]); mk('ellipse', { cx: f1(s[0]), cy: f1(s[1]), rx: 13, ry: 6, fill: '#fff', class: 'p-puff', 'data-k': K(4, 0.46, 0.84, 'lin') });
  });

  // 5 · framing (the far side first, so it shows through)
  const RX = [0, 1, 2, 3, 4, 5].map((i) => hx0 + (W / 5) * i);
  const fb = G({ class: 'frame back', 'data-x': K(6, 0.3, 0.48) });
  ln([hx0, hy0, B0], [hx0, hy0, H], { class: 'p-draw', 'data-k': K(5, 0.06, 0.3) }, fb);
  ln([hx0, hy0, H], [hx1, hy0, H], { class: 'p-draw', 'data-k': K(5, 0.3, 0.5) }, fb);
  ln([hx0, hy0, H], [hx0, hy1, H], { class: 'p-draw', 'data-k': K(5, 0.3, 0.5) }, fb);
  RX.forEach((x, i) => ln([x, hy0, H], [x, yc, H + R], { class: 'p-draw', 'data-k': K(5, 0.46 + i * 0.025, 0.68 + i * 0.025) }, fb));

  const wire = G({ class: 'wire', 'data-x': K(6, 0.04, 0.26) });
  [
    [[hx0, hy1, 0], [hx0, hy1, H]], [[hx1, hy1, 0], [hx1, hy1, H]], [[hx1, hy0, 0], [hx1, hy0, H]],
    [[hx0, hy1, H], [hx1, hy1, H]], [[hx1, hy1, H], [hx1, yc, H + R]], [[hx1, yc, H + R], [hx1, hy0, H]],
    [[hx1, yc, H + R], [hx0, yc, H + R]], [[hx0, yc, H + R], [hx0, hy1, H]],
  ].forEach((s, i) => ['u', 'o'].forEach((c) => ln(s[0], s[1], { class: 'p-draw ' + c, 'data-k': K(2, 0.4 + i * 0.03, 0.62 + i * 0.03) }, wire)));

  // 6 · stepping stones to the door
  const stoneT = col('stoneT', '#F1F3F8'), stoneS = col('stoneS', '#B4BFCF');
  [[8.62, 9.3], [9.55, 10.25], [10.5, 11.2], [11.4, 11.95]].forEach((xs, i) => {
    const g = G({ class: 'p-pop', 'data-k': K(6, 0.58 + i * 0.045, 0.72 + i * 0.045, 'back') });
    box(g, xs, [6.35, 7.35], [0, 0.1], stoneT, stoneS, stoneS);
  });

  // chimney sits behind the ridge, so it is drawn before the roof
  const chim = G({ class: 'p-drop', 'data-k': K(6, 0.4, 0.58), style: '--from:-60px' });
  box(chim, [3.5, 4.3], [4.3, 5.1], [4.6, 7.1], col('chimT', '#F4F6FA'), col('chimL', '#F4F6FA'), col('chimR', '#D9DFEA'));
  box(chim, [3.42, 4.38], [4.22, 5.18], [7.1, 7.34], col('roofE', '#0B2545', 0.5), col('roofE', '#0B2545', 0.5), col('roofE', '#0B2545', 0.5));

  const ff = G({ class: 'frame', 'data-x': K(6, 0.08, 0.3) });
  for (let i = 0; i <= 8; i++) { const x = hx0 + (W / 8) * i; ln([x, hy1, B0], [x, hy1, H], { class: 'p-draw', 'data-k': K(5, 0.08 + i * 0.03, 0.32 + i * 0.03) }, ff); }
  for (let j = 0; j <= 6; j++) { const y = hy0 + (D / 6) * j; ln([hx1, y, B0], [hx1, y, H + R * (1 - Math.abs(y - yc) / (D / 2))], { class: 'p-draw', 'data-k': K(5, 0.2 + j * 0.03, 0.44 + j * 0.03) }, ff); }
  ln([hx0, hy1, H], [hx1, hy1, H], { class: 'p-draw', 'data-k': K(5, 0.34, 0.56) }, ff);
  ln([hx1, hy1, H], [hx1, hy0, H], { class: 'p-draw', 'data-k': K(5, 0.4, 0.6) }, ff);
  const fr = G({ class: 'frame', 'data-x': K(6, 0.32, 0.5) });
  ln([hx0, yc, H + R], [hx1, yc, H + R], { class: 'p-draw', 'data-k': K(5, 0.48, 0.74) }, fr);
  RX.forEach((x, i) => ln([x, hy1, H], [x, yc, H + R], { class: 'p-draw', 'data-k': K(5, 0.5 + i * 0.025, 0.72 + i * 0.025) }, fr));

  // 6 · walls
  const wL = G({ class: 'p-drop', 'data-k': K(6, 0.04, 0.28), style: '--from:-120px' });
  face([[hx0, hy1, B0], [hx1, hy1, B0], [hx1, hy1, H], [hx0, hy1, H]], col('wallL', '#FCFDFF'), wL);
  const wR = G({ class: 'p-drop', 'data-k': K(6, 0.1, 0.34), style: '--from:-120px' });
  face([[hx1, hy0, B0], [hx1, hy1, B0], [hx1, hy1, H], [hx1, yc, H + R], [hx1, hy0, H]], col('wallR', '#E1E8F3'), wR);

  // 6 · windows and the front door
  col('win', '#CFE0F7', 0.72); col('trim', '#0B2545', 0.3);
  const win = (plane, c, a0, a1, z0, z1, k) => {
    const q = plane === 'y' ? (a, zz) => [a, c, zz] : (a, zz) => [c, a, zz];
    const g = G({ class: 'p-popc', 'data-k': k });
    const quad = [q(a0, z0), q(a1, z0), q(a1, z1), q(a0, z1)];
    poly(quad, { class: 'win' }, g);
    ln(q((a0 + a1) / 2, z0), q((a0 + a1) / 2, z1), { class: 'mull' }, g);
    ln(q(a0, (z0 + z1) / 2), q(a1, (z0 + z1) / 2), { class: 'mull' }, g);
    glowPanes.push(quad);
  };
  win('y', hy1, 3.6, 4.9, 1.35, 2.85, K(6, 0.5, 0.66, 'back'));
  win('y', hy1, 6.3, 7.6, 1.35, 2.85, K(6, 0.54, 0.7, 'back'));
  win('x', hx1, 4.1, 5.4, 1.35, 2.85, K(6, 0.58, 0.74, 'back'));
  win('x', hx1, 5.35, 6.25, 3.75, 4.75, K(6, 0.62, 0.78, 'back'));
  const door = G({ class: 'p-pop', 'data-k': K(6, 0.52, 0.7) });
  poly([[hx1, 6.3, B0], [hx1, 7.4, B0], [hx1, 7.4, 2.8], [hx1, 6.3, 2.8]], { style: `fill:${col('door', '#12A150', 0.35)};stroke:${col('trim', '#0B2545', 0.3)}`, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, door);
  const kn = P(hx1, 6.56, 1.55); mk('circle', { cx: f1(kn[0]), cy: f1(kn[1]), r: 1.5, fill: '#fff' }, door);

  // 6 · roof: the near slope, its gable edge and the eave
  const roof = G({ class: 'p-drop', 'data-k': K(6, 0.26, 0.5), style: '--from:-140px' });
  const rA = [hx0 - ov, hy1 + ov, zE], rB = [hx1 + ov, hy1 + ov, zE], rC = [hx1 + ov, yc, H + R + 0.02], rD = [hx0 - ov, yc, H + R + 0.02], rE = [hx1 + ov, hy0 - ov, zE];
  const dz = (q) => [q[0], q[1], q[2] - 0.27];
  face([rA, rB, rC, rD], col('roof', '#1C3D73', 0.55), roof);
  [0.25, 0.5, 0.75].forEach((t) => ln(lerp3(rA, rD, t), lerp3(rB, rC, t), { class: 'shingle' }, roof));
  face([rB, rC, rE, dz(rE), dz(rC), dz(rB)], col('roofE', '#0B2545', 0.5), roof);
  face([rA, rB, dz(rB), dz(rA)], col('roofE', '#0B2545', 0.5), roof);
  ln(rD, rC, { class: 'ridge' }, roof);
  { const s = P(hx1 + ov, hy1 + ov, zE); mk('ellipse', { cx: f1(s[0]), cy: f1(s[1] + 6), rx: 16, ry: 7, fill: '#fff', class: 'p-puff', 'data-k': K(6, 0.46, 0.64, 'lin') }); }

  // 6 · shrubs along the front
  [[3.1, 8.85, 8], [5.0, 8.9, 9.5], [6.9, 8.95, 7]].forEach((b, i) => {
    const s = P(b[0], b[1], 0.3), g = G({ class: 'p-pop', 'data-k': K(6, 0.62 + i * 0.05, 0.76 + i * 0.05, 'back') });
    mk('circle', { cx: f1(s[0]), cy: f1(s[1]), r: b[2], style: `fill:${col('leafB', '#2F9E67')}` }, g);
    mk('circle', { cx: f1(s[0] + b[2] * 0.7), cy: f1(s[1] + 2), r: b[2] * 0.72, style: `fill:${col('leafA', '#49B87F')}` }, g);
  });

  // 1 · the For Sale sign: goes up first, turns into a green check at closing
  const SX = 10.9, SY = 11.1;
  { const s = P(SX, SY); mk('ellipse', { cx: f1(s[0]), cy: f1(s[1]), rx: 30, ry: 17, class: 'ring p-puff', 'data-k': K(1, 0.3, 0.74, 'lin') }); }
  const sign = G({ class: 'p-pop', 'data-k': K(1, 0.12, 0.4, 'back') });
  ln([SX, SY, 0], [SX, SY, 3.3], { stroke: col('trim', '#0B2545', 0.3), 'stroke-width': 3, 'stroke-linecap': 'round' }, sign);
  poly([[SX - 1, SY, 1.75], [SX + 1, SY, 1.75], [SX + 1, SY, 3.15], [SX - 1, SY, 3.15]], { style: `fill:var(--c-sign,#fff);stroke:${col('trim', '#0B2545', 0.3)}`, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, sign);
  ln([SX - 0.65, SY, 2.7], [SX + 0.65, SY, 2.7], { stroke: '#3B6BF5', 'stroke-width': 2.6, 'stroke-linecap': 'round', style: 'opacity:calc(1 - var(--sold,0))' }, sign);
  ln([SX - 0.65, SY, 2.2], [SX + 0.2, SY, 2.2], { stroke: '#3B6BF5', 'stroke-width': 2.6, 'stroke-linecap': 'round', style: 'opacity:calc(1 - var(--sold,0))' }, sign);
  mk('polyline', { points: pts([[SX - 0.5, SY, 2.48], [SX - 0.15, SY, 2.1], [SX + 0.55, SY, 2.82]]), pathLength: 1, fill: 'none', stroke: '#fff', 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'stroke-dasharray:1 2;stroke-dashoffset:calc(1 - var(--sold,0));opacity:var(--sold,0)' }, sign);

  // 8 · years later: a mailbox, a tree, and the savings stacking up
  const mail = G({ class: 'p-pop', 'data-k': K(8, 0.3, 0.5, 'back') });
  ln([11.3, 5.4, 0], [11.3, 5.4, 1.15], { stroke: col('trim', '#0B2545', 0.3), 'stroke-width': 2.2, 'stroke-linecap': 'round' }, mail);
  box(mail, [10.95, 11.65], [5.2, 5.6], [1.15, 1.6], col('mailT', '#5C86F7', 0.4), col('mailL', '#3B6BF5', 0.4), col('mailR', '#2B4FCE', 0.4));
  const cb = P(6.7, 10.5);
  for (let i = 0; i < 5; i++) {
    const g = G({ class: 'p-drop', 'data-k': K(8, 0.5 + i * 0.045, 0.66 + i * 0.045), style: '--from:-46px' });
    mk('ellipse', { cx: f1(cb[0]), cy: f1(cb[1] - i * 4.4 + 3.2), rx: 10, ry: 5.7, style: `fill:${col('coinS', '#C9921A', 0.45)}` }, g);
    mk('ellipse', { cx: f1(cb[0]), cy: f1(cb[1] - i * 4.4), rx: 10, ry: 5.7, style: `fill:${col('coinT', '#F7CB55', 0.45)};stroke:${col('coinS', '#C9921A', 0.45)}`, 'stroke-width': 1 }, g);
  }
  const tree = G({ class: 'p-pop', 'data-k': K(8, 0.32, 0.72, 'back') });
  const tb = P(1.7, 10.3);
  mk('line', { x1: f1(tb[0]), y1: f1(tb[1]), x2: f1(tb[0]), y2: f1(tb[1] - 40), style: `stroke:${col('trunk', '#8A5A2B')}`, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, tree);
  mk('circle', { cx: f1(tb[0]), cy: f1(tb[1] - 56), r: 27, style: `fill:${col('leafB', '#2F9E67')}` }, tree);
  mk('circle', { cx: f1(tb[0] + 13), cy: f1(tb[1] - 70), r: 20, style: `fill:${col('leafA', '#49B87F')}` }, tree);
  mk('circle', { cx: f1(tb[0] - 9), cy: f1(tb[1] - 76), r: 12, style: `fill:${col('leafC', '#7AD3A3')}` }, tree);

  // 7 · lights on: glowing panes, light on the lawn, a porch lamp, smoke
  const glow = G({ class: 'glow' });
  poly([[3.6, hy1, 0.02], [4.9, hy1, 0.02], [5.3, 10.1, 0.02], [3.2, 10.1, 0.02]], { class: 'spill' }, glow);
  poly([[6.3, hy1, 0.02], [7.6, hy1, 0.02], [8.0, 10.1, 0.02], [5.9, 10.1, 0.02]], { class: 'spill' }, glow);
  poly([[hx1, 6.3, 0.12], [hx1, 7.4, 0.12], [10.6, 7.9, 0.12], [10.6, 5.8, 0.12]], { class: 'spill' }, glow);
  glowPanes.forEach((q) => poly(q, { class: 'pane' }, glow));
  { const s = P(hx1, 6.02, 3.05); mk('circle', { cx: f1(s[0] + 1), cy: f1(s[1]), r: 2.6, class: 'lamp' }, glow); }
  const smoke = G({ class: 'smoke', 'data-k': K(7, 0.34, 0.56, 'lin') });
  { const s = P(3.9, 4.7, 7.5); for (let i = 0; i < 3; i++) mk('circle', { cx: f1(s[0]), cy: f1(s[1]), r: 6 }, smoke); }

  // badges that float over the build, one product moment per stop
  const badge = (x, y, a, extra) => G(a, G({ transform: `translate(${x} ${y})${extra || ''}` }));
  const SPOTS = [[206, 150], [448, 120], [476, 200]];

  // 1 · marketing brings them in (the flyer by the sign), and the lead arrives: several sources, one buyer
  const fly = badge(262, 298, { class: 'p-popc', 'data-k': K(1, 0.36, 0.52, 'back'), 'data-x': K(2, 0, 0.16) }, ' rotate(-7) scale(.72)');
  mk('rect', { x: -28, y: -38, width: 56, height: 76, rx: 6, fill: '#fff', filter: 'drop-shadow(0 12px 14px rgba(11,37,69,.24))' }, fly);
  mk('path', { d: 'M-28-32a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v3h-56z', fill: '#3B6BF5' }, fly);
  mk('rect', { x: -21, y: -24, width: 42, height: 23, rx: 2.5, fill: '#DCEBFA' }, fly);
  mk('path', { d: 'M-9-5v-8h18v8zM-12.5-12.5L0-20.5l12.5 8z', fill: '#0B2545' }, fly);
  mk('path', { d: 'M-21 6H1M-21 13H-5', fill: 'none', stroke: '#B8C4D6', 'stroke-width': 3, 'stroke-linecap': 'round' }, fly);
  mk('path', { d: 'M-21 25H-8', fill: 'none', stroke: '#0B2545', 'stroke-width': 4.6, 'stroke-linecap': 'round' }, fly);
  mk('rect', { x: 5, y: 4, width: 18, height: 18, rx: 2, fill: '#fff', stroke: '#0B2545', 'stroke-width': 1.2 }, fly);
  [[7.5, 6.5, 4.5], [15.5, 6.5, 4.5], [7.5, 14.5, 4.5], [15.5, 14.5, 2], [18.5, 17.5, 2]].forEach((q) => mk('rect', { x: q[0], y: q[1], width: q[2], height: q[2], fill: '#0B2545' }, fly));
  const refer = badge(330, 176, { class: 'p-popc', 'data-k': K(1, 0.46, 0.66, 'back'), 'data-x': K(2, 0, 0.16) });
  mk('rect', { x: -60, y: -21, width: 120, height: 42, rx: 21, fill: '#fff', filter: SHADOW }, refer);
  [[-41, '#C6D0DF'], [-28, '#D9E0EB'], [-15, '#E9EEF5']].forEach((q) => mk('circle', { cx: q[0], cy: 0, r: 11.5, fill: q[1], stroke: '#fff', 'stroke-width': 2 }, refer));
  mk('path', { d: 'M5 0H21M16-5L21 0L16 5', fill: 'none', stroke: '#12A150', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, refer);
  mk('circle', { cx: 42, cy: 0, r: 13.5, fill: '#3B6BF5' }, refer);
  mk('text', { x: 42, y: 2.9, 'text-anchor': 'middle', class: 'av-t' }, refer).textContent = 'ME';

  // 3 · the PricePoint pin, dropped over the lot, and the list price it reveals
  const pin = G({ class: 'p-drop', 'data-k': K(3, 0.1, 0.42, 'back'), 'data-x': K(4, 0, 0.18), style: '--from:-110px' }, G({ transform: 'translate(304.5 76.5) scale(1.5)' }));
  mk('path', { d: 'M15 37C15 37 28 23.5 28 14A13 13 0 0 0 2 14C2 23.5 15 37 15 37Z', fill: '#13A5A5', stroke: '#fff', 'stroke-width': 2, filter: 'drop-shadow(0 5px 5px rgba(11,37,69,.28))' }, pin);
  mk('circle', { cx: 15, cy: 14, r: 4.5, fill: '#fff' }, pin);
  const tag = badge(392, 92, { class: 'p-popc', 'data-k': K(3, 0.52, 0.68, 'back'), 'data-x': K(4, 0, 0.18) });
  mk('rect', { x: -34, y: -11.5, width: 68, height: 23, rx: 11.5, fill: '#fff', filter: SHADOW }, tag);
  mk('text', { 'text-anchor': 'middle', y: 3.6, class: 'tag-t' }, tag).textContent = '$949,000';

  // 4 · the lead that just landed
  const lead = badge(214, 138, { class: 'p-popc', 'data-k': K(4, 0.5, 0.66, 'back'), 'data-x': K(5, 0, 0.16) });
  mk('rect', { x: -44, y: -18, width: 88, height: 36, rx: 12, fill: '#fff', filter: SHADOW }, lead);
  mk('circle', { cx: -26, cy: 0, r: 11, fill: '#3B6BF5' }, lead);
  mk('text', { x: -26, y: 2.9, 'text-anchor': 'middle', class: 'av-t' }, lead).textContent = 'ME';
  mk('path', { d: 'M-8-5H27', fill: 'none', stroke: '#0B2545', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, lead);
  mk('path', { d: 'M-8 5H14', fill: 'none', stroke: '#B8C4D6', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, lead);
  mk('circle', { cx: 40, cy: -15, r: 5.5, fill: '#12A150', stroke: '#fff', 'stroke-width': 2.2 }, lead);

  // 5 · the email flow going out
  SPOTS.forEach((c, i) => {
    const g = badge(c[0], c[1], { class: 'p-popc', 'data-k': K(5, 0.5 + i * 0.1, 0.64 + i * 0.1, 'back'), 'data-x': K(6, 0, 0.16) });
    mk('circle', { r: 13.5, fill: '#fff', filter: SHADOW }, g);
    mk('rect', { x: -6.8, y: -4.8, width: 13.6, height: 9.6, rx: 1.8, fill: 'none', stroke: '#0E7A3C', 'stroke-width': 1.7 }, g);
    mk('polyline', { points: '-6,-3.6 0,1.4 6,-3.6', fill: 'none', stroke: '#0E7A3C', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  });

  // 6 · the trackers clearing
  SPOTS.forEach((c, i) => {
    const g = badge(c[0], c[1], { class: 'p-popc', 'data-k': K(6, 0.56 + i * 0.07, 0.7 + i * 0.07, 'back'), 'data-x': K(7, 0, 0.18) });
    mk('circle', { r: 12, fill: '#12A150', stroke: '#fff', 'stroke-width': 2.6, filter: 'drop-shadow(0 6px 8px rgba(11,37,69,.22))' }, g);
    mk('polyline', { points: '-5,0.6 -1.6,4 5.2,-3.4', fill: 'none', stroke: '#fff', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  });

  // 7 · the keys
  const key = badge(327, 84, { class: 'p-popc', 'data-k': K(7, 0.5, 0.66, 'back'), 'data-x': K(8, 0.02, 0.2) });
  mk('circle', { r: 21, fill: '#F4C24A', stroke: '#fff', 'stroke-width': 2.6, filter: 'drop-shadow(0 0 16px rgba(255,214,110,.95))' }, key);
  const kg = G({ transform: 'rotate(-38)' }, key);
  mk('circle', { cx: -5.5, cy: 0, r: 4.6, fill: 'none', stroke: '#fff', 'stroke-width': 2.8 }, kg);
  mk('path', { d: 'M-0.9 0H11M7 0V4.4M10.8 0V3.6', fill: 'none', stroke: '#fff', 'stroke-width': 2.8, 'stroke-linecap': 'round' }, kg);
  [[-32, -14, 1], [30, -20, 0.8], [34, 12, 0.6]].forEach((s, i) => mk('path', { d: 'M0-7Q1-1 7 0Q1 1 0 7Q-1 1-7 0Q-1-1 0-7Z', transform: `translate(${s[0]} ${s[1]}) scale(${s[2]})`, class: 'spark', style: `animation-delay:${i * 0.4}s` }, key));

  // 8 · what the refinance is worth
  const saved = badge(338, 64, { class: 'p-popc', 'data-k': K(8, 0.62, 0.78, 'back') });
  mk('rect', { x: -57, y: -14, width: 114, height: 28, rx: 14, fill: '#0E8A43', stroke: '#fff', 'stroke-width': 2.6, filter: 'drop-shadow(0 8px 12px rgba(11,37,69,.28))' }, saved);
  mk('text', { 'text-anchor': 'middle', y: 4.1, class: 'save-t' }, saved).textContent = 'Saving $355/mo';

  /* far across the bay */
  {
    const b = $('#bridge'), q = (t) => 10 * (1 - t) * (1 - t) + 2 * t * (1 - t) * 66 + 10 * t * t;
    const add = (tag2, a) => mk(tag2, a, b);
    add('path', { d: 'M0 58H200', 'stroke-width': 2.4 });
    add('path', { d: 'M0 50Q30 46 55 10Q100 66 145 10Q170 46 200 50', 'stroke-width': 1.3 });
    [55, 145].forEach((x) => { add('path', { d: `M${x - 2.5} 6V72M${x + 2.5} 6V72M${x - 2.5} 20H${x + 2.5}M${x - 2.5} 36H${x + 2.5}`, 'stroke-width': 1.8 }); });
    for (let i = 1; i < 10; i++) { const x = 55 + i * 9; add('path', { d: `M${x} ${f1(q(i / 10))}V58`, 'stroke-width': 0.7 }); }
  }
  {
    const st = $('#stars'); let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 46; i++) { const e = document.createElement('i'); e.style.cssText = `left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;--s:${(1 + rnd() * 2).toFixed(1)}px;animation-delay:${(rnd() * 3).toFixed(2)}s`; st.appendChild(e); }
  }
  /* ─────────── keyframed light ─────────── */
  const SKY = [
    [0, '#B9CCF7', '#F2D8E4', '#FFE6C9'], [1.2, '#A6D0FF', '#CDE7FF', '#EFF8FF'], [4.2, '#86BEFF', '#BCDDFF', '#EAF5FF'],
    [5.4, '#7FA6F0', '#E9C3C9', '#FFDFAE'], [6.12, '#3A4690', '#A873AE', '#F9A679'], [6.55, '#0A1838', '#10264F', '#27457F'],
    [7.1, '#0A1838', '#10264F', '#27457F'], [7.42, '#8FB5F5', '#F7CFDD', '#FFE4BF'], [7.75, '#A6D0FF', '#D2EAFF', '#F0F9FF'], [8, '#A6D0FF', '#D2EAFF', '#F0F9FF'],
  ];
  const SKY1 = track3(SKY, 1), SKY2 = track3(SKY, 2), SKY3 = track3(SKY, 3);
  const NIGHT = [[5.9, 0], [6.5, 1], [7.1, 1], [7.45, 0]];
  const LIT = [[6.1, 0], [6.5, 1], [7.14, 1], [7.5, 0.1]];
  const SOLD = [[6.5, 0], [6.68, 1]];
  const GRID = [[1.05, 0], [1.35, 0.3], [5.02, 0.3], [5.3, 0]];
  const LOT = [[0, '#EDF1F7', '#CAD4E2', '#B5C1D3'], [1.03, '#EDF1F7', '#CAD4E2', '#B5C1D3'], [1.32, '#3565EE', '#2648B8', '#1E3B9C'], [5.02, '#3565EE', '#2648B8', '#1E3B9C'], [5.4, '#C7EBD4', '#93C9A9', '#7DB894'], [8, '#C7EBD4', '#93C9A9', '#7DB894']];
  const LOT1 = track3(LOT, 1), LOT2 = track3(LOT, 2), LOT3 = track3(LOT, 3);
  const DARK = hex('#0B1A3C'), H1 = hex('#C9DAF3'), H2 = hex('#A8C3EA'), H3 = hex('#8DAEE0'), BR = hex('#E58C73'), WHITE = [255, 255, 255], GREEN = hex('#12A150');

  const cache = new Map();
  const sv = (el, name, val) => { let m = cache.get(el); if (!m) { m = {}; cache.set(el, m); } if (m[name] === val) return; m[name] = val; el.style.setProperty(name, val); };
  const r3 = (n) => String(Math.round(n * 1000) / 1000);

  const parts = $$('[data-k],[data-x]', svg).map((el) => {
    const o = { el };
    if (el.dataset.k) { const a = el.dataset.k.split(':'); o.k = { s: +a[0] - 1 + +a[1], d: +a[2] - +a[1], e: EASE[a[3] || 'out'] }; }
    if (el.dataset.x) { const a = el.dataset.x.split(':'); o.x = { s: +a[0] - 1 + +a[1], d: +a[2] - +a[1] }; }
    return o;
  });

  const rail = $('#rail');
  rail.innerHTML = STEPS.map((s, i) => `<button type="button" class="rb" data-i="${i}" style="--c:${s[2][0]};--cd:${s[2][1]}" aria-label="Stop ${i + 1}: ${s[0]}"><i>${i + 1}</i><span>${s[0]}</span></button>`).join('');
  const rbs = $$('.rb', rail), steps = $$('.step', $('#panels')), capIn = $('#cap'), capN = $('#capn'), capT = $('#capt');
  let active = -1, lastP = 0, armed = false;

  const show = (el, v) => { const dec = +(el.dataset.dec || 0); el.textContent = v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
  const counters = (step, animate) => {
    $$('[data-count]', step).forEach((el) => {
      const from = +el.dataset.from, to = +el.dataset.to, delay = +(el.dataset.delay || 250), ms = +(el.dataset.ms || 1100), dec = +(el.dataset.dec || 0);
      cancelAnimationFrame(el._raf || 0);
      if (!animate) { show(el, to); return; }
      show(el, from);
      const t0 = performance.now() + delay;
      const tick = (now) => {
        const t = clamp((now - t0) / ms), v = from + (to - from) * (1 - Math.pow(1 - t, 4));
        show(el, dec ? v : Math.round(v));
        if (t < 1) el._raf = requestAnimationFrame(tick); else show(el, to);
      };
      el._raf = requestAnimationFrame(tick);
    });
  };

  function render(p) {
    for (const o of parts) {
      if (o.k) sv(o.el, '--k', r3(o.k.e(clamp((p - o.k.s) / o.k.d))));
      if (o.x) sv(o.el, '--x', r3(1 - clamp((p - o.x.s) / o.x.d)));
    }
    const n = at(NIGHT, p), low = at(SKY3, p);
    sv(scene, '--sky1', rgb(at(SKY1, p))); sv(scene, '--sky2', rgb(at(SKY2, p))); sv(scene, '--sky3', rgb(low));
    sv(scene, '--night', r3(n)); sv(scene, '--lit', r3(at(LIT, p))); sv(scene, '--grid', r3(at(GRID, p)));
    const sold = at(SOLD, p);
    sv(scene, '--sold', r3(sold)); sv(scene, '--c-sign', rgb(mix(mix(WHITE, GREEN, sold), DARK, n * 0.25)));
    const sd = p <= 6.2 ? 0.06 + 0.94 * (p / 6.2) : p < 7.1 ? 1 : 0.02 + ((p - 7.1) / 0.9) * 0.2;
    sv(scene, '--sd', r3(sd)); sv(scene, '--sy', r3(Math.sin(Math.PI * sd)));
    sv(scene, '--lot', rgb(mix(at(LOT1, p), DARK, n * 0.62))); sv(scene, '--lotL', rgb(mix(at(LOT2, p), DARK, n * 0.62))); sv(scene, '--lotR', rgb(mix(at(LOT3, p), DARK, n * 0.62)));
    sv(scene, '--h1', rgb(mix(mix(H1, low, 0.3), DARK, n * 0.72))); sv(scene, '--h2', rgb(mix(mix(H2, low, 0.22), DARK, n * 0.8))); sv(scene, '--h3', rgb(mix(mix(H3, low, 0.14), DARK, n * 0.86)));
    sv(scene, '--bridge', rgb(mix(mix(BR, low, 0.3), DARK, n * 0.6)));
    const nk = r3(n);
    if (render.n !== nk) { render.n = nk; for (const name in PAL) sv(scene, '--c-' + name, rgb(mix(PAL[name].d, DARK, n * PAL[name].f))); }
    sv(rail, '--pf', r3(clamp(p / (N - 1))));
    const idx = Math.min(N - 1, Math.floor(p + 0.0005));
    rbs.forEach((b, i) => b.classList.toggle('done', i <= p + 0.001));
    if (idx !== active) {
      active = idx;
      rbs.forEach((b, i) => { b.classList.toggle('cur', i === idx); if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      capN.textContent = `0${idx + 1} / 0${N}`; capT.textContent = STEPS[idx][1];
      if (armed) {
        steps.forEach((s, i) => s.classList.toggle('on', i === idx));
        counters(steps[idx], true);
        capIn.classList.remove('swap'); void capIn.offsetWidth; capIn.classList.add('swap');
      }
    }
    if (armed && lastP < 6.56 && p >= 6.56 && p - lastP < 1.5) confetti();
    lastP = p;
  }

  /* ─────────── confetti at funding ─────────── */
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  const COLS = ['#3DF59A', '#18D8E8', '#6B7BFF', '#F08AE0', '#F7A54A', '#F5E14A', '#FFFFFF'];
  let bits = [], craf = 0;
  function confetti() {
    const r = scene.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pt = svg.createSVGPoint(); pt.x = 327; pt.y = 96; const s = pt.matrixTransform(svg.getScreenCTM());
    const ox = s.x - r.left, oy = s.y - r.top;
    bits = [];
    for (let i = 0; i < 120; i++) {
      const a = Math.random() * Math.PI * 2, v = 2.5 + Math.random() * 7.5;
      bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5.5, w: 4 + Math.random() * 5, h: 3 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5, c: COLS[i % COLS.length], life: 1 });
    }
    cancelAnimationFrame(craf);
    const loop = () => {
      ctx.clearRect(0, 0, r.width, r.height);
      let alive = false;
      for (const b of bits) {
        if (b.life <= 0) continue; alive = true;
        b.vx *= 0.985; b.vy = b.vy * 0.985 + 0.2; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life -= 0.0075;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.globalAlpha = clamp(b.life * 2.2); ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); ctx.restore();
      }
      if (alive) craf = requestAnimationFrame(loop); else ctx.clearRect(0, 0, r.width, r.height);
    };
    craf = requestAnimationFrame(loop);
  }

  /* ─────────── scroll, play, pointer ─────────── */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let target = 0, cur = 0, raf = 0, range = 1, stickyTop = 12;
  const measure = () => { range = Math.max(1, track.offsetHeight - stage.offsetHeight); stickyTop = parseFloat(getComputedStyle(stage).top) || 0; };
  const read = () => clamp((stickyTop - track.getBoundingClientRect().top) / range) * N;
  const tick = () => { raf = 0; const d = target - cur; cur = Math.abs(d) < 0.0008 ? target : cur + d * 0.17; render(cur); if (cur !== target) raf = requestAnimationFrame(tick); };
  // the site header is fixed: it steps aside while the stage is in the way of it
  let pinned = false;
  const pinHeader = () => { const r = track.getBoundingClientRect(), v = armed && r.top <= 76 && r.bottom >= 76; if (v !== pinned) { pinned = v; document.documentElement.classList.toggle('flow-pinned', v); } };
  // the page sets scroll-behavior: smooth, so the play loop asks for instant jumps
  const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' });
  const onScroll = () => { target = read(); pinHeader(); if (!raf) raf = requestAnimationFrame(tick); };

  let playing = false, praf = 0;
  const playBtns = $$('[data-play]'), playLabel = $('[data-play-label]');
  const playUI = () => { playBtns.forEach((b) => b.classList.toggle('playing', playing)); playLabel.textContent = playing ? 'Pause' : 'Watch it build'; };
  const stop = () => { if (!playing) return; playing = false; cancelAnimationFrame(praf); playUI(); };
  const play = () => {
    measure();
    const top = window.scrollY + track.getBoundingClientRect().top - stickyTop, end = top + range;
    let y = window.scrollY, last = 0;
    if (y >= end - 4) { y = top; jump(y); }
    playing = true; playUI();
    const speed = range / 40000;
    const step = (t) => {
      if (!playing) return;
      const dt = last ? Math.min(60, t - last) : 16; last = t;
      y += (y < top ? speed * 16 : speed) * dt;
      if (y >= end) { jump(end); stop(); return; }
      jump(y); praf = requestAnimationFrame(step);
    };
    praf = requestAnimationFrame(step);
  };
  playBtns.forEach((b) => b.addEventListener('click', () => (playing ? stop() : play()), sig));
  ['wheel', 'touchstart'].forEach((e) => window.addEventListener(e, stop, { passive: true, signal: ac.signal }));
  window.addEventListener('keydown', (e) => { if (!(e.target.closest && e.target.closest('[data-play]'))) stop(); }, sig);
  rail.addEventListener('click', (e) => {
    const b = e.target.closest('.rb'); if (!b) return;
    stop(); measure();
    const top = window.scrollY + track.getBoundingClientRect().top - stickyTop;
    window.scrollTo({ top: top + ((+b.dataset.i + 0.9) / N) * range, behavior: 'smooth' });
  }, sig);

  if (window.matchMedia('(hover: hover)').matches) {
    scene.addEventListener('pointermove', (e) => {
      if (!armed) return;
      const r = scene.getBoundingClientRect();
      sv(scene, '--mx', r3(((e.clientX - r.left) / r.width - 0.5) * 2)); sv(scene, '--my', r3(((e.clientY - r.top) / r.height - 0.5) * 2));
    }, sig);
    scene.addEventListener('pointerleave', () => { sv(scene, '--mx', '0'); sv(scene, '--my', '0'); }, sig);
  }

  const arm = () => {
    armed = !reduce.matches;
    how.classList.toggle('armed', armed);
    active = -1;
    if (armed) {
      measure(); target = cur = read(); render(cur);
    } else {
      stop(); steps.forEach((s) => { s.classList.remove('on'); counters(s, false); });
      render(N);
    }
    pinHeader();
  };
  arm();
  reduce.addEventListener('change', arm, sig);
  window.addEventListener('scroll', onScroll, { passive: true, signal: ac.signal });
  window.addEventListener('resize', () => { if (armed) { measure(); onScroll(); } }, sig);
  let ro = null;
  if ('ResizeObserver' in window) { ro = new ResizeObserver(() => { if (armed) { measure(); onScroll(); } }); ro.observe(track); }

  return () => {
    ac.abort(); if (ro) ro.disconnect();
    playing = false; cancelAnimationFrame(raf); cancelAnimationFrame(praf); cancelAnimationFrame(craf);
    $$('[data-count]').forEach((el) => cancelAnimationFrame(el._raf || 0));
    how.classList.remove('armed'); steps.forEach((s) => s.classList.remove('on'));
    document.documentElement.classList.remove('flow-pinned');
  };
}
