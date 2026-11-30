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


  // Accordion: one category at a time, with measured height animation.
  const priceGroups = [...document.querySelectorAll('.price-group')];
  priceGroups.forEach(group => {
    const trigger = group.querySelector('.price-group-title');
    if (!trigger) return;
    const content = document.createElement('div');
    content.className = 'price-group-content';
    const nodes = [];
    let node = trigger.nextElementSibling;
    while (node && !node.classList.contains('price-group-title')) {
      const next = node.nextElementSibling;
      nodes.push(node);
      node = next;
    }
    nodes.forEach(item => content.append(item));
    group.append(content);
    content.style.maxHeight = '0px';
    content.style.opacity = '0';
    content.style.overflow = 'hidden';
    content.setAttribute('aria-hidden', 'true');

    const closeGroup = other => {
      const panel = other.querySelector('.price-group-content');
      const button = other.querySelector('.price-group-title');
      if (!panel || !button) return;
      panel.style.maxHeight = panel.scrollHeight + 'px';
      requestAnimationFrame(() => {
        panel.style.maxHeight = '0px';
        panel.style.opacity = '0';
      });
      panel.setAttribute('aria-hidden', 'true');
      button.setAttribute('aria-expanded', 'false');
      other.classList.remove('is-open');
    };

    trigger.addEventListener('click', () => {
      const opening = trigger.getAttribute('aria-expanded') !== 'true';
      priceGroups.forEach(closeGroup);
      if (opening) {
        content.setAttribute('aria-hidden', 'false');
        trigger.setAttribute('aria-expanded', 'true');
        group.classList.add('is-open');
        content.style.maxHeight = content.scrollHeight + 'px';
        content.style.opacity = '1';
        const finish = event => {
          if (event.propertyName === 'max-height' && trigger.getAttribute('aria-expanded') === 'true') {
            content.style.maxHeight = 'none';
            content.removeEventListener('transitionend', finish);
          }
        };
        content.addEventListener('transitionend', finish);
      }
    });
  });
  const priceCategoryLinks = [...document.querySelectorAll('[data-price-link]')];
  const activatePriceCategory = id => {
    priceCategoryLinks.forEach(link => {
      const active = link.dataset.priceLink === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  priceCategoryLinks.forEach(link => {
    link.addEventListener('click', () => {
      const group = document.getElementById(link.dataset.priceLink);
      const trigger = group?.querySelector('.price-group-title');
      if (trigger && trigger.getAttribute('aria-expanded') !== 'true') trigger.click();
      activatePriceCategory(link.dataset.priceLink);
    });
  });
  priceGroups.forEach(group => {
    const trigger = group.querySelector('.price-group-title');
    const panel = group.querySelector('.price-group-content');
    if (!trigger || !panel) return;
    const panelId = `${group.id}-content`;
    panel.id = panelId;
    trigger.setAttribute('aria-controls', panelId);
    trigger.addEventListener('click', () => {
      window.setTimeout(() => {
        if (!panel.hidden) activatePriceCategory(group.id);
        else if (document.activeElement === trigger) activatePriceCategory('');
      }, 0);
    });
  });
  const initialPriceTarget = location.hash.slice(1);
  if (priceCategoryLinks.some(link => link.dataset.priceLink === initialPriceTarget)) {
    const initialGroup = document.getElementById(initialPriceTarget);
    const initialTrigger = initialGroup?.querySelector('.price-group-title');
    if (initialTrigger && initialTrigger.getAttribute('aria-expanded') !== 'true') initialTrigger.click();
    activatePriceCategory(initialPriceTarget);
  }


  // Local FAQ assistant: preset answers only, no external messaging services.
  const faqLauncher = document.getElementById('faqLauncher');
  const faqPanel = document.getElementById('faqPanel');
  const faqClose = document.getElementById('faqClose');
  const faqMessages = document.getElementById('faqMessages');
  const faqAnswers = {
    services: 'В макете представлены детейлинг-полировка, антигравийная плёнка, керамические и другие защитные покрытия, химчистка и защита салона, уход за моторным отсеком и удаление вмятин без покраски.',
    price: 'Откройте раздел «Цены» и выберите категорию. В прайсе показаны цены для седана и джипа. Итоговую стоимость студия уточняет после осмотра автомобиля. Актуальность сумм перед публикацией нужно подтвердить у владельца.',
    locations: 'Указаны две локации: Иркутск, ул. Коммунистическая, 65/1 и мкр. Берёзовый, 63 (Академгородок). Время визита согласуется заранее.',
    booking: 'Студия работает по предварительной записи. Позвоните по номеру +7 (924) 541-94-99 или +7 (3952) 499-499. В этом демо помощник не отправляет заявки и не подключён к CRM.',
    hours: 'На официальном сайте указано время работы с 10:00 до 20:00. Перед визитом рекомендуем подтвердить удобное время по телефону.'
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
