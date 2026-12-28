/*
  Golden Snitch flying animation for the Home page.
  Replaces the original glass marble with a custom image.
  Keeps the existing roaming, mouse avoidance, portrait avoidance,
  dust effect and click-to-catch behaviour.
*/

(() => {
  const cover = window.__homeCover;
  if (!cover) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PW = 1920, PH = 1080;

  // Create the animated canvas
  const cv = document.createElement('canvas');
  cv.id = 'ball';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText =
    'position:fixed;left:0;top:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .8s ease;will-change:transform';

  document.querySelector('.shade').after(cv);

  const x = cv.getContext('2d');

  // Load the three Golden Snitch parts
  const leftWing = new Image();
  leftWing.src = './snitch-left-wing.png';

  const rightWing = new Image();
  rightWing.src = './snitch-right-wing.png';

  const snitchBody = new Image();
  snitchBody.src = './snitch-body.png';

  let mask = null;

  // Load the portrait mask used to avoid flying through the person
  const pic = new Image();

  pic.onload = () => {
    const m = document.createElement('canvas');
    m.width = pic.naturalWidth;
    m.height = pic.naturalHeight;

    const c = m.getContext('2d');
    c.drawImage(pic, 0, 0);

    const d = c.getImageData(0, 0, m.width, m.height);

    for (let k = 0; k < d.data.length; k += 4) {
      d.data[k + 3] = d.data[k];
    }

    c.putImageData(d, 0, 0);
    mask = m;
  };

  pic.src = (window.HOME || {}).person || '';

  const LAMP = [.8195 * PW, .44 * PH];

  let full = null;

  // Dust particle canvas
  const dust = document.createElement('canvas');
  const dx2 = dust.getContext('2d');

  let bits = [], dirty = null;

  dust.setAttribute('aria-hidden', 'true');
  dust.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none';

  cv.before(dust);

  let S = 1;
  let view = [0, 0, 1, 1];
  let dpr = 1;
  let R = 16;
  let side = 0;

  function fit() {
    const c = cover();

    view = [
      c[2],
      c[3],
      c[2] + c[0],
      c[3] + c[1]
    ];

    S = innerWidth / (c[0] * PW);
    dpr = Math.min(2, devicePixelRatio || 1);

    R = innerWidth < 810
      ? 14
      : Math.max(17, Math.min(30, innerWidth * .0148));

    side = Math.round(R * 7);

    cv.style.width = cv.style.height = side + 'px';
    cv.width = cv.height = Math.round(side * dpr);

    full = null;
    chart = null;

    dust.width = innerWidth;
    dust.height = innerHeight;

    bits = [];
  }

  // Dust particles
  function sprinkle(X, Y, n, sp) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.28;
      const q = Math.random() * sp;

      bits.push([
        X + Math.cos(a) * R * .5,
        Y + Math.sin(a) * R * .5,
        Math.cos(a) * q,
        Math.sin(a) * q,
        0,
        .5 + Math.random() * .8,
        .5 + Math.random() * 1,
        Math.random()
      ]);
    }
  }

  function drawDust(dt) {
    if (dirty) {
      dx2.clearRect(
        dirty[0],
        dirty[1],
        dirty[2] - dirty[0],
        dirty[3] - dirty[1]
      );
    }

    dirty = null;

    if (!bits.length) return;

    let q = [1e9, 1e9, -1e9, -1e9];

    bits = bits.filter(b => (b[4] += dt) < b[5]);

    for (const b of bits) {
      const dr = Math.exp(-dt * 2.6);

      b[2] *= dr;
      b[3] = b[3] * dr + 14 * dt;

      b[0] += b[2] * dt;
      b[1] += b[3] * dt;

      const l = 1 - b[4] / b[5];

      dx2.globalAlpha = l * l * .85;

      dx2.fillStyle =
        b[7] < .16 ? '#ff6a4d'
        : b[7] < .3 ? '#8fe6df'
        : '#fff1d6';

      dx2.beginPath();
      dx2.arc(
        b[0],
        b[1],
        b[6] * (.5 + .5 * l),
        0,
        7
      );

      dx2.fill();

      q = [
        Math.min(q[0], b[0] - 3),
        Math.min(q[1], b[1] - 3),
        Math.max(q[2], b[0] + 3),
        Math.max(q[3], b[1] + 3)
      ];
    }

    dx2.globalAlpha = 1;

    if (q[2] > q[0]) dirty = q;
  }

  // Movement helpers
  const rnd = (a, b) => a + Math.random() * (b - a);

  const sm = (a, b, v) => {
    const t = Math.min(
      1,
      Math.max(0, (v - a) / (b - a))
    );

    return t * t * (3 - 2 * t);
  };

  const toX = v => (v / PW - view[0]) * PW * S;
  const toY = v => (v / PH - view[1]) * PH * S;

  // Portrait collision detection
  let body = null;

  function onHim(X, Y, a = 0, b = 0) {
    if (!body && mask) {
      const c = document.createElement('canvas');

      c.width = 192;
      c.height = 108;

      const g = c.getContext('2d');
      g.drawImage(mask, 0, 0, 192, 108);

      body = g.getImageData(
        0, 0, 192, 108
      ).data;
    }

    if (!body) return false;

    const i = Math.floor(
      (X / S / PW + view[0] + a) * 192
    );

    const j = Math.floor(
      (Y / S / PH + view[1] + b) * 108
    );

    return (
      i >= 0 &&
      i < 192 &&
      j >= 0 &&
      j < 108 &&
      body[(j * 192 + i) * 4 + 3] > 90
    );
  }

  // Screen navigation map
  let chart = null;

  function map() {
    if (chart && (chart.ok || !mask)) return chart;

    const Q = Math.max(
      11,
      Math.min(18, innerWidth / 60)
    );

    const w = Math.ceil(innerWidth / Q);
    const h = Math.ceil(innerHeight / Q);

    const cost = new Float32Array(w * h).fill(1);
    const near = new Uint8Array(w * h);

    const F = (window.HOME || {}).face || [.55, .28];

    const ring = (r, X, Y) => {
      if (onHim(X, Y)) return true;

      for (let k = 0; k < 12; k++) {
        if (
          onHim(
            X + Math.cos(k * .5236) * r,
            Y + Math.sin(k * .5236) * r
          )
        ) return true;
      }

      return false;
    };

    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const X = (i + .5) * Q;
        const Y = (j + .5) * Q;
        const k = j * w + i;

        if (!mask) continue;

        if (
          ring(R * 1.35, X, Y) ||
          ring(R * .7, X, Y)
        ) {
          cost[k] =
            Y / S / PH + view[1] > .855
              ? 5
              : 40;
        } else if (ring(R * 2, X, Y)) {
          near[k] = 1;
        }

        const fx =
          (X / S / PW + view[0] - F[0]) *
          PW / (120 + R / S);

        const fy =
          (Y / S / PH + view[1] - F[1] + .01) *
          PH / (165 + R / S);

        if (fx * fx + fy * fy < 1) {
          cost[k] = 0;
        }
      }
    }

    return chart = {
      ok: !!mask,
      Q,
      w,
      h,
      cost,
      near,

      at: (X, Y) =>
        Math.max(
          0,
          Math.min(h - 1, Math.floor(Y / Q))
        ) * w +
        Math.max(
          0,
          Math.min(w - 1, Math.floor(X / Q))
        )
    };
  }

  function clear(a, b) {
    const m = map();

    const n =
      Math.ceil(
        Math.hypot(
          b[0] - a[0],
          b[1] - a[1]
        ) / m.Q * 2
      ) + 1;

    let top = 1;

    for (let k = 0; k <= n; k++) {
      const c = m.cost[
        m.at(
          a[0] + (b[0] - a[0]) * k / n,
          a[1] + (b[1] - a[1]) * k / n
        )
      ];

      if (!c) return Infinity;

      top = Math.max(top, c);
    }

    return top;
  }

  function route(A, B) {
    if (clear(A, B) === 1) return [A, B];

    const m = map();
    const { w, h, cost } = m;

    const s0 = m.at(A[0], A[1]);
    const g1 = m.at(B[0], B[1]);

    const dist = new Float32Array(w * h).fill(1e9);
    const from = new Int32Array(w * h).fill(-1);

    const open = [[0, s0]];
    dist[s0] = 0;

    const gx = g1 % w;
    const gy = (g1 / w) | 0;

    while (open.length) {
      let b = 0;

      for (let k = 1; k < open.length; k++) {
        if (open[k][0] < open[b][0]) b = k;
      }

      const c = open[b][1];

      open[b] = open[open.length - 1];
      open.pop();

      if (c === g1) break;

      const cx = c % w;
      const cy = (c / w) | 0;

      for (let y = -1; y < 2; y++) {
        for (let x = -1; x < 2; x++) {
          const X = cx + x;
          const Y = cy + y;

          if (
            (!x && !y) ||
            X < 0 ||
            Y < 0 ||
            X >= w ||
            Y >= h
          ) continue;

          const n = Y * w + X;

          if (!cost[n] && cost[c]) continue;

          const d =
            dist[c] +
            Math.hypot(x, y) *
            ((cost[n] || 90) + m.near[n] * .6);

          if (d < dist[n] - 1e-4) {
            dist[n] = d;
            from[n] = c;

            open.push([
              d + Math.hypot(X - gx, Y - gy),
              n
            ]);
          }
        }
      }
    }

    let P = [B];
    let c = from[g1];

    while (c >= 0 && c !== s0) {
      P.push([
        (c % w + .5) * m.Q,
        (((c / w) | 0) + .5) * m.Q
      ]);

      c = from[c];
    }

    P.push(A);
    P.reverse();

    const out = [P[0]];
    let i = 0;

    while (i < P.length - 1) {
      let k = P.length - 1;

      for (; k > i + 1; k--) {
        let top = 1;

        for (let q = i; q <= k; q++) {
          top = Math.max(
            top,
            m.cost[m.at(P[q][0], P[q][1])] || 1
          );
        }

        if (
          clear(P[i], P[k]) <= top &&
          (top === 1 || k - i < 5)
        ) break;
      }

      out.push(P[k]);
      i = k;
    }

    return out;
  }

  function taken(X, Y) {
    if (!full) {
      full = [
        ...document.querySelectorAll(
          '.words span, .topbar a, .foot'
        )
      ]
        .map(e => e.getBoundingClientRect())
        .filter(r => r.width);
    }

    const m = R * 2;

    if (
      full.some(r =>
        X > r.left - m &&
        X < r.right + m &&
        Y > r.top - m * .6 &&
        Y < r.bottom + m * .6
      )
    ) return true;

    const m2 = map();
    const c = m2.at(X, Y);

    return m2.cost[c] !== 1 || !!m2.near[c];
  }

  // Movement state
  let px = 0, py = 0;
  let vx = 0, vy = 0;
  let T = 0, last = 0;
  let away = false;
  let gone = 0;
  let rest = 0;
  let quick = 0;
  let scare = 0;
  let drop = 0;
  let mx = -1e4, my = -1e4;
  let leg = null;
  let seen = [];

  function pick(hop = false) {
    let best = null;
    let top = -Infinity;

    for (let n = 0; n < 100; n++) {
      const X = rnd(R * 3, innerWidth - R * 3);
      const Y = rnd(R * 3, innerHeight - R * 3);

      if (taken(X, Y)) continue;

      const x1 = (X / S / PW + view[0]) * PW;
      const y1 = (Y / S / PH + view[1]) * PH;

      if (
        seen.some(p =>
          Math.hypot(p[0] - x1, p[1] - y1) < 150
        )
      ) continue;

      const d = Math.min(
        1,
        Math.hypot(X - mx, Y - my) / 300
      );

      const w =
        (hop
          ? .5 - Math.abs(
              Math.hypot(
                toX(px) - X,
                toY(py) - Y
              ) / innerWidth - .16
            ) * 2
          : d) +
        Math.random() * .4 -
        (Math.hypot(X - mx, Y - my) < 260 ? 1.2 : 0);

      if (w > top) {
        top = w;
        best = [x1, y1];
      }
    }

    return best || [px, py];
  }

  function go(to, fast) {
    let P = route(
      [toX(px), toY(py)],
      [toX(to[0]), toY(to[1])]
    );

    if (P.length === 2) {
      const [a, b] = P;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];

      for (let n = 0; n < 6; n++) {
        const k = rnd(-.26, .26);

        const q = [
          a[0] + dx * rnd(.35, .6) - dy * k,
          a[1] + dy * .5 + dx * k
        ];

        if (
          q[1] > R * 2 &&
          q[1] < innerHeight - R * 2 &&
          clear(a, q) === 1 &&
          clear(q, b) === 1
        ) {
          P = [a, q, b];
          break;
        }
      }
    }

    const worst = Q => {
      let t = 1;

      for (let k = 1; k < Q.length; k++) {
        t = Math.max(
          t,
          clear(Q[k - 1], Q[k])
        );
      }

      return t;
    };

    const limit = worst(P);

    for (
      let n = 0, c = .25;
      n < 4 && P.length > 2;
      n++
    ) {
      const o = [P[0]];

      for (let k = 0; k < P.length - 1; k++) {
        const a = P[k];
        const b = P[k + 1];

        if (k) {
          o.push([
            a[0] + (b[0] - a[0]) * c,
            a[1] + (b[1] - a[1]) * c
          ]);
        }

        if (k < P.length - 2) {
          o.push([
            b[0] + (a[0] - b[0]) * c,
            b[1] + (a[1] - b[1]) * c
          ]);
        }
      }

      o.push(P[P.length - 1]);

      if (worst(o) <= limit) {
        P = o;
      } else if (c > .06) {
        c *= .5;
        n--;
      } else {
        break;
      }
    }

    const L = [0];

    for (let k = 1; k < P.length; k++) {
      L.push(
        L[k - 1] +
        Math.hypot(
          P[k][0] - P[k - 1][0],
          P[k][1] - P[k - 1][1]
        )
      );
    }

    const d = L[L.length - 1] / S || 1;

    leg = {
      p: P.map(q => [
        (q[0] / S / PW + view[0]) * PW,
        (q[1] / S / PH + view[1]) * PH
      ]),
      l: L,
      k: 0,
      t: 0,
      d: Math.max(
        fast ? .34 : .55,
        d / (fast ? 1100 : rnd(560, 820)) *
        (S > .5 ? 1 : 1.1)
      )
    };

    seen.unshift(to);
    seen.length = Math.min(4, seen.length);
  }

  function place() {
    fit();

    leg = null;
    rest = .2;

    const a = pick();

    px = a[0];
    py = a[1];

    vx = vy = 0;
    seen = [a];
  }

  // Render the Golden Snitch
  function render() {
    const c = side / 2;

    const slow =
      1 - sm(20, 260, Math.hypot(vx, vy));

    const sx =
      toX(px) +
      (
        Math.sin(T * 7.3) * .1 +
        Math.sin(T * 2.1) * .16
      ) * R * slow;

    const sy =
      toY(py) +
      (
        Math.sin(T * 5.9 + 1) * .1 +
        Math.sin(T * 2.7) * .26
      ) * R * slow;

    const sp = Math.hypot(vx, vy);
    const a = Math.atan2(vy, vx);
    const st = Math.min(.12, sp / 9000);

    const warm =
      1 - sm(
        60,
        430,
        Math.hypot(
          px - LAMP[0],
          py - LAMP[1]
        )
      );

    cv.style.transform =
      `translate3d(${(sx - c).toFixed(1)}px,${(sy - c).toFixed(1)}px,0)`;

    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, cv.width, cv.height);

    x.setTransform(
      dpr,
      0,
      0,
      dpr,
      c * dpr,
      c * dpr
    );

    // Soft golden glow
    if (warm > .01) {
      const g = x.createRadialGradient(
        0, 0,
        R * .8,
        0, 0,
        R * 2.6
      );

      g.addColorStop(
        0,
        `rgba(255,190,96,${(.42 * warm).toFixed(3)})`
      );

      g.addColorStop(
        1,
        'rgba(255,176,80,0)'
      );

      x.fillStyle = g;
      x.beginPath();
      x.arc(0, 0, R * 2.6, 0, 7);
      x.fill();
    }

    // Rotate and stretch slightly according to flight direction
    x.rotate(a);
    x.scale(1 + st, 1 - st);
    x.rotate(-a);

    // More natural Golden Snitch wing animation
    if (
      leftWing.complete && leftWing.naturalWidth > 0 &&
      rightWing.complete && rightWing.naturalWidth > 0 &&
      snitchBody.complete && snitchBody.naturalWidth > 0
    ) {
      const size = R * 5.4;
      const scale = size / 1024;

      // Fast, slightly irregular wing beats
      const leftFlap =
        Math.sin(T * 48) * 0.42 +
        Math.sin(T * 100.8) * 0.10 +
        Math.sin(T * 163.2) * 0.045;

      const rightFlap =
        Math.sin(T * 51 + 0.7) * 0.42 +
        Math.sin(T * 107.1 + 0.7) * 0.10 +
        Math.sin(T * 173.4 + 1.1) * 0.045;

      // Subtle flex to make the wings feel less rigid
      const leftFlex = 1 + Math.sin(T * 48 + 0.4) * 0.09;
      const rightFlex = 1 + Math.sin(T * 51 + 1.1) * 0.09;
      const bodyBob = Math.sin(T * 10) * 2.5;

      x.save();
      x.scale(scale, scale);
      x.translate(-512, -512);

      // Left wing
      x.save();
      x.translate(260, 650);
      x.rotate(leftFlap);
      x.scale(leftFlex, 1);
      x.translate(0, Math.sin(T * 48) * 5);
      x.drawImage(leftWing, -110, -555);
      x.restore();

      // Right wing: a slightly different rhythm
      x.save();
      x.translate(400, 690);
      x.rotate(-rightFlap);
      x.scale(rightFlex, 1);
      x.translate(0, Math.sin(T * 51 + 0.7) * 5);
      x.drawImage(rightWing, -25, -585);
      x.restore();

      // Golden body
      x.drawImage(snitchBody, 180, 630 + bodyBob);
      x.restore();
    }
  }

  // Main animation loop
  function step(now) {
    requestAnimationFrame(step);

    const dt = Math.min(
      .05,
      last ? (now - last) / 1000 : .016
    );

    last = now;

    if (away) return;

    T += dt;

    const ox = px;
    const oy = py;

    // Respawn after being caught
    if (gone > 0) {
      drawDust(dt);

      if ((gone -= dt) <= 0) {
        px = view[0] * PW - R * 3 / S;
        py = rnd(.14, .24) * PH;

        vx = vy = 0;
        seen = [];
        leg = null;
        rest = 0;

        cv.style.transition = 'none';
        cv.style.opacity = 1;
      }

      return;
    }

    // Move away from the mouse
    const mdx = toX(px) - mx;
    const mdy = toY(py) - my;
    const md = Math.hypot(mdx, mdy);

    scare = Math.max(0, scare - dt);

    if (md < R * 4.2 && scare <= 0) {
      scare = .42;
      leg = null;

      go(pick(Math.random() < .6), true);
      quick = Math.random() < .4 ? 1 : 0;
    }

    if (leg) {
      leg.t = Math.min(1, leg.t + dt / leg.d);

      const t = leg.t;

      const e =
        1 - Math.pow(
          1 - Math.min(
            1,
            t * (.35 + .65 * Math.min(1, t * 5))
          ),
          2.6
        );

      const P = leg.p;
      const L = leg.l;
      const at = e * L[L.length - 1];

      while (
        leg.k < L.length - 2 &&
        L[leg.k + 1] < at
      ) {
        leg.k++;
      }

      const k = leg.k;

      const u = Math.min(
        1,
        (at - L[k]) / (L[k + 1] - L[k] || 1)
      );

      px =
        P[k][0] +
        (P[k + 1][0] - P[k][0]) * u;

      py =
        P[k][1] +
        (P[k + 1][1] - P[k][1]) * u;

      if (t === 1) {
        leg = null;

        if (quick > 0) {
          quick--;
          rest = .08;
        } else {
          rest = rnd(.8, 2.4);
        }
      }
    } else if ((rest -= dt) <= 0) {
      if (!quick && Math.random() < .35) {
        quick = 1 + (Math.random() < .4);
      }

      go(pick(quick > 0), quick > 0);
    }

    vx = (px - ox) / dt;
    vy = (py - oy) / dt;

    const sp = Math.hypot(vx, vy);

    drop += sp * S * dt;

    while (drop > 13) {
      drop -= 13;
      sprinkle(toX(px), toY(py), 1, 34);
    }

    drawDust(dt);
    render();
  }

  // Mouse movement
  addEventListener(
    'pointermove',
    e => {
      if (e.pointerType === 'mouse') {
        mx = e.clientX;
        my = e.clientY;
      }
    },
    { passive: true }
  );

  document.documentElement.addEventListener(
    'pointerleave',
    () => {
      mx = my = -1e4;
    }
  );

  // Click to catch the Snitch
  addEventListener(
    'pointerdown',
    e => {
      if (
        reduce ||
        away ||
        gone > 0 ||
        Math.hypot(
          e.clientX - toX(px),
          e.clientY - toY(py)
        ) >
        R * (e.pointerType === 'mouse' ? 1.7 : 2.4)
      ) return;

      sprinkle(
        toX(px),
        toY(py),
        70,
        330
      );

      cv.style.transition = 'opacity .12s ease';
      cv.style.opacity = 0;

      gone = 3;
    },
    { passive: true }
  );

  // Resize handling
  let rt;

  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(place, 180);
  });

  // Hide when navigating away from Home
  const z0 = window.__homeZoom;

  if (z0) {
    window.__homeZoom = (z, c) => {
      z0(z, c);

      away = z !== 1;

      cv.style.transition =
        away
          ? 'opacity .15s ease'
          : 'opacity .8s ease';

      cv.style.opacity =
        dust.style.opacity =
        away ? 0 : 1;
    };
  }

  // Start animation after image and page are ready
  const start = () => {
    place();

    if (!reduce) {
      px = view[0] * PW - R * 3 / S;
      py = rnd(.14, .24) * PH;
      rest = 0;
    }

    render();
    cv.style.opacity = 1;

    if (!reduce) {
      requestAnimationFrame(step);
    }
  };

  const wait = () => {
    if (
      document.body.classList.contains('intro') ||
      !cover()[0] ||
      !leftWing.complete ||
      !leftWing.naturalWidth ||
      !rightWing.complete ||
      !rightWing.naturalWidth ||
      !snitchBody.complete ||
      !snitchBody.naturalWidth ||
      ((window.HOME || {}).person && !mask)
    ) {
      setTimeout(wait, 300);
    } else {
      setTimeout(start, 900);
    }
  };

  wait();

})();
