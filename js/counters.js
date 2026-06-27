/* ===========================
   counters.js — CloudStrike
   Animated number counter on scroll reveal
   =========================== */

function animateCounter(el, target, duration = 1800, suffix = '') {
  const start     = performance.now();
  const startVal  = 0;
  const isFloat   = target % 1 !== 0;

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = easeOutExpo(progress);
    const current  = startVal + (target - startVal) * eased;

    el.textContent = (isFloat ? current.toFixed(1) : Math.floor(current)).toLocaleString() + suffix;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = target.toLocaleString() + suffix;
    }
  }

  requestAnimationFrame(step);
}

function initCounters() {
  const counterEls = document.querySelectorAll('[data-counter]');
  if (!counterEls.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el      = entry.target;
      const target  = parseFloat(el.dataset.counter);
      const suffix  = el.dataset.counterSuffix  || '';
      const duration = parseInt(el.dataset.counterDuration || '1800', 10);

      animateCounter(el, target, duration, suffix);
      observer.unobserve(el);
    });
  }, { threshold: 0.4 });

  counterEls.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', initCounters);
