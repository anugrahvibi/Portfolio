(() => {
  const siteNav = document.querySelector('.site-nav');
  const main = document.querySelector('main');
  if (!siteNav || !main) return;

  function updateNavSurface() {
    siteNav.toggleAttribute('data-scrolled', window.scrollY >= 40);
  }

  window.addEventListener('scroll', updateNavSurface, { passive: true });
  window.addEventListener('pageshow', updateNavSurface);
  updateNavSurface();

  const pageLinks = [...siteNav.querySelectorAll('a[href][data-page]')];
  const routesByPath = new Map(
    pageLinks.map((link) => [new URL(link.href).pathname, link.dataset.page]),
  );
  const homeLink = pageLinks.find((link) => link.dataset.page === 'home');
  if (homeLink) {
    routesByPath.set(new URL('.', homeLink.href).pathname, 'home');
    routesByPath.set(new URL('index.html', homeLink.href).pathname, 'home');
  }
  pageLinks.forEach((link) => {
    const url = new URL(link.href);
    if (!url.pathname.endsWith('.html')) {
      routesByPath.set(`${url.pathname}.html`, link.dataset.page);
    }
  });
  const isLocalFile = window.location.protocol === 'file:';
  const routeFromPath = (path) => routesByPath.get(path) || null;
  const routeFromLocation = () =>
    (isLocalFile && window.location.hash.slice(1)) ||
    routeFromPath(window.location.pathname);
  let currentRoute = routeFromPath(window.location.pathname);
  let pendingNavigation;
  const localPageCache = new Map([[currentRoute, { html: main.innerHTML, title: document.title }]]);

  function setCurrentPage(route) {
    pageLinks.forEach((link) => {
      if (link.dataset.page === route) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function routeState(route, html, title) {
    return { page: route, html, title };
  }

  function renderLocalPage(route, { push = true, url = null } = {}) {
    // file:// blocks sibling-page fetches, so each destination is embedded as a template.
    const cached = localPageCache.get(route);
    const template = cached ? null : [...document.querySelectorAll('template[data-page]')]
      .find((candidate) => candidate.dataset.page === route);
    if (!cached && !template) return false;

    const html = cached?.html ?? template.innerHTML;
    const title = cached?.title ?? template.dataset.title ?? document.title;
    main.innerHTML = html;
    document.title = title;
    localPageCache.set(route, { html, title });
    currentRoute = route;
    setCurrentPage(route);
    if (push) {
      history.pushState(routeState(route, html, title), '', isLocalFile ? `#${encodeURIComponent(route)}` : url.href);
    }
    window.scrollTo(0, 0);
    window.dispatchEvent(new Event('portfolio:navigate'));
    return true;
  }

  async function showHttpPage(url, route, { push = true } = {}) {
    const controller = new AbortController();
    pendingNavigation = controller;
    try {
      const response = await fetch(url.href, {
        signal: controller.signal,
        headers: { Accept: 'text/html' },
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error(`Navigation returned ${response.status}`);
      const html = await response.text();
      if (controller.signal.aborted) return;
      const nextDocument = new DOMParser().parseFromString(html, 'text/html');
      const nextMain = nextDocument.querySelector('main');
      if (!nextMain) throw new Error('The destination page has no main content.');

      localPageCache.set(route, { html: nextMain.innerHTML, title: nextDocument.title });
      renderLocalPage(route, { push, url });
    } catch (_) {
      if (controller.signal.aborted) return;
      // Preserve native links when a server-side route cannot be loaded.
      window.location.assign(url.href);
    } finally {
      if (pendingNavigation === controller) pendingNavigation = null;
    }
  }

  siteNav.addEventListener('click', (event) => {
    const target = event.target;
    const link = target instanceof Element ? target.closest('a[href][data-page]') : null;
    if (!link || !pageLinks.includes(link) || event.defaultPrevented ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target || link.hasAttribute('download')) return;

    const url = new URL(link.href, window.location.href);
    const route = link.dataset.page;
    if (url.origin !== window.location.origin || !routesByPath.has(url.pathname)) return;

    event.preventDefault();
    pendingNavigation?.abort();
    if (route === currentRoute) {
      if (!isLocalFile && location.hash) location.hash = '';
      window.scrollTo(0, 0);
      return;
    }
    if (isLocalFile) {
      if (!renderLocalPage(route)) window.location.assign(url.href);
    } else if (!renderLocalPage(route, { url })) {
      void showHttpPage(url, route);
    }
  });

  window.addEventListener('popstate', (event) => {
    pendingNavigation?.abort();
    if (isLocalFile) {
      const state = event.state;
      if (state?.page && typeof state.html === 'string') {
        main.innerHTML = state.html;
        document.title = state.title || document.title;
        localPageCache.set(state.page, { html: state.html, title: document.title });
        currentRoute = state.page;
        setCurrentPage(currentRoute);
        window.scrollTo(0, 0);
        window.dispatchEvent(new Event('portfolio:navigate'));
        return;
      }
      const route = routeFromLocation();
      if (route && route !== currentRoute) renderLocalPage(route, { push: false });
      return;
    }

    const url = new URL(window.location.href);
    const route = routeFromPath(url.pathname);
    if (route && route !== currentRoute && !renderLocalPage(route, { push: false, url })) {
      void showHttpPage(url, route, { push: false });
    }
  });

  if (isLocalFile) {
    const initialRoute = routeFromLocation();
    if (initialRoute && initialRoute !== currentRoute) {
      renderLocalPage(initialRoute, { push: false });
    }
    history.replaceState(
      routeState(currentRoute, main.innerHTML, document.title),
      '',
      window.location.href,
    );
  }
})();
