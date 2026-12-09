import type { CurrencyCode, PortfolioItem, SortOrder, TreatmentCategory } from './types.js';
import { initAnimations } from './animations.js';
import { initForms } from './form.js';
import { initNavigation } from './navigation.js';
import { copyToClipboard, getStudioOpenStatus, qs, qsa, showToast } from './utils.js';

const GALLERY_CASES: PortfolioItem[] = [
  {
    id: 'smile-design-veneers',
    title: 'Natural Porcelain Smile Design',
    category: 'cosmetic',
    categoryLabel: 'Cosmetic Dentistry',
    year: 2026,
    impactScore: 99,
    metric: '2 Visits · Zero Sensitivity',
    client: 'Smile Makeover Suite',
    summary:
      'Ultra-thin lithium disilicate veneers planned with digital facial symmetry scanning for a bright yet completely natural smile.',
    image: 'assets/images/dental-smile-design.jpg',
    alt: 'Patient showcasing natural white smile after cosmetic porcelain veneer smile design',
    tags: ['Digital Smile Design', 'Veneers', 'Enamel Safe'],
  },
  {
    id: 'invisible-aligners',
    title: 'Clear Invisible Aligners',
    category: 'orthodontics',
    categoryLabel: 'Orthodontics',
    year: 2026,
    impactScore: 97,
    metric: '6–10 Months · 3D Scanned',
    client: 'Orthodontic Care',
    summary:
      'Crystal-clear custom aligner trays crafted from optical 3D intraoral scans—no messy putty impressions and discreet daily wear.',
    image: 'assets/images/dental-aligners.jpg',
    alt: 'Crystal-clear invisible orthodontic dental aligners on travertine pedestal',
    tags: ['Clear Aligners', '3D Scan', 'No Braces'],
  },
  {
    id: 'guided-implants',
    title: '3D Guided Dental Implants',
    category: 'implants',
    categoryLabel: 'Implants & Tech',
    year: 2025,
    impactScore: 98,
    metric: '99.2% Clinical Success',
    client: 'Digital Implant Center',
    summary:
      'Computer-guided keyhole titanium implants paired with intraoral 3D digital crowns for rapid healing and lifelike bite strength.',
    image: 'assets/images/dental-implants-tech.jpg',
    alt: 'Modern 3D intraoral dental scanner and digital arch planning monitor inside dental studio',
    tags: ['3D CBCT Guided', 'Titanium Implants', 'Same-Day Crown'],
  },
  {
    id: 'luxury-clinic-suite',
    title: 'Calm Spa-Grade Clinic Suites',
    category: 'clinic',
    categoryLabel: 'Clinic Experience',
    year: 2026,
    impactScore: 96,
    metric: 'Class-B Autoclave Sterile',
    client: 'Indiranagar Flagship',
    summary:
      'Acoustic-insulated treatment rooms with natural daylight, ergonomic memory-foam chairs, and hospital-grade HEPA + Class-B sterilization.',
    image: 'assets/images/dental-clinic-interior.jpg',
    alt: 'Luxury modern PedioDent dental clinic treatment suite with natural oak wood and ergonomic chair',
    tags: ['Pain-Free Tech', 'Class-B Sterile', 'HEPA Air'],
  },
];

