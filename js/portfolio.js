  const photo = document.querySelector('#hero-photo');
  photo.addEventListener('load', () => { photo.hidden = false; });
  photo.src = 'mypic.jpeg';

  const navLinks = [...document.querySelectorAll('.nav a')];
  const updateNavigation = () => {
    for (const link of navLinks) {
      const target = document.getElementById(location.hash.slice(1));
      const inProjects = link.hash === '#projects' && target?.closest('#projects');
      if (link.hash === location.hash || inProjects) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  window.addEventListener('hashchange', updateNavigation);
  updateNavigation();

  const header = document.querySelector('.header');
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

  function setupScrollEffects() {
    const portrait = document.querySelector('.hero-art');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const blocks = document.querySelectorAll(
      '#about-title, .about-inner > p:first-of-type, #projects-title, ' +
      '#contact-title, .project-list article, .contact-links a'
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
