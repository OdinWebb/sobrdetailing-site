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

  // Cinematic hero: set muted state explicitly, retry once media is ready,
  // and keep a real user-activated fallback if autoplay is restricted.
  const heroVideo = document.querySelector('.hero-video');
  const heroVideoToggle = document.getElementById('heroVideoToggle');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    const syncHeroVideo = () => {
      if (reduceMotion.matches || document.hidden) {
        heroVideo.pause();
        return;
      }
      if (!heroVideo.paused && !heroVideo.ended) return;
      const playAttempt = heroVideo.play();
      if (playAttempt && typeof playAttempt.then === 'function') {
        playAttempt.then(() => {
          if (heroVideoToggle) heroVideoToggle.hidden = true;
          heroVideo.classList.remove('is-unavailable');
        }).catch(() => {
          if (heroVideoToggle) heroVideoToggle.hidden = false;
        });
      }
    };
    heroVideoToggle?.addEventListener('click', () => {
      heroVideo.muted = true;
      const playAttempt = heroVideo.play();
      if (playAttempt && typeof playAttempt.then === 'function') {
        playAttempt.then(() => { if (heroVideoToggle) heroVideoToggle.hidden = true; })
          .catch(() => { if (heroVideoToggle) heroVideoToggle.hidden = false; });
      }
    });
    heroVideo.addEventListener('loadedmetadata', syncHeroVideo);
    heroVideo.addEventListener('canplay', syncHeroVideo);
    heroVideo.addEventListener('loadeddata', () => heroVideo.classList.remove('is-unavailable'));
    heroVideo.addEventListener('error', () => {
      heroVideo.classList.add('is-unavailable');
      if (heroVideoToggle) heroVideoToggle.hidden = true;
    }, { once: true });
    reduceMotion.addEventListener?.('change', syncHeroVideo);
    document.addEventListener('visibilitychange', syncHeroVideo);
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

  // Service descriptions expand directly beneath the selected direction.
  const serviceData = {
    polish: {
      title: 'Детейлинг-полировка кузова',
      intro: '«Максимальный результат при минимальном воздействии» — так прежняя команда SOBRDETAILING описывала свой подход. Детейлинг-полировка помогает убрать или уменьшить мелкую риску, следы абразива, голограммы и часть царапин, вернуть лакокрасочному покрытию яркость, глубину цвета и ровный блеск. Точный объём коррекции определяется после осмотра ЛКП.',
      steps: ['Консультация мастера и осмотр лакокрасочного покрытия', 'Мойка кузова и подготовка автомобиля', 'Очистка ЛКП синтетической глиной, автоскрабом и антибитумным составом', 'Обработка согласованных царапин и очистка хромированных элементов', 'Профессиональная полировка кузова с подбором материалов и режима', 'Устранение голограмм и круговых следов; при необходимости — полировка фар, пластика и крыши', 'Удаление остатков полировальной пасты из стыков и проёмов, влажная уборка салона', 'Обработка пластиковых и резиновых деталей составом Plast Star (Koch)', 'Финишная обработка воском'],
      note: 'Перечень этапов восстановлен по прежней странице услуги SOBRDETAILING. Фактический состав работ согласуется после осмотра. Глубокие повреждения ЛКП могут не поддаваться безопасной полировке; стоимость зависит от состояния покрытия, мойка оплачивается отдельно.'
    },
    interior: {
      title: 'Детейлинг-химчистка и защита салона',
      intro: 'Глубокая и бережная очистка салона и багажного отделения от пыли и загрязнений, которые остаются после обычной уборки. Подход и средства подбираются под материал обивки, состояние поверхностей и степень загрязнения.',
      steps: ['Осмотр материалов и оценка загрязнений', 'Детейлинг-мойка автомобиля', 'Глубокая очистка салона и багажного отделения', 'Очистка труднодоступных зон и контроль результата', 'По согласованию — защитная обработка кожи и текстиля'],
      note: 'Итоговая стоимость зависит от состояния и степени загрязнения салона. Детейлинг-мойка оплачивается отдельно, если это предусмотрено выбранным составом работ.'
    },
    engine: {
      title: 'Детейлинг-мойка моторного отсека',
      intro: 'Аккуратный уход за доступными поверхностями под капотом. Метод очистки подбирается с учётом конструкции автомобиля, материалов и чувствительных элементов — без обещаний универсального способа для любой модели.',
      steps: ['Предварительный осмотр моторного отсека', 'Определение допустимого способа очистки', 'Деликатная обработка согласованных поверхностей', 'Очистка и финишный осмотр'],
      note: 'Возможность и объём работ определяются после осмотра конкретного автомобиля.'
    },
    dent: {
      title: 'Удаление вмятин без покраски',
      intro: 'Восстановление формы кузовной детали без традиционного окрашивания. Метод позволяет сохранить заводское лакокрасочное покрытие, если геометрия повреждения, доступ к обратной стороне детали и состояние ЛКП подходят для технологии.',
      steps: ['Осмотр повреждения и состояния покрытия', 'Оценка доступа и возможности ремонта без окраски', 'Согласование объёма и сроков', 'Восстановление формы детали', 'Проверка поверхности при контрольном освещении'],
      note: 'Не каждую вмятину можно устранить без окрашивания. Решение принимается после очного осмотра.'
    },
    coating: {
      title: 'Керамика, жидкое стекло и защитные составы',
      intro: 'Защитные составы помогают поддерживать внешний вид кузова, усиливают блеск и гидрофобные свойства, упрощают регулярный уход. В SOBRDETAILING представлены керамические системы, жидкое стекло и покрытия для отдельных поверхностей.',
      steps: ['Консультация и подбор системы защиты', 'Подготовка и очистка поверхности', 'Нанесение состава по регламенту производителя', 'Выдержка и контроль качества покрытия', 'Рекомендации по дальнейшему уходу'],
      note: 'Количество слоёв, подготовка и срок службы зависят от выбранного продукта и состояния автомобиля. Антигравийная PPF-плёнка подбирается отдельно для зон риска или полного кузова.'
    },
    film: {
      title: 'Антигравийная плёнка PPF',
      intro: 'Защитная плёнка помогает оградить лакокрасочное покрытие от дорожных сколов и мелких царапин. В прежних материалах SOBRDETAILING указаны LLumar, SPECTROLL PPF Premium и ZEN. Компания также заявляла устойчивость плёнки к пожелтению и выгоранию; конкретные свойства и гарантийные условия необходимо сверять с выбранным материалом.',
      steps: ['Осмотр кузова и выбор зон защиты', 'Подбор плёнки и согласование объёма оклейки', 'Мойка и подготовка поверхности', 'Раскрой и установка плёнки на согласованные элементы', 'Финишная проверка кромок и качества нанесения'],
      note: 'На прежнем сайте указывался гарантийный срок от 7 лет для отдельных решений. Перед публикацией прайса и обещаний по гарантии нужно подтвердить актуальные материалы, производителя и условия гарантии у владельца.'
    },
    headlights: {
      title: 'Полировка автомобильных фар',
      intro: 'Полировка помогает вернуть оптике более прозрачный вид, убрать часть поверхностных царапин и улучшить внешний вид фар. В прежнем описании SOBRDETAILING подчёркивалось, что соседние кузовные элементы защищаются малярной лентой перед обработкой.',
      steps: ['Осмотр состояния рассеивателя и глубины повреждений', 'Защита соседних элементов кузова', 'Поэтапная обработка подходящими абразивами и пастами', 'Финишная полировка и проверка прозрачности'],
      note: 'Глубокие повреждения и износ заводского защитного слоя могут требовать дополнительной обработки или другого решения. Возможность восстановления определяется после осмотра.'
    }
  };
  let openServiceRow = null;
  document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const item = serviceData[link.dataset.service];
    if (!item) return;
    const existing = link.nextElementSibling;
    if (openServiceRow === link && existing?.classList.contains('service-expanded')) {
      existing.remove();
      link.setAttribute('aria-expanded', 'false');
      openServiceRow = null;
      return;
    }
    document.querySelectorAll('.service-expanded').forEach(panel => panel.remove());
    document.querySelectorAll('[data-service]').forEach(row => row.setAttribute('aria-expanded', 'false'));
    const panel = document.createElement('article');
    panel.className = 'service-expanded';
    panel.id = 'service-detail';
    panel.innerHTML = `
      <div class="service-expanded-top"><span>ПОДРОБНО ОБ УСЛУГЕ</span><span>${link.querySelector('.service-num')?.textContent || ''} / SOBRDETAILING</span></div>
      <h3>${item.title}</h3>
      <p class="service-expanded-intro">${item.intro}</p>
      <div class="service-expanded-columns">
        <div><h4>Как проходит работа</h4><ol>${item.steps.map(step => '<li>' + step + '</li>').join('')}</ol></div>
        <aside><span>ВАЖНО ЗНАТЬ</span><p>${item.note}</p><a href="#contact" class="service-expanded-cta">Обсудить услугу <b>↗</b></a></aside>
      </div>`;
    link.insertAdjacentElement('afterend', panel);
    link.setAttribute('aria-expanded', 'true');
    openServiceRow = link;
  }));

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

  document.querySelectorAll('[data-compare]').forEach(frame => {
    const range = frame.querySelector('.compare-range');
    const update = () => frame.style.setProperty('--split', range.value + '%');
    range?.addEventListener('input', update);
    update();
  });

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