function initDentalGalleryAndLightbox(): void {
  const grid = qs<HTMLElement>('#portfolio-grid');
  if (!grid) return;

  const filterBtns = qsa<HTMLButtonElement>('.js-filter-pill');
  const sortSelect = qs<HTMLSelectElement>('#portfolio-sort');
  const searchInput = qs<HTMLInputElement>('#portfolio-search');
  const emptyEl = qs<HTMLElement>('#portfolio-empty');

  let activeCategory: TreatmentCategory = 'all';
  let activeSort: SortOrder = 'featured';
  let searchQuery = '';
  let currentFiltered: PortfolioItem[] = [...GALLERY_CASES];
  let lightboxIndex = 0;

  const modal = qs<HTMLElement>('#lightbox-modal');
  const closeBtn = qs<HTMLButtonElement>('#lightbox-close');
  const prevBtn = qs<HTMLButtonElement>('#lightbox-prev');
  const nextBtn = qs<HTMLButtonElement>('#lightbox-next');
  const lbImg = qs<HTMLImageElement>('#lightbox-img');
  const lbTitle = qs<HTMLElement>('#lightbox-title');
  const lbCategory = qs<HTMLElement>('#lightbox-category');
  const lbDesc = qs<HTMLElement>('#lightbox-desc');
  const lbMetric = qs<HTMLElement>('#lightbox-metric');
  const lbCounter = qs<HTMLElement>('#lightbox-counter');

  const updateLightbox = (): void => {
    const item = currentFiltered[lightboxIndex];
    if (!item || !lbImg || !lbTitle || !lbCategory || !lbDesc || !lbMetric || !lbCounter) return;
    lbImg.src = item.image;
    lbImg.alt = item.alt;
    lbTitle.textContent = item.title;
    lbCategory.textContent = `${item.categoryLabel} · ${item.client}`;
    lbDesc.textContent = item.summary;
    lbMetric.textContent = item.metric;
    lbCounter.textContent = `${lightboxIndex + 1} / ${currentFiltered.length}`;
  };

  const openLightbox = (index: number): void => {
    if (!modal || currentFiltered.length === 0) return;
    lightboxIndex = index;
    updateLightbox();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = (): void => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const renderGallery = (): void => {
    let items = GALLERY_CASES.filter((item) => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const textMatch =
        !q ||
        `${item.title} ${item.client} ${item.summary} ${item.tags.join(' ')}`
          .toLowerCase()
          .includes(q);
      return catMatch && textMatch;
    });

    if (activeSort === 'newest') {
      items = [...items].sort((a, b) => b.year - a.year || b.impactScore - a.impactScore);
    } else if (activeSort === 'impact') {
      items = [...items].sort((a, b) => b.impactScore - a.impactScore);
    }

    currentFiltered = items;

    if (items.length === 0) {
      grid.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    grid.innerHTML = items
      .map(
        (item, idx) => `
      <article class="project-card">
        <div class="project-card__media">
          <img src="${item.image}" alt="${item.alt}" loading="lazy" width="800" height="500">
          <button type="button" class="project-card__zoom js-open-lightbox" data-index="${idx}" aria-label="Zoom preview for ${item.title}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
            </svg>
          </button>
        </div>
        <div class="project-card__body">
          <div class="project-card__top">
            <span class="project-card__category">${item.categoryLabel}</span>
            <span class="project-card__year">${item.client}</span>
          </div>
          <h3 class="project-card__title">${item.title}</h3>
          <p class="project-card__desc">${item.summary}</p>
          <div class="card__meta" style="margin-bottom: 16px;">
            ${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
          </div>
          <div class="project-card__footer">
            <span class="project-card__metric">${item.metric}</span>
            <button type="button" class="btn btn--secondary btn--sm js-open-lightbox" data-index="${idx}">View Details</button>
          </div>
        </div>
      </article>
    `
      )
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      activeCategory = (btn.dataset.category as TreatmentCategory) ?? 'all';
      renderGallery();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      activeSort = sortSelect.value as SortOrder;
      renderGallery();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      renderGallery();
    });
  }

  grid.addEventListener('click', (e: MouseEvent) => {
    const trigger = (e.target as HTMLElement).closest<HTMLButtonElement>('.js-open-lightbox');
    if (!trigger) return;
    const idx = Number(trigger.dataset.index ?? '0');
    openLightbox(idx);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (modal) {
    modal.addEventListener('click', (e: MouseEvent) => {
      if (e.target === modal) closeLightbox();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      lightboxIndex = (lightboxIndex - 1 + currentFiltered.length) % currentFiltered.length;
      updateLightbox();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      lightboxIndex = (lightboxIndex + 1) % currentFiltered.length;
      updateLightbox();
    });
  }

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (!modal || !modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && currentFiltered.length > 1) {
      lightboxIndex = (lightboxIndex - 1 + currentFiltered.length) % currentFiltered.length;
      updateLightbox();
    }
    if (e.key === 'ArrowRight' && currentFiltered.length > 1) {
      lightboxIndex = (lightboxIndex + 1) % currentFiltered.length;
      updateLightbox();
    }
  });

  renderGallery();
}

