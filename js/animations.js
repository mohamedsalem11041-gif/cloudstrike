/* ===========================
   animations.js — CloudStrike
   Scroll reveal, tilt effect, typing, misc
   =========================== */

/* ════════════════════════════
   SCROLL REVEAL
   ════════════════════════════ */
function initScrollReveal() {
  const revealSelectors = [
    '.reveal',
    '.reveal-left',
    '.reveal-right',
    '.reveal-scale',
    '.stagger-children',
  ];

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Unobserve after reveal so it doesn't toggle back
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  revealSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => observer.observe(el));
  });
}

/* ════════════════════════════
   STAGGER DELAY ASSIGNMENT
   ════════════════════════════ */
function initStaggerDelays() {
  document.querySelectorAll('.stagger-children').forEach(container => {
    const delay = parseInt(container.dataset.staggerDelay || '80', 10);
    Array.from(container.children).forEach((child, i) => {
      child.style.setProperty('--delay', `${i * delay}ms`);
    });
  });
}

/* ════════════════════════════
   3D CARD TILT
   ════════════════════════════ */
function initTiltCards() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    const intensity = parseFloat(card.dataset.tiltIntensity || '8');

    // Inject shine layer if not present
    if (!card.querySelector('.card-shine')) {
      const shine = document.createElement('div');
      shine.className = 'card-shine';
      card.style.position = 'relative';
      card.insertBefore(shine, card.firstChild);
    }

    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      const cx    = rect.left + rect.width / 2;
      const cy    = rect.top  + rect.height / 2;
      const dx    = (e.clientX - cx) / (rect.width / 2);
      const dy    = (e.clientY - cy) / (rect.height / 2);
      const rotX  = -dy * intensity;
      const rotY  =  dx * intensity;

      card.style.transform = `
        perspective(800px)
        rotateX(${rotX}deg)
        rotateY(${rotY}deg)
        translateZ(8px)
      `;

      // Move shine with cursor
      const shine = card.querySelector('.card-shine');
      if (shine) {
        shine.style.opacity = '1';
        shine.style.backgroundImage = `
          radial-gradient(
            circle at ${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%,
            rgba(100,181,246,0.12) 0%,
            transparent 60%
          )
        `;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateZ(0)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
      const shine = card.querySelector('.card-shine');
      if (shine) shine.style.opacity = '0';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease-out';
    });
  });
}

/* ════════════════════════════
   TYPING EFFECT
   ════════════════════════════ */
class TypeWriter {
  constructor(el, options = {}) {
    this.el       = el;
    this.words    = options.words || ['Cloud', 'Scale', 'Speed'];
    this.speed    = options.speed || 80;
    this.deleteSpeed = options.deleteSpeed || 40;
    this.pause    = options.pause || 1800;
    this.wordIdx  = 0;
    this.charIdx  = 0;
    this.deleting = false;
    this.tick();
  }

  tick() {
    const word = this.words[this.wordIdx % this.words.length];

    if (!this.deleting) {
      this.el.textContent = word.slice(0, ++this.charIdx);
      if (this.charIdx === word.length) {
        this.deleting = true;
        setTimeout(() => this.tick(), this.pause);
        return;
      }
    } else {
      this.el.textContent = word.slice(0, --this.charIdx);
      if (this.charIdx === 0) {
        this.deleting = false;
        this.wordIdx++;
      }
    }

    setTimeout(() => this.tick(), this.deleting ? this.deleteSpeed : this.speed);
  }
}

function initTypingEffect() {
  document.querySelectorAll('[data-typewriter]').forEach(el => {
    const words = (el.dataset.typewriterWords || '').split('|').map(w => w.trim()).filter(Boolean);
    if (!words.length) return;
    new TypeWriter(el, { words });
  });
}

/* ════════════════════════════
   BUTTON RIPPLE EFFECT
   ════════════════════════════ */
function initButtonRipple() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const x    = ((e.clientX - rect.left) / rect.width  * 100) + '%';
      const y    = ((e.clientY - rect.top)  / rect.height * 100) + '%';
      this.style.setProperty('--x', x);
      this.style.setProperty('--y', y);
    });
  });
}

/* ════════════════════════════
   PARALLAX (subtle)
   ════════════════════════════ */
function initParallax() {
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      parallaxEls.forEach(el => {
        const speed = parseFloat(el.dataset.parallax || '0.2');
        el.style.transform = `translateY(${scrollY * speed}px)`;
      });
      ticking = false;
    });
    ticking = true;
  });
}

/* ════════════════════════════
   PROGRESS BARS (animate on reveal)
   ════════════════════════════ */
function initProgressBars() {
  const bars = document.querySelectorAll('.progress-bar__fill[data-width]');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const w   = bar.dataset.width;
        setTimeout(() => {
          bar.style.width = w;
        }, 200);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
}

/* ════════════════════════════
   SMOOTH ANCHOR SCROLL
   ════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ════════════════════════════
   HOVER GLOW ON CARDS
   ════════════════════════════ */
function initCardGlow() {
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x    = e.clientX - rect.left;
      const y    = e.clientY - rect.top;
      card.style.setProperty('--glow-x', `${x}px`);
      card.style.setProperty('--glow-y', `${y}px`);
      card.style.background = `
        radial-gradient(200px circle at ${x}px ${y}px, rgba(21,101,192,0.1), transparent 70%),
        var(--grad-card)
      `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });
}

/* ════════════════════════════
   ACTIVE NAV LINK on scroll
   ════════════════════════════ */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.navbar__link[href^="#"]');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, {
    threshold: 0.35,
    rootMargin: `-${72}px 0px 0px 0px`,
  });

  sections.forEach(s => observer.observe(s));
}

/* ════════════════════════════
   INIT ALL
   ════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initStaggerDelays();
  initTiltCards();
  initTypingEffect();
  initButtonRipple();
  initParallax();
  initProgressBars();
  initSmoothScroll();
  initCardGlow();
  initActiveNav();
});
