const themes = { dark: '#111820', light: '#ffffff' };
  const root = document.documentElement;
  const themeSelect = document.querySelector('#theme-select');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    root.dataset.theme = theme;
    themeSelect.value = theme;
    themeColor.content = themes[theme];
    const resumeLink = document.querySelector('.resume a[data-theme-link]');
    if (resumeLink) resumeLink.href = 'resume.html?theme=' + theme;
  }

  applyTheme(root.dataset.theme || 'dark');
  themeSelect.addEventListener('change', () => {
    applyTheme(themeSelect.value);
    try { localStorage.setItem('andi-theme', themeSelect.value); } catch {}
  });

  const languageSelect = document.querySelector('#language-select');
  const localizedItems = [
    ...Array.from(document.querySelectorAll('[data-es]'), (node) => ({
      node, en: node.textContent, es: node.dataset.es,
    })),
    ...Array.from(document.querySelectorAll('[data-es-label], [data-es-content]'), (node) => {
      const attribute = node.hasAttribute('data-es-label') ? 'aria-label' : 'content';
      return {
        node, attribute, en: node.getAttribute(attribute),
        es: node.dataset.esLabel ?? node.dataset.esContent,
      };
    }),
  ];

  function setLanguage(language) {
    const selected = language === 'es' ? 'es' : 'en';
    root.lang = selected;
    languageSelect.value = selected;
    for (const item of localizedItems) {
      if (item.attribute) item.node.setAttribute(item.attribute, item[selected]);
      else item.node.textContent = item[selected];
    }
    document.dispatchEvent(new CustomEvent('andi:language', { detail: selected }));
  }

  let savedLanguage;
  try { savedLanguage = localStorage.getItem('andi-language'); } catch {}
  setLanguage(savedLanguage);
  languageSelect.addEventListener('change', () => {
    setLanguage(languageSelect.value);
    try { localStorage.setItem('andi-language', languageSelect.value); } catch {}
  });

  const photo = document.querySelector('#hero-photo');
  photo.addEventListener('load', () => { photo.hidden = false; });
  photo.src = 'mypic.jpeg';

  const navLinks = [...document.querySelectorAll('.nav a')];
  const updateNavigation = () => {
    for (const link of navLinks) {
      const target = document.getElementById(location.hash.slice(1));
      const inCatalog = link.hash === '#projects' && target?.closest('#all-projects');
      if (link.hash === location.hash || inCatalog) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  window.addEventListener('hashchange', updateNavigation);
  updateNavigation();

  const header = document.querySelector('.header');
  const toolkitSection = document.querySelector('#toolkit');
  const toolkitLink = document.querySelector('.nav a[href="#toolkit"]');
  const main = document.querySelector('main');
  let previousHeaderBottom = null;

  function measureHeader() {
    const bottom = header.getBoundingClientRect().bottom;
    if (bottom !== previousHeaderBottom) {
      root.style.setProperty('--active-header-height', bottom + 'px');
      previousHeaderBottom = bottom;
    }
    return bottom;
  }

  function goToToolkit(focusTitle) {
    header.classList.add('is-past-portrait');
    const offset = measureHeader();
    window.scrollTo({
      top: window.scrollY + toolkitSection.getBoundingClientRect().top - offset,
      behavior: 'instant'
    });
    if (focusTitle) document.querySelector('#toolkit-title').focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('andi:toolkit-entry'));
  }

  toolkitLink.addEventListener('click', event => {
    if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== '#toolkit') {
      try { history.pushState(null, '', '#toolkit'); }
      catch { location.hash = 'toolkit'; return; }
    }
    updateNavigation();
    goToToolkit(true);
  });

  function alignToolkitHash() {
    if (location.hash === '#toolkit') goToToolkit(false);
  }

  window.addEventListener('hashchange', alignToolkitHash);
  window.addEventListener('load', alignToolkitHash);

  function setupScrollEffects() {
    const portrait = document.querySelector('.hero-art');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const blocks = document.querySelectorAll(
      '#about-title, .about-inner > p:first-of-type, #projects-title, #catalog-title, ' +
      '#toolkit-title, #contact-title, .project-list article, .catalog-grid article, .contact-links a'
    );
    const entered = new Set();
    let previousY = window.scrollY;
    let direction = 1;
    let frame = 0;

    function update() {
      frame = 0;
      const y = window.scrollY;
      if (y !== previousY) direction = y > previousY ? 1 : -1;
      previousY = y;

      const expandedHeight = parseFloat(getComputedStyle(main).paddingTop);
      const portraitBottom = portrait.getBoundingClientRect().bottom;
      header.classList.toggle('is-past-portrait', y > 0 && portraitBottom <= expandedHeight);
      const headerBottom = measureHeader();

      if (motion.matches) return;
      const viewportBottom = window.innerHeight;
      const lead = Math.max(0, Math.min(72, (viewportBottom - headerBottom) * .18));
      const incoming = [];
      const leaving = [];

      for (const block of blocks) {
        const rect = block.getBoundingClientRect();
        if (!rect.height || rect.bottom <= headerBottom || rect.top >= viewportBottom) {
          if (entered.has(block)) leaving.push(block);
          continue;
        }
        if (!entered.has(block) && rect.top < viewportBottom - lead &&
            rect.bottom > headerBottom + lead) {
          incoming.push({ block, top: Math.round(rect.top) });
        }
      }

      for (const block of leaving) {
        entered.delete(block);
        block.classList.remove('scroll-reveal');
      }

      const rows = new Map();
      for (const { block, top } of incoming) {
        entered.add(block);
        if (block.contains(document.activeElement)) continue;
        const siblings = rows.get(block.parentElement) ?? new Map();
        const index = siblings.get(top) ?? 0;
        siblings.set(top, index + 1);
        rows.set(block.parentElement, siblings);
        const distance = Math.min(42, Math.round(lead * .65));
        block.style.setProperty('--reveal-distance', direction * distance + 'px');
        block.style.setProperty('--reveal-delay', Math.min(index, 2) * 65 + 'ms');
        block.classList.add('scroll-reveal');
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', scheduleUpdate);
    window.addEventListener('load', scheduleUpdate);
    if (typeof ResizeObserver === 'function') {
      const layout = new ResizeObserver(scheduleUpdate);
      layout.observe(header);
      layout.observe(portrait);
    }

    motion.addEventListener('change', () => {
      for (const block of entered) block.classList.remove('scroll-reveal');
      entered.clear();
      scheduleUpdate();
    });
    scheduleUpdate();
  }

  setupScrollEffects();

  const siteTop = document.querySelector('#site-top');
  function updateSiteTop() {
    siteTop.hidden = window.scrollY < Math.min(300, window.innerHeight / 2);
  }
  window.addEventListener('scroll', updateSiteTop, { passive: true });
  window.addEventListener('resize', updateSiteTop);
  updateSiteTop();

  siteTop.addEventListener('click', () => {
    document.querySelector('.brand').focus({ preventScroll: true });
    if (location.hash && location.hash !== '#home') {
      try { history.replaceState(null, '', '#home'); } catch {}
      updateNavigation();
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
