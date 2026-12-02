(() => {
  // WhatsApp: um único número, mensagem pré-preenchida por contexto (data-wa).
  const WA_NUMBER = '5517981437359';
  document.querySelectorAll('[data-wa]').forEach((link) => {
    link.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(link.dataset.wa)}`;
  });

  // Ano no rodapé
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Cabeçalho: borda ao rolar
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  if (toggle && menu) {
    const label = toggle.querySelector('.visually-hidden');
    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
  }

  // Galeria de resultados: filtros e setas
  const gallery = document.getElementById('galeria');
  if (gallery) {
    const chips = document.querySelectorAll('[data-filter]');
    chips.forEach((chip) => chip.addEventListener('click', () => {
      const cat = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      gallery.querySelectorAll('figure').forEach((fig) => { fig.hidden = cat !== 'todos' && fig.dataset.cat !== cat; });
      gallery.scrollTo({ left: 0 });
    }));
    // Links das queixas que abrem o antes e depois já filtrado
    document.querySelectorAll('[data-go-filter]').forEach((link) => link.addEventListener('click', () => {
      const chip = document.querySelector(`[data-filter="${link.dataset.goFilter}"]`);
      if (chip) chip.click();
    }));
    document.querySelectorAll('[data-scroll]').forEach((btn) => btn.addEventListener('click', () => {
      const fig = gallery.querySelector('figure:not([hidden])');
      const step = fig ? fig.getBoundingClientRect().width + 16 : 280;
      gallery.scrollBy({ left: Number(btn.dataset.scroll) * step * 2, behavior: 'smooth' });
    }));
  }

  // Blog: filtro por tema
  const postFilters = document.querySelectorAll('[data-post-filter]');
  postFilters.forEach((chip) => chip.addEventListener('click', () => {
    const cat = chip.dataset.postFilter;
    postFilters.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    document.querySelectorAll('#lista-posts .post').forEach((p) => { p.hidden = cat !== 'todos' && p.dataset.cat !== cat; });
  }));

  // Só um vídeo tocando por vez
  const videos = document.querySelectorAll('video');
  videos.forEach((v) => v.addEventListener('play', () => videos.forEach((o) => { if (o !== v) o.pause(); })));
})();
