(() => {
  const header = document.querySelector('.header');
  const menu = header.querySelector('.menu');
  const logo = document.querySelector('.art');
  const sections = [...header.querySelectorAll('.nav a')].map(link => ({
    link, section: document.querySelector(link.hash)
  }));
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    header.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => openMenu(!header.classList.contains('open')));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) openMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      openMenu(false);
      menu.focus();
    }
  });
  header.addEventListener('focusout', e => {
    if (!header.contains(e.relatedTarget)) openMenu(false);
  });
  let pending = false;
  function update() {
    pending = false;
    const threshold = parseFloat(getComputedStyle(document.querySelector('main')).paddingTop);
    header.classList.toggle('is-past-portrait', scrollY > 0 && logo.getBoundingClientRect().bottom <= threshold);
    const current = sections.filter(item => item.section.getBoundingClientRect().top <= 130).pop();
    sections.forEach(item => {
      if (item === current) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('andi:language', schedule);
  update();
})();
