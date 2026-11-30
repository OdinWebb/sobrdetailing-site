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


  // Price categories open on demand; only one category stays expanded.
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
    content.hidden = true;
    trigger.addEventListener('click', () => {
      const opening = content.hidden;
      priceGroups.forEach(other => {
        const panel = other.querySelector('.price-group-content');
        const button = other.querySelector('.price-group-title');
        if (panel) panel.hidden = true;
        if (button) button.setAttribute('aria-expanded', 'false');
        other.classList.remove('is-open');
      });
      if (opening) {
        content.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        group.classList.add('is-open');
      }
    });
  });
  document.querySelectorAll('.price-categories a').forEach(link => {
    link.addEventListener('click', event => {
      const group = document.querySelector(link.getAttribute('href'));
      const trigger = group?.querySelector('.price-group-title');
      if (trigger && group.querySelector('.price-group-content')?.hidden) trigger.click();
    });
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
