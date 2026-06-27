/* ===========================
   main.js — CloudStrike
   Entry point / global init
   =========================== */

/* ── Preloader ── */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  window.addEventListener('load', () => {
    preloader.style.opacity    = '0';
    preloader.style.transition = 'opacity 0.5s ease';
    setTimeout(() => preloader.remove(), 500);
  });
}

/* ── Hero typing headline ── */
function initHeroHeadline() {
  const words = ['Cloud Architecture', 'AWS Solutions', 'Brand-Scale Systems', 'Cloud Intelligence'];
  const el    = document.getElementById('hero-typewriter');
  if (!el) return;

  let wi = 0, ci = 0, deleting = false;

  function tick() {
    const word = words[wi % words.length];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) {
        deleting = true;
        setTimeout(tick, 3200); // pause at full word — comfortable read time
        return;
      }
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        wi++;
        setTimeout(tick, 500); // brief pause before typing next word
        return;
      }
    }
    setTimeout(tick, deleting ? 55 : 110); // type: 110ms/char, delete: 55ms/char
  }

  tick();
}

/* ── Pricing toggle (Annual / Monthly) ── */
function initPricingToggle() {
  const toggle  = document.getElementById('pricing-toggle');
  const prices  = document.querySelectorAll('[data-monthly][data-annual]');
  const label   = document.getElementById('pricing-period-label');

  if (!toggle) return;

  toggle.addEventListener('change', () => {
    const annual = toggle.checked;
    if (label) label.textContent = annual ? '/ year' : '/ month';
    prices.forEach(el => {
      el.textContent = annual ? el.dataset.annual : el.dataset.monthly;
    });
  });
}

/* ── "Back to top" button ── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── Cookie / GDPR banner (lightweight) ── */
function initCookieBanner() {
  if (localStorage.getItem('cs-cookies-accepted')) return;

  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  banner.style.display = 'flex';

  banner.querySelector('#cookie-accept')?.addEventListener('click', () => {
    localStorage.setItem('cs-cookies-accepted', '1');
    banner.style.animation = 'toastOut 0.3s ease both';
    setTimeout(() => banner.remove(), 300);
  });
}

/* ── Tech item tooltips ── */
function initTechTooltips() {
  document.querySelectorAll('.tech-item[data-tooltip]').forEach(el => {
    // Already handled via CSS [data-tooltip] pseudo-element
  });
}

/* ── Stat counters in hero ── */
function initHeroCounters() {
  const heroMeta = document.querySelectorAll('.hero__meta-value[data-counter]');
  if (!heroMeta.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el      = entry.target;
      const target  = parseFloat(el.dataset.counter);
      const suffix  = el.dataset.counterSuffix || '';
      const start   = performance.now();
      const dur     = 1200;
      function step(now) {
        const t = Math.min((now - start) / dur, 1);
        const v = Math.floor(t * target);
        el.textContent = v.toLocaleString() + suffix;
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString() + suffix;
      }
      requestAnimationFrame(step);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  heroMeta.forEach(el => observer.observe(el));
}

/* ── Logo SVG inline render ── */
function renderLogoSVG() {
  document.querySelectorAll('.navbar__logo-icon').forEach(wrap => {
    wrap.innerHTML = `
      <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" width="36" height="36">
        <defs>
          <linearGradient id="lg1" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stop-color="#00e5ff"/>
            <stop offset="1" stop-color="#1565c0"/>
          </linearGradient>
        </defs>
        <!-- Cloud shape -->
        <path d="M26 22H11a6 6 0 010-12 5.99 5.99 0 015.56 3.74A6 6 0 1126 22z"
              fill="url(#lg1)" opacity="0.9"/>
        <!-- Lightning bolt -->
        <path d="M19 13l-4 6h4l-3 6 7-8h-4l3-4z" fill="#fff" opacity="0.95"/>
      </svg>
    `;
  });
}

/* ── Mouse-follow gradient orb ── */
function initMouseOrb() {
  const orb = document.createElement('div');
  orb.style.cssText = `
    position: fixed;
    width: 600px;
    height: 600px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(21,101,192,0.07) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    transform: translate(-50%, -50%);
    transition: left 0.8s cubic-bezier(0.16,1,0.3,1), top 0.8s cubic-bezier(0.16,1,0.3,1);
    will-change: left, top;
  `;
  document.body.appendChild(orb);

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;

  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    orb.style.left = mx + 'px';
    orb.style.top  = my + 'px';
  }, { passive: true });
}

/* ── Init all ── */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initHeroHeadline();
  initPricingToggle();
  initBackToTop();
  initCookieBanner();
  initTechTooltips();
  initHeroCounters();
  renderLogoSVG();
  initMouseOrb();

  console.log('%cCloudStrike 🚀', 'font-size:20px;font-weight:bold;color:#00e5ff');
  console.log('%cBuilt with ☁️ AWS Cloud Intelligence', 'color:#42a5f5');
});
