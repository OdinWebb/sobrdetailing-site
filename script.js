(() => {
  const menuButton = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Открыть меню');
    }));
  }

  // Keep the hero footage lightweight and respect reduced-motion preferences.
  const heroVideo = document.querySelector('.hero-video');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (heroVideo) {
    const syncHeroVideo = () => {
      if (reduceMotion.matches || document.hidden) {
        heroVideo.pause();
      } else {
        const playAttempt = heroVideo.play();
        if (playAttempt && typeof playAttempt.catch === 'function') {
          playAttempt.catch(() => heroVideo.classList.add('is-unavailable'));
        }
      }
    };
    reduceMotion.addEventListener?.('change', syncHeroVideo);
    document.addEventListener('visibilitychange', syncHeroVideo);
    heroVideo.addEventListener('error', () => heroVideo.classList.add('is-unavailable'), { once: true });
    syncHeroVideo();
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    reveals.forEach(item => observer.observe(item));
  } else {
    reveals.forEach(item => item.classList.add('visible'));
  }

  const priceClassButtons = document.querySelectorAll('[data-price-class]');
  const priceTables = document.querySelectorAll('.price-table');

  priceClassButtons.forEach(button => {
    button.addEventListener('click', () => {
      const selectedClass = button.dataset.priceClass;
      priceClassButtons.forEach(option => {
        const active = option === button;
        option.classList.toggle('is-active', active);
        option.setAttribute('aria-pressed', String(active));
      });
      priceTables.forEach(table => {
        table.dataset.active = selectedClass;
      });
    });
  });


  // Accessible price accordion: one category opens at a time.
  const priceGroups = [...document.querySelectorAll('.price-section .price-group')];
  priceGroups.forEach(group => {
    const trigger = group.querySelector('.price-group-title');
    const panel = group.querySelector('.price-group-content');
    if (!trigger || !panel) return;
    trigger.addEventListener('click', () => {
      const shouldOpen = trigger.getAttribute('aria-expanded') !== 'true';
      priceGroups.forEach(other => {
        const otherTrigger = other.querySelector('.price-group-title');
        const otherPanel = other.querySelector('.price-group-content');
        if (!otherTrigger || !otherPanel) return;
        const active = other === group && shouldOpen;
        otherTrigger.setAttribute('aria-expanded', String(active));
        other.classList.toggle('is-open', active);
        otherPanel.hidden = !active;
      });
    });
  });

  // Service rows open an on-page explanation instead of jumping to the footer.
  const servicePanel = document.getElementById('service-detail');
  const serviceTitle = servicePanel?.querySelector('.service-detail-title');
  const serviceCopy = servicePanel?.querySelector('.service-detail-copy');
  const serviceData = {
    polish: ['Детейлинг-полировка', 'Удаление мелких царапин и следов эксплуатации, восстановление глубины цвета и блеска ЛКП. Перед работой мастер оценивает толщину и состояние покрытия и подбирает безопасную технологию.'],
    interior: ['Химчистка и защита салона', 'Деликатная очистка обивки, ковровых покрытий и труднодоступных зон. Состав работ зависит от материалов салона и степени загрязнения; защитные средства подбираются отдельно.'],
    engine: ['Детейлинг моторного отсека', 'Аккуратная очистка доступных поверхностей моторного отсека с учётом материалов и чувствительных элементов. Способ обработки согласуется после осмотра.'],
    dent: ['Удаление вмятин без покраски', 'Восстановление геометрии кузовной детали без окрашивания, если форма повреждения, доступ и состояние ЛКП позволяют применить технологию PDR.'],
    coating: ['Жидкое стекло и защитные составы', 'Подготовка поверхности и нанесение защитного состава для улучшения гидрофобных свойств и облегчения ухода. Срок службы зависит от продукта, подготовки и последующего обслуживания.']
  };
  document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', event => {
    const item = serviceData[link.dataset.service];
    if (!item || !servicePanel) return;
    event.preventDefault();
    serviceTitle.textContent = item[0];
    serviceCopy.textContent = item[1];
    servicePanel.hidden = false;
    servicePanel.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
  }));
  servicePanel?.querySelector('.service-detail-close')?.addEventListener('click', () => { servicePanel.hidden = true; });

  // Local FAQ assistant: preset answers only, no external messaging services.
  const faqLauncher = document.getElementById('faqLauncher');
  const faqPanel = document.getElementById('faqPanel');
  const faqClose = document.getElementById('faqClose');
  const faqMessages = document.getElementById('faqMessages');
  const faqAnswers = {
    services: 'В макете представлены детейлинг-полировка, антигравийная плёнка, керамические и другие защитные покрытия, химчистка и защита салона, уход за моторным отсеком и удаление вмятин без покраски.',
    price: 'Откройте раздел «Цены» и выберите категорию. В прайсе показаны цены для седана и джипа. Итоговую стоимость студия уточняет после осмотра автомобиля. Актуальность сумм перед публикацией нужно подтвердить у владельца.',
    locations: 'Первая студия: Иркутск, ул. Коммунистическая, 65/1. Вторая студия: Иркутск, микрорайон Берёзовый, 63 (Академгородок). Перед поездкой согласуйте время по телефону.',
    booking: 'Для записи позвоните по номеру +7 (924) 541-94-99 или напишите в WhatsApp: wa.me/79245419499. Приём автомобилей проводится по предварительной записи.',
    hours: 'Приём автомобилей осуществляется по предварительной записи. Уточните удобное время по телефону +7 (924) 541-94-99.',
    contacts: 'Телефоны: +7 (924) 541-94-99 и +7 (3952) 499-499. Почта: djside1986@mail.ru. Для быстрой связи доступен WhatsApp по номеру +7 (924) 541-94-99.'
  };
  const setFaqOpen = open => {
    if (!faqPanel || !faqLauncher) return;
    faqPanel.hidden = !open;
    faqLauncher.setAttribute('aria-expanded', String(open));
    if (open) faqClose?.focus();
  };
  faqLauncher?.addEventListener('click', () => setFaqOpen(faqPanel.hidden));
  faqClose?.addEventListener('click', () => { setFaqOpen(false); faqLauncher?.focus(); });
  document.querySelectorAll('[data-faq]').forEach(button => button.addEventListener('click', () => {
    if (!faqMessages) return;
    const answer = faqAnswers[button.dataset.faq];
    if (!answer) return;
    const bubble = document.createElement('p');
    bubble.className = 'faq-bubble';
    bubble.textContent = answer;
    faqMessages.replaceChildren(bubble);
  }));

  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const closeButton = document.getElementById('lightboxClose');
  let previousFocus = null;

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (previousFocus) previousFocus.focus();
  };

  document.querySelectorAll('[data-lightbox]').forEach(button => {
    button.addEventListener('click', () => {
      if (!lightbox || !lightboxImage) return;
      previousFocus = button;
      lightboxImage.src = button.dataset.lightbox;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      closeButton?.focus();
    });
  });
  closeButton?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeLightbox();
  });
})();
