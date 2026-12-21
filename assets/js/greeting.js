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
  function firstBite() {
    if (!window.KoiPond) return;
    const canvas = document.createElement('canvas');
    const renderer = new AsciiRenderer(canvas);
    const world = new KoiWorld();
    // Keep the swim centred on the dot, independent of the viewport's shape.
    const width = 918, height = 510;
    renderer.resize(width, height, Math.min(devicePixelRatio, 2));
    renderer.setTheme(document.documentElement.dataset.theme === 'light');
    world.resize(width, height);
    world.koi.length = 1;
    const fish = world.koi[0];
    Object.assign(fish, { length: 151, variety: 'kohaku', depth: 1, beat: .68, speed: 90 });
    intro.prepend(canvas);

    const arc = intro.getAnimations({ subtree: true }).find(animation => animation.animationName === 'greeting-arc');
    if (!arc) return;
    const start = arc.startTime + arc.effect.getTiming().delay;
    let previous = 0;
    function swim(now) {
      const t = Math.max(0, (now - start) / 1000);
      // Each segment follows the head, which reaches the dot at 620 ms.
      for (let i = 0; i < 20; i++) {
        const tail = i / 19;
        const v = t - .62 - tail * .35;
        fish.nodes[2 * i] = width / 2 + 430 * v + 14 * Math.sin(v * 7);
        fish.nodes[2 * i + 1] = height / 2 - 110 * v - 62 * Math.sin(v * 4)
          + tail * tail * 29 * Math.sin(t * 12 - tail * 5);
      }
      fish.phase = t * 8;
      world.time = t;
      renderer.render(world, t - previous);
      previous = t;
      canvas.style.opacity = smoothstep(.08, .35, t) * (1 - smoothstep(1, 1.29, t));
      frame = requestAnimationFrame(swim);
    }
    frame = requestAnimationFrame(swim);
  }

  intro.addEventListener('animationstart', event => {
    if (event.animationName === 'greeting-arc') firstBite();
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
    if (event.animationName === 'greeting-reveal') dismiss();
  });
})();
