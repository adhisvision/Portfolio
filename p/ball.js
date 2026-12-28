
/*
  GOLDEN SNITCH — Home page animation
  Uses:
  snitch-body.png
  snitch-left-wing.png
  snitch-right-wing.png

  Keep these three images in the same folder as ball.js.
*/

(() => {
  'use strict';

  const cover = window.__homeCover;
  if (typeof cover !== 'function') {
    console.warn('Golden Snitch: Home cover system was not found.');
    return;
  }

  if (document.getElementById('golden-snitch-canvas')) return;

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const PW = 1920;
  const PH = 1080;

  // --------------------------------------------------
  // Load the three Snitch images
  // --------------------------------------------------

  const body = new Image();
  const leftWing = new Image();
  const rightWing = new Image();

  const loadImage = (image, src) => new Promise((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load ' + src));
    image.src = src;
  });

  const imagesReady = Promise.all([
    loadImage(body, './snitch-body.png'),
    loadImage(leftWing, './snitch-left-wing.png'),
    loadImage(rightWing, './snitch-right-wing.png')
  ]);

  // --------------------------------------------------
  // Canvas
  // --------------------------------------------------

  const canvas = document.createElement('canvas');
  canvas.id = 'golden-snitch-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  canvas.style.cssText = `
    position: fixed;
    left: 0;
    top: 0;
    z-index: 3;
    pointer-events: none;
    opacity: 0;
    transition: opacity .8s ease;
    will-change: transform;
  `;

  const shade = document.querySelector('.shade');

  if (shade) {
    shade.after(canvas);
  } else {
    document.body.appendChild(canvas);
  }

  const ctx = canvas.getContext('2d');

  // Separate canvas for the dust trail
  const dust = document.createElement('canvas');
  const dustCtx = dust.getContext('2d');

  dust.setAttribute('aria-hidden', 'true');

  dust.style.cssText = `
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 2;
    pointer-events: none;
  `;

  canvas.before(dust);

  // --------------------------------------------------
  // Animation settings
  // --------------------------------------------------

  let view = [0, 0, 1, 1];
  let scale = 1;
  let dpr = 1;

  let radius = 22;
  let canvasSize = 0;

  let time = 0;
  let lastTime = 0;

  let x = 0;
  let y = 0;

  let vx = 0;
  let vy = 0;

  let targetX = 0;
  let targetY = 0;

  let moving = false;
  let resting = 0;

  let caught = 0;
  let hidden = false;
  let away = false;

  let mouseX = -10000;
  let mouseY = -10000;

  let scareTimer = 0;

  let particles = [];

  const random = (min, max) =>
    min + Math.random() * (max - min);

  const smooth = (a, b, value) => {
    const t = Math.max(0, Math.min(1, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  // Convert original homepage coordinates to screen coordinates
  const screenX = value =>
    (value / PW - view[0]) * PW * scale;

  const screenY = value =>
    (value / PH - view[1]) * PH * scale;

  // --------------------------------------------------
  // Resize and positioning
  // --------------------------------------------------

  function resize() {
    const c = cover();

    view = [
      c[2],
      c[3],
      c[2] + c[0],
      c[3] + c[1]
    ];

    scale = innerWidth / (c[0] * PW);
    dpr = Math.min(2, window.devicePixelRatio || 1);

    radius = innerWidth < 810
      ? 17
      : Math.max(20, Math.min(32, innerWidth * 0.016));

    canvasSize = Math.round(radius * 7);

    canvas.style.width = canvasSize + 'px';
    canvas.style.height = canvasSize + 'px';

    canvas.width = Math.round(canvasSize * dpr);
    canvas.height = Math.round(canvasSize * dpr);

    dust.width = Math.round(innerWidth * dpr);
    dust.height = Math.round(innerHeight * dpr);

    dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = [];
  }

  // --------------------------------------------------
  // Choose a new flying destination
  // --------------------------------------------------

  function chooseDestination() {
    const padding = radius * 3;

    targetX = random(
      padding,
      Math.max(padding + 1, innerWidth - padding)
    );

    targetY = random(
      innerHeight * 0.12,
      innerHeight * 0.86
    );

    // Avoid choosing a destination too close to the mouse
    if (
      Math.hypot(targetX - mouseX, targetY - mouseY) < 230
    ) {
      targetX = random(padding, innerWidth - padding);
      targetY = random(innerHeight * 0.12, innerHeight * 0.86);
    }

    moving = true;
  }

  // --------------------------------------------------
  // Dust particles
  // --------------------------------------------------

  function sprinkle(px, py, amount, speed) {
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * speed;

      particles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        age: 0,
        life: random(0.5, 1.3),
        size: random(0.7, 1.8),
        color: Math.random()
      });
    }
  }

  function drawDust(dt) {
    dustCtx.clearRect(0, 0, innerWidth, innerHeight);

    particles = particles.filter(p => p.age < p.life);

    for (const p of particles) {
      p.age += dt;

      p.vx *= Math.exp(-dt * 2.5);
      p.vy = p.vy * Math.exp(-dt * 2.5) + 12 * dt;

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const opacity = Math.pow(1 - p.age / p.life, 2);

      dustCtx.globalAlpha = opacity * 0.85;

      dustCtx.fillStyle =
        p.color < 0.2 ? '#ff7956' :
        p.color < 0.4 ? '#9cebe0' :
        '#ffe6ae';

      dustCtx.beginPath();
      dustCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      dustCtx.fill();
    }

    dustCtx.globalAlpha = 1;
  }

  // --------------------------------------------------
  // Draw the Golden Snitch
  // --------------------------------------------------

  function render() {
    const centre = canvasSize / 2;

    const speed = Math.hypot(vx, vy);

    // Gentle hovering when it pauses
    const hover = 1 - smooth(20, 260, speed);

    const drawX =
      screenX(x) +
      Math.sin(time * 7.3) * radius * 0.12 * hover;

    const drawY =
      screenY(y) +
      Math.sin(time * 5.9) * radius * 0.22 * hover;

    const angle = Math.atan2(vy, vx);
    const stretch = Math.min(0.12, speed / 9000);

    canvas.style.transform =
      `translate3d(${drawX - centre}px, ${drawY - centre}px, 0)`;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(
      dpr, 0, 0, dpr,
      centre * dpr,
      centre * dpr
    );

    // Soft golden glow
    const glow = ctx.createRadialGradient(
      0, 0,
      radius * 0.6,
      0, 0,
      radius * 2.8
    );

    glow.addColorStop(0, 'rgba(255, 190, 90, 0.38)');
    glow.addColorStop(1, 'rgba(255, 170, 60, 0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Tilt slightly in the direction of flight
    ctx.rotate(angle);
    ctx.scale(1 + stretch, 1 - stretch);

    const size = radius * 5.2;
    const wingWidth = size * 0.9;
    const wingHeight = size * 0.72;

    // Wing flapping
    const flap = Math.sin(time * 13) * 0.55;

    // Left wing
    ctx.save();

    ctx.translate(-size * 0.25, -size * 0.06);
    ctx.rotate(-flap - 0.1);

    ctx.drawImage(
      leftWing,
      -wingWidth * 0.9,
      -wingHeight / 2,
      wingWidth,
      wingHeight
    );

    ctx.restore();

    // Right wing
    ctx.save();

    ctx.translate(size * 0.25, -size * 0.06);
    ctx.rotate(flap + 0.1);

    ctx.drawImage(
      rightWing,
      -wingWidth * 0.1,
      -wingHeight / 2,
      wingWidth,
      wingHeight
    );

    ctx.restore();

    // Body drawn last so it sits above the wings
    ctx.drawImage(
      body,
      -size / 2,
      -size / 2,
      size,
      size
    );
  }

  // --------------------------------------------------
  // Main animation
  // --------------------------------------------------

  function animate(now) {
    requestAnimationFrame(animate);

    const dt = Math.min(
      0.05,
      lastTime ? (now - lastTime) / 1000 : 0.016
    );

    lastTime = now;

    if (away || hidden) return;

    time += dt;

    // Return after being caught
    if (caught > 0) {
      caught -= dt;
      drawDust(dt);

      if (caught <= 0) {
        x = view[0] * PW - radius * 3 / scale;
        y = random(0.14, 0.24) * PH;

        vx = 0;
        vy = 0;

        moving = false;
        resting = 0;

        canvas.style.opacity = 1;
      }

      return;
    }

    const sx = screenX(x);
    const sy = screenY(y);

    // Dodge the mouse
    const mouseDistance = Math.hypot(
      sx - mouseX,
      sy - mouseY
    );

    scareTimer = Math.max(0, scareTimer - dt);

    if (mouseDistance < radius * 4.5 && scareTimer <= 0) {
      scareTimer = 0.5;
      chooseDestination();
      resting = 0;
    }

    const oldX = x;
    const oldY = y;

    if (moving) {
      const targetPhotoX =
        (targetX / scale / PW + view[0]) * PW;

      const targetPhotoY =
        (targetY / scale / PH + view[1]) * PH;

      const dx = targetPhotoX - x;
      const dy = targetPhotoY - y;

      const distance = Math.hypot(dx, dy);

      const speed = 650 + Math.min(450, distance * 0.35);

      if (distance < speed * dt + 4) {
        x = targetPhotoX;
        y = targetPhotoY;

        moving = false;
        resting = random(0.8, 2.2);
      } else {
        const amount = Math.min(1, speed * dt / distance);

        x += dx * amount;
        y += dy * amount;
      }
    } else {
      resting -= dt;

      if (resting <= 0) {
        chooseDestination();
      }
    }

    vx = (x - oldX) / Math.max(dt, 0.001);
    vy = (y - oldY) / Math.max(dt, 0.001);

    // Leave a trail while flying
    const speed = Math.hypot(vx, vy);

    if (speed > 30 && Math.random() < 0.75) {
      sprinkle(screenX(x), screenY(y), 1, 28);
    }

    drawDust(dt);
    render();
  }

  // --------------------------------------------------
  // Mouse interaction
  // --------------------------------------------------

  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') {
      mouseX = event.clientX;
      mouseY = event.clientY;
    }
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => {
    mouseX = -10000;
    mouseY = -10000;
  });

  // --------------------------------------------------
  // Click to catch the Snitch
  // --------------------------------------------------

  window.addEventListener('pointerdown', event => {
    if (
      reduceMotion ||
      away ||
      caught > 0 ||
      hidden
    ) return;

    const distance = Math.hypot(
      event.clientX - screenX(x),
      event.clientY - screenY(y)
    );

    if (distance > radius * (
      event.pointerType === 'mouse' ? 2 : 2.6
    )) return;

    sprinkle(
      screenX(x),
      screenY(y),
      65,
      300
    );

    canvas.style.opacity = 0;
    caught = 2.5;
  }, { passive: true });

  // --------------------------------------------------
  // Hide during homepage transitions
  // --------------------------------------------------

  const oldZoom = window.__homeZoom;

  if (oldZoom) {
    window.__homeZoom = (zoom, content) => {
      oldZoom(zoom, content);

      away = zoom !== 1;

      canvas.style.opacity = away ? 0 : 1;
      dust.style.opacity = away ? 0 : 1;
    };
  }

  // --------------------------------------------------
  // Start
  // --------------------------------------------------

  async function start() {
    try {
      await imagesReady;
    } catch (error) {
      console.error('Golden Snitch images could not be loaded:', error);
      return;
    }

    const waitForHome = () => {
      if (
        !document.body ||
        document.body.classList.contains('intro') ||
        !cover()[0]
      ) {
        setTimeout(waitForHome, 300);
        return;
      }

      resize();

      x = view[0] * PW - radius * 3 / scale;
      y = random(0.14, 0.24) * PH;

      chooseDestination();

      render();

      canvas.style.opacity = 1;

      if (!reduceMotion) {
        requestAnimationFrame(animate);
      }
    };

    waitForHome();
  }

  window.addEventListener('resize', () => {
    resize();
  });

  start();

})();
