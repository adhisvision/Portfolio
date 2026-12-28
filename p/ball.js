/* The flying ball on Home: a small cream ball with red dots, drawn here in code (no picture file).
   It lives in the photo's own coordinates (1920 x 1080), so on every screen it flies the same way round the room, passes
   behind him (his outline is cut out of it) and comes back. It loads after the page is up. */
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

  /* the way round: x, y in the photo (0..1); behind = the leg that ends here passes behind him */
  const WAY = [{ x: .74, y: .22 }, { x: .36, y: .27, behind: true }, { x: .12, y: .20 }, { x: .09, y: .48 }, { x: .22, y: .70 }, { x: .47, y: .88 }, { x: .74, y: .70 }, { x: .90, y: .45 }];
  let S = 1, view = [0, 0, 1, 1], dpr = 1, R = 16, side = 0, N = 0, sph = null, shot = null;
  const ballCv = document.createElement('canvas'), bx = ballCv.getContext('2d');
  function fit() {
    const c = cover(); view = [c[2], c[3], c[2] + c[0], c[3] + c[1]]; S = innerWidth / (c[0] * PW); dpr = Math.min(2, devicePixelRatio || 1);
    R = innerWidth < 810 ? 11 : Math.max(14, Math.min(24, innerWidth * .0118));
    side = Math.round(R * 7); cv.style.width = cv.style.height = side + 'px'; cv.width = cv.height = Math.round(side * dpr);
    N = Math.ceil(R * dpr) * 2 + 2; ballCv.width = ballCv.height = N; shot = bx.createImageData(N, N); sph = [];
    const r = R * dpr, c0 = N / 2;                 // every point of the ball that faces us, with its light worked out once
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = (i + .5 - c0) / r, b = (j + .5 - c0) / r, q = a * a + b * b, edge = (1 - Math.sqrt(q)) * r + .5; if (edge <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - q)), dif = Math.max(0, a * .52 - b * .62 + z * .58), rim = Math.max(0, -a * .8 - b * .2) * (1 - z), sp = Math.pow(Math.max(0, a * .33 - b * .42 + z * .845), 38);
      sph.push([(j * N + i) * 4, a, b, z, .2 + dif * .92 + rim * .22, sp * 150, Math.min(1, edge)]);
    }
  }
  const aim = w => [Math.min(view[2] - .05, Math.max(view[0] + .05, w.x)) * PW, Math.min(view[3] - .07, Math.max(view[1] + .09, w.y)) * PH];

  /* how the ball is turned (3 x 3); it rolls the way it flies */
  let M = [1, 0, 0, 0, .86, -.5, 0, .5, .86];
  function roll(ax, ay, t) {
    const c = Math.cos(t), s = Math.sin(t), k = 1 - c, A = [c + ax * ax * k, ax * ay * k, ay * s, ax * ay * k, c + ay * ay * k, -ax * s, -ay * s, ax * s, c], o = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[i * 3] * M[j] + A[i * 3 + 1] * M[3 + j] + A[i * 3 + 2] * M[6 + j]);
    M = o;
  }
  const G = 1.618, DOTS = [];   // twelve dots, evenly round the ball
  for (const a of [-1, 1]) for (const b of [-G, G]) { const l = Math.hypot(1, G); DOTS.push([0, a / l, b / l], [a / l, b / l, 0], [b / l, 0, a / l]); }
  function paint() {
    const turned = DOTS.map(q => [M[0] * q[0] + M[1] * q[1] + M[2] * q[2], M[3] * q[0] + M[4] * q[1] + M[5] * q[2], M[6] * q[0] + M[7] * q[1] + M[8] * q[2]]).filter(q => q[2] > -.45);
    const d = shot.data;
    for (const p of sph) {
      let h = 0; for (const q of turned) h = Math.max(h, p[1] * q[0] + p[2] * q[1] + p[3] * q[2]);
      const red = Math.min(1, Math.max(0, (h - .935) * 26 + .5)), l = p[4], e = p[5], k = p[0];
      d[k] = (246 - 42 * red) * l + e; d[k + 1] = (228 - 180 * red) * l + e; d[k + 2] = (190 - 160 * red) * l + e * .9; d[k + 3] = 255 * p[6];
    }
    bx.putImageData(shot, 0, 0);
  }

  let i = 0, px = 0, py = 0, vx = 0, vy = 0, behind = false, T = 0, last = 0, away = false;
  function place() { fit(); const a = aim(WAY[i]); px = a[0]; py = a[1]; vx = vy = 0; }
  function render() {
    const c = side / 2, sx = (px / PW - view[0]) * PW * S, sy = (py / PH - view[1]) * PH * S, sp = Math.hypot(vx, vy), a = Math.atan2(vy, vx), st = Math.min(.05, sp / 6000), k = behind ? .84 : 1;
    cv.style.transform = `translate3d(${(sx - c).toFixed(1)}px,${(sy - c).toFixed(1)}px,0)`;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); paint();
    x.setTransform(dpr * k, 0, 0, dpr * k, c * dpr, c * dpr); x.rotate(a);
    const g = x.createLinearGradient(-R * 3.2, 0, 0, 0); g.addColorStop(0, 'rgba(246,228,190,0)'); g.addColorStop(1, 'rgba(246,228,190,.2)');   // a soft streak behind it
    x.fillStyle = g; x.beginPath(); x.moveTo(-R * 3.2, 0); x.quadraticCurveTo(-R * 1.2, -R * .8, 0, -R * .92); x.lineTo(0, R * .92); x.quadraticCurveTo(-R * 1.2, R * .8, -R * 3.2, 0); x.fill();
    x.scale(1 + st, 1 - st); x.rotate(-a); const n = N / dpr; x.drawImage(ballCv, -n / 2, -n / 2, n, n);   // a touch longer the way it flies
    if (behind && mask) {   // he is in front: cut his outline out of it
      x.setTransform(dpr, 0, 0, dpr, (c - sx) * dpr, (c - sy) * dpr); x.globalCompositeOperation = 'destination-out';
      x.drawImage(mask, -view[0] * PW * S, -view[1] * PH * S, PW * S, PH * S); x.globalCompositeOperation = 'source-over';
    }
  }
  function step(now) {
    requestAnimationFrame(step);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; if (away) return; T += dt;
    const a = aim(WAY[i]), gx = a[0] - px, gy = a[1] - py, g = Math.hypot(gx, gy) || 1, v = 250;
    const tx = gx / g * v + Math.sin(T * 1.7) * 60, ty = gy / g * v + Math.sin(T * 2.3 + 1) * 95, r = Math.min(1, dt * 2);
    vx += (tx - vx) * r; vy += (ty - vy) * r; px += vx * dt; py += vy * dt;
    if (g < 90) { i = (i + 1) % WAY.length; behind = !!WAY[i].behind; }
    const sp = Math.hypot(vx, vy) || 1; roll(-vy / sp, vx / sp, sp * S * dt / R * .45);
    render();
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(place, 180); });
  // moving to another page zooms the room: it steps out of the way, and is back when Home is
  const z0 = window.__homeZoom; if (z0) window.__homeZoom = (z, c) => { z0(z, c); away = z !== 1; cv.style.transition = away ? 'opacity .15s ease' : 'opacity .8s ease'; cv.style.opacity = away ? 0 : 1; };
  const start = () => { place(); render(); cv.style.opacity = 1; if (!reduce) requestAnimationFrame(step); };
  const wait = () => { if (document.body.classList.contains('intro') || !cover()[0]) setTimeout(wait, 300); else setTimeout(start, 900); };
  wait();
})();
