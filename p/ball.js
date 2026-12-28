(() => {
  'use strict';

  const canvas = document.getElementById('ball');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Remove any previous animation.
  if (window.__snitchAnimation) {
    cancelAnimationFrame(window.__snitchAnimation);
  }

  // Load the three separate Snitch images.
  const snitchBody = new Image();
  const snitchLeftWing = new Image();
  const snitchRightWing = new Image();

  snitchBody.src = './snitch-body.png';
  snitchLeftWing.src = './snitch-left-wing.png';
  snitchRightWing.src = './snitch-right-wing.png';

  const images = [
    snitchBody,
    snitchLeftWing,
    snitchRightWing
  ];

  let width = window.innerWidth;
  let height = window.innerHeight;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const R = 8;
  const bodySize = 16;

  let x = width * 0.72;
  let y = height * 0.35;

  let vx = 0;
  let vy = 0;

  let targetX = x;
  let targetY = y;

  let mouseX = -1000;
  let mouseY = -1000;

  let mouseActive = false;
  let caught = false;

  let time = 0;
  let lastTime = 0;

  const sparkles = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createSparkle() {
    sparkles.push({
      x: x + random(-8, 8),
      y: y + random(-8, 8),
      size: random(0.7, 1.5),
      life: 1,
      speed: random(0.003, 0.008)
    });
  }

  function updateSparkles(delta) {
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sparkle = sparkles[i];

      sparkle.life -= sparkle.speed * delta;
      sparkle.y -= 0.015 * delta;

      if (sparkle.life <= 0) {
        sparkles.splice(i, 1);
      }
    }

    if (Math.random() < 0.025 && sparkles.length < 18) {
      createSparkle();
    }
  }

  function drawSparkles() {
    for (const sparkle of sparkles) {
      ctx.save();

      ctx.globalAlpha = sparkle.life * 0.65;
      ctx.fillStyle = '#fff5bd';

      ctx.beginPath();
      ctx.arc(
        sparkle.x,
        sparkle.y,
        sparkle.size,
        0,
        Math.PI * 2
      );

      ctx.fill();
      ctx.restore();
    }
  }

  function moveSnitch(delta) {
    if (caught) return;

    const seconds = delta / 16.67;

    // Gentle, natural floating movement.
    const driftX = Math.sin(time * 0.00045) * 0.7;
    const driftY = Math.sin(time * 0.0007) * 0.55;

    const desiredX = targetX + driftX;
    const desiredY = targetY + driftY;

    let dx = desiredX - x;
    let dy = desiredY - y;

    // Keep a little distance from the mouse.
    if (mouseActive) {
      const mx = x - mouseX;
      const my = y - mouseY;
      const distance = Math.sqrt(mx * mx + my * my);

      if (distance < 100 && distance > 0) {
        const force = (100 - distance) / 100;

        dx += (mx / distance) * force * 2.2;
        dy += (my / distance) * force * 2.2;
      }
    }

    // Smooth acceleration and damping.
    vx += dx * 0.0025 * seconds;
    vy += dy * 0.0025 * seconds;

    vx *= Math.pow(0.965, seconds);
    vy *= Math.pow(0.965, seconds);

    x += vx * seconds;
    y += vy * seconds;

    // Keep the Snitch inside the screen.
    x = Math.max(30, Math.min(width - 30, x));
    y = Math.max(30, Math.min(height - 30, y));

    // Slowly choose a new destination.
    if (
      Math.abs(x - targetX) < 25 &&
      Math.abs(y - targetY) < 25
    ) {
      if (Math.random() < 0.008 * seconds) {
        targetX = random(width * 0.15, width * 0.85);
        targetY = random(height * 0.15, height * 0.8);
      }
    }
  }

  function drawWing(image, side, flap) {
    const wingWidth = 13;
    const wingHeight = 8;

    ctx.save();

    // Wings sit behind the body.
    if (side === 'left') {
      ctx.translate(-5, -2);
      ctx.rotate(-flap);
    } else {
      ctx.translate(5, -2);
      ctx.rotate(flap);
    }

    ctx.drawImage(
      image,
      side === 'left' ? -wingWidth : 0,
      -wingHeight / 2,
      wingWidth,
      wingHeight
    );

    ctx.restore();
  }

  function drawSnitch() {
    ctx.save();
    ctx.translate(x, y);

    // Gentle wing movement: one slow, smooth flap.
    // The low speed and small angle avoid a twitchy look.
    const flap = Math.sin(time * 0.0024) * 0.20;

    // Soft golden glow.
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.shadowColor = '#ffd75a';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#ffd75a';

    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Draw wings first so they appear behind the body.
    drawWing(snitchLeftWing, 'left', flap);
    drawWing(snitchRightWing, 'right', flap);

    // Draw the golden body.
    ctx.save();
    ctx.shadowColor = 'rgba(255, 190, 30, 0.55)';
    ctx.shadowBlur = 5;

    ctx.drawImage(
      snitchBody,
      -bodySize / 2,
      -bodySize / 2,
      bodySize,
      bodySize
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

    moveSnitch(delta);
    updateSparkles(delta);

    drawSparkles();

    const allLoaded = images.every(
      image => image.complete && image.naturalWidth > 0
    );

    if (allLoaded) {
      drawSnitch();
    }

    window.__snitchAnimation = requestAnimationFrame(animate);
  }

  // Mouse interaction.
  window.addEventListener('mousemove', event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    mouseActive = true;
  });

  window.addEventListener('mouseleave', () => {
    mouseActive = false;
  });

  // Click to catch and release the Snitch.
  canvas.addEventListener('click', () => {
    caught = !caught;

    if (caught) {
      vx = 0;
      vy = 0;
    } else {
      targetX = random(width * 0.2, width * 0.8);
      targetY = random(height * 0.2, height * 0.8);
    }
  });

  // Start the animation.
  window.__snitchAnimation = requestAnimationFrame(animate);
})();
