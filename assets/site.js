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

  // Agendamento online — simulação da prévia.
  // Horários ilustrativos; o pedido segue pelo WhatsApp e a Luana confirma.
  const booking = document.getElementById('agendar');
  if (booking && typeof booking.showModal === 'function') {
    const form = booking.querySelector('form');
    const daysBox = booking.querySelector('[data-days]');
    const slotsBox = booking.querySelector('[data-slots]');
    const summary = booking.querySelector('[data-summary]');
    const submit = booking.querySelector('.booking-submit');
    const stepForm = booking.querySelector('[data-step="form"]');
    const stepDone = booking.querySelector('[data-step="done"]');
    const weekdays = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const weekdaysLong = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const pad = (n) => String(n).padStart(2, '0');
    // Ocupação fixa por data e horário, para a simulação parecer uma agenda real
    const busy = (key) => [...key].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7) % 10 < 3;

    const days = [];
    for (let d = new Date(), i = 0; days.length < 10 && i < 20; i++) {
      d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      if (d.getDay() !== 0) days.push(d);
    }
    daysBox.innerHTML = days.map((d) => {
      const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      return `<label><input type="radio" name="dia" value="${iso}"><span><small>${weekdays[d.getDay()]}</small>${pad(d.getDate())}/${pad(d.getMonth() + 1)}</span></label>`;
    }).join('');

    const renderSlots = (iso) => {
      const day = new Date(`${iso}T12:00:00`);
      const hours = day.getDay() === 6 ? ['08:30', '10:00', '11:30'] : ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'];
      slotsBox.innerHTML = hours.map((h) => `<label><input type="radio" name="hora" value="${h}"${busy(iso + h) ? ' disabled' : ''}><span>${h}</span></label>`).join('');
    };

    const state = () => {
      const data = new FormData(form);
      return { servico: data.get('servico'), dia: data.get('dia'), hora: data.get('hora'), nome: (data.get('nome') || '').trim() };
    };
    const dayLabel = (iso) => { const d = new Date(`${iso}T12:00:00`); return `${weekdaysLong[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };

    const update = () => {
      const s = state();
      summary.textContent = s.servico && s.dia && s.hora ? `${s.servico.charAt(0).toUpperCase() + s.servico.slice(1)} · ${dayLabel(s.dia)} às ${s.hora}` : '';
      submit.disabled = !(s.servico && s.dia && s.hora && s.nome);
    };

    form.addEventListener('change', (e) => {
      if (e.target.name === 'dia') renderSlots(e.target.value);
      update();
    });
    form.addEventListener('input', update);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = state();
      if (!(s.servico && s.dia && s.hora && s.nome)) return;
      const msg = `Oi, Luana! Vim pelo site e queria agendar uma ${s.servico}. Tenho preferência por ${dayLabel(s.dia)} às ${s.hora}. Meu nome é ${s.nome}.`;
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      stepForm.hidden = true;
      stepDone.hidden = false;
    });

    const open = (service) => {
      stepForm.hidden = false;
      stepDone.hidden = true;
      if (service) {
        const radio = [...form.querySelectorAll('input[name=servico]')].find((r) => r.value === service);
        if (radio) radio.checked = true;
        update();
      }
      booking.showModal();
    };
    document.querySelectorAll('[data-booking-open]').forEach((b) => b.addEventListener('click', () => open(b.dataset.bookingService)));
    booking.querySelectorAll('[data-booking-close]').forEach((b) => b.addEventListener('click', () => booking.close()));
    booking.addEventListener('click', (e) => { if (e.target === booking) booking.close(); });
    booking.addEventListener('close', () => { form.reset(); slotsBox.innerHTML = '<p class="muted small">Escolha um dia para ver os horários.</p>'; update(); });
  } else {
    // Sem suporte a <dialog>: o botão leva direto ao WhatsApp
    document.querySelectorAll('[data-booking-open]').forEach((b) => b.addEventListener('click', () => {
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('Oi, Luana! Vim pelo site e queria agendar uma avaliação.')}`, '_blank', 'noopener');
    }));
  }

  // Só um vídeo tocando por vez
  const videos = document.querySelectorAll('video');
  videos.forEach((v) => v.addEventListener('play', () => videos.forEach((o) => { if (o !== v) o.pause(); })));
})();
