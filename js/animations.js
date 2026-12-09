import { qs, qsa } from './utils.js';

function animateCount(el             )       {
  if (el.dataset.counted === 'true') return;
  el.dataset.counted = 'true';

  const target = Number(el.dataset.countTo ?? '0');
  const suffix = el.dataset.suffix ?? '';
  const decimals = Number(el.dataset.decimals ?? '0');
  const duration = 1200;
  const startTime = performance.now();

  const step = (now        )       => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = `${value.toFixed(decimals)}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = `${target.toFixed(decimals)}${suffix}`;
    }
  };

  requestAnimationFrame(step);
}

export function initAnimations()       {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const reveals = qsa             ('.reveal');
  const counters = qsa             ('[data-count-to]');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    counters.forEach((el) => {
      const target = Number(el.dataset.countTo ?? '0');
      const suffix = el.dataset.suffix ?? '';
      const decimals = Number(el.dataset.decimals ?? '0');
      el.textContent = `${target.toFixed(decimals)}${suffix}`;
    });
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      let stagger = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target               ;
          el.style.transitionDelay = `${Math.min(stagger * 75, 260)}ms`;
          stagger += 1;
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  reveals.forEach((el) => revealObserver.observe(el));

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target               );
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach((el) => counterObserver.observe(el));

  // Smooth offset scrolling for same-page hash anchors
  qsa                   ('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e            ) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = qs             (id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}
