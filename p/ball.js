
/*
  Small, cute Golden Snitch animation
  File: p/ball.js
  Image: p/golden-snitch.png
*/

(() => {
  'use strict';

  const cover = window.__homeCover;
  if (typeof cover !== 'function') return;

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Canvas
  const canvas = document.createElement('canvas');
  canvas.id = 'ball';
  canvas.setAttribute('aria-hidden', 'true');

  canvas.style.cssText = `
    position: fixed;
    left: 0;
    top: 0;
    width: 100px;
    height: 100px;
    z-index: 3;
    pointer-events: none;
    opacity: 0;
    transition: opacity .6s ease;
    will-change: transform;
  `;

  const shade = document.querySelector('.shade');
  if (!shade) return;

  shade.after(canvas);

  const ctx = canvas.getContext('2d');

  // Original complete Snitch image.
  const snitch = new Image();
  snitch.src = './golden-snitch.png';

  // Small visual size.
  let R = 8;
  let canvasSize = 64;
  let dpr = 1;

  // Screen and movement state.
  let view = [0, 0, 1, 1];
  let scale = 1;

  let px = 0;
  let py = 0;
  let vx = 0;
  let vy = 0;

  let targetX = 0;
  let targetY = 0;

  let time = 0;
  let lastTime = 0;
  let rest = 0;

  let mouseX = -10000;
  let mouseY = -10000;

  let away = false;
  let caught = 0;
  let started = false;

  // Small sparkle particles.
  const particles = [];

  const random = (min, max) =>
    min + Math.random() * (max - min);

  const clamp = (v, min, max) =>
    Math.max(min, Math.min(max, v));

  const smooth = (v) =>
    v * v * (3 - 2 * v);

  function resize() {
    const c = cover();

    if (!c || !c[0]) return;

    view = [
      c[2],
      c[3],
      c[2] + c[0],
      c[3] + c[1]
    ];

    scale = innerWidth / (c[0] * 1920);

    // Keep the Snitch tiny on every screen.
    R = innerWidth < 810 ? 7 : 8;

    canvasSize = 64;
    dpr = Math.min(2, window.devicePixelRatio || 1);

    canvas.style.width = canvasSize + 'px';
    canvas.style.height = canvasSize + 'px';

    canvas.width = Math.round(canvasSize * dpr);
    canvas.height = Math.round(canvasSize * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function screenX(v) {
    return (v / 1920 - view[0]) * 1920 * scale;
  }

  function screenY(v) {
    return (v / 1080 - view[1]) * 1080 * scale;
  }

  function chooseTarget() {
    targetX = random(
      view[0] * 1920 + 70,
      view[2] * 1920 - 70
    );

    targetY = random(
      view[1] * 1080 + 100,
      view[3] * 1080 - 100
    );

    rest = random(1.2, 2.8);
  }

  function addSparkles(x, y, count = 2) {
    for (let i = 0; i < count; i++) {
      const angle = random(0, Math.PI * 2);
      const speed = random(10, 35);

      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: random(.35, .8),
        age: 0,
        size: random(.7, 1.5)
      });
    }
  }

  function drawSparkles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      p.age += dt;

      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 12 * dt;

      const opacity = 1 - p.age / p.life;

      ctx.globalAlpha = opacity;
      ctx.fillStyle = '#ffe8a0';

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  function render() {
    const cx = canvasSize / 2;
    const cy = canvasSize / 2;

    const x = screenX(px);
    const y = screenY(py);

    // Gentle floating movement.
    const floatX = Math.sin(time * 2.1) * 1.2;
    const floatY = Math.sin(time * 3.0) * 1.8;

    canvas.style.transform =
      `translate3d(${(x - cx + floatX).toFixed(2)}px,` +
      `${(y - cy + floatY).toFixed(2)}px,0)`;

    ctx.clearRect(0, 0, canvasSize, canvasSize);

    if (!snitch.complete || !snitch.naturalWidth) {
      return;
    }

    const speed = Math.hypot(vx, vy);
    const angle = Math.atan2(vy, vx);

    ctx.save();
    ctx.translate(cx, cy);

    // Very subtle golden glow.
    const glow = ctx.createRadialGradient(
      0, 0, 3,
      0, 0, 19
    );

    glow.addColorStop(0, 'rgba(255,210,110,0.15)');
    glow.addColorStop(1, 'rgba(255,210,110,0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();

    // Slight lean while flying.
    ctx.rotate(angle * .12);
    ctx.rotate(clamp(speed / 800, -.12, .12));

    // One complete image, preserving its original proportions.
    // 16 x 16 pixels: small and delicate.
    const size = 16;

    ctx.drawImage(
      snitch,
      -size / 2,
      -size / 2,
      size,
      size
    );

    ctx.restore();

    drawSparkles(1 / 60);
  }

  function move(dt) {
    const sx = screenX(px);
    const sy = screenY(py);

    const mouseDistance = Math.hypot(
      sx - mouseX,
      sy - mouseY
    );

    // Gently dodge the mouse.
    if (mouseDistance < 95) {
      const angle = Math.atan2(
        sy - mouseY,
        sx - mouseX
      );

      targetX = px + Math.cos(angle) * 230;
      targetY = py + Math.sin(angle) * 180;
      rest = .5;
    }

    const dx = targetX - px;
    const dy = targetY - py;
    const distance = Math.hypot(dx, dy);

    if (distance < 18) {
      rest -= dt;

      if (rest <= 0) {
        chooseTarget();
      }
    } else {
      const desiredSpeed = 170;

      const desiredVX = dx / distance * desiredSpeed;
      const desiredVY = dy / distance * desiredSpeed;

      vx += (desiredVX - vx) * Math.min(1, dt * 2.5);
      vy += (desiredVY - vy) * Math.min(1, dt * 2.5);

      px += vx * dt;
      py += vy * dt;
    }

    // Keep it within the visible cover area.
    px = clamp(
      px,
      (view[0] * 1920) + 45,
      (view[2] * 1920) - 45
    );

    py = clamp(
      py,
      (view[1] * 1080) + 55,
      (view[3] * 1080) - 55
    );

    if (Math.random() < .08) {
      addSparkles(screenX(px), screenY(py), 1);
    }
  }

  function animate(now) {
    requestAnimationFrame(animate);

    if (away || !started) return;

    const dt = Math.min(
      .04,
      lastTime ? (now - lastTime) / 1000 : .016
    );

    lastTime = now;
    time += dt;

    if (caught > 0) {
      caught -= dt;

      if (caught <= 0) {
        chooseTarget();
        canvas.style.opacity = '1';
      }

      return;
    }

    if (!reduceMotion) {
      move(dt);
    }

    render();
  }

  // Mouse tracking.
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') {
      mouseX = event.clientX;
      mouseY = event.clientY;
    }
  }, { passive: true });

  window.addEventListener('blur', () => {
    mouseX = -10000;
    mouseY = -10000;
  });

  // Click to catch.
  window.addEventListener('pointerdown', event => {
    if (away || caught > 0) return;

    const distance = Math.hypot(
      event.clientX - screenX(px),
      event.clientY - screenY(py)
    );

    if (distance < 23) {
      addSparkles(screenX(px), screenY(py), 18);

      canvas.style.opacity = '0';
      caught = 1.5;
    }
  }, { passive: true });

  // Resize.
  let resizeTimer;

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      resize();
      chooseTarget();
      render();
    }, 150);
  });

  // Hide the Snitch when the Home page zooms away.
  const originalZoom = window.__homeZoom;

  if (typeof originalZoom === 'function') {
    window.__homeZoom = (zoom, ...args) => {
      originalZoom(zoom, ...args);

      away = zoom !== 1;
      canvas.style.opacity = away ? '0' : '1';
    };
  }

  function start() {
    if (started) return;

    resize();

    px = (view[0] + view[2]) * 960;
    py = (view[1] + view[3]) * 540;

    chooseTarget();

    started = true;
    canvas.style.opacity = '1';

    render();

    if (!reduceMotion) {
      requestAnimationFrame(animate);
    }
  }

  function waitForReady() {
    if (
      document.body.classList.contains('intro') ||
      !cover()[0] ||
      !snitch.complete ||
      !snitch.naturalWidth
    ) {
      setTimeout(waitForReady, 250);
      return;
    }

    setTimeout(start, 500);
  }

  waitForReady();
})();
