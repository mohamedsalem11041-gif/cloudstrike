/* ===========================
   tabs.js — CloudStrike
   Tab switching & AWS layer animation
   =========================== */

function initTabs() {
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    const tabs   = tabGroup.querySelectorAll('.tabs__tab');
    const panels = tabGroup.querySelectorAll('.tabs__panel');

    function activate(idx) {
      tabs.forEach((t, i) => {
        t.classList.toggle('active', i === idx);
        t.setAttribute('aria-selected', i === idx);
      });
      panels.forEach((p, i) => {
        p.classList.toggle('active', i === idx);
      });

      // Sync AWS mini-viz if present
      const panel = panels[idx];
      if (panel) syncAWSViz(panel);
    }

    tabs.forEach((tab, i) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('tabindex', i === 0 ? '0' : '-1');
      tab.addEventListener('click', () => activate(i));
      tab.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') activate((i + 1) % tabs.length);
        if (e.key === 'ArrowLeft')  activate((i - 1 + tabs.length) % tabs.length);
        if (e.key === 'Home')       activate(0);
        if (e.key === 'End')        activate(tabs.length - 1);
      });
    });

    activate(0);
  });
}

/* Highlights aws-layer items in the panel's mini-viz */
function syncAWSViz(panel) {
  const layers = panel.querySelectorAll('.aws-layer');
  if (!layers.length) return;

  let current = 0;
  layers.forEach(l => l.classList.remove('active'));

  function cycle() {
    layers.forEach(l => l.classList.remove('active'));
    layers[current].classList.add('active');
    current = (current + 1) % layers.length;
  }

  cycle();
  // Only keep one interval per panel
  if (panel._vizInterval) clearInterval(panel._vizInterval);
  panel._vizInterval = setInterval(cycle, 1400);
}

document.addEventListener('DOMContentLoaded', initTabs);
