(() => {

  // Accessible hero photo carousel: three distinct studio images, no autoplay.
  const heroCarousel = document.getElementById('heroCarousel');
  if (heroCarousel) {
    const slides = [...heroCarousel.querySelectorAll('.hero-photo')];
    const count = document.getElementById('heroCount');
    let active = 0;
    const showSlide = index => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === active);
        slide.setAttribute('aria-hidden', String(i !== active));
      });
      if (count) count.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    };
    document.getElementById('heroPrev')?.addEventListener('click', () => showSlide(active - 1));
    document.getElementById('heroNext')?.addEventListener('click', () => showSlide(active + 1));
    showSlide(0);
  }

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
