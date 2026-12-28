/* The mouse on every page: a small wooden wand (wand.webp, our own drawing). Its glowing tip is the point that clicks.
   Moving it lets fall a little golden dust, a click gives one small burst, and over anything clickable the tip shines more. */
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
.cur img { position: absolute; left: -4px; top: -4px; width: 86px; height: 90px; max-width: none; transform-origin: 4px 4px; }
.cur i { position: absolute; left: 0; top: 0; border-radius: 50%; transition: transform .3s cubic-bezier(.22, 1, .36, 1), opacity .3s ease; }
.cur .halo { width: 72px; height: 72px; margin: -36px; opacity: .8; background: radial-gradient(closest-side, rgba(255, 176, 72, .5), rgba(255, 150, 50, .16) 45%, rgba(255, 150, 50, 0)); }
.cur .tip { width: 17px; height: 17px; margin: -8.5px; background: radial-gradient(closest-side, #fffdf4 0 22%, rgba(255, 226, 150, .95) 40%, rgba(255, 170, 60, .4) 70%, rgba(255, 170, 60, 0)); }
.cur.is-hot .halo { transform: scale(1.55); opacity: 1; } .cur.is-hot .tip { transform: scale(1.4); }`;
  document.head.appendChild(css);
  const cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<img src="wand.webp" alt=""><i class="halo"></i><i class="tip"></i>';
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.className = 'cur-dust'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv, cur);
  const img = cur.firstChild, root = document.documentElement;
  const ready = () => root.classList.add('has-cur');   // the normal arrow stays until the wand is there
  if (img.complete && img.naturalWidth) ready(); else img.onload = ready;

  const spot = document.createElement('canvas'); spot.width = spot.height = 32;   // one speck of light, drawn once
  { const c = spot.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff3cf'); g.addColorStop(.16, '#ffd98c'); g.addColorStop(.34, 'rgba(255,160,50,.5)'); g.addColorStop(1, 'rgba(255,140,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
  let mx = 0, my = 0, px = 0, py = 0, tilt = 0, lean = 0, carry = 0, bits = [], dirty = null, raf = 0, last = 0, dpr = 1;
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; dirty = null; }; size(); addEventListener('resize', size);
  const speck = (X, Y, vx, vy, big) => { if (bits.length < 140) bits.push([X, Y, vx, vy, 0, .45 + Math.random() * .6, (1.6 + Math.random() * 3.2) * big, Math.random() * 6.28]); };
  function frame(now) {
    const dt = Math.min(.04, last ? (now - last) / 1000 : .016); last = now;
    tilt += (lean - tilt) * Math.min(1, dt * 9); lean *= Math.exp(-dt * 7);
    img.style.transform = 'rotate(' + tilt.toFixed(2) + 'deg)';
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
    if (bits.length || Math.abs(tilt) > .05 || Math.abs(lean) > .05) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }   // nothing runs while the mouse rests
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; cur.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    const t = e.target.closest ? e.target : null, text = !!(t && t.closest('input, textarea')), hot = !!(t && t.closest('a, button, label.field, [role=button], canvas.is-hot'));
    cur.classList.toggle('is-text', text); cur.classList.toggle('is-hot', hot && !text);
    const seen = cur.classList.contains('is-visible'); cur.classList.add('is-visible');
    if (seen && !text && !reduce) {
      const dx = mx - px, dy = my - py, d = Math.hypot(dx, dy); lean = Math.max(-13, Math.min(13, lean + dx * .22)); carry += d;
      while (carry > 11) { carry -= 11; const k = Math.random(); speck(px + dx * k + (Math.random() - .5) * 6, py + dy * k + (Math.random() - .5) * 6, dx * .6 + (Math.random() - .5) * 26, dy * .6 + (Math.random() - .5) * 26, 1); }
      wake();
    }
    px = mx; py = my;
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('is-visible'));
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || reduce || cur.classList.contains('is-text')) return; for (let k = 0; k < 22; k++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 150; speck(e.clientX, e.clientY, Math.cos(a) * v, Math.sin(a) * v - 25, 1.15); } wake(); });
})();
