import { qs, qsa } from './utils.js';

const THEME_STORAGE_KEY = 'pediodent_theme';

const SEARCH_INDEX                = [
  {
    title: 'Home — PedioDent Dental Care',
    kind: 'Page',
    description: 'Gentle modern dental care, treatments, Google reviews, doctors, and appointment booking.',
    url: 'index.html',
    keywords: 'home dental care clinic pediodent hero doctors',
  },
  {
    title: 'About Us — Doctors & Clinic Philosophy',
    kind: 'Page',
    description: 'Meet Dr. Aditya Rana & specialists, sterilization standards, and modern clinic suite.',
    url: 'about.html',
    keywords: 'about doctor aditya rana clinic team sterilization',
  },
  {
    title: 'Dental Services & Care Plans',
    kind: 'Page',
    description: 'Smile design, clear aligners, 3D implants, painless root canal, and pediatric care.',
    url: 'services.html',
    keywords: 'services treatments veneers implants aligners braces cleaning',
  },
  {
    title: 'Book Appointment & Clinic Location',
    kind: 'Page',
    description: 'Book a clinic visit, select a dentist & time slot, call 7815004848, or open Google Maps.',
    url: 'contact.html',
    keywords: 'booking appointment phone 7815004848 email whatsapp instagram map',
  },
  {
    title: 'Smile Design & Porcelain Veneers',
    kind: 'Treatment',
    description: 'Digital smile simulation and ultra-thin natural veneers tailored to facial harmony.',
    url: 'services.html#smile-design',
    keywords: 'cosmetic veneers whitening smile makeover',
  },
  {
    title: 'Clear Invisible Aligners',
    kind: 'Treatment',
    description: '3D intraoral scanned clear aligners for discreet, comfortable orthodontic alignment.',
    url: 'services.html#aligners',
    keywords: 'invisalign orthodontics braces aligners teeth straightening',
  },
  {
    title: '3D Guided Dental Implants',
    kind: 'Treatment',
    description: 'Painless single-tooth and full-arch titanium implants with digital CT precision.',
    url: 'services.html#implants',
    keywords: 'implants crowns bridges surgery 3d scan',
  },
  {
    title: '4.9 ★ Verified Google Reviews',
    kind: 'Review',
    description: 'Read 420+ verified patient stories from Indiranagar & across Bengaluru.',
    url: 'index.html#reviews',
    keywords: 'google reviews testimonials patient ratings stars',
  },
  {
    title: 'Are treatments and root canals painful?',
    kind: 'FAQ',
    description: 'Computer-assisted local anesthesia and gentle laser techniques ensure calm, pain-free visits.',
    url: 'index.html#faq',
    keywords: 'pain painless anesthesia root canal anxiety comfort',
  },
  {
    title: 'How can I book or reschedule an appointment?',
    kind: 'FAQ',
    description: 'Book online in 60 seconds or call/WhatsApp +91 7815004848 directly.',
    url: 'contact.html',
    keywords: 'book schedule phone whatsapp 7815004848',
  },
];

function applyTheme(theme           )       {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage restrictions
  }

  const toggleBtns = qsa                   ('.js-theme-toggle');
  toggleBtns.forEach((btn) => {
    const isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    const sunIcon = qs            ('.icon-sun', btn);
    const moonIcon = qs            ('.icon-moon', btn);
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isDark ? 'block' : 'none';
      moonIcon.style.display = isDark ? 'none' : 'block';
    }
  });
}

function initTheme()       {
  let initial            = 'light';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      initial = saved;
    }
  } catch {
    initial = 'light';
  }
  applyTheme(initial);

  qsa                   ('.js-theme-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  });
}

function initStickyHeaderAndBackToTop()       {
  const header = qs             ('#site-header');
  const backToTop = qs                   ('#back-to-top');

  let progressBar = header ? qs             ('.scroll-progress-bar', header) : null;
  if (header && !progressBar) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    progressBar.setAttribute('aria-hidden', 'true');
    header.appendChild(progressBar);
  }

  const onScroll = ()       => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 16);
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', y > 420);
    }
    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(100, Math.max(0, (y / scrollable) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

function initMobileDrawer()       {
  const openBtn = qs                   ('#mobile-menu-open');
  const closeBtn = qs                   ('#mobile-menu-close');
  const drawer = qs             ('#mobile-drawer');
  const backdrop = qs             ('#mobile-drawer-backdrop');

  if (!openBtn || !drawer || !backdrop) return;

  const setOpen = (isOpen         )       => {
    drawer.classList.toggle('is-open', isOpen);
    backdrop.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    openBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';

    if (isOpen && closeBtn) {
      closeBtn.focus();
    } else if (!isOpen) {
      openBtn.focus();
    }
  };

  openBtn.addEventListener('click', () => setOpen(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));

  qsa                   ('a', drawer).forEach((link) => {
    link.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('keydown', (e               ) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

function initGlobalSearch()       {
  const openBtns = qsa                   ('.js-search-open');
  const modal = qs             ('#search-modal');
  const closeBtn = qs                   ('#search-close-btn');
  const input = qs                  ('#search-input');
  const resultsEl = qs             ('#search-results');

  if (!modal || !input || !resultsEl) return;

  const renderResults = (query        )       => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? SEARCH_INDEX.filter((item) =>
          `${item.title} ${item.description} ${item.keywords} ${item.kind}`
            .toLowerCase()
            .includes(q)
        )
      : SEARCH_INDEX.slice(0, 6);

    if (matches.length === 0) {
      resultsEl.innerHTML = `
        <div class="empty-state" style="padding: 28px 16px;">
          No treatments or pages matching "<strong>${q.replace(/[<>]/g, '')}</strong>".
        </div>
      `;
      return;
    }

    resultsEl.innerHTML = matches
      .map(
        (item) => `
        <a href="${item.url}" class="search-result-item">
          <div>
            <div style="font-weight: 600; font-size: 0.95rem;">${item.title}</div>
            <div style="font-size: 0.82rem; color: var(--text-muted);">${item.description}</div>
          </div>
          <span class="tag">${item.kind}</span>
        </a>
      `
      )
      .join('');
  };

  const setOpen = (isOpen         )       => {
    modal.classList.toggle('is-open', isOpen);
    modal.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (isOpen) {
      renderResults(input.value);
      window.setTimeout(() => input.focus(), 40);
    }
  };

  openBtns.forEach((btn) => btn.addEventListener('click', () => setOpen(true)));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

  modal.addEventListener('click', (e            ) => {
    if (e.target === modal) setOpen(false);
  });

  input.addEventListener('input', () => renderResults(input.value));

  resultsEl.addEventListener('click', (e            ) => {
    const anchor = (e.target               ).closest('a');
    if (anchor) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e               ) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setOpen(!modal.classList.contains('is-open'));
    } else if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

export function initNavigation()       {
  initTheme();
  initStickyHeaderAndBackToTop();
  initMobileDrawer();
  initGlobalSearch();
}
