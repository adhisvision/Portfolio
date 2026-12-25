/* The brass firefly on Home (an original little machine, drawn here in code, no picture file).
   It lives in the photo's own coordinates (1920 x 1080), so on every screen it leaves from the lamp, passes behind him
   (his outline is cut out of it) and comes back. It loads after the page is up. */
(() => {
  const cover = window.__homeCover; if (!cover) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PW = 1920, PH = 1080, BOX = 260;                    // the sprite's own drawing box, in its units
  const cv = document.createElement('canvas'); cv.id = 'firefly'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .8s ease;will-change:transform';
  document.querySelector('.shade').after(cv);
  const x = cv.getContext('2d'), pic = new Image(); let mask = null;
  pic.onload = () => {   // his outline is a black and white picture: turn the white into "solid", the black into "clear"
    const m = document.createElement('canvas'); m.width = pic.naturalWidth; m.height = pic.naturalHeight; const c = m.getContext('2d'); c.drawImage(pic, 0, 0);
    const d = c.getImageData(0, 0, m.width, m.height); for (let k = 0; k < d.data.length; k += 4) d.data[k + 3] = d.data[k]; c.putImageData(d, 0, 0); mask = m;
  }; pic.src = (window.HOME || {}).person || '';

  /* the way round: x, y in the photo (0..1); behind = the leg that ends here passes behind him; rest = seconds to sit */
  const WAY = [
    { x: .72, y: .25 }, { x: .36, y: .27, behind: true }, { x: .12, y: .22 }, { x: .10, y: .50 }, { x: .20, y: .68 },
    { x: .47, y: .87 }, { x: .73, y: .66 }, { x: .8195, y: .4385, rest: 6 },
  ];
  const LAND = WAY.length - 1;
  let S = 1, view = [0, 0, 1, 1], dpr = 1, size = 1, side = 0;
  function fit() {
    const c = cover(); view = [c[2], c[3], c[2] + c[0], c[3] + c[1]]; S = innerWidth / (c[0] * PW); dpr = Math.min(2, devicePixelRatio || 1);
    size = innerWidth < 810 ? .5 : Math.max(.6, Math.min(.86, innerWidth / 2200));
    side = Math.round(BOX * size * 1.2); cv.style.width = cv.style.height = side + 'px'; cv.width = cv.height = Math.round(side * dpr);
  }
  const seen = w => w.x > view[0] + .01 && w.x < view[2] - .01;
  const aim = w => [Math.min(view[2] - .035, Math.max(view[0] + .035, w.x)) * PW, Math.min(view[3] - .05, Math.max(view[1] + .06, w.y)) * PH];

  /* ---- the drawing: facing right, about 130 units long ---- */
  const brass = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); [[0, '#fff0b8'], [.22, '#e0ad4b'], [.5, '#a86f22'], [.72, '#5d3710'], [.9, '#b27c31'], [1, '#6a4215']].forEach(s => g.addColorStop(s[0], s[1])); return g; };
  const oval = (cx, cy, rx, ry, a = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, 7); };
  function wing(a, len, far) {          // clear amber wing with wire veins
    x.save(); x.translate(-3, -11); x.rotate(a);
    const g = x.createLinearGradient(0, 0, -len, 0); g.addColorStop(0, 'rgba(255,226,160,' + (far ? .25 : .5) + ')'); g.addColorStop(1, 'rgba(255,240,205,' + (far ? .1 : .22) + ')');
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-len * .25, -20, -len * .8, -24, -len, -6); x.bezierCurveTo(-len * .95, 9, -len * .4, 11, 0, 0); x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(214,160,70,' + (far ? .4 : .85) + ')'; x.lineWidth = 1.3; x.stroke();
    x.lineWidth = .8; x.beginPath(); for (const k of [-13, -5, 2]) { x.moveTo(0, 0); x.quadraticCurveTo(-len * .5, k * 1.25, -len * .9, k * .75 - 2); } x.stroke(); x.restore();
  }
  function shell(a, far) {              // the brass wing cover
    x.save(); x.translate(1, -10); x.rotate(a); x.beginPath(); x.moveTo(3, 2); x.bezierCurveTo(-6, -17, -40, -17, -54, 0); x.bezierCurveTo(-38, 7, -14, 8, 3, 2);
    x.fillStyle = brass(-20, -15, -16, 9); if (far) x.globalAlpha *= .8; x.fill(); x.strokeStyle = '#4a2b0b'; x.lineWidth = 1; x.stroke();
    x.beginPath(); x.moveTo(-2, -4); x.quadraticCurveTo(-26, -12, -47, -2); x.strokeStyle = 'rgba(255,240,190,.75)'; x.lineWidth = 1.2; x.stroke(); x.restore();
  }
  function firefly(t, fly, glow) {      // fly: 0 sitting .. 1 flying
    const flap = Math.sin(t * 44), up = fly * (.95 + flap * .75), alpha = x.globalAlpha;
    // its light
    x.globalCompositeOperation = 'lighter'; let g = x.createRadialGradient(-40, 12, 2, -40, 12, 88);
    g.addColorStop(0, 'rgba(255,196,84,' + .95 * glow + ')'); g.addColorStop(.3, 'rgba(255,160,50,' + .42 * glow + ')'); g.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = g; oval(-40, 12, 88, 88); x.fill(); x.globalCompositeOperation = 'source-over';
    if (fly > .05) wing(up + .22, 78, true);
    shell(fly * 1.15 + .1, true);
    // legs
    x.strokeStyle = '#7a4c17'; x.lineWidth = 2; x.lineJoin = x.lineCap = 'round';
    for (const [a, b, k] of [[9, 8, 1], [0, 10, -1], [-9, 9, -1.3]]) { const f = 1 - fly * .45; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 7 * k, b + 9 * f); x.lineTo(a + 9 * k - fly * 6, b + 21 * f); x.stroke(); }
    // the lantern: glass with brass hoops
    x.save(); x.translate(-36, 9); x.rotate(-.2); g = x.createLinearGradient(0, -14, 0, 14);
    g.addColorStop(0, '#fff6cf'); g.addColorStop(.35, glow > .5 ? '#ffd873' : '#f0b850'); g.addColorStop(1, '#b8641a'); x.fillStyle = g; oval(0, 0, 29, 14); x.fill();
    x.globalAlpha = alpha * glow; g = x.createRadialGradient(-4, 0, 1, -4, 0, 22); g.addColorStop(0, 'rgba(255,255,236,1)'); g.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = g; oval(-4, 0, 24, 12); x.fill(); x.globalAlpha = alpha;
    for (const [k, r] of [[-20, 9.6], [-9, 13.2], [3, 14.2], [14, 12.6]]) { x.beginPath(); x.ellipse(k, 0, 3.6, r, 0, -1.65, 1.65); x.strokeStyle = '#4d2d0c'; x.lineWidth = 3.8; x.stroke(); x.strokeStyle = '#dba645'; x.lineWidth = 2.2; x.stroke(); }
    x.restore();
    // body and head
    x.fillStyle = brass(0, -14, 2, 14); oval(0, 0, 16, 13); x.fill(); x.strokeStyle = '#4a2b0b'; x.lineWidth = 1; x.stroke();
    x.fillStyle = '#ffe9ad'; for (const [a, b] of [[-7, 4], [0, 7], [7, 4]]) { oval(a, b, 1.5, 1.5); x.fill(); }
    x.fillStyle = brass(20, -11, 22, 9); oval(20, -1, 9.5, 9); x.fill(); x.stroke();
    x.fillStyle = '#23140a'; oval(23.5, -2.5, 4, 4.4); x.fill(); x.fillStyle = 'rgba(255,238,190,.95)'; oval(24.8, -4.2, 1.3, 1.3); x.fill();
    x.strokeStyle = '#c08a35'; x.lineWidth = 1.5; const w = Math.sin(t * 3) * 2; x.beginPath(); x.moveTo(23, -9); x.quadraticCurveTo(30, -24 + w, 41, -24 + w); x.moveTo(19, -10); x.quadraticCurveTo(22, -27 - w, 32, -32 - w); x.stroke();
    x.fillStyle = '#ffd98a'; oval(41, -24 + w, 2.2, 2.2); x.fill(); oval(32, -32 - w, 2.2, 2.2); x.fill();
    shell(fly * 1.35, false);
    if (fly > .05) wing(up, 84, false);
  }

  /* ---- the flight ---- */
  let i = LAND, px = 0, py = 0, vx = 0, vy = 0, face = -1, tilt = 0, rest = 3.5, fly = 0, behind = false, scare = 0, T = 0, last = 0, mx = -1e4, my = -1e4, away = false;
  const perch = () => seen(WAY[LAND]) ? 1 : 0;
  function next() { i = (i + 1) % WAY.length; if (i === LAND && !perch()) i = 0; behind = !!WAY[i].behind; }
  function place() { fit(); if (!perch()) { i = 0; rest = 0; fly = 1; } const a = aim(WAY[i]); px = a[0]; py = a[1]; vx = vy = 0; }
  function render() {
    const c = side / 2, sx = (px / PW - view[0]) * PW * S, sy = (py / PH - view[1]) * PH * S, bob = fly * Math.sin(T * 5.2) * 3;
    cv.style.transform = `translate3d(${(sx - c).toFixed(1)}px,${(sy - c).toFixed(1)}px,0)`;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    const k = dpr * size * (behind ? .82 : 1);
    x.setTransform(k * Math.sign(face || 1) * Math.max(.4, Math.abs(face)), 0, 0, k, c * dpr, (c + bob) * dpr); x.rotate(tilt); x.translate(12, -24 * (1 - fly));
    firefly(T, fly, .62 + .38 * Math.sin(T * 1.7) * Math.sin(T * .9 + 1));
    if (behind && mask) {   // he is in front: cut his outline out of it
      x.setTransform(dpr, 0, 0, dpr, (c - sx) * dpr, (c - sy) * dpr); x.globalCompositeOperation = 'destination-out';
      x.drawImage(mask, -view[0] * PW * S, -view[1] * PH * S, PW * S, PH * S); x.globalCompositeOperation = 'source-over';
    }
  }
  function step(now) {
    requestAnimationFrame(step);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; if (away) return; T += dt;
    const sx = (px / PW - view[0]) * PW * S, sy = (py / PH - view[1]) * PH * S, dx = sx - mx, dy = sy - my, d = Math.hypot(dx, dy) || 1, near = 120;
    if (d < near && scare < .2) {        // the mouse comes close: it darts off
      scare = 1; rest = 0; vx += dx / d * 620; vy += dy / d * 460 - 80; if (i === LAND && fly < .5) next();
    }
    scare = Math.max(0, scare - dt * 1.1);
    if (rest > 0) {                       // sitting on the lamp
      rest -= dt; fly += (0 - fly) * Math.min(1, dt * 7); vx = vy = 0; tilt += (0 - tilt) * Math.min(1, dt * 6);
      if (rest <= 0) next();
    } else {
      fly += (1 - fly) * Math.min(1, dt * 9);
      const w = WAY[i], a = aim(w); let gx = a[0] - px, gy = a[1] - py; const g = Math.hypot(gx, gy) || 1, land = i === LAND;
      const v = (land ? Math.min(230, 40 + g * 1.5) : 230) * (1 + scare * 1.2);
      const wob = land ? Math.min(1, g / 200) : 1, tx = gx / g * v + Math.sin(T * 1.9) * 60 * wob, ty = gy / g * v + (Math.sin(T * 2.7 + 1) * 80 + Math.sin(T * 1.1) * 40) * wob;
      const r = Math.min(1, dt * (land ? 4 : 2.2)) * (1 - scare * .6); vx += (tx - vx) * r; vy += (ty - vy) * r; px += vx * dt; py += vy * dt;
      px = Math.min((view[2] - .015) * PW, Math.max((view[0] + .015) * PW, px)); py = Math.min((view[3] - .03) * PH, Math.max((view[1] + .04) * PH, py));
      if (land ? g < 7 : g < 70) { if (land) { px = a[0]; py = a[1]; rest = w.rest; } else next(); }
      const f = vx > 0 ? 1 : -1; if (Math.abs(vx) > 25) face += (f - face) * Math.min(1, dt * 8);
      tilt += (Math.max(-.45, Math.min(.45, vy / 420)) - tilt) * Math.min(1, dt * 5);
    }
    
    render();
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) { addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { mx = my = -1e4; }); }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(place, 180); });
  // moving to another page zooms the room: it steps out of the way, and is back when Home is
  const z0 = window.__homeZoom; window.__homeZoom = (z, c) => { z0(z, c); away = z !== 1; cv.style.transition = away ? 'opacity .15s ease' : 'opacity .8s ease'; cv.style.opacity = away ? 0 : 1; };
  window.__firefly = { go: n => { for (let k = 0; k < n; k++) { last = 0; const q = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; step(1000); window.requestAnimationFrame = q; } return [i, Math.round(px), Math.round(py), behind, +rest.toFixed(1)]; } };
  const start = () => { place(); render(); cv.style.opacity = 1; if (!reduce) requestAnimationFrame(step); };
  const wait = () => { if (document.body.classList.contains('intro') || !cover()[0]) setTimeout(wait, 300); else setTimeout(start, 900); };
  wait();
})();
