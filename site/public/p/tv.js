/* ---------- CRT TV frame: rounded screen with soft black edges and corner shading ---------- */
(function () {
  const c = document.createElement('canvas');
  c.className = 'tv'; c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  let store = window; try { if (parent.__shell) store = parent; } catch (e) {}
  function draw() {
    const vw = innerWidth, vh = innerHeight;
    const q = 1 / Math.min(2, window.devicePixelRatio || 1);   // full resolution, so the corner curve is crisp
    const W = Math.ceil(vw / q), H = Math.ceil(vh / q);
    const key = vw + 'x' + vh + '@' + q, HH = Math.ceil(H / 2), WW = Math.ceil(W / 2);
    if (store.__tv && store.__tv.c === c && store.__tv.key === key) return;   // same size as before: nothing to redraw
    c.width = W; c.height = H;
    if (store.__tv && store.__tv.key === key && store.__tv.c !== c) { ctx.drawImage(store.__tv.c, 0, 0); return; }   // another screen already drew it
    const phone = vw < 810;
    const s = Math.max(0.5, Math.min(1, vw / 1920));
    const R = phone ? 5 : 40 * s;                    // screen corner radius (phone: nearly square, measured from the reference)
    const SOFT = 2.2;                                // just enough to anti-alias the curve
    const BOW_TOP = (phone ? 4 : 9) * s, BOW_SIDE = (phone ? 2 : 5) * s;   // CRT curvature: edges pull in toward the corners
    const A_SIDE = phone ? 0.5 : 0.33, T_SIDE = phone ? 4 : 8 * s;   // side edges: strength, falloff
    const A_TOP = phone ? 0.97 : 0.5, T_TOP = phone ? 28 : 13 * s;    // top/bottom edges (phone: deep fade, as on the reference)
    const CR = 150 * s;                              // corner shading reach
    const hw = vw / 2, hh = vh / 2;
    const img = ctx.createImageData(W, H), d = img.data;
    for (let j = 0; j < HH; j++) {   // the frame is symmetrical: work out one quarter, mirror the rest
      const y = (j + 0.5) * q, v = (y - hh) / hh, qy0 = Math.abs(y - hh) - (hh - R);
      for (let i = 0; i < WW; i++) {
        const x = (i + 0.5) * q, u = (x - hw) / hw;
        const qx = Math.abs(x - hw) - (hw - R) + BOW_SIDE * v * v, qy = qy0 + BOW_TOP * u * u;
        // signed distance to the rounded screen edge (positive = inside the screen)
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
        const din = R - (Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0));
        // how much the nearest edge is a top/bottom edge (1) or a side edge (0)
        const wy = 1 / (1 + Math.exp(-(qy - qx) / (14 * s)));   // smooth blend, no seam at the corners
        const A = A_SIDE + (A_TOP - A_SIDE) * wy, T = T_SIDE + (T_TOP - T_SIDE) * wy;
        let edge;
        if (phone) {   // phone: side and top/bottom fades combine like two layers, so the corners have no seam
          const ds = hw - Math.abs(x - hw) - BOW_SIDE * v * v, dt = hh - Math.abs(y - hh) - BOW_TOP * u * u;
          const es = A_SIDE * Math.exp(-Math.max(0, ds) / T_SIDE) + 0.35 * Math.exp(-Math.max(0, ds) / 0.9);   // soft fade + thin dark rim
          const et = A_TOP * Math.exp(-Math.max(0, dt) / T_TOP);
          const inner = 1 - (1 - Math.min(1, es)) * (1 - et);
          edge = din >= 0 ? inner : inner + (1 - inner) * Math.min(1, -din / SOFT);
        } else edge = din >= 0 ? A * Math.exp(-din / T) : A + (1 - A) * Math.min(1, -din / SOFT);
        const dx = Math.min(x, vw - x), dy = Math.min(y, vh - y);
        const corner = (phone ? 0.25 : 0.5) * Math.exp(-Math.pow(Math.hypot(dx, dy) / CR, 1.6));
        const a = 1 - (1 - edge) * (1 - corner);
        const al = a * 255 | 0, j2 = H - 1 - j, i2 = W - 1 - i;
        d[(j * W + i) * 4 + 3] = d[(j * W + i2) * 4 + 3] = d[(j2 * W + i) * 4 + 3] = d[(j2 * W + i2) * 4 + 3] = al;
      }
    }
    ctx.putImageData(img, 0, 0);
    store.__tv = { key, c };
  }
  let t; draw();
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 120); });
})();
