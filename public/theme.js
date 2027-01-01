// Pre-paint theme: saved choice wins, else prefers-color-scheme. External
// file only, so it runs under script-src 'self' with no unsafe-inline.
(function () {
  var key = 'plg-sprint-growth-simulator:theme';
  var theme = null;
  try { theme = window.localStorage.getItem(key); } catch (e) { theme = null; }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  var root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  window.__applyTheme = function (next) {
    root.dataset.theme = next;
    root.classList.toggle('dark', next === 'dark');
    root.style.colorScheme = next;
    try { window.localStorage.setItem(key, next); } catch (e) {}
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(next === 'dark'));
      b.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      var label = b.querySelector('[data-theme-label]');
      if (label) label.textContent = next === 'dark' ? 'Light' : 'Dark';
    });
  };
  // Delegated click: React renders the toggle after DOMContentLoaded,
  // so direct binding at DOMContentLoaded would miss it.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-theme-toggle]') : null;
    if (!b) return;
    window.__applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  document.addEventListener('DOMContentLoaded', function () {
    window.__applyTheme(theme);
    // React renders the toggle after DOMContentLoaded; sync its label and
    // aria-pressed once it appears.
    if (!document.querySelector('[data-theme-toggle]') && window.MutationObserver) {
      var obs = new MutationObserver(function () {
        if (document.querySelector('[data-theme-toggle]')) {
          obs.disconnect();
          window.__applyTheme(root.dataset.theme);
        }
      });
      obs.observe(document.documentElement, { childList: true, subtree: true });
    }
  });
})();
