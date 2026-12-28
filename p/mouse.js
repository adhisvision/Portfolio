/* The mouse on every page: a small ball of clear glass with a white feather floating inside (feather.webp, our own drawing). Its middle is
   the point that clicks. The feather sways slowly and drifts when the ball is moved. A little golden dust falls behind it, a click gives one
   small burst, and over anything clickable the ball grows and glows. */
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
.cur .halo { width: 74px; height: 74px; margin: -37px; opacity: 0; transform: scale(.6); background: radial-gradient(closest-side, rgba(255, 176, 72, .62), rgba(255, 150, 50, .2) 50%, rgba(255, 150, 50, 0)); }
.cur .shadow { width: 27px; height: 27px; margin: -11.5px 0 0 -12.5px; background: radial-gradient(closest-side, rgba(24, 12, 5, .5) 45%, rgba(24, 12, 5, 0)); }
.cur.is-hot .halo { transform: none; opacity: 1; } .cur.is-hot .ball { transform: scale(1.6); } .cur.is-hot .shadow { transform: scale(1.6); }`;
  document.head.appendChild(css);
  const cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<i class="halo"></i><i class="shadow"></i><canvas class="ball"></canvas>';
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'cur-dust'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv, cur);
  document.documentElement.classList.add('has-cur');

  /* ---- the glass ball ---- */
  const ballCv = cur.lastChild, bx = ballCv.getContext('2d'), R = 10, q0 = 1.8 * Math.max(1, Math.min(2, devicePixelRatio || 1)), r = R * q0, N = Math.ceil(r) * 2 + 2, c0 = N / 2;
  ballCv.width = ballCv.height = N; ballCv.style.width = ballCv.style.height = N / q0 + 'px'; ballCv.style.left = ballCv.style.top = -N / q0 / 2 + 'px';
  const layer = f => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), m = g.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = (i + .5 - c0) / r, b = (j + .5 - c0) / r, q = a * a + b * b, edge = Math.min(1, (1 - Math.sqrt(q)) * r + .5); if (edge > 0) { const v = f(a, b, Math.sqrt(Math.max(0, 1 - q)), q); m.data.set([v[0], v[1], v[2], 255 * edge * v[3]], (j * N + i) * 4); } } g.putImageData(m, 0, 0); return c; };
  const back = layer((a, b, z, q) => { const low = Math.pow(Math.max(0, -a * .55 + b * .75), 2) * Math.min(1, q * 1.4) * 1.5, rim = Math.pow(1 - z, 1.7), k = Math.min(1, low); return [58 + 190 * k, 54 + 186 * k, 52 + 178 * k, Math.min(.94, .34 + .5 * rim + .3 * k)]; });   // clear glass, a little smoky so that the white feather shows on white pages too
  const front = layer((a, b, z) => { const lamp = Math.pow(Math.max(0, a * .4 - b * .5 + z * .77), 60) * 1.3, win = Math.pow(Math.max(0, -a * .52 - b * .42 + z * .74), 44) * .42, rim = Math.pow(1 - z, 3) * .5, o = Math.min(1, lamp + win + rim); return [255, 236 + 19 * Math.min(1, lamp), 228 + 27 * Math.min(1, lamp), o]; });
  const quill = new Image(); let fx = 0, fy = 0, fvx = 0, fvy = 0, turn = 0, T = 0; quill.src = 'feather.webp'; quill.onload = () => paint();
  function paint() {
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, N, N); bx.drawImage(back, 0, 0);
    if (quill.naturalWidth) {
      const s = r * 1.5; bx.save(); bx.beginPath(); bx.arc(c0, c0, r * .95, 0, 7); bx.clip();
      bx.translate(c0 + fx * q0, c0 + (fy + Math.sin(T * 1.3) * .7) * q0); bx.rotate(turn + Math.sin(T * .7) * .42 + Math.sin(T * 1.6 + 1) * .1); bx.rotate(.785); bx.scale(1, 1.45 * (.84 + .16 * Math.cos(T * .8))); bx.rotate(-.785);   // it sways, and shows a little of its edge as it turns
      bx.shadowColor = 'rgba(20, 14, 10, .7)'; bx.shadowBlur = 1.6 * q0; bx.shadowOffsetY = .5 * q0; bx.drawImage(quill, -s / 2, -s / 2, s, s); bx.restore();
    }
    bx.drawImage(front, 0, 0);
  }
  paint();

  const spot = document.createElement('canvas'); spot.width = spot.height = 32;   // one speck of light, drawn once
  { const c = spot.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff3cf'); g.addColorStop(.16, '#ffd98c'); g.addColorStop(.34, 'rgba(255,160,50,.5)'); g.addColorStop(1, 'rgba(255,140,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
  let mx = 0, my = 0, px = 0, py = 0, sx = 0, sy = 0, over = false, carry = 0, bits = [], dirty = null, raf = 0, last = 0, dpr = 1;
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; dirty = null; }; size(); addEventListener('resize', size);
  const speck = (X, Y, vx, vy, big) => { if (bits.length < 140) bits.push([X, Y, vx, vy, 0, .45 + Math.random() * .6, (1.2 + Math.random() * 2.2) * big, Math.random() * 6.28]); };
  function frame(now) {
    const dt = Math.min(.04, last ? (now - last) / 1000 : .016); last = now;
    T += dt; const kx = Math.max(-40, Math.min(40, sx)), ky = Math.max(-40, Math.min(40, sy)); sx = sy = 0;   // the ball goes, the feather stays behind a moment, then drifts back
    fvx += -kx * 2.4 - fx * 60 * dt; fvy += -ky * 2.4 - fy * 60 * dt; const slow = Math.exp(-dt * 5); fvx *= slow; fvy *= slow; fx += fvx * dt; fy += fvy * dt;
    const far = Math.hypot(fx, fy); if (far > 2) { fx *= 2 / far; fy *= 2 / far; } turn = Math.max(-.35, Math.min(.35, fx * .12)); if (over) paint();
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
    if (bits.length || (over && !reduce && !document.hidden)) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }   // it floats while the mouse is on the page, and nothing runs when it has left
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; cur.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    const t = e.target.closest ? e.target : null, text = !!(t && t.closest('input, textarea')), hot = !!(t && t.closest('a, button, label.field, [role=button], canvas.is-hot'));
    cur.classList.toggle('is-text', text); cur.classList.toggle('is-hot', hot && !text);
    const seen = cur.classList.contains('is-visible'); cur.classList.add('is-visible'); over = true;
    if (seen && !text && !reduce) {
      const dx = mx - px, dy = my - py, d = Math.hypot(dx, dy); sx += dx; sy += dy; carry += d;
      while (carry > 17) { carry -= 17; const k = Math.random(); speck(px + dx * k + (Math.random() - .5) * 6, py + dy * k + (Math.random() - .5) * 6, dx * .6 + (Math.random() - .5) * 26, dy * .6 + (Math.random() - .5) * 26, 1); }
      wake();
    }
    px = mx; py = my;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { cur.classList.remove('is-visible'); over = false; });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || reduce || cur.classList.contains('is-text')) return; for (let k = 0; k < 22; k++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 150; speck(e.clientX, e.clientY, Math.cos(a) * v, Math.sin(a) * v - 25, 1.15); } wake(); });
})();
