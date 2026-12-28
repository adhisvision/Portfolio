/* The flying ball on Home: a small cream ball with red dots, drawn here in code (no picture file).
   It lives in the photo's own coordinates (1920 x 1080), so it keeps to the room on every screen. It comes in from the window, then roams:
   each time a new way to a new place, where it floats a moment. It is always behind him (his outline is cut out of it), so it
   never covers his face, and it never stops on a word. Near the lamp it catches the warm light. It loads after the page is up. */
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
  let S = 1, view = [0, 0, 1, 1], dpr = 1, R = 16, side = 0, N = 0, sph = null, shot = null;
  const ballCv = document.createElement('canvas'), bx = ballCv.getContext('2d');
  function fit() {
    const c = cover(); view = [c[2], c[3], c[2] + c[0], c[3] + c[1]]; S = innerWidth / (c[0] * PW); dpr = Math.min(2, devicePixelRatio || 1);
    R = innerWidth < 810 ? 11 : Math.max(14, Math.min(24, innerWidth * .0118));
    side = Math.round(R * 7); cv.style.width = cv.style.height = side + 'px'; cv.width = cv.height = Math.round(side * dpr); full = null;
    N = Math.ceil(R * dpr) * 2 + 2; ballCv.width = ballCv.height = N; shot = bx.createImageData(N, N); sph = [];
    const r = R * dpr, c0 = N / 2;                 // every point of the ball that faces us, with its light worked out once
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = (i + .5 - c0) / r, b = (j + .5 - c0) / r, q = a * a + b * b, edge = (1 - Math.sqrt(q)) * r + .5; if (edge <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - q)), dif = Math.max(0, a * .52 - b * .62 + z * .58), rim = Math.max(0, -a * .8 - b * .2) * (1 - z), sp = Math.pow(Math.max(0, a * .33 - b * .42 + z * .845), 38);
      sph.push([(j * N + i) * 4, a, b, z, .2 + dif * .92 + rim * .22, sp * 150, Math.min(1, edge)]);
    }
  }
  /* how the ball is turned (3 x 3); it rolls the way it flies */
  let M = [1, 0, 0, 0, .86, -.5, 0, .5, .86];
  function roll(ax, ay, t) {
    const c = Math.cos(t), s = Math.sin(t), k = 1 - c, A = [c + ax * ax * k, ax * ay * k, ay * s, ax * ay * k, c + ay * ay * k, -ax * s, -ay * s, ax * s, c], o = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[i * 3] * M[j] + A[i * 3 + 1] * M[3 + j] + A[i * 3 + 2] * M[6 + j]);
    M = o;
  }
  const G = 1.618, DOTS = [];   // twelve dots, evenly round the ball
  for (const a of [-1, 1]) for (const b of [-G, G]) { const l = Math.hypot(1, G); DOTS.push([0, a / l, b / l], [a / l, b / l, 0], [b / l, 0, a / l]); }
  function paint(warm) {
    const turned = DOTS.map(q => [M[0] * q[0] + M[1] * q[1] + M[2] * q[2], M[3] * q[0] + M[4] * q[1] + M[5] * q[2], M[6] * q[0] + M[7] * q[1] + M[8] * q[2]]).filter(q => q[2] > -.45);
    const d = shot.data;
    for (const p of sph) {
      let h = 0; for (const q of turned) h = Math.max(h, p[1] * q[0] + p[2] * q[1] + p[3] * q[2]);
      const red = Math.min(1, Math.max(0, (h - .935) * 26 + .5)), l = p[4], e = p[5], k = p[0];
      d[k] = (246 - 42 * red) * l * (1 + .3 * warm) + e; d[k + 1] = (228 - 180 * red) * l * (1 + .08 * warm) + e; d[k + 2] = (190 - 160 * red) * l * (1 - .22 * warm) + e * .9; d[k + 3] = 255 * p[6];
    }
    bx.putImageData(shot, 0, 0);
  }

  /* ---- the roaming ---- */
  const rnd = (a, b) => a + Math.random() * (b - a), sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const toX = v => (v / PW - view[0]) * PW * S, toY = v => (v / PH - view[1]) * PH * S;   // photo -> screen
  let body = null;   // his outline, small, to look up
  function taken(X, Y) {
    if (!full) full = [...document.querySelectorAll('.words span, .topbar a, .foot')].map(e => e.getBoundingClientRect()).filter(r => r.width);
    const m = R * 2.2; if (full.some(r => X > r.left - m && X < r.right + m && Y > r.top - m * .6 && Y < r.bottom + m * .6)) return true;
    if (!body && mask) { const c = document.createElement('canvas'); c.width = 96; c.height = 54; const g = c.getContext('2d'); g.drawImage(mask, 0, 0, 96, 54); body = g.getImageData(0, 0, 96, 54).data; }
    if (!body) return false;
    const u = X / S / PW + view[0], v = Y / S / PH + view[1];   // on him, or half hidden by him
    for (const [a, b] of [[0, 0], [-.025, 0], [.025, 0], [0, -.04], [0, .04]]) { const i = Math.floor((u + a) * 96), j = Math.floor((v + b) * 54); if (i >= 0 && i < 96 && j >= 0 && j < 54 && body[(j * 96 + i) * 4 + 3] > 60) return true; }
    return false;
  }
  let px = 0, py = 0, vx = 0, vy = 0, T = 0, last = 0, away = false, leg = null, rest = 0, seen = [];
  function pick() {   // a free place that is not near where it has just been
    let best = null, top = -1;
    for (let k = 0; k < 40; k++) {
      const X = rnd(R * 3, innerWidth - R * 3), Y = rnd(innerHeight * .11, innerHeight * .88); if (taken(X, Y)) continue;
      const x1 = (X / S / PW + view[0]) * PW, y1 = (Y / S / PH + view[1]) * PH, d = Math.min(1, ...seen.map((q, n) => Math.hypot(toX(q[0]) - X, toY(q[1]) - Y) / Math.hypot(innerWidth, innerHeight) * (n ? 2 : 1.7) + n * .12));
      const w = d + Math.random() * .45; if (w > top) { top = w; best = [x1, y1]; }
    }
    return best || [(view[0] + .1) * PW, .2 * PH];
  }
  function go(to) {   // one leg: a loose curve that starts and ends slowly
    const dx = to[0] - px, dy = to[1] - py, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, a = rnd(-.38, .38) * d, b = rnd(-.38, .38) * d;
    leg = { p: [[px, py], [px + dx * .3 + nx * a, py + dy * .3 + ny * a], [px + dx * .72 + nx * b, py + dy * .72 + ny * b], to], t: 0, d: Math.max(2.2, d / rnd(190, 250) / Math.sqrt(S > .5 ? 1 : 1.3)) };
    seen.unshift(to); seen.length = Math.min(4, seen.length);
  }
  function place() { fit(); leg = null; rest = .2; const a = pick(); px = a[0]; py = a[1]; vx = vy = 0; seen = [a]; }
  function render() {
    const c = side / 2, slow = 1 - sm(20, 160, Math.hypot(vx, vy)), sx = toX(px), sy = toY(py) + Math.sin(T * 1.9) * R * .32 * slow;
    const sp = Math.hypot(vx, vy), a = Math.atan2(vy, vx), st = Math.min(.05, sp / 6000), warm = 1 - sm(60, 430, Math.hypot(px - LAMP[0], py - LAMP[1]));
    cv.style.transform = `translate3d(${(sx - c).toFixed(1)}px,${(sy - c).toFixed(1)}px,0)`;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); paint(warm);
    x.setTransform(dpr, 0, 0, dpr, c * dpr, c * dpr);
    if (warm > .01) { const g = x.createRadialGradient(0, 0, R * .8, 0, 0, R * 2.6); g.addColorStop(0, `rgba(255,190,96,${(.42 * warm).toFixed(3)})`); g.addColorStop(1, 'rgba(255,176,80,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 2.6, 0, 7); x.fill(); }
    x.rotate(a); const len = R * (1 + 2.3 * (1 - slow)), g = x.createLinearGradient(-len, 0, 0, 0); g.addColorStop(0, 'rgba(246,228,190,0)'); g.addColorStop(1, `rgba(246,228,190,${(.2 * (1 - slow)).toFixed(3)})`);   // a soft streak, only while it moves
    x.fillStyle = g; x.beginPath(); x.moveTo(-len, 0); x.quadraticCurveTo(-len * .4, -R * .8, 0, -R * .92); x.lineTo(0, R * .92); x.quadraticCurveTo(-len * .4, R * .8, -len, 0); x.fill();
    x.scale(1 + st, 1 - st); x.rotate(-a); const n = N / dpr; x.drawImage(ballCv, -n / 2, -n / 2, n, n);
    if (mask) {   // he is in front: cut his outline out of it
      x.setTransform(dpr, 0, 0, dpr, (c - sx) * dpr, (c - sy) * dpr); x.globalCompositeOperation = 'destination-out';
      x.drawImage(mask, -view[0] * PW * S, -view[1] * PH * S, PW * S, PH * S); x.globalCompositeOperation = 'source-over';
    }
  }
  function step(now) {
    requestAnimationFrame(step);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; if (away) return; T += dt;
    const ox = px, oy = py;
    if (leg) {
      leg.t = Math.min(1, leg.t + dt / leg.d); const t = leg.t, e = t * t * (3 - 2 * t), q = 1 - e, P = leg.p, f = k => q * q * q * P[0][k] + 3 * q * q * e * P[1][k] + 3 * q * e * e * P[2][k] + e * e * e * P[3][k];
      px = f(0); py = f(1); if (t === 1) { leg = null; rest = Math.random() < .3 ? .15 : rnd(.9, 2.1); }
    } else if ((rest -= dt) <= 0) go(pick());
    vx = (px - ox) / dt; vy = (py - oy) / dt;
    const sp = Math.hypot(vx, vy); if (sp > 1) roll(-vy / sp, vx / sp, sp * S * dt / R * .4); roll(.6, .8, dt * .35);
    render();
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(place, 180); });
  // moving to another page zooms the room: it steps out of the way, and is back when Home is
  const z0 = window.__homeZoom; if (z0) window.__homeZoom = (z, c) => { z0(z, c); away = z !== 1; cv.style.transition = away ? 'opacity .15s ease' : 'opacity .8s ease'; cv.style.opacity = away ? 0 : 1; };
  const start = () => { place(); if (!reduce) { px = view[0] * PW - R * 3 / S; py = rnd(.14, .24) * PH; rest = 0; } render(); cv.style.opacity = 1; if (!reduce) requestAnimationFrame(step); };   // it comes in from the window on the left
  const wait = () => { if (document.body.classList.contains('intro') || !cover()[0]) setTimeout(wait, 300); else setTimeout(start, 900); };
  wait();
})();
