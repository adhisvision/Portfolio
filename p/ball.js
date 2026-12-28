
(() => {
  'use strict';

  if (window.__snitchAnimation) {
    cancelAnimationFrame(window.__snitchAnimation);
  }

  const stage = document.getElementById('stage');

  if (!stage) {
    console.error('Golden Snitch: stage canvas not found.');
    return;
  }

  let canvas = document.getElementById('snitch-overlay');

  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'snitch-overlay';
    document.body.appendChild(canvas);
  }

  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '10'
  });

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Resolve images relative to ball.js, not the homepage URL.
  const script = document.querySelector('script[src*="ball.js"]');
  const assetBase = script
    ? new URL('.', script.src)
    : new URL('/Portfolio/p/', location.origin);

  const bodyImage = new Image();
  const leftWingImage = new Image();
  const rightWingImage = new Image();

  bodyImage.src = new URL('snitch-body.png', assetBase).href;
  leftWingImage.src = new URL('snitch-left-wing.png', assetBase).href;
  rightWingImage.src = new URL('snitch-right-wing.png', assetBase).href;

  const images = [bodyImage, leftWingImage, rightWingImage];

  images.forEach(image => {
    image.onload = () => console.log('Snitch image loaded:', image.src);
    image.onerror = () => console.error('Snitch image failed:', image.src);
  });

  let width = innerWidth;
  let height = innerHeight;
  let pixelRatio = Math.min(devicePixelRatio || 1, 2);

  function resize() {
    width = innerWidth;
    height = innerHeight;
    pixelRatio = Math.min(devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  // Preserve the existing Snitch size.
  const bodyWidth = 17;
  const bodyHeight = 17;

  let x = width * 0.78;
  let y = height * 0.36;

  let velocityX = 0;
  let velocityY = 0;

  let targetX = x;
  let targetY = y;

  let time = 0;
  let lastTime = 0;

  let mouseX = -1000;
  let mouseY = -1000;

  let caught = false;

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function chooseTarget() {
    targetX = random(width * 0.12, width * 0.88);
    targetY = random(height * 0.18, height * 0.75);
  }

  // Original flying movement preserved.
  function update(delta) {
    if (caught) return;

    const seconds = delta / 16.67;

    const floatX = Math.sin(time * 0.00045) * 12;
    const floatY = Math.sin(time * 0.00065) * 9;

    const desiredX = targetX + floatX;
    const desiredY = targetY + floatY;

    let dx = desiredX - x;
    let dy = desiredY - y;

    const mouseDX = x - mouseX;
    const mouseDY = y - mouseY;
    const distance = Math.hypot(mouseDX, mouseDY);

    if (distance < 110 && distance > 0) {
      const force = (110 - distance) / 110;
      dx += mouseDX / distance * force * 35;
      dy += mouseDY / distance * force * 35;
    }

    velocityX += dx * 0.0008 * seconds;
    velocityY += dy * 0.0008 * seconds;

    velocityX *= Math.pow(0.985, seconds);
    velocityY *= Math.pow(0.985, seconds);

    x += velocityX * seconds;
    y += velocityY * seconds;

    x = Math.max(35, Math.min(width - 35, x));
    y = Math.max(35, Math.min(height - 35, y));

    if (Math.hypot(targetX - x, targetY - y) < 35) {
      chooseTarget();
    }
  }

  // Smooth wing rotation around the roots.
  function drawWing(image, side, flap) {
    const wingWidth = 15;
    const wingHeight = 9;

    ctx.save();

    if (side === 'left') {
      ctx.translate(-5, -2);
      ctx.rotate(-flap);

      ctx.drawImage(
        image,
        -wingWidth,
        -wingHeight / 2,
        wingWidth,
        wingHeight
      );
    } else {
      ctx.translate(5, -2);
      ctx.rotate(flap);

      ctx.drawImage(
        image,
        0,
        -wingHeight / 2,
        wingWidth,
        wingHeight
      );
    }

    ctx.restore();
  }

  function draw() {
    const loaded = images.every(
      image => image.complete && image.naturalWidth > 0
    );

    if (!loaded) return;

    ctx.save();
    ctx.translate(x, y);

    // Slower, more delicate flutter.
    // One complete cycle takes approximately 4.2 seconds.
    const flap = Math.sin(time * 0.0015) * 0.15;

    // Soft golden glow.
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.shadowColor = '#ffd75a';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffd75a';

    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Wings behind the body.
    drawWing(leftWingImage, 'left', flap);
    drawWing(rightWingImage, 'right', flap);

    // Golden body.
    ctx.save();
    ctx.shadowColor = 'rgba(255, 190, 30, 0.5)';
    ctx.shadowBlur = 5;

    ctx.drawImage(
      bodyImage,
      -bodyWidth / 2,
      -bodyHeight / 2,
      bodyWidth,
      bodyHeight
    );

    ctx.restore();
    ctx.restore();
  }

  function animate(now) {
    if (!lastTime) lastTime = now;

    const delta = Math.min(now - lastTime, 40);
    lastTime = now;
    time += delta;

    ctx.clearRect(0, 0, width, height);

    update(delta);
    draw();

    window.__snitchAnimation = requestAnimationFrame(animate);
  }

  window.addEventListener('mousemove', event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });

  window.addEventListener('blur', () => {
    mouseX = -1000;
    mouseY = -1000;
  });

  chooseTarget();

  window.__snitchAnimation = requestAnimationFrame(animate);

  console.log('Golden Snitch animation started.');
})();
