(() => {
  const canvas = document.querySelector('.pond-canvas');
  const button = document.querySelector('.theme-toggle');
  const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/></svg>';
  const sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
  let light = document.documentElement.dataset.theme === 'light';
  const pond = new window.KoiPond(canvas, light, () => {});

  function updatePondIntensity() {
    const section = document.querySelector('main #highlights, main #also-built, main .timeline-entries, main .timeline-c');
    if (!section) return;
    // Settle into reading contrast as the section reaches the navigation.
    const distance = section.getBoundingClientRect().top + window.scrollY - 100;
    const progress = smoothstep(0, Math.max(1, distance), window.scrollY);
    canvas.style.opacity = (light ? 1 : 0.9) * (1 - 0.35 * progress);
  }

  function setTheme() {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    const label = `Switch to ${light ? 'dark' : 'light'} mode`;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = light ? moon : sun;
    pond.setTheme(light);
    updatePondIntensity();
  }

  button.addEventListener('click', () => {
    light = !light;
    try {
      localStorage.setItem('portfolio-theme', light ? 'light' : 'dark');
    } catch (_) {
      // The toggle still works for this page when storage is unavailable.
    }
    setTheme();
  });
  function measurePage() {
    if (pond.reducedMotion.matches) pond.drawStill();
    else pond.measureContent();
    updatePondIntensity();
  }
  document.fonts.ready.then(measurePage);
  window.addEventListener('portfolio:navigate', measurePage);
  window.addEventListener('hashchange', measurePage);
  window.addEventListener('resize', updatePondIntensity);
  window.addEventListener('scroll', () => {
    if (window.innerWidth <= 600 || pond.reducedMotion.matches) measurePage();
    else updatePondIntensity();
  }, { passive: true });
  setTheme();
})();
