// main.js — shared behaviour for every page.

// Image slots: if a photo file is missing (not uploaded yet), mark the slot
// so CSS shows the exact file name + size you need to supply. Once the real
// image exists, nothing changes — the label simply never appears.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.img-slot img').forEach(function (img) {
    function markEmpty() { img.closest('.img-slot').classList.add('is-empty'); }
    if (img.complete && img.naturalWidth === 0) { markEmpty(); }
    else { img.addEventListener('error', markEmpty); }
  });
});

/* ================= FORM BOXES (used on every page) =================
   1. NUMBER BOXES — <input type="text" inputmode="numeric" data-range="1-720">
      Digits only (no dot, minus, "e" or spaces), never more digits than the maximum has, and a number above the
      maximum is simply not accepted. A number below the minimum (e.g. age 14) shows a short note under the box.
      Pages read the value with MOFields.num(input): a whole number inside the range, or NaN.
   2. MOBILE NUMBERS — <input type="tel" data-phone> inside a .phone-field box (the +91 is printed in the box).
      Indian mobiles only: 10 digits, starting 6, 7, 8 or 9. A pasted +91 / 0 in front is removed.
      Shown as 98765 43210. The box gets .is-valid (a teal tick) once the number is complete.
      Pages read the 10 digits with MOFields.phone(input) ('' while incomplete). */
