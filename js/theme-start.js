try {
    const savedTheme = localStorage.getItem('andi-theme');
    if (['dark', 'light'].includes(savedTheme)) {
      document.documentElement.dataset.theme = savedTheme;
    }
  } catch {}
