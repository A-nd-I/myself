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

