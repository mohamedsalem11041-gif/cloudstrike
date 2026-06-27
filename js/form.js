/* ===========================
   form.js — CloudStrike
   Contact form validation & Formspree submission
   =========================== */

const FORMSPREE_URL = 'https://formspree.io/f/xzdlrqzq';

/* ── Toast Notification ── */
function showToast({ title = 'Message sent!', body = '', type = 'success' } = {}) {
  const old = document.getElementById('cs-toast');
  if (old) old.remove();

  const icons = {
    success: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    error:   `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  const toast = document.createElement('div');
  toast.id = 'cs-toast';
  toast.className = 'toast';
  toast.innerHTML = `
    <div class="toast__icon">${icons[type] || icons.success}</div>
    <div>
      <div class="toast__title">${title}</div>
      ${body ? `<div class="toast__body">${body}</div>` : ''}
    </div>
  `;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('animationend', () => toast.remove());
  }, 5000);
}

/* ── Validate single field ── */
function validateField(input) {
  const val  = input.value.trim();
  const type = input.type;
  const name = input.name;
  let error  = '';

  if (input.required && !val) {
    error = 'This field is required.';
  } else if (type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    error = 'Please enter a valid email address.';
  } else if (name === 'phone' && val && !/^[\d\s\+\-\(\)]{7,}$/.test(val)) {
    error = 'Please enter a valid phone number.';
  }

  const errEl = input.parentElement.querySelector('.form-error');
  if (errEl) {
    errEl.textContent = error;
    errEl.style.display = error ? 'block' : 'none';
  }

  input.classList.toggle('error',   !!error);
  input.classList.toggle('success', !error && !!val);
  return !error;
}

/* ── Init contact form ── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  /* Live validation on blur / fix-on-type */
  form.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(input => {
    input.addEventListener('blur',  () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(input);
    });
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    /* Validate all fields */
    const inputs   = [...form.querySelectorAll('.form-input, .form-textarea, .form-select')];
    const allValid = inputs.every(i => validateField(i));

    if (!allValid) {
      showToast({ title: 'Please fix the errors above.', type: 'error' });
      return;
    }

    /* Loading state */
    const submitBtn  = form.querySelector('[type="submit"]');
    const origHTML   = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           stroke-width="2.5" style="animation:spin 0.8s linear infinite">
        <path d="M21 12a9 9 0 11-6.219-8.56"/>
      </svg>
      Sending…
    `;

    try {
      /* ── Real Formspree submission ── */
      const formData = new FormData(form);

      const response = await fetch(FORMSPREE_URL, {
        method:  'POST',
        body:    formData,
        headers: { 'Accept': 'application/json' },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const msg  = data?.errors?.map(e => e.message).join(', ')
                     || 'Submission failed. Please try again.';
        throw new Error(msg);
      }

      /* Success */
      form.reset();
      inputs.forEach(el => el.classList.remove('success', 'error'));
      showToast({
        title: '✅ Message sent!',
        body:  "We'll get back to you within 24 hours.",
        type:  'success',
      });

    } catch (err) {
      showToast({
        title: 'Something went wrong.',
        body:  err.message || 'Please email us directly at hello@cloudstrike.io',
        type:  'error',
      });
    } finally {
      /* Restore button */
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHTML;
    }
  });
}

document.addEventListener('DOMContentLoaded', initContactForm);