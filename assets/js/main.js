/* ==========================================================================
   Clínica Zenith — interações da página
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIGURAÇÃO — altere aqui os dados da clínica
     ------------------------------------------------------------------ */
  const CONFIG = {
    // WhatsApp só com dígitos: DDI (55) + DDD + número. Ex.: 5554999998888
    whatsapp: '5500900000000',
    whatsappMessage: 'Olá! Gostaria de agendar uma avaliação na Clínica Zenith.',
    // Endereço usado no botão "Como chegar" (Google Maps)
    address: 'Clínica Zenith Odontologia',
    // true = exibe o mapa do Google incorporado no lugar da ilustração
    embedMap: false,
  };

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  const waUrl = (message = CONFIG.whatsappMessage) =>
    `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

  /* ---------- Links de WhatsApp e mapa ---------- */
  $$('[data-whatsapp]').forEach((link) => {
    link.href = waUrl(link.dataset.whatsapp || CONFIG.whatsappMessage);
    link.target = '_blank';
    link.rel = 'noopener';
  });
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.address)}`;
  $$('[data-maps]').forEach((a) => { a.href = mapsUrl; });
  const mapCard = $('[data-map]');
  if (mapCard && CONFIG.embedMap) {
    const iframe = document.createElement('iframe');
    iframe.title = 'Mapa — localização da Clínica Zenith';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(CONFIG.address)}&output=embed`;
    mapCard.prepend(iframe);
  }

  /* ---------- Preloader ---------- */
  let loaded = false;
  const finishLoading = () => {
    if (loaded) return;
    loaded = true;
    root.classList.add('is-loaded');
  };
  if (document.readyState === 'complete') setTimeout(finishLoading, reduceMotion ? 0 : 900);
  else window.addEventListener('load', () => setTimeout(finishLoading, reduceMotion ? 0 : 1300));
  setTimeout(finishLoading, 3600);

  /* ---------- Rolagem: header, progresso, parallax, jornada ---------- */
  const header = $('.header');
  const progress = $('.scroll-progress');
  const heroImg = $('.hero__photo img');
  const journeyMap = $('.journey__map');
  const trail = $('.journey__trail');
  const points = $$('.journey__point');
  const jSteps = $$('.j-step');

  // Posição (0–1) de cada marco ao longo da trilha
  let pointStops = points.map((_, i) => (i + 1) / points.length);
  if (trail && trail.getTotalLength) {
    try {
      const total = trail.getTotalLength();
      const targetsX = [150, 450, 750, 1050];
      pointStops = targetsX.map((tx) => {
        let lo = 0, hi = total;
        for (let k = 0; k < 24; k++) {
          const mid = (lo + hi) / 2;
          if (trail.getPointAtLength(mid).x < tx) lo = mid; else hi = mid;
        }
        return lo / total;
      });
    } catch (e) { /* mantém aproximação */ }
  }

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    header.classList.toggle('is-scrolled', y > 40);
    body.classList.toggle('show-float', y > vh * 0.6);
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);

    if (heroImg && !reduceMotion && y < vh * 1.3 && window.innerWidth > 1024) {
      heroImg.style.translate = `0 ${(y * 0.1).toFixed(1)}px`;
    }

    if (journeyMap && trail) {
      const rect = journeyMap.getBoundingClientRect();
      const p = reduceMotion ? 1 : clamp((vh * 0.92 - rect.top) / (vh * 0.62), 0, 1);
      trail.style.setProperty('--trail', (1 - p).toFixed(4));
      points.forEach((pt, i) => {
        const on = p >= pointStops[i] - 0.01;
        pt.classList.toggle('is-active', on);
        if (jSteps[i]) jSteps[i].classList.toggle('is-active', on);
      });
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Menu mobile ---------- */
  const toggle = $('.menu-toggle');
  const nav = $('#nav');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); toggle.focus(); }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 1200) setMenu(false); });

  /* ---------- Link ativo no menu ---------- */
  const navLinks = $$('.nav__link');
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.map((l) => $(l.getAttribute('href'))).filter(Boolean).forEach((s) => navObserver.observe(s));
  }

  /* ---------- Revelação ao rolar ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Abas de tratamentos (Saúde / Estética) ---------- */
  const tabs = $$('.tabs__btn');
  const indicator = $('.tabs__indicator');
  const placeIndicator = () => {
    const active = $('.tabs__btn.is-active');
    if (!active || !indicator) return;
    indicator.style.setProperty('--w', `${active.offsetWidth}px`);
    indicator.style.setProperty('--x', `${active.offsetLeft}px`);
  };
  const activateTab = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (!panel) return;
      if (on) {
        panel.hidden = false;
        panel.classList.add('is-active');
        if (!reduceMotion) {
          panel.classList.remove('is-entering');
          void panel.offsetWidth;
          panel.classList.add('is-entering');
        }
      } else {
        panel.hidden = true;
        panel.classList.remove('is-active', 'is-entering');
      }
    });
    if (focus) tab.focus();
    placeIndicator();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        activateTab(next, true);
      }
    });
  });
  window.addEventListener('resize', placeIndicator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeIndicator);
  placeIndicator();

  /* ---------- Carrossel de depoimentos ---------- */
  const track = $('.carousel__track');
  if (track) {
    const prev = $('[data-carousel="prev"]');
    const next = $('[data-carousel="next"]');
    const bar = $('.carousel__progress');
    const step = () => {
      const card = $('.review', track);
      return card ? card.offsetWidth + 22 : 300;
    };
    const update = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      const ratio = maxScroll > 0 ? track.scrollLeft / maxScroll : 1;
      const visible = maxScroll > 0 ? track.clientWidth / track.scrollWidth : 1;
      bar.style.setProperty('--cp', clamp(visible + ratio * (1 - visible), 0, 1).toFixed(3));
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft >= maxScroll - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });

    // Arrastar com o mouse (no toque o navegador já rola nativamente)
    let down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add('is-dragging'); }
      track.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        // devolve o "snap" ao card mais próximo
        track.classList.remove('is-dragging');
        const s = step();
        track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
      }
    });
    update();
  }

  /* ---------- FAQ ---------- */
  const accButtons = $$('.acc-item__btn');
  accButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc-item');
      const willOpen = !item.classList.contains('is-open');
      accButtons.forEach((o) => {
        o.setAttribute('aria-expanded', 'false');
        o.closest('.acc-item').classList.remove('is-open');
      });
      if (willOpen) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- Formulário → WhatsApp ---------- */
  const form = $('#form-agendamento');
  if (form) {
    const phone = $('#telefone', form);
    const feedback = $('.form__feedback', form);

    phone.addEventListener('input', () => {
      const d = phone.value.replace(/\D/g, '').slice(0, 11);
      let out = d;
      if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
      phone.value = out;
    });

    const setError = (input, message) => {
      const field = input.closest('.field');
      const error = field ? $('.field__error', field) : $('.field__error--consent', form);
      if (field) field.classList.toggle('is-invalid', Boolean(message));
      if (error) error.textContent = message || '';
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = $('#nome', form);
      const mensagem = $('#mensagem', form);
      const consent = $('#consentimento', form);
      const interesse = ($('input[name="interesse"]:checked', form) || {}).value || 'Avaliação geral';
      let valid = true;

      if (nome.value.trim().length < 2) { setError(nome, 'Informe seu nome.'); valid = false; } else setError(nome);
      if (phone.value.replace(/\D/g, '').length < 10) { setError(phone, 'Informe um WhatsApp válido com DDD.'); valid = false; } else setError(phone);
      if (!consent.checked) { setError(consent, 'É preciso concordar para continuar.'); valid = false; } else setError(consent);

      if (!valid) {
        feedback.textContent = '';
        const first = form.querySelector('.is-invalid input') || (!consent.checked && consent);
        if (first) first.focus();
        return;
      }

      const lines = [
        `Olá! Meu nome é ${nome.value.trim()}.`,
        'Gostaria de agendar uma avaliação na Clínica Zenith.',
        `Interesse: ${interesse}`,
        `Meu WhatsApp: ${phone.value}`,
      ];
      if (mensagem.value.trim()) lines.push(`Mensagem: ${mensagem.value.trim()}`);

      window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
      feedback.textContent = 'Perfeito! Abrimos o WhatsApp com a sua mensagem pronta.';
      form.reset();
    });
  }

  /* ---------- Ano ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
