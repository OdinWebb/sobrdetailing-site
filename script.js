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
      intro: 'Бережная глубокая очистка сидений, пола, потолка, багажного отделения и труднодоступных зон от въевшейся пыли и загрязнений. Средства и метод подбираются по материалу и состоянию салона. В прежнем описании SOBRDETAILING отдельно упоминались нано-средства и уход за декоративными вставками.',
      steps: ['Осмотр обивки, пластика и степени загрязнения', 'Детейлинг-мойка автомобиля', 'Глубокая и бережная очистка салона и багажного отделения', 'Очистка труднодоступных зон и контроль результата', 'По согласованию — нано-защита кожи, текстиля и декоративных элементов'],
      note: 'Стоимость зависит от состояния и степени загрязнения салона. Детейлинг-мойка может оплачиваться отдельно. Состав работ согласуется после осмотра.'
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
      title: 'Керамические покрытия Ceramic Pro 9H и GYEON',
      intro: 'Керамическая защита наносится на предварительно подготовленную поверхность, усиливает глубину цвета и глянец, помогает отталкивать воду и грязь и облегчает регулярный уход. На прежнем сайте SOBRDETAILING указывались системы Ceramic Pro 9H и GYEON; для отдельных продуктов заявлялся срок защиты от 1 до 3 лет — фактические условия зависят от состава, подготовки и ухода.',
      steps: ['Консультация и осмотр лакокрасочного покрытия', 'Подбор продукта и количества слоёв под задачу', 'Подготовка и очистка поверхности', 'Нанесение защитного состава по регламенту производителя', 'Выдержка и, если предусмотрено технологией, инфракрасная сушка каждого слоя', 'Контроль покрытия и рекомендации по уходу'],
      note: 'Срок службы, количество слоёв и гарантия зависят от конкретного продукта и условий эксплуатации. Перед записью специалист уточнит выбранную систему и стоимость.'
    },
    film: {
      title: 'Антигравийная плёнка PPF',
      intro: 'Прозрачная полиуретановая плёнка защищает наиболее уязвимые зоны кузова от дорожных сколов, царапин и потёртостей. В материалах SOBRDETAILING упоминались LLumar, LEGENDA, SPECTROLL PPF Premium и ZEN. Для некоторых плёнок производитель заявляет гидрофобный верхний слой и способность мелких следов затягиваться при нагреве.',
      steps: ['Осмотр кузова и подбор зон защиты', 'Выбор материала и согласование объёма оклейки', 'Мойка и подготовка поверхности', 'Раскрой и установка плёнки на согласованные элементы', 'Обработка кромок и финальная проверка'],
      note: 'На прежнем сайте указывались сроки гарантии до 7 лет для отдельных решений. Толщина, самовосстановление, уход и гарантия зависят от выбранной плёнки и условий производителя; их нужно подтвердить при расчёте.'
    },
    headlights: {
      title: 'Полировка автомобильных фар',
      intro: 'Полировка помогает вернуть оптике более прозрачный вид, убрать часть поверхностных царапин и улучшить внешний вид фар. В прежнем описании SOBRDETAILING подчёркивалось, что соседние кузовные элементы защищаются малярной лентой перед обработкой.',
      steps: ['Осмотр состояния рассеивателя и глубины повреждений', 'Защита соседних элементов кузова', 'Поэтапная обработка подходящими абразивами и пастами', 'Финишная полировка и проверка прозрачности'],
      note: 'Глубокие повреждения и износ заводского защитного слоя могут требовать дополнительной обработки или другого решения. Возможность восстановления определяется после осмотра.'
    },
    ozone: {
      title: 'Озонирование салона и системы кондиционирования',
      intro: 'Отдельная услуга из прежнего прайса SOBRDETAILING — обработка салона и системы кондиционирования. Её можно включить в комплекс ухода или согласовать отдельно после консультации.',
      steps: ['Обсуждение задачи и осмотр салона', 'Подготовка автомобиля к обработке', 'Проведение согласованной процедуры озонирования', 'Проветривание и рекомендации специалиста'],
      note: 'Необходимость процедуры и условия её проведения определяются специалистом. Озонирование не заменяет механическую очистку сильно загрязнённых поверхностей.'
    },
    rain: {
      title: 'Защита стёкол «Антидождь»',
      intro: 'Гидрофобный состав для стёкол помогает воде быстрее скатываться с поверхности во время осадков и облегчает последующий уход за стеклом. Услуга упоминалась в перечне направлений прежнего сайта SOBRDETAILING.',
      steps: ['Осмотр состояния стекла', 'Очистка и подготовка поверхности', 'Нанесение состава по инструкции производителя', 'Проверка равномерности покрытия и рекомендации по уходу'],
      note: 'Эффект и срок действия зависят от состава, подготовки стекла, погоды и дальнейшего ухода.'
    },
    parts: {
      title: 'Полировка отдельных деталей и декоративных вставок',
      intro: 'Локальная полировка помогает освежить внешний вид отдельных кузовных элементов, бамперов и декоративных поверхностей. В прежнем перечне SOBRDETAILING отдельно упоминались полировка бампера и декоративных вставок.',
      steps: ['Осмотр детали и определение материала', 'Оценка глубины царапин и допустимости полировки', 'Подбор подходящего метода обработки', 'Полировка согласованной поверхности и контроль результата'],
      note: 'Не все материалы и повреждения допускают полировку. Возможность восстановления и стоимость определяются после осмотра.'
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



  // Compact archive of every unique review entry from the former official site.
  const archivedReviewData = [
    ["Надежда","Jaguar E-Pace","Керамика, защитная плёнка и тщательная полировка."],
    ["Наталия","Opel Mokka","Честная консультация без навязывания лишних услуг."],
    ["Дмитрий","Lexus RX 300","Защита кузова и выраженный гидрофобный эффект."],
    ["Андрей","Jaguar E-Pace · VW Touareg","Комплексная защита и уход за двумя автомобилями."],
    ["Елизавета","Range Rover Sport","Керамика и защитная плёнка для нового автомобиля."],
    ["Денис","Toyota Camry","Быстрая и качественная защита автомобиля."],
    ["Анатолий","Land Cruiser 200","Тщательная подготовка элементов перед полировкой."],
    ["Татьяна","Audi","Машина снова сияет после выполненной работы."],
    ["Константин","Lexus","Полировка и защита всего кузова."],
    ["Алексей","Range Rover Vogue","Восстановление внешнего вида и внимательный сервис."],
    ["Григорий Николаевич","—","Детальная полировка с вниманием к мелочам."],
    ["Михаил","—","Положительный опыт химчистки потолка."],
    ["Николай Фёдорович","—","Тёплое отношение и отличная работа мастеров."],
    ["Марина","—","Высокая оценка качества и сервиса."],
    ["Slava","Toyota Crown","Полировка и керамика вернули кузову блеск."],
    ["Антон","—","Покрытие жидким стеклом выполнено в срок."],
    ["Екатерина","—","Профессиональная работа и индивидуальный подход."],
    ["Юлия","Toyota Camry","Полировка и уход за салоном превзошли ожидания."],
    ["Андрей","—","Доволен качеством выполненной работы."],
    ["Камилла","—","Быстрая работа и приятный результат."],
    ["Евгений","—","Отметил качество, профессионализм и разумную цену."],
    ["Михаил","Nissan Skyline","После полировки автомобиль выглядит отлично."],
    ["Андрей","—","Благодарность сотруднику за помощь на дороге."],
    ["Сергей","—","Остался доволен и планирует вернуться."],
    ["Анастасия","—","Полировка и жидкое стекло выполнены качественно."],
    ["Роман","Mitsubishi Pajero","Высоко оценил полировку чёрного кузова."],
    ["Александр Викторович","—","Качественно, доступно, готов рекомендовать."],
    ["Алексей Т.","Toyota Spacio 2003","Быстрая работа и хороший результат."],
    ["Григорий","—","Доверие к специалистам и качественным материалам."],
    ["Юлия","—","Выбрала студию по рекомендациям и результатам."],
    ["Александр","—","Предпродажная полировка помогла подготовить автомобиль."],
    ["V.I.P","Infiniti QX70","Результат превзошёл ожидания владельца Infiniti."],
    ["Марианна","BMW","Подготовка автомобиля после поездки на Байкал."],
    ["Иван","Opel Zafira","Полировка кузова выполнена качественно и быстро."],
    ["Кирилл Петрович","—","Остался доволен покрытием жидким стеклом."],
    ["Marina","—","Отметила сервис, внимание и персональный подход."]
  ];
  const archivedReviews = document.getElementById('archivedReviews');
  if (archivedReviews) {
    archivedReviewData.forEach(([name, vehicle, summary], index) => {
      const item = document.createElement('article');
      item.className = 'review-archive-item';
      const number = document.createElement('span');
      number.className = 'review-archive-index';
      number.textContent = String(index + 1).padStart(2, '0');
      const body = document.createElement('div');
      body.className = 'review-archive-body';
      const author = document.createElement('strong');
      author.textContent = name;
      const car = document.createElement('small');
      car.textContent = vehicle;
      const note = document.createElement('p');
      note.textContent = summary;
      body.append(author, car, note);
      item.append(number, body);
      archivedReviews.append(item);
    });
  }

  // The compact CTA opens the review form rather than leaving it collapsed.
  document.querySelectorAll('a[href="#reviewFormDisclosure"]').forEach(link => {
    link.addEventListener('click', () => {
      const disclosure = document.getElementById('reviewFormDisclosure');
      if (disclosure) disclosure.open = true;
    });
  });

  // Customer reviews: submissions are stored server-side and published after moderation.
  const reviewForm = document.getElementById('reviewForm');
  const reviewStatus = document.getElementById('reviewFormStatus');
  const reviewMessage = reviewForm?.elements.namedItem('message');
  const reviewCounter = document.getElementById('reviewCounter');
  reviewMessage?.addEventListener('input', () => {
    if (reviewCounter) reviewCounter.textContent = reviewMessage.value.length + ' / 1200';
  });

  const communityReviews = document.getElementById('communityReviews');
  const communityReviewArea = document.getElementById('communityReviewArea');
  const renderCommunityReviews = reviews => {
    if (!communityReviews) return;
    communityReviews.replaceChildren();
    if (communityReviewArea) communityReviewArea.hidden = reviews.length === 0;
    reviews.forEach(review => {
      const card = document.createElement('article');
      card.className = 'community-review';
      const stars = document.createElement('div');
      stars.className = 'community-review-stars';
      stars.setAttribute('aria-label', 'Оценка: ' + review.rating + ' из 5');
      stars.textContent = '★'.repeat(Number(review.rating)) + '☆'.repeat(5 - Number(review.rating));
      const quote = document.createElement('blockquote');
      quote.textContent = review.message;
      const meta = document.createElement('div');
      meta.className = 'community-review-meta';
      const author = document.createElement('strong');
      author.textContent = review.name;
      const details = document.createElement('span');
      const date = review.created_at ? new Date(review.created_at.replace(' ', 'T') + 'Z') : null;
      details.textContent = [review.vehicle, date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('ru-RU') : ''].filter(Boolean).join(' · ');
      meta.append(author, details);
      card.append(stars, quote, meta);
      communityReviews.append(card);
    });
  };

  const loadCommunityReviews = async () => {
    if (!communityReviews) return;
    try {
      const response = await fetch('/api/reviews?limit=12', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      renderCommunityReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch (error) {
      // The original published review archive remains visible if the API is unavailable.
    }
  };
  loadCommunityReviews();

  reviewForm?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!reviewForm.reportValidity()) return;
    const submit = reviewForm.querySelector('button[type="submit"]');
    const formData = new FormData(reviewForm);
    const payload = {
      name: formData.get('name'),
      vehicle: formData.get('vehicle'),
      rating: Number(formData.get('rating')),
      message: formData.get('message'),
      website: formData.get('website')
    };
    if (reviewStatus) {
      reviewStatus.classList.remove('is-error');
      reviewStatus.textContent = 'Отправляем отзыв…';
    }
    if (submit) submit.disabled = true;
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось отправить отзыв. Попробуйте ещё раз.');
      reviewForm.reset();
      if (reviewCounter) reviewCounter.textContent = '0 / 1200';
      if (reviewStatus) reviewStatus.textContent = data.message || 'Спасибо! Отзыв отправлен на проверку.';
    } catch (error) {
      if (reviewStatus) {
        reviewStatus.textContent = error.message || 'Ошибка соединения. Попробуйте позже.';
        reviewStatus.classList.add('is-error');
      }
    } finally {
      if (submit) submit.disabled = false;
    }
  });

  // Local FAQ assistant: preset answers only, no external messaging services.
  const faqLauncher = document.getElementById('faqLauncher');
  const faqPanel = document.getElementById('faqPanel');
  const faqClose = document.getElementById('faqClose');
  const faqMessages = document.getElementById('faqMessages');
  const faqAnswers = {
    services: 'Доступны детейлинг-полировка кузова и отдельных деталей, полировка фар, антигравийная плёнка PPF, керамика Ceramic Pro и GYEON, жидкое стекло, химчистка и защита салона, озонирование, антидождь, уход за моторным отсеком и удаление вмятин без покраски.',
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
