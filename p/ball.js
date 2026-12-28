
(() => {
  'use strict';

  // Stop an older copy of this animation if one exists.
  if (window.__snitchAnimation) {
    cancelAnimationFrame(window.__snitchAnimation);
  }

  const stage = document.getElementById('stage');
  if (!stage) {
    console.error('Golden Snitch: stage canvas not found.');
    return;
  }

  // Create a separate overlay. Do not draw on the Three.js canvas.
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

  // Load the three images from the p folder.
  const bodyImage = new Image();
  const leftWingImage = new Image();
  const rightWingImage = new Image();

  bodyImage.src = './snitch-body.png';
  leftWingImage.src = './snitch-left-wing.png';
  rightWingImage.src = './snitch-right-wing.png';

  const images = [
    bodyImage,
    leftWingImage,
    rightWingImage
  ];

  images.forEach((image, index) => {
    image.onload = () => {
      console.log('Golden Snitch image loaded:', image.src);
    };

    image.onerror = () => {
      console.error('Golden Snitch image failed:', image.src);
    };
  });

  let width = window.innerWidth;
  let height = window.innerHeight;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  // Small, delicate Snitch.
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

  const sparkles = [];

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function chooseTarget() {
    targetX = random(width * 0.12, width * 0.88);
    targetY = random(height * 0.18, height * 0.75);
  }

  function update(delta) {
    if (caught) return;

    const seconds = delta / 16.67;

    // Gentle floating movement.
    const floatX = Math.sin(time * 0.00045) * 12;
    const floatY = Math.sin(time * 0.00065) * 9;

    const desiredX = targetX + floatX;
    const desiredY = targetY + floatY;

    let dx = desiredX - x;
    let dy = desiredY - y;

    // Avoid the mouse gently.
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

  function drawWing(image, side, flap) {
    const wingWidth = 15;
    const wingHeight = 9;

    ctx.save();

    // Rotate gently around the wing root.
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

    // Slow, smooth wing flutter.
    // Approximately one gentle cycle every 2.6 seconds.
    const flap = Math.sin(time * 0.0024) * 0.20;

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
