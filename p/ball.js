
(() => {
  "use strict";

  // ==========================================
  // 2D GOLDEN SNITCH ANIMATION
  // ==========================================

  const canvas = document.getElementById("snitch-canvas");

  if (!canvas) {
    console.error("Snitch canvas not found: #snitch-canvas");
    return;
  }

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    console.error("Could not create canvas context.");
    return;
  }

  // Image files in the same folder as balls.js
  const body = new Image();
  const leftWing = new Image();
  const rightWing = new Image();

  body.src = "./snitch-body.png";
  leftWing.src = "./snitch-left-wing.png";
  rightWing.src = "./snitch-right-wing.png";

  let width = 0;
  let height = 0;
  let animationStarted = false;
  let startTime = 0;
  let animationFrame = null;

  // ==========================================
  // SETTINGS - ADJUST THESE LATER IF NEEDED
  // ==========================================

  const SETTINGS = {
    bodyWidth: 100,
    wingWidth: 135,
    flapSpeed: 12,
    flapAngle: 0.65,
    flightSpeed: 0.8,
    hoverSpeed: 2,
    hoverHeight: 12,
    flightDistance: 0.12
  };

  // ==========================================
  // CANVAS SIZE
  // ==========================================

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ==========================================
  // DRAW IMAGE WITH ROTATION
  // ==========================================

  function drawPart(image, x, y, imageWidth, imageHeight, rotation = 0) {
    if (!image.complete || !image.naturalWidth) return;

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.drawImage(
      image,
      -imageWidth / 2,
      -imageHeight / 2,
      imageWidth,
      imageHeight
    );

    ctx.restore();
  }

  // ==========================================
  // ANIMATION
  // ==========================================

  function animate(time) {
    if (!startTime) startTime = time;

    const t = (time - startTime) / 1000;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    // Flying movement
    const x =
      centerX +
      Math.sin(t * SETTINGS.flightSpeed) *
      width *
      SETTINGS.flightDistance;

    const y =
      centerY +
      Math.sin(t * SETTINGS.hoverSpeed) *
      SETTINGS.hoverHeight;

    // Wing movement
    const flap =
      Math.sin(t * SETTINGS.flapSpeed) *
      SETTINGS.flapAngle;

    const bodyWidth = Math.min(
      SETTINGS.bodyWidth,
      width * 0.28
    );

    const bodyHeight = bodyWidth * 0.75;

    const wingWidth = Math.min(
      SETTINGS.wingWidth,
      width * 0.38
    );

    const wingHeight = wingWidth * 0.55;

    // LEFT WING
    drawPart(
      leftWing,
      x - bodyWidth * 0.35,
      y,
      wingWidth,
      wingHeight,
      -flap
    );

    // RIGHT WING
    drawPart(
      rightWing,
      x + bodyWidth * 0.35,
      y,
      wingWidth,
      wingHeight,
      flap
    );

    // BODY
    drawPart(
      body,
      x,
      y,
      bodyWidth,
      bodyHeight,
      Math.sin(t * 1.5) * 0.04
    );

    animationFrame = requestAnimationFrame(animate);
  }

  // ==========================================
  // LOAD ALL THREE IMAGES
  // ==========================================

  function loadImage(image, filename) {
    return new Promise((resolve, reject) => {
      image.onload = () => resolve();

      image.onerror = () => {
        reject(new Error("Could not load " + filename));
      };
    });
  }

  async function startAnimation() {
    try {
      await Promise.all([
        loadImage(body, "snitch-body.png"),
        loadImage(leftWing, "snitch-left-wing.png"),
        loadImage(rightWing, "snitch-right-wing.png")
      ]);

      resizeCanvas();

      if (!animationStarted) {
        animationStarted = true;
        requestAnimationFrame(animate);
      }

    } catch (error) {
      console.error("Snitch animation error:", error);
    }
  }

  // ==========================================
  // START AND RESIZE
  // ==========================================

  window.addEventListener("resize", resizeCanvas);

  startAnimation();

})();
