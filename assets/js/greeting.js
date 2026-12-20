(() => {
  const key = 'portfolio-greeting-seen';
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
  } catch {
    // Avoid replaying the intro on every page when storage is blocked.
    return;
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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

  function dismiss() {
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
