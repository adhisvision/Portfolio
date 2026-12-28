/* The flying ball on Home: a clear glass marble with a twisted ribbon of colour inside, drawn here in code (no picture file).
   It lives in the photo's own coordinates (1920 x 1080). It comes in from the window, darts to a new place each time and hangs
   there; it slips away from the mouse, and a quick click catches it: it bursts into dust and comes back. It flies
   round him, never through him: each way is planned on a small map of the screen where he is marked (from his cut-out picture),
   so the ball is always whole, and his face stays clear. It never stops on him or on a word. */
(() => {
  const cover = window.__homeCover; if (!cover) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PW = 1920, PH = 1080;
  const cv = document.createElement('canvas'); cv.id = 'ball'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .8s ease;will-change:transform';
  document.querySelector('.shade').after(cv);
  const x = cv.getContext('2d'), pic = new Image(); let mask = null;
  pic.onload = () => {   // his outline is a black and white picture: turn the white into "solid", the black into "clear"
    const m = document.createElement('canvas'); m.width = pic.naturalWidth; m.height = pic.naturalHeight; const c = m.getContext('2d'); c.drawImage(pic, 0, 0);
    const d = c.getImageData(0, 0, m.width, m.height); for (let k = 0; k < d.data.length; k += 4) d.data[k + 3] = d.data[k]; c.putImageData(d, 0, 0); mask = m;
  }; pic.src = (window.HOME || {}).person || '';

  const LAMP = [.8195 * PW, .44 * PH];
  let full = null;   // where the words, the menu and he are: no stopping there
  const dust = document.createElement('canvas'), dx2 = dust.getContext('2d'); let bits = [], dirty = null, NS = 0;   // the fine dust it leaves
  dust.setAttribute('aria-hidden', 'true'); dust.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none'; cv.before(dust);
  let S = 1, view = [0, 0, 1, 1], dpr = 1, R = 16, side = 0, N = 0, sph = null, shot = null;
  const ballCv = document.createElement('canvas'), bx = ballCv.getContext('2d');
  function fit() {
    const c = cover(); view = [c[2], c[3], c[2] + c[0], c[3] + c[1]]; S = innerWidth / (c[0] * PW); dpr = Math.min(2, devicePixelRatio || 1);
    R = innerWidth < 810 ? 14 : Math.max(17, Math.min(30, innerWidth * .0148));
    side = Math.round(R * 7); cv.style.width = cv.style.height = side + 'px'; cv.width = cv.height = Math.round(side * dpr); full = chart = null;
    dust.width = innerWidth; dust.height = innerHeight; bits = [];
    const q0 = Math.max(1.5, Math.min(2, dpr)), r = R * q0; N = Math.ceil(r) * 2 + 2; NS = N / q0; ballCv.width = ballCv.height = N; shot = bx.createImageData(N, N); sph = [];
    const c0 = N / 2;                 // every point of the glass that faces us, with its light worked out once
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = (i + .5 - c0) / r, b = (j + .5 - c0) / r, q = a * a + b * b, edge = (1 - Math.sqrt(q)) * r + .5; if (edge <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - q)), fr = Math.pow(1 - z, 2.4), hi = Math.pow(Math.max(0, a * .36 - b * .46 + z * .81), 90) * 1.5;
      const win = Math.pow(Math.max(0, -a * .5 - b * .36 + z * .79), 60) * .5, pool = Math.pow(Math.max(0, (-a * .62 + b * .78) * 1.02), 3.2) * Math.min(1, q * 1.5) * .75;   // the lamp, the window, and the light the glass gathers below
      sph.push([(j * N + i) * 4, a, b, z, fr, hi + win, pool, Math.min(1, edge)]);
    }
  }
  /* how the ball is turned (3 x 3); it rolls the way it flies */
  let M = [1, 0, 0, 0, .86, -.5, 0, .5, .86];
  function roll(ax, ay, t) {
    const c = Math.cos(t), s = Math.sin(t), k = 1 - c, A = [c + ax * ax * k, ax * ay * k, ay * s, ax * ay * k, c + ay * ay * k, -ax * s, -ay * s, ax * s, c], o = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[i * 3] * M[j] + A[i * 3 + 1] * M[3 + j] + A[i * 3 + 2] * M[6 + j]);
    M = o;
  }
  function paint(warm) {
    const d = shot.data, m = M;
    for (const p of sph) {
      let r = 0, g = 0, b = 0, o = 0;                      // look into the glass in seven steps, from the front
      const z = p[3], len = 2 * z, kx = -p[1] * .36, ky = -p[2] * .36;
      for (let n = 0; n < 7 && o < .97; n++) {
        const t = (n + .5) / 7 * len, X = p[1] + kx * t, Y = p[2] + ky * t, Z = z - t;
        const u = X * m[0] + Y * m[3] + Z * m[6], v = X * m[1] + Y * m[4] + Z * m[7], w = X * m[2] + Y * m[5] + Z * m[8], h = Math.sqrt(u * u + w * w), R1 = .56 * (1 - v * v * 1.35);
        if (h > R1 || R1 < 0) continue;
        const tw = 2.1 * v, cs = Math.cos(tw), sn = Math.sin(tw), e = u * cs + w * sn, f = -u * sn + w * cs;   // a flat ribbon, twisted along its length: e across it, f off its face
        const th = .15, a = Math.min(1, Math.max(0, (th - Math.abs(f)) * 9)) * Math.min(1, (R1 - h) * 9) * .8 * (1 - o); if (a <= 0) continue;
        const s1 = Math.max(0, Math.min(1, (e / R1 + .12) * 5)), s2 = Math.max(0, Math.min(1, (Math.abs(e / R1) - .62) * 9)), li = 1.06 - n * .07 + f * .5;   // red running into cream, with a fine turquoise edge
        r += (232 + 23 * s1 - (190 + 0) * s2) * li * a; g += (44 + 184 * s1 - 24 * s1 * s2 + 150 * s2 * (1 - s1)) * li * a; b += (30 + 160 * s1 + 160 * s2 * (1 - s1) + 6 * s2) * li * a;
        o += a;
      }
      const fr = p[4], hi = p[5] * 255, po = p[6], q = (1 - o) * (.1 + .62 * fr), dk = (1 - o) * .3 * Math.pow(p[1] * p[1] + p[2] * p[2], 3) * (1 - fr), k = p[0], al = Math.min(1, o + q + dk + p[5] + po * .55);
      r += 214 * q + hi + 255 * po * .6 + 46 * warm * al; g += 236 * q + hi + 206 * po * .6 + 18 * warm * al; b += 236 * q + hi * .94 + 160 * po * .6;
      d[k] = r / al; d[k + 1] = g / al; d[k + 2] = b / al; d[k + 3] = 255 * al * p[7];
    }
    bx.putImageData(shot, 0, 0);
  }
  function sprinkle(X, Y, n, sp) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, q = Math.random() * sp; bits.push([X + Math.cos(a) * R * .5, Y + Math.sin(a) * R * .5, Math.cos(a) * q, Math.sin(a) * q, 0, .5 + Math.random() * .8, .5 + Math.random() * 1, Math.random()]); } }
  function drawDust(dt) {
    if (dirty) dx2.clearRect(dirty[0], dirty[1], dirty[2] - dirty[0], dirty[3] - dirty[1]); dirty = null; if (!bits.length) return;
    let q = [1e9, 1e9, -1e9, -1e9]; bits = bits.filter(b => (b[4] += dt) < b[5]);
    for (const b of bits) {
      const dr = Math.exp(-dt * 2.6); b[2] *= dr; b[3] = b[3] * dr + 14 * dt; b[0] += b[2] * dt; b[1] += b[3] * dt;
      const l = 1 - b[4] / b[5]; dx2.globalAlpha = l * l * .85; dx2.fillStyle = b[7] < .16 ? '#ff6a4d' : b[7] < .3 ? '#8fe6df' : '#fff1d6'; dx2.beginPath(); dx2.arc(b[0], b[1], b[6] * (.5 + .5 * l), 0, 7); dx2.fill();
      q = [Math.min(q[0], b[0] - 3), Math.min(q[1], b[1] - 3), Math.max(q[2], b[0] + 3), Math.max(q[3], b[1] + 3)];
    }
    dx2.globalAlpha = 1; if (q[2] > q[0]) dirty = q;
  }

  /* ---- the roaming ---- */
  const rnd = (a, b) => a + Math.random() * (b - a), sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const toX = v => (v / PW - view[0]) * PW * S, toY = v => (v / PH - view[1]) * PH * S;   // photo -> screen
  let body = null;   // his outline, small, to look up
  function onHim(X, Y, a = 0, b = 0) {
    if (!body && mask) { const c = document.createElement('canvas'); c.width = 192; c.height = 108; const g = c.getContext('2d'); g.drawImage(mask, 0, 0, 192, 108); body = g.getImageData(0, 0, 192, 108).data; }
    if (!body) return false; const i = Math.floor((X / S / PW + view[0] + a) * 192), j = Math.floor((Y / S / PH + view[1] + b) * 108);
    return i >= 0 && i < 192 && j >= 0 && j < 108 && body[(j * 192 + i) * 4 + 3] > 90;
  }
  /* the map: squares of about 18 px. 1 = free, 40 = in front of him (only where there is no other way, as on a phone), 5 = low, under the chair, past his standing leg, 0 = his face, never */
  let chart = null;
  function map() {
    if (chart && (chart.ok || !mask)) return chart;
    const Q = Math.max(11, Math.min(18, innerWidth / 60)), w = Math.ceil(innerWidth / Q), h = Math.ceil(innerHeight / Q), cost = new Float32Array(w * h).fill(1), near = new Uint8Array(w * h), F = (window.HOME || {}).face || [.55, .28];
    const ring = (r, X, Y) => { if (onHim(X, Y)) return true; for (let k = 0; k < 12; k++) if (onHim(X + Math.cos(k * .5236) * r, Y + Math.sin(k * .5236) * r)) return true; return false; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = (i + .5) * Q, Y = (j + .5) * Q, k = j * w + i; if (!mask) continue;
      if (ring(R * 1.35, X, Y) || ring(R * .7, X, Y)) cost[k] = Y / S / PH + view[1] > .855 ? 5 : 40; else if (ring(R * 2, X, Y)) near[k] = 1;
      const fx = (X / S / PW + view[0] - F[0]) * PW / (120 + R / S), fy = (Y / S / PH + view[1] - F[1] + .01) * PH / (165 + R / S); if (fx * fx + fy * fy < 1) cost[k] = 0;
    }
    return chart = { ok: !!mask, Q, w, h, cost, near, at: (X, Y) => Math.max(0, Math.min(h - 1, Math.floor(Y / Q))) * w + Math.max(0, Math.min(w - 1, Math.floor(X / Q))) };
  }
  function clear(a, b) {   // the dearest square on a straight line between two points (Infinity: his face)
    const m = map(), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / m.Q * 2) + 1; let top = 1; for (let k = 0; k <= n; k++) { const c = m.cost[m.at(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)]; if (!c) return Infinity; top = Math.max(top, c); } return top;
  }
  function route(A, B) {   // the shortest way round him, on the map (A*), then pulled straight
    if (clear(A, B) === 1) return [A, B];
    const m = map(), { w, h, cost } = m, s0 = m.at(A[0], A[1]), g1 = m.at(B[0], B[1]), dist = new Float32Array(w * h).fill(1e9), from = new Int32Array(w * h).fill(-1), open = [[0, s0]]; dist[s0] = 0;
    const gx = g1 % w, gy = (g1 / w) | 0;
    while (open.length) {
      let b = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[b][0]) b = k; const c = open[b][1]; open[b] = open[open.length - 1]; open.pop(); if (c === g1) break;
      const cx = c % w, cy = (c / w) | 0;
      for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) {
        const X = cx + x, Y = cy + y; if ((!x && !y) || X < 0 || Y < 0 || X >= w || Y >= h) continue; const n = Y * w + X; if (!cost[n] && cost[c]) continue;
        const d = dist[c] + Math.hypot(x, y) * ((cost[n] || 90) + m.near[n] * .6); if (d < dist[n] - 1e-4) { dist[n] = d; from[n] = c; open.push([d + Math.hypot(X - gx, Y - gy), n]); }
      }
    }
    let P = [B], c = from[g1]; while (c >= 0 && c !== s0) { P.push([(c % w + .5) * m.Q, (((c / w) | 0) + .5) * m.Q]); c = from[c]; } P.push(A); P.reverse();
    const out = [P[0]]; let i = 0;
    while (i < P.length - 1) { let k = P.length - 1; for (; k > i + 1; k--) { let top = 1; for (let q = i; q <= k; q++) top = Math.max(top, m.cost[m.at(P[q][0], P[q][1])] || 1); if (clear(P[i], P[k]) <= top && (top === 1 || k - i < 5)) break; } out.push(P[k]); i = k; }
    return out;
  }
  function taken(X, Y) {
    if (!full) full = [...document.querySelectorAll('.words span, .topbar a, .foot')].map(e => e.getBoundingClientRect()).filter(r => r.width);
    const m = R * 2; if (full.some(r => X > r.left - m && X < r.right + m && Y > r.top - m * .6 && Y < r.bottom + m * .6)) return true;
    const m2 = map(), c = m2.at(X, Y); return m2.cost[c] !== 1 || !!m2.near[c];   // on him, or touching him
  }
  let px = 0, py = 0, vx = 0, vy = 0, T = 0, last = 0, away = false, leg = null, rest = 0, seen = [], mx = -1e4, my = -1e4, scare = 0, quick = 0, gone = 0, drop = 0;
  function pick(hop) {   // a free place that is not near where it has just been, and far from the mouse; hop: a short jump
    let best = null, top = -1;
    for (let k = 0, ok = 0; k < 260 && ok < 26; k++) {
      const X = rnd(R * 3, innerWidth - R * 3), Y = rnd(innerHeight * .11, innerHeight * .88); if (taken(X, Y)) continue; ok++;
      const x1 = (X / S / PW + view[0]) * PW, y1 = (Y / S / PH + view[1]) * PH, d = Math.min(1, ...seen.map((q, n) => Math.hypot(toX(q[0]) - X, toY(q[1]) - Y) / Math.hypot(innerWidth, innerHeight) * (n ? 2 : 1.7) + n * .12));
      const w = (hop ? .5 - Math.abs(Math.hypot(toX(px) - X, toY(py) - Y) / innerWidth - .16) * 2 : d) + Math.random() * .4 - (Math.hypot(X - mx, Y - my) < 260 ? 1.2 : 0); if (w > top) { top = w; best = [x1, y1]; }
    }
    return best || [px, py];
  }
  function go(to, fast) {   // one dart: it leaves in a flash and brakes hard
    let P = route([toX(px), toY(py)], [toX(to[0]), toY(to[1])]);
    if (P.length === 2) {   // nothing in the way: a loose curve instead of a straight line, if there is room for it
      const [a, b] = P, dx = b[0] - a[0], dy = b[1] - a[1];
      for (let n = 0; n < 6; n++) { const k = rnd(-.26, .26), q = [a[0] + dx * rnd(.35, .6) - dy * k, a[1] + dy * .5 + dx * k]; if (q[1] > R * 2 && q[1] < innerHeight - R * 2 && clear(a, q) === 1 && clear(q, b) === 1) { P = [a, q, b]; break; } }
    }
    const worst = Q => { let t = 1; for (let k = 1; k < Q.length; k++) t = Math.max(t, clear(Q[k - 1], Q[k])); return t; }, limit = worst(P);
    for (let n = 0, c = .25; n < 4 && P.length > 2; n++) {   // round the corners, as far as he leaves room for it
      const o = [P[0]]; for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1]; if (k) o.push([a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c]); if (k < P.length - 2) o.push([b[0] + (a[0] - b[0]) * c, b[1] + (a[1] - b[1]) * c]); } o.push(P[P.length - 1]);
      if (worst(o) <= limit) P = o; else if (c > .06) { c *= .5; n--; } else break;
    }
    const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    const d = L[L.length - 1] / S || 1;
    leg = { p: P.map(q => [(q[0] / S / PW + view[0]) * PW, (q[1] / S / PH + view[1]) * PH]), l: L, k: 0, t: 0, d: Math.max(fast ? .34 : .55, d / (fast ? 1100 : rnd(560, 820)) * (S > .5 ? 1 : 1.1)) };
    seen.unshift(to); seen.length = Math.min(4, seen.length);
  }
  function place() { fit(); leg = null; rest = .2; const a = pick(); px = a[0]; py = a[1]; vx = vy = 0; seen = [a]; }
  function render() {
    const c = side / 2, slow = 1 - sm(20, 260, Math.hypot(vx, vy)), sx = toX(px) + (Math.sin(T * 7.3) * .1 + Math.sin(T * 2.1) * .16) * R * slow, sy = toY(py) + (Math.sin(T * 5.9 + 1) * .1 + Math.sin(T * 2.7) * .26) * R * slow;
    const sp = Math.hypot(vx, vy), a = Math.atan2(vy, vx), st = Math.min(.12, sp / 9000), warm = 1 - sm(60, 430, Math.hypot(px - LAMP[0], py - LAMP[1]));
    cv.style.transform = `translate3d(${(sx - c).toFixed(1)}px,${(sy - c).toFixed(1)}px,0)`;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); paint(warm);
    x.setTransform(dpr, 0, 0, dpr, c * dpr, c * dpr);
    if (warm > .01) { const g = x.createRadialGradient(0, 0, R * .8, 0, 0, R * 2.6); g.addColorStop(0, `rgba(255,190,96,${(.42 * warm).toFixed(3)})`); g.addColorStop(1, 'rgba(255,176,80,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 2.6, 0, 7); x.fill(); }
    x.rotate(a);
    x.scale(1 + st, 1 - st); x.rotate(-a); x.drawImage(ballCv, -NS / 2, -NS / 2, NS, NS);
  }
  function step(now) {
    requestAnimationFrame(step);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; if (away) return; T += dt;
    const ox = px, oy = py;
    if (gone > 0) { drawDust(dt); if ((gone -= dt) <= 0) { px = view[0] * PW - R * 3 / S; py = rnd(.14, .24) * PH; vx = vy = 0; seen = []; leg = null; rest = 0; cv.style.transition = 'none'; cv.style.opacity = 1; } return; }   // caught: it is back in a moment
    const mdx = toX(px) - mx, mdy = toY(py) - my, md = Math.hypot(mdx, mdy); scare = Math.max(0, scare - dt);
    if (md < R * 4.2 && scare <= 0) { scare = .42; leg = null; go(pick(Math.random() < .6), true); quick = Math.random() < .4 ? 1 : 0; }   // the mouse is close: off it goes
    if (leg) {
      leg.t = Math.min(1, leg.t + dt / leg.d); const t = leg.t, e = 1 - Math.pow(1 - Math.min(1, t * (.35 + .65 * Math.min(1, t * 5))), 2.6), P = leg.p, L = leg.l, at = e * L[L.length - 1]; while (leg.k < L.length - 2 && L[leg.k + 1] < at) leg.k++;
      const k = leg.k, u = Math.min(1, (at - L[k]) / (L[k + 1] - L[k] || 1)); px = P[k][0] + (P[k + 1][0] - P[k][0]) * u; py = P[k][1] + (P[k + 1][1] - P[k][1]) * u; if (t === 1) { leg = null; if (quick > 0) { quick--; rest = .08; } else rest = rnd(.8, 2.4); }
    } else if ((rest -= dt) <= 0) { if (!quick && Math.random() < .35) quick = 1 + (Math.random() < .4); go(pick(quick > 0), quick > 0); }   // sometimes two or three quick jumps in a row
    vx = (px - ox) / dt; vy = (py - oy) / dt;
    const sp = Math.hypot(vx, vy); if (sp > 1) roll(-vy / sp, vx / sp, Math.min(.5, sp * S * dt / R * .3)); roll(.6, .8, dt * .8);
    drop += sp * S * dt; while (drop > 13) { drop -= 13; sprinkle(toX(px), toY(py), 1, 34); }
    drawDust(dt); render();
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { mx = my = -1e4; });
  addEventListener('pointerdown', e => {   // caught
    if (reduce || away || gone > 0 || Math.hypot(e.clientX - toX(px), e.clientY - toY(py)) > R * (e.pointerType === 'mouse' ? 1.7 : 2.4)) return;
    sprinkle(toX(px), toY(py), 70, 330); cv.style.transition = 'opacity .12s ease'; cv.style.opacity = 0; gone = 3;
  }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(place, 180); });
  // moving to another page zooms the room: it steps out of the way, and is back when Home is
  const z0 = window.__homeZoom; if (z0) window.__homeZoom = (z, c) => { z0(z, c); away = z !== 1; cv.style.transition = away ? 'opacity .15s ease' : 'opacity .8s ease'; cv.style.opacity = dust.style.opacity = away ? 0 : 1; };
  const start = () => { place(); if (!reduce) { px = view[0] * PW - R * 3 / S; py = rnd(.14, .24) * PH; rest = 0; } render(); cv.style.opacity = 1; if (!reduce) requestAnimationFrame(step); };   // it comes in from the window on the left
  const wait = () => { if (document.body.classList.contains('intro') || !cover()[0] || ((window.HOME || {}).person && !mask)) setTimeout(wait, 300); else setTimeout(start, 900); };
  wait();
})();
