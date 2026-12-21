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

  motion.addEventListener('change', dismiss);
  function dismiss() {
    motion.removeEventListener('change', dismiss);
    intro.remove();
    window.removeEventListener('keydown', dismiss);
    window.removeEventListener('pagehide', dismiss);
  }
  intro.addEventListener('click', dismiss);
  window.addEventListener('keydown', dismiss);
  window.addEventListener('pagehide', dismiss);
  intro.addEventListener('animationend', event => {
    if (event.animationName === 'greeting-lift') dismiss();
  });
})();
