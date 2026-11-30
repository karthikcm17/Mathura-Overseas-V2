// blog.js — blog.html only: the wide search, the topic chips and "Show more articles".
// Search and chips work together: an article shows when it matches the chip AND every word typed.
// Everything is already in the page (good for Google); this only shows and hides rows. Nothing to edit per post.
(function () {
  'use strict';
  var list = document.getElementById('blogList');
  if (!list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('.blog-list__item'));
  var form = document.getElementById('blogSearch');
  var q = document.getElementById('blogQ');
  var clear = document.getElementById('blogClear');
  var chips = document.getElementById('blogChips');
  var count = document.getElementById('blogCount');
  var none = document.getElementById('blogNone');
  var feature = document.getElementById('blogFeature');
  var moreWrap = document.getElementById('blogMoreWrap');
  var more = document.getElementById('blogMore');
  var PAGE = 12, shown = PAGE, cat = 'all';

  var words = function () { return (q.value || '').toLowerCase().trim().split(/\s+/).filter(Boolean); };

  function render() {
    var w = words(), filtering = w.length > 0 || cat !== 'all', hits = 0, visible = 0;
    items.forEach(function (li, i) {
      // The newest article is already shown in the big card above, so the list skips it — unless filtering
      if (i === 0 && feature && !filtering) { li.hidden = true; return; }
      var hay = li.getAttribute('data-search') || '';
      var ok = (cat === 'all' || li.getAttribute('data-cat') === cat) && w.every(function (x) { return hay.indexOf(x) > -1; });
      if (ok) hits++;
      // While filtering, every match shows; otherwise the list is paged 12 at a time
      var show = ok && (filtering || hits <= shown);
      li.hidden = !show;
      if (show) { visible++; li.querySelectorAll('.reveal').forEach(function (r) { r.classList.add('is-in'); }); }
    });
    if (feature) feature.hidden = filtering;
    none.hidden = hits > 0;
    if (moreWrap) moreWrap.hidden = filtering || visible >= items.length - (feature ? 1 : 0);
    clear.hidden = !q.value;
    count.textContent = filtering ? (hits === 1 ? '1 article found' : hits + ' articles found') : items.length + ' articles';
  }

  var timer;
  q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 120); });
  form.addEventListener('submit', function (e) { e.preventDefault(); render(); q.blur(); });
  clear.addEventListener('click', function () { q.value = ''; render(); q.focus(); });

  if (chips) chips.addEventListener('click', function (e) {
    var b = e.target.closest('.blog-chip'); if (!b) return;
    cat = b.getAttribute('data-cat');
    chips.querySelectorAll('.blog-chip').forEach(function (c) { var on = c === b; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    render();
  });

  if (more) more.addEventListener('click', function () { shown += PAGE; render(); });
  document.getElementById('blogReset').addEventListener('click', function () {
    q.value = ''; cat = 'all';
    if (chips) chips.querySelectorAll('.blog-chip').forEach(function (c) { var on = c.getAttribute('data-cat') === 'all'; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    render();
  });

  // blog.html?q=georgia opens with that search (also what the form does without JavaScript)
  var start = new URLSearchParams(location.search).get('q');
  if (start) q.value = start;
  render();
})();
