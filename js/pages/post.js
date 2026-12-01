// post.js — every blog post (_layouts/post.html). Three small things, nothing to edit per post:
//   1. Reading bar: the thin teal line at the very top fills as you read.
//   2. "On this page" (computers): a list of the article's section headings; the one you are reading is highlighted.
//   3. Copy link (share icons): copies the article address and shows a tick + "Link copied".
// WhatsApp and Facebook share icons are plain links and work without this script.
(function () {
  'use strict';
  var text = document.getElementById('postText');
  if (!text) return;

  // 1. Reading bar (transform only, so scrolling stays smooth)
  var bar = document.getElementById('readBar'), ticking = false;
  function progress() {
    var r = text.getBoundingClientRect(), total = r.height - window.innerHeight * .6;
    var done = Math.min(1, Math.max(0, (-r.top + window.innerHeight * .25) / Math.max(total, 1)));
    bar.style.transform = 'scaleX(' + done.toFixed(3) + ')'; ticking = false;
  }
  if (bar) {
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });
    progress();
  }

  // 2. On this page — only when the article has at least three section headings
  var toc = document.getElementById('postToc'), tocList = document.getElementById('postTocList');
  var heads = Array.prototype.slice.call(text.querySelectorAll('h2'));
  if (toc && heads.length >= 3) {
    heads.forEach(function (h, i) {
      if (!h.id) h.id = 'section-' + (i + 1);
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + h.id; a.textContent = h.textContent; li.appendChild(a); tocList.appendChild(li);
    });
    toc.hidden = false;
    var links = tocList.querySelectorAll('a');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var i = heads.indexOf(e.target);
          links.forEach(function (l, j) { l.classList.toggle('is-active', j === i); });
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      heads.forEach(function (h) { io.observe(h); });
    }
  }

  // 3. Copy link
  function copy(url) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(url);
    return new Promise(function (ok, fail) {   // older browsers
      var t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.className = 'sr-only';
      document.body.appendChild(t); t.select();
      try { if (document.execCommand('copy')) ok(); else fail(); } catch (e) { fail(e); }
      document.body.removeChild(t);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-share-copy]'); if (!b) return;
    copy(b.getAttribute('data-url')).then(function () {
      b.classList.add('is-done'); b.setAttribute('aria-label', 'Link copied');
      setTimeout(function () { b.classList.remove('is-done'); b.setAttribute('aria-label', 'Copy link'); }, 2000);
    }, function () {});
  });
})();
