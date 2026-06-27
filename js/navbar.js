/* ===========================
   navbar.js — CloudStrike
   Scroll behavior, mobile toggle
   =========================== */

function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.navbar__hamburger');
  const mobileMenu = document.querySelector('.navbar__mobile');
  const mobileLinks = document.querySelectorAll('.navbar__mobile .navbar__link');

  if (!navbar) return;

  /* ── Scroll: add .scrolled class ── */
  let lastY = 0;

  function onScroll() {
    const currentY = window.scrollY;

    // Add scrolled class after 20px
    navbar.classList.toggle('scrolled', currentY > 20);

    // Optional: hide/show navbar on scroll direction
    if (currentY > lastY && currentY > 300) {
      navbar.style.transform = 'translateY(-100%)';
    } else {
      navbar.style.transform = 'translateY(0)';
    }

    lastY = currentY;
  }

  navbar.style.transition = 'transform 0.3s cubic-bezier(0.16,1,0.3,1), background 0.3s, box-shadow 0.3s, backdrop-filter 0.3s';
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ── Mobile toggle ── */
  function toggleMobile(force) {
    const isOpen = force !== undefined ? force : !hamburger.classList.contains('open');
    hamburger.classList.toggle('open', isOpen);
    mobileMenu.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => toggleMobile());
  }

  // Close menu when a link is clicked
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMobile(false));
  });

  // Close menu on resize (if desktop)
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) toggleMobile(false);
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (
      mobileMenu &&
      mobileMenu.classList.contains('open') &&
      !navbar.contains(e.target)
    ) {
      toggleMobile(false);
    }
  });
}

document.addEventListener('DOMContentLoaded', initNavbar);
