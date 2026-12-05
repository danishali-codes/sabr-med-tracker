(function () {
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function isDark() {
    var t = root.dataset.theme;
    return t ? t === 'dark' : media.matches;
  }

  function syncThemeColor() {
    var themeColor = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
      meta.setAttribute('content', themeColor);
      meta.removeAttribute('media');
    });
  }

  document.querySelector('.theme').addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    // Picking the theme the system already uses means "follow the system" again.
    if ((next === 'dark') === media.matches) delete root.dataset.theme;
    else root.dataset.theme = next;
    try {
      if (root.dataset.theme) localStorage.setItem('theme', root.dataset.theme);
      else localStorage.removeItem('theme');
    } catch (e) {}
    syncThemeColor();
  });
  media.addEventListener('change', syncThemeColor);
  syncThemeColor();

  // Show the authentic screenshot at a readable size. The link still works
  // without JS or a browser that supports modal dialogs.
  var gallery = document.querySelector('.shot-dialog');
  if (gallery && typeof gallery.showModal === 'function') {
    var screenshot = gallery.querySelector('img');
    var title = gallery.querySelector('h2');
    var opener;
    document.querySelectorAll('.shot-link').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        opener = link;
        screenshot.src = link.href;
        screenshot.alt = link.querySelector('img').alt;
        title.textContent = link.dataset.caption;
        gallery.showModal();
      });
    });
    gallery.addEventListener('close', function () {
      if (opener) opener.focus();
    });
  }

  // Version and size of the latest release, from this site's own API (cached on the server),
  // so the visitor's browser never talks to GitHub until they choose to download.
  fetch('/api/latest').then(function (r) { return r.ok ? r.json() : null; }).then(function (rel) {
    if (!rel || !rel.version) return;
    var mb = rel.size ? ', ' + Math.round(rel.size / 1048576) + ' MB' : '';
    var date = rel.published ? ', released ' + new Date(rel.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    document.querySelectorAll('[data-release]').forEach(function (el) {
      el.textContent = 'Version ' + rel.version + mb + date + '. Free, no account needed.';
    });
  }).catch(function () {});
  // danishali.dev shows this page in a window. GitHub and other sites refuse to load
  // inside it, so outside links (and downloads, which can fall back to GitHub) open
  // in a new tab there.
  if (window.top !== window.self) {
    document.querySelectorAll('a[href^="http"], a[data-download]').forEach(function (a) {
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
})();
