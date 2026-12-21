(() => {
  const key = 'portfolio-greeting-seen';
  const interval = 30 * 24 * 60 * 60 * 1000;
  try {
    const now = Date.now();
    const lastShown = Number(localStorage.getItem(key));
    if (lastShown <= now && now - lastShown < interval) return;
    localStorage.setItem(key, String(now));
  } catch {
    // Avoid replaying the intro on every page when storage is blocked.
    return;
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;

  const words = [
    ['en', 'Hello'], ['fr', 'Bonjour'], ['hi', 'नमस्ते'], ['pt', 'Olá'],
    ['es', 'Hola'], ['it', 'Ciao'], ['ja', 'こんにちは'], ['de', 'Guten Tag'],
    ['ar', 'مرحبا'], ['ru', 'Привет'], ['th', 'สวัสดี'], ['vi', 'Xin chào']
  ];
  const intro = document.createElement('div');
  intro.className = 'greeting';
  intro.setAttribute('aria-hidden', 'true');
  const line = document.createElement('div');
  intro.append(line);
  words.forEach(([lang, text], index) => {
    const word = document.createElement('span');
    word.lang = lang;
    word.textContent = text;
    if (index) word.style.animationDelay = (600 + (index - 1) * 175) + 'ms';
    line.append(word);
  });
  document.body.prepend(intro);

  let frame;
  function pinch() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return dismiss();
    const background = getComputedStyle(intro).backgroundColor;
    const ink = getComputedStyle(intro).color;
    const pond = document.querySelector('.pond-canvas');
    intro.prepend(canvas);
    intro.style.background = 'transparent';
    const start = performance.now();
    let cw, ch;

    function draw(now) {
      const width = intro.clientWidth;
      const height = intro.clientHeight;
      if (canvas.width !== width || canvas.height !== height || !cw) {
        canvas.width = width;
        canvas.height = height;
        cw = Number(pond?.style.getPropertyValue('--cell-width')) || 8;
        ch = Number(pond?.style.getPropertyValue('--cell-height')) || 10;
      }
      const elapsed = now - start;
      const x = Math.round(width / 2);
      const y = Math.round(height / 2);
      ctx.clearRect(0, 0, width, height);
      if (elapsed < 800) {
        // Round the corners first, then pull the longer axis in faster.
        const t = Math.max(0, (elapsed - 150) / 650);
        const scale = 1 - t * t * (3 - 2 * t);
        const radius = Math.min(x, y);
        const rx = scale * (radius + (x - radius) * scale) * 1.16;
        const ry = scale * (radius + (y - radius) * scale) * 1.16;
        const power = 2 + 3 * scale;
        const top = Math.floor(y - ch / 2);
        const edgeAlpha = .16 * Math.sin(Math.PI * t);
        for (let row = 0; row * ch < ry; row++) {
          const edge = rx * (1 - (row * ch / ry) ** power) ** (1 / power);
          const half = Math.round(edge / cw) * cw;
          if (!half) continue;
          ctx.fillStyle = background;
          ctx.fillRect(x - half, top - row * ch, half * 2, ch);
          if (row) ctx.fillRect(x - half, top + row * ch, half * 2, ch);

          // Trace each stair step with a single faint band of pond cells.
          const next = Math.min(1, (row + 1) * ch / ry);
          const nextEdge = rx * (1 - next ** power) ** (1 / power);
          const band = Math.max(cw, half - Math.round(nextEdge / cw) * cw);
          ctx.fillStyle = ink;
          ctx.globalAlpha = edgeAlpha;
          for (const left of [x - half, x + half - band]) {
            ctx.fillRect(left, top - row * ch, band, ch);
            if (row) ctx.fillRect(left, top + row * ch, band, ch);
          }
          ctx.globalAlpha = 1;
        }
      } else {
        const t = Math.min(1, (elapsed - 800) / 400);
        const radius = cw * (1 + 6 * (1 - (1 - t) ** 2));
        ctx.fillStyle = ink;
        ctx.font = cw + 'px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let dx = -7 * cw; dx <= 7 * cw; dx += cw) {
          for (let dy = -7 * ch; dy <= 7 * ch; dy += ch) {
            const distance = Math.abs(Math.hypot(dx, dy) - radius);
            if (distance >= cw) continue;
            ctx.globalAlpha = .52 * (1 - t) * (1 - distance / cw);
            ctx.fillText(Math.abs(dx) > Math.abs(dy) ? '·' : '–', x + dx, y + dy);
          }
        }
      }
      frame = requestAnimationFrame(draw);
    }
    draw(start);
  }

  intro.addEventListener('animationstart', event => {
    if (event.animationName === 'greeting-finish') pinch();
  });
  motion.addEventListener('change', dismiss);
  function dismiss() {
    cancelAnimationFrame(frame);
    motion.removeEventListener('change', dismiss);
    intro.remove();
    window.removeEventListener('keydown', dismiss);
    window.removeEventListener('pagehide', dismiss);
  }
  intro.addEventListener('click', dismiss);
  window.addEventListener('keydown', dismiss);
  window.addEventListener('pagehide', dismiss);
  intro.addEventListener('animationend', event => {
    if (event.target === intro) dismiss();
  });
})();
