(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // mobile navigation
  var btn = $('#navToggle'), nav = $('#siteNav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // release data (version, size, date, SHA-256) from /data/releases.json
  function pick(d, path) {
    var p = path.split('.'), v = d;
    for (var i = 0; i < p.length; i++) { v = v && v[p[i]]; }
    return v;
  }
  if (window.fetch) {
    fetch('/data/releases.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        $$('[data-rel]').forEach(function (el) {
          var v = pick(d, el.getAttribute('data-rel'));
          if (v) el.textContent = v;
        });
        $$('[data-rel-href]').forEach(function (el) {
          var v = pick(d, el.getAttribute('data-rel-href'));
          if (v) el.setAttribute('href', v);
        });
      })
      .catch(function () { /* keep the static fallback text */ });
  }

  // copy to clipboard
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $(b.getAttribute('data-copy'));
      if (!t) return;
      var text = (t.textContent || '').trim();
      var done = function () {
        var old = b.textContent;
        b.textContent = b.getAttribute('data-done') || 'OK';
        setTimeout(function () { b.textContent = old; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  // contact form -> opens the visitor's email app
  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var to = form.getAttribute('data-to');
      var subject = form.elements.subject.value || 'Zahi';
      var body = form.elements.message.value + '\n\n--\n' + form.elements.name.value +
        (form.elements.device.value ? '\n' + form.elements.device.value : '');
      var link = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      if (window.__zahiGo) { window.__zahiGo(link); } else { window.location.href = link; }
    });
  }
})();