function initTestimonialsSlider(): void {
  const track = qs<HTMLElement>('#testimonials-track');
  const prevBtn = qs<HTMLButtonElement>('#testimonial-prev');
  const nextBtn = qs<HTMLButtonElement>('#testimonial-next');
  const dotsWrap = qs<HTMLElement>('#testimonial-dots');
  if (!track || !prevBtn || !nextBtn) return;

  const cards = qsa<HTMLElement>('.testimonial-card', track);
  let index = 0;

  const getMaxIndex = (): number => {
    const isSingleCol = window.innerWidth <= 900;
    return isSingleCol ? cards.length - 1 : Math.max(0, cards.length - 2);
  };

  const renderDots = (): void => {
    if (!dotsWrap) return;
    const max = getMaxIndex();
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= max; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `filter-pill${i === index ? ' is-active' : ''}`;
      dot.style.padding = '4px 10px';
      dot.setAttribute('aria-label', `Show Google review slide ${i + 1}`);
      dot.addEventListener('click', () => {
        index = i;
        update();
      });
      dotsWrap.appendChild(dot);
    }
  };

  const update = (): void => {
    const max = getMaxIndex();
    if (index > max) index = max;
    const cardWidth = cards[0]?.getBoundingClientRect().width ?? 0;
    const gap = 24;
    track.style.transform = `translateX(-${index * (cardWidth + gap)}px)`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index >= max;
    renderDots();
  };

  prevBtn.addEventListener('click', () => {
    index = Math.max(0, index - 1);
    update();
  });

  nextBtn.addEventListener('click', () => {
    index = Math.min(getMaxIndex(), index + 1);
    update();
  });

  window.addEventListener('resize', update);
  update();
}

function initPricingCurrency(): void {
  const btns = qsa<HTMLButtonElement>('.js-currency-btn');
  const priceEls = qsa<HTMLElement>('[data-price-inr]');
  if (btns.length === 0 || priceEls.length === 0) return;

  const setCurrency = (currency: CurrencyCode): void => {
    btns.forEach((btn) => {
      const active = btn.dataset.currency === currency;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    priceEls.forEach((el) => {
      const inr = Number(el.dataset.priceInr ?? '0');
      if (currency === 'USD') {
        const usd = Math.round(inr / 84);
        el.textContent = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }).format(usd);
      } else {
        el.textContent = new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(inr);
      }
    });
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const currency = (btn.dataset.currency as CurrencyCode) ?? 'INR';
      setCurrency(currency);
    });
  });
}

function initFaqAccordion(): void {
  const items = qsa<HTMLElement>('.faq-item');
  if (items.length === 0) return;

  items.forEach((item) => {
    const trigger = qs<HTMLButtonElement>('.faq-trigger', item);
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = qs<HTMLButtonElement>('.faq-trigger', other);
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  const faqSearch = qs<HTMLInputElement>('#faq-search');
  const faqCatBtns = qsa<HTMLButtonElement>('.js-faq-cat');
  let activeCat = 'all';

  const filterFaqs = (): void => {
    const q = (faqSearch?.value ?? '').trim().toLowerCase();
    items.forEach((item) => {
      const cat = item.dataset.faqCat ?? 'general';
      const catMatch = activeCat === 'all' || cat === activeCat;
      const textMatch = !q || (item.textContent ?? '').toLowerCase().includes(q);
      item.style.display = catMatch && textMatch ? '' : 'none';
    });
  };

  if (faqSearch) faqSearch.addEventListener('input', filterFaqs);
  faqCatBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      faqCatBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCat = btn.dataset.faqCat ?? 'all';
      filterFaqs();
    });
  });
}

function initServicesFiltering(): void {
  const grid = qs<HTMLElement>('#services-grid');
  if (!grid) return;

  const cards = qsa<HTMLElement>('.js-service-card', grid);
  const filterBtns = qsa<HTMLButtonElement>('.js-service-filter');
  const searchInput = qs<HTMLInputElement>('#service-search');
  let activeCat = 'all';

  const applyFilter = (): void => {
    const q = (searchInput?.value ?? '').trim().toLowerCase();
    cards.forEach((card) => {
      const cat = card.dataset.serviceCat ?? '';
      const catMatch = activeCat === 'all' || cat === activeCat;
      const textMatch = !q || (card.textContent ?? '').toLowerCase().includes(q);
      card.style.display = catMatch && textMatch ? '' : 'none';
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCat = btn.dataset.serviceCat ?? 'all';
      applyFilter();
    });
  });

  if (searchInput) searchInput.addEventListener('input', applyFilter);
}

function initContactUtilities(): void {
  const statusEl = qs<HTMLElement>('#studio-hours-badge');
  if (statusEl) {
    const status = getStudioOpenStatus();
    statusEl.textContent = status.label;
  }

  const copyBtn = qs<HTMLButtonElement>('#copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copyToClipboard('adityarana814498587@gmail.com');
      showToast(ok ? 'Copied adityarana814498587@gmail.com' : 'Email: adityarana814498587@gmail.com');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initAnimations();
  initForms();
  initDentalGalleryAndLightbox();
  initTestimonialsSlider();
  initPricingCurrency();
  initFaqAccordion();
  initServicesFiltering();
  initContactUtilities();
});
