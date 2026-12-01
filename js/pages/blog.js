// blog.js — blog.html only: the wide search, the topic tabs and "Show more articles".
// Search and tabs work together: an article shows when it matches the tab AND every word typed.
// Normal view: cover story + "Latest" covers + the archive (which skips those five, marked data-lead).
// Searching / a topic: the cover story and "Latest" hide, and the archive shows every match, month by month.
// Everything is already in the page (good for Google); this only shows and hides. Nothing to edit per post.
(function () {
  'use strict';
  var list = document.getElementById('blogList');
  if (!list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('.blog-item'));
  var months = Array.prototype.slice.call(list.querySelectorAll('.blog-month'));
  var form = document.getElementById('blogSearch');
  var q = document.getElementById('blogQ');
  var clear = document.getElementById('blogClear');
  var tabs = document.getElementById('blogChips');
  var count = document.getElementById('blogCount');
  var none = document.getElementById('blogNone');
  var feature = document.getElementById('blogFeature');
  var latest = document.getElementById('blogLatest');
  var moreWrap = document.getElementById('blogMoreWrap');
  var more = document.getElementById('blogMore');
  var PAGE = 12, shown = PAGE, cat = 'all';

  var words = function () { return (q.value || '').toLowerCase().trim().split(/\s+/).filter(Boolean); };

  function render() {
    var w = words(), filtering = w.length > 0 || cat !== 'all', hits = 0, visible = 0, rest = 0;
    items.forEach(function (li) {
      if (!filtering && li.hasAttribute('data-lead')) { li.hidden = true; return; }   // already shown above
      var hay = li.getAttribute('data-search') || '';
      var ok = (cat === 'all' || li.getAttribute('data-cat') === cat) && w.every(function (x) { return hay.indexOf(x) > -1; });
      if (!ok) { li.hidden = true; return; }
      hits++;
      var show = filtering || hits <= shown;   // normal view is paged 12 at a time
      li.hidden = !show;
      if (show) visible++; else rest++;
    });
    // A month with nothing showing disappears, heading and all; the timeline line runs from its first to last dot
    months.forEach(function (m) {
      var vis = Array.prototype.filter.call(m.querySelectorAll('.blog-item'), function (li) { return !li.hidden; });
      m.hidden = vis.length === 0;
      vis.forEach(function (li, i) { li.classList.toggle('is-first', i === 0); li.classList.toggle('is-last', i === vis.length - 1); });
    });
    if (feature) feature.hidden = filtering;
    if (latest) latest.hidden = filtering;
    none.hidden = hits > 0;
    moreWrap.hidden = filtering || rest === 0;
    clear.hidden = !q.value;
    count.hidden = !filtering;
    count.textContent = hits === 1 ? '1 article found' : hits + ' articles found';
  }

  var timer;
  q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 120); });
  form.addEventListener('submit', function (e) { e.preventDefault(); render(); q.blur(); });
  clear.addEventListener('click', function () { q.value = ''; render(); q.focus(); });

  function setTab(value) {
    cat = value;
    tabs.querySelectorAll('.blog-tab').forEach(function (t) { var on = t.getAttribute('data-cat') === value; t.classList.toggle('is-active', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  tabs.addEventListener('click', function (e) { var t = e.target.closest('.blog-tab'); if (!t) return; setTab(t.getAttribute('data-cat')); render(); });

  more.addEventListener('click', function () { shown += PAGE; render(); });
  document.getElementById('blogReset').addEventListener('click', function () { q.value = ''; setTab('all'); render(); });

  // blog.html?q=georgia opens with that search (also what the form does without JavaScript)
  var start = new URLSearchParams(location.search).get('q');
  if (start) q.value = start;
  render();
})();