var MOFields = (function () {
  function range(el) { var p = (el.getAttribute('data-range') || '').split('-'); return { min: +p[0], max: +p[1] }; }

  function num(el) {
    var r = range(el), v = el.value;
    if (!/^\d+$/.test(v)) return NaN;
    v = parseInt(v, 10);
    return v >= r.min && v <= r.max ? v : NaN;
  }

  function note(el) {
    var n = el.parentNode.querySelector('.field__note');
    if (!n) { n = document.createElement('small'); n.className = 'field__note'; n.setAttribute('aria-live', 'polite'); el.insertAdjacentElement('afterend', n); }
    return n;
  }

  function numberBox(el) {
    if (el._moNum) return; el._moNum = true;
    var r = range(el), maxLen = String(r.max).length, last = '';
    el.setAttribute('maxlength', maxLen);
    el.setAttribute('autocomplete', 'off');
    // the keys a phone keypad or keyboard can still send: stop them before they reach the box
    el.addEventListener('keydown', function (e) { if (e.key && e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault(); });
    el.addEventListener('input', function () {
      var d = el.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, maxLen);
      if (d !== '' && parseInt(d, 10) > r.max) d = last;            // over the maximum: keep what was there
      if (d !== el.value) el.value = d;
      last = d;
      flag(el, false);
    });
    el.addEventListener('blur', function () { flag(el, true); });
  }
  // the note under the box: shown when the number is below the minimum (on leaving the box, or once all digits are in)
  function flag(el, leaving) {
    var r = range(el), v = el.value, out = v !== '' && isNaN(num(el));
    var full = v.length >= String(r.max).length;
    var show = out && (leaving || full || +v * 10 > r.max);           // no more digits could fix it
    el.classList.toggle('is-out', show);
    el.setAttribute('aria-invalid', show ? 'true' : 'false');
    var msg = el.getAttribute('data-range-msg') || ('Enter a number from ' + r.min + ' to ' + r.max + '.');
    note(el).textContent = show ? msg : '';
  }

  function digits(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length > 10 && d.indexOf('91') === 0) d = d.slice(2);      // +91 98765 43210 pasted
    if (d.length > 10 && d.charAt(0) === '0') d = d.slice(1);         // 0 98765 43210 pasted
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  function phone(el) { var d = digits(el.value); return /^[6-9]\d{9}$/.test(d) ? d : ''; }

  function phoneBox(el) {
    if (el._moPhone) return; el._moPhone = true;
    el.setAttribute('maxlength', 13);                // room for someone typing 91 first (then it is removed)
    el.setAttribute('inputmode', 'numeric');
    el.setAttribute('autocomplete', 'tel-national');
    if (!el.getAttribute('placeholder') || /mobile/i.test(el.getAttribute('placeholder'))) el.setAttribute('placeholder', '98765 43210');
    var box = el.closest('.phone-field');
    el.addEventListener('keydown', function (e) { if (e.key && e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault(); });
    // a pasted "+91 98765-43210" is longer than the box allows: clean it before the box cuts it short
    el.addEventListener('paste', function (e) {
      var t = (e.clipboardData || window.clipboardData);
      if (!t) return;
      e.preventDefault();
      el.value = digits(t.getData('text'));
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    el.addEventListener('input', function () {
      var raw = el.value.replace(/\D/g, '').slice(0, 12), d, nice;
      if (raw.length === 12 && raw.indexOf('91') === 0) d = raw.slice(2);   // typed "91" + the number: the 91 is removed
      else if (raw.length === 11 && raw.indexOf('91') === 0) d = null;      // …still typing it: wait for the last digit
      else d = raw.replace(/^[0-5]+/, '').slice(0, 10);                     // Indian mobiles start with 6, 7, 8 or 9
      if (d === null) { nice = raw; d = ''; }
      else nice = d.length > 5 ? d.slice(0, 5) + ' ' + d.slice(5) : d;
      if (nice !== el.value) el.value = nice;
      if (box) box.classList.toggle('is-valid', /^[6-9]\d{9}$/.test(d));
    });
  }

  function init(root) {
    (root || document).querySelectorAll('input[data-range]').forEach(numberBox);
    (root || document).querySelectorAll('input[data-phone]').forEach(phoneBox);
  }
  document.addEventListener('DOMContentLoaded', function () { init(); });
  return { init: init, num: num, phone: phone, digits: digits };
})();

/* ================= SIDE-SCROLL HINTS =================
   Add  data-scroll-hint  to any row that scrolls sideways (counselling tracker, filter pills…). A soft fade and a
   small round arrow appear on whichever side has more to see; tapping the arrow slides the row along.
   data-scroll-hint="mobile" shows them on phones only (for rows that have their own arrows on computers). */
document.addEventListener('DOMContentLoaded', function () {
  // the side-scrolling pill bars on country pages and the Universities page get the hint automatically
  document.querySelectorAll('.cty-tabs__track, .uni-filter, .udir-bar__track').forEach(function (r) { if (!r.hasAttribute('data-scroll-hint')) r.setAttribute('data-scroll-hint', 'mobile'); });
  document.querySelectorAll('[data-scroll-hint]').forEach(function (row) {
    var wrap = document.createElement('div');
    wrap.className = 'scroll-hint' + (row.getAttribute('data-scroll-hint') === 'mobile' ? ' scroll-hint--mobile' : '');
    row.parentNode.insertBefore(wrap, row);
    wrap.appendChild(row);
    var btn = function (dir) {
      var b = document.createElement('button');
      b.type = 'button'; b.tabIndex = -1;               // the row itself scrolls with the keyboard; these are for fingers
      b.className = 'scroll-hint__btn scroll-hint__btn--' + dir;
      b.setAttribute('aria-hidden', 'true');
      b.innerHTML = '<svg class="icon"><use href="#i-chevron-' + dir + '"></use></svg>';
      b.addEventListener('click', function () { row.scrollBy({ left: (dir === 'right' ? 1 : -1) * row.clientWidth * 0.7, behavior: 'smooth' }); });
      wrap.appendChild(b);
    };
    btn('left'); btn('right');
    var sync = function () {
      var max = row.scrollWidth - row.clientWidth;
      wrap.classList.toggle('can-left', row.scrollLeft > 6);
      wrap.classList.toggle('can-right', row.scrollLeft < max - 6);
    };
    row.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    if ('ResizeObserver' in window) new ResizeObserver(sync).observe(row);
    if ('MutationObserver' in window) new MutationObserver(sync).observe(row, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    sync();
  });
});
