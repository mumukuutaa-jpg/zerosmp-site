/* =========================================================
   ZeroSMP — background.js
   Canvas starfield. Sits out entirely for prefers-reduced-motion.
   ========================================================= */
(() => {
  'use strict';

  const canvas = document.getElementById('starfield');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TINTS = ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#e6ddff', '#d46bff', '#a21cf0'];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let rafId = 0;
  let lastTime = 0;
  let resizeTimer = 0;

  function buildStars() {
    const count = Math.max(60, Math.min(240, Math.round((width * height) / 9000)));
    stars = Array.from({ length: count }, () => {
      const tint = TINTS[Math.floor(Math.random() * TINTS.length)];
      const glow = Math.random() < 0.07;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: glow ? 1.2 + Math.random() * 1.2 : 0.35 + Math.random() * 0.9,
        baseAlpha: 0.16 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.5 + Math.random() * 0.9,
        drift: 0.004 + Math.random() * 0.014,
        tint,
        glow
      };
    });
  }

  function paint(now) {
    rafId = 0;
    const dt = lastTime ? Math.min(48, now - lastTime) : 16;
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      star.y += star.drift * dt;
      if (star.y - star.r > height) {
        star.y = -star.r;
        star.x = Math.random() * width;
      }

      star.phase += star.twinkleSpeed * dt * 0.0016;
      const twinkle = 0.62 + 0.38 * Math.sin(star.phase);

      ctx.globalAlpha = Math.max(0.04, star.baseAlpha * twinkle);
      ctx.fillStyle = star.tint;
      ctx.shadowBlur = star.glow ? 9 : 0;
      ctx.shadowColor = star.glow ? star.tint : 'transparent';

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    rafId = window.requestAnimationFrame(paint);
  }

  function stop() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    lastTime = 0;
  }

  function clear() {
    stop();
    ctx.clearRect(0, 0, width, height);
  }

  function start() {
    if (motionQuery.matches || document.hidden || rafId) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(paint);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildStars();

    if (motionQuery.matches) {
      clear();
    } else {
      stop();
      start();
    }
  }

  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else if (motionQuery.matches) {
      clear();
    } else {
      start();
    }
  });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      if (motionQuery.matches) clear();
      else start();
    });
  }

  resize();
})();
