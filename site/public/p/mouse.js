/* The mouse on every page: a small glass ball with a ribbon of colour inside, drawn here in code. Its middle is the point that clicks.
   It rolls the way it is moved and lets fall a little golden dust; a click gives one small burst, and over anything clickable it grows and glows. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `
.has-cur, .has-cur * { cursor: none !important; }
.has-cur input, .has-cur textarea { cursor: text !important; }
.cur, .cur-dust { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 100; }
.cur-dust { width: 100%; height: 100%; }
.cur { opacity: 0; transition: opacity .2s ease; will-change: transform; }
.cur.is-visible { opacity: 1; } .cur.is-visible.is-text { opacity: 0; }
.cur i { position: absolute; left: 0; top: 0; border-radius: 50%; transition: transform .3s cubic-bezier(.22, 1, .36, 1), opacity .3s ease; }
.cur .ball { position: absolute; transition: transform .3s cubic-bezier(.22, 1, .36, 1); }
.cur .halo { width: 92px; height: 92px; margin: -46px; opacity: 0; transform: scale(.6); background: radial-gradient(closest-side, rgba(255, 176, 72, .62), rgba(255, 150, 50, .2) 50%, rgba(255, 150, 50, 0)); }
.cur .shadow { width: 38px; height: 38px; margin: -16px 0 0 -18px; background: radial-gradient(closest-side, rgba(24, 12, 5, .5) 45%, rgba(24, 12, 5, 0)); }
.cur.is-hot .halo { transform: none; opacity: 1; } .cur.is-hot .ball { transform: scale(1.4); } .cur.is-hot .shadow { transform: scale(1.4); }`;
  document.head.appendChild(css);
  const cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<i class="halo"></i><i class="shadow"></i><canvas class="ball"></canvas>';
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'cur-dust'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv, cur);
  document.documentElement.classList.add('has-cur');

  /* ---- the glass ball ---- */
  const ballCv = cur.lastChild, bx = ballCv.getContext('2d'), R = 15, q0 = 1.4 * Math.max(1.5, Math.min(2, devicePixelRatio || 1)), r = R * q0, N = Math.ceil(r) * 2 + 2, shot = bx.createImageData(N, N), sph = [];
  ballCv.width = ballCv.height = N; ballCv.style.width = ballCv.style.height = N / q0 + 'px'; ballCv.style.left = ballCv.style.top = -N / q0 / 2 + 'px';
  {
    const c0 = N / 2;                 // every point of the glass that faces us, with its light worked out once
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = (i + .5 - c0) / r, b = (j + .5 - c0) / r, q = a * a + b * b, edge = (1 - Math.sqrt(q)) * r + .5; if (edge <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - q)), fr = Math.pow(1 - z, 2.4), hi = Math.pow(Math.max(0, a * .36 - b * .46 + z * .81), 90) * 1.5;
      const win = Math.pow(Math.max(0, -a * .5 - b * .36 + z * .79), 60) * .5, pool = Math.pow(Math.max(0, (-a * .62 + b * .78) * 1.02), 3.2) * Math.min(1, q * 1.5) * .75;   // the lamp, the window, and the light the glass gathers below
      sph.push([(j * N + i) * 4, a, b, z, fr, hi + win, pool, Math.min(1, edge)]);
    }
  }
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
      const fr = p[4], hi = p[5] * 255, po = p[6], q = (1 - o) * (.1 + .62 * fr), dk = (1 - o) * .62 * Math.pow(p[1] * p[1] + p[2] * p[2], 3) * (1 - fr), k = p[0], al = Math.min(1, o + q + dk + p[5] + po * .55);
      r += 214 * q + hi + 255 * po * .6 + 46 * warm * al; g += 236 * q + hi + 206 * po * .6 + 18 * warm * al; b += 236 * q + hi * .94 + 160 * po * .6;
      d[k] = r / al; d[k + 1] = g / al; d[k + 2] = b / al; d[k + 3] = 255 * al * p[7];
    }
    bx.putImageData(shot, 0, 0);
  }
  roll(.6, .8, .5); paint(0);

  const spot = document.createElement('canvas'); spot.width = spot.height = 32;   // one speck of light, drawn once
  { const c = spot.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff3cf'); g.addColorStop(.16, '#ffd98c'); g.addColorStop(.34, 'rgba(255,160,50,.5)'); g.addColorStop(1, 'rgba(255,140,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
  let mx = 0, my = 0, px = 0, py = 0, sx = 0, sy = 0, carry = 0, bits = [], dirty = null, raf = 0, last = 0, dpr = 1;
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; dirty = null; }; size(); addEventListener('resize', size);
  const speck = (X, Y, vx, vy, big) => { if (bits.length < 140) bits.push([X, Y, vx, vy, 0, .45 + Math.random() * .6, (1.6 + Math.random() * 3.2) * big, Math.random() * 6.28]); };
  function frame(now) {
    const dt = Math.min(.04, last ? (now - last) / 1000 : .016); last = now;
    const sp = Math.hypot(sx, sy);   // it rolls on a little after the hand stops
    if (sp > .02) { const go = 1 - Math.exp(-dt * 11), d = sp * go; roll(-sy / sp, sx / sp, Math.min(.6, d / R * .8)); sx *= 1 - go; sy *= 1 - go; paint(0); }
    if (dirty) x.clearRect(...dirty); dirty = null;
    bits = bits.filter(b => (b[4] += dt) < b[5]);
    if (bits.length) {
      let a = 1e9, b0 = 1e9, c = -1e9, d = -1e9;
      for (const b of bits) {
        const q = Math.exp(-dt * 2.4); b[2] *= q; b[3] = b[3] * q + 70 * dt; b[0] += b[2] * dt; b[1] += b[3] * dt;
        const l = 1 - b[4] / b[5], s = b[6] * 2.4 * (.55 + .45 * l) * dpr; x.globalAlpha = Math.min(1, l * 1.5) * (.75 + .25 * Math.sin(b[7] + b[4] * 22));
        x.drawImage(spot, b[0] * dpr - s / 2, b[1] * dpr - s / 2, s, s);
        a = Math.min(a, b[0] * dpr - s); b0 = Math.min(b0, b[1] * dpr - s); c = Math.max(c, b[0] * dpr + s); d = Math.max(d, b[1] * dpr + s);
      }
      x.globalAlpha = 1; dirty = [a, b0, c - a, d - b0];
    }
    if (bits.length || Math.hypot(sx, sy) > .02) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }   // nothing runs while the mouse rests
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; cur.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    const t = e.target.closest ? e.target : null, text = !!(t && t.closest('input, textarea')), hot = !!(t && t.closest('a, button, label.field, [role=button], canvas.is-hot'));
    cur.classList.toggle('is-text', text); cur.classList.toggle('is-hot', hot && !text);
    const seen = cur.classList.contains('is-visible'); cur.classList.add('is-visible');
    if (seen && !text && !reduce) {
      const dx = mx - px, dy = my - py, d = Math.hypot(dx, dy); sx += dx; sy += dy; carry += d;
      while (carry > 17) { carry -= 17; const k = Math.random(); speck(px + dx * k + (Math.random() - .5) * 6, py + dy * k + (Math.random() - .5) * 6, dx * .6 + (Math.random() - .5) * 26, dy * .6 + (Math.random() - .5) * 26, 1); }
      wake();
    }
    px = mx; py = my;
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('is-visible'));
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || reduce || cur.classList.contains('is-text')) return; for (let k = 0; k < 22; k++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 150; speck(e.clientX, e.clientY, Math.cos(a) * v, Math.sin(a) * v - 25, 1.15); } wake(); });
})();
