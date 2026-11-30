// blog-cover.js — draws the GENERATED COVER of every blog post (no image files needed on the website).
// Used on: blog.html, every post, the home page "From the blog" section, and blog-covers.html (the cover maker).
//
// HOW IT WORKS: any  <canvas data-cover …>  is painted from its data- attributes:
//   data-title  the headline · data-cat  category name · data-cat-key  category slug (picks the icon + colour)
//   data-country  country name (optional) · data-stat / data-stat-label  a key number (optional, e.g. "1 in 8")
//   data-date  e.g. "Jul 2026" (optional)
// The canvas picks its own layout from its shape: wide = full cover with the headline, square-ish = a small tile.
// Colours come from css/variables.css (never written here), so a re-theme re-colours every cover.
// A post with a real photo ("image:" in its top block) shows the photo instead, and never reaches this script.
(function () {
  'use strict';

  var W = 1200, H = 630;   // the design is drawn in a 1200 x 630 space, then scaled to the canvas

  // Category → icon (24 x 24 line icons) + icon colour pair from variables.css
  var CATS = {
    'country-guides':    { c: 'blue',   p: ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z', 'M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0'] },
    'nmc-rules':         { c: 'teal',   p: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z', 'm9 12 2 2 4-4'] },
    'neet-admissions':   { c: 'orange', p: ['M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0', 'M18 12a6 6 0 1 1-12 0a6 6 0 1 1 12 0', 'M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0'] },
    'fees-budget':       { c: 'purple', p: ['M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1', 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4'] },
    'student-life':      { c: 'pink',   p: ['M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z'] }
  };
  var PIN = ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z', 'M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0'];

  var css = getComputedStyle(document.documentElement);
  // Every colour comes from css/variables.css — change a colour there and the covers follow
  var v = function (n, f) { return (css.getPropertyValue(n) || '').trim() || f; };
  var T = {
    night: v('--color-night'), primary: v('--color-primary'),
    blue: v('--color-blue'), light: v('--color-blue-light'), pale: v('--color-blue-pale'),
    white: v('--color-text-inverse')
  };
  var icon = function (key) { return { a: v('--icon-' + key + '-a', T.light), b: v('--icon-' + key + '-b', T.blue) }; };
  var FONT = '"Plus Jakarta Sans", system-ui, sans-serif';
  var rgba = function (hex, a) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    var n = parseInt(h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  };
  // A stable number per post, so every cover has its own (but repeatable) arc and glow position
  var seed = function (s) { var x = 7; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 9973; return x / 9973; };

  function drawIcon(ctx, paths, x, y, size, color, width) {
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color; ctx.lineWidth = width * 24 / size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    paths.forEach(function (d) { ctx.stroke(new Path2D(d)); });
    ctx.restore();
  }
  function round(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function wrap(ctx, text, maxW) {
    var words = text.split(/\s+/), lines = [], line = '';
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  // Largest font size (between max and min) at which the text fits in maxLines lines
  function fit(ctx, text, maxW, maxLines, max, min, weight) {
    for (var s = max; s >= min; s -= 2) { ctx.font = weight + ' ' + s + 'px ' + FONT; var l = wrap(ctx, text, maxW); if (l.length <= maxLines) return { size: s, lines: l }; }
    ctx.font = weight + ' ' + min + 'px ' + FONT; var all = wrap(ctx, text, maxW);
    var cut = all.slice(0, maxLines); cut[maxLines - 1] = cut[maxLines - 1].replace(/\s*\S*$/, '') + '…';
    return { size: min, lines: cut };
  }

  // Shared background: navy gradient, a soft glow, a dot field, orbit rings and the dashed "flight" arc
  function background(ctx, w, h, r) {
    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, T.night); g.addColorStop(.62, T.primary); g.addColorStop(1, T.blue);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    var gx = w * (.62 + r * .3), gy = h * (.05 + r * .3), glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * .55);
    glow.addColorStop(0, rgba(T.light, .45)); glow.addColorStop(1, rgba(T.light, 0));
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = rgba(T.white, .09);
    for (var y = 22; y < h; y += 30) for (var x = w * .5 + (y / 30 % 2) * 15; x < w; x += 30) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.283); ctx.fill(); }
    ctx.strokeStyle = rgba(T.white, .10); ctx.lineWidth = 2;
    [h * .42, h * .62, h * .84].forEach(function (rad) { ctx.beginPath(); ctx.arc(w * .98, h * 1.02, rad, 0, 6.283); ctx.stroke(); });
    ctx.save(); ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.strokeStyle = rgba(T.white, .42); ctx.lineWidth = 3;
    var sx = -20, sy = h * (.92 - r * .1), ex = w * .97, ey = h * (.12 + r * .1);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(w * .38, sy, w * .66, h * .55, ex, ey); ctx.stroke(); ctx.restore();
    ctx.fillStyle = T.white; ctx.beginPath(); ctx.arc(ex, ey, 7, 0, 6.283); ctx.fill();
    ctx.fillStyle = rgba(T.white, .25); ctx.beginPath(); ctx.arc(ex, ey, 16, 0, 6.283); ctx.fill();
  }

  function drawFull(ctx, d) {
    var cat = CATS[d.catKey] || CATS['country-guides'], col = icon(cat.c), r = seed(d.title);
    background(ctx, W, H, r);
    // Category chip
    ctx.font = '800 22px ' + FONT;
    var label = (d.cat || 'Article').toUpperCase(), lw = ctx.measureText(label).width + label.length * 2.2;
    round(ctx, 64, 60, lw + 92, 56, 28); ctx.fillStyle = rgba(T.white, .12); ctx.fill();
    ctx.strokeStyle = rgba(T.white, .18); ctx.lineWidth = 1.5; ctx.stroke();
    var ig = ctx.createLinearGradient(80, 70, 116, 106); ig.addColorStop(0, col.a); ig.addColorStop(1, col.b);
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(98, 88, 20, 0, 6.283); ctx.fill();
    drawIcon(ctx, cat.p, 86, 76, 24, T.white, 2.4);
    ctx.fillStyle = T.white; ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
    ctx.fillText(label, 132, 89);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    // Brand, top right
    ctx.font = '800 22px ' + FONT; ctx.textAlign = 'right';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    ctx.fillStyle = rgba(T.white, .9); ctx.fillText('MATHURA', W - 64 - ctx.measureText(' OVERSEAS').width - 6, 89);
    ctx.fillStyle = T.pale; ctx.fillText('OVERSEAS', W - 64, 89);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

    var x = 64, maxW = 860, bottom = H - 70;
    if (d.stat) {
      // Big number, its label, then the headline small
      var st = fit(ctx, d.stat, 760, 1, 168, 96, '800');
      var sg = ctx.createLinearGradient(0, 200, 0, 200 + st.size); sg.addColorStop(0, T.white); sg.addColorStop(1, T.pale);
      ctx.fillStyle = sg; ctx.font = '800 ' + st.size + 'px ' + FONT; ctx.fillText(st.lines[0], x - 4, 150 + st.size * .86);
      var sl = fit(ctx, d.statLabel || '', 760, 1, 40, 26, '700');
      ctx.fillStyle = T.pale; ctx.font = '700 ' + sl.size + 'px ' + FONT; ctx.fillText(sl.lines[0] || '', x, 150 + st.size + 34);
      var hd = fit(ctx, d.title, 820, 2, 34, 26, '600');
      ctx.fillStyle = rgba(T.white, .82); ctx.font = '600 ' + hd.size + 'px ' + FONT;
      hd.lines.forEach(function (l, i) { ctx.fillText(l, x, bottom - (hd.lines.length - 1 - i) * hd.size * 1.25 - 46); });
    } else {
      var t = fit(ctx, d.title, maxW, 3, 70, 44, '800'), lh = t.size * 1.12;
      ctx.fillStyle = T.white; ctx.font = '800 ' + t.size + 'px ' + FONT;
      var top = 150 + (3 - t.lines.length) * lh * .5 + t.size;
      t.lines.forEach(function (l, i) { ctx.fillText(l, x, top + i * lh); });
    }
    // Footer: country (if any) · date
    ctx.font = '700 24px ' + FONT; ctx.fillStyle = rgba(T.white, .8);
    var fx = x;
    if (d.country) { drawIcon(ctx, PIN, fx, bottom - 22, 26, T.pale, 2.2); ctx.fillText(d.country, fx + 36, bottom); fx += 36 + ctx.measureText(d.country).width + 26; }
    if (d.date) { ctx.fillStyle = rgba(T.white, .55); ctx.fillText((d.country ? '·  ' : '') + d.date, fx, bottom); }
  }

  // Small square tile (list rows on phones): background + the stat, or the category icon
  function drawTile(ctx, w, h, d) {
    var cat = CATS[d.catKey] || CATS['country-guides'], col = icon(cat.c), r = seed(d.title);
    background(ctx, w, h, r);
    if (d.stat && d.stat.length <= 6) {
      // Biggest size that keeps the number inside the square (measured, so "3,108" and "29%" both fit)
      var size = w * .42; ctx.font = '800 ' + size + 'px ' + FONT;
      var tw = ctx.measureText(d.stat).width; if (tw > w * .78) size = size * (w * .78) / tw;
      ctx.fillStyle = T.white; ctx.font = '800 ' + size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d.stat, w / 2, h / 2); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    } else {
      var b = Math.min(w, h) * .46, ig = ctx.createLinearGradient(w / 2 - b / 2, h / 2 - b / 2, w / 2 + b / 2, h / 2 + b / 2);
      ig.addColorStop(0, col.a); ig.addColorStop(1, col.b); ctx.fillStyle = ig;
      round(ctx, w / 2 - b / 2, h / 2 - b / 2, b, b, b * .3); ctx.fill();
      drawIcon(ctx, cat.p, w / 2 - b * .3, h / 2 - b * .3, b * .6, T.white, Math.max(2, b * .05));
    }
  }

  function data(c) {
    return { title: c.getAttribute('data-title') || '', cat: c.getAttribute('data-cat') || '', catKey: c.getAttribute('data-cat-key') || '',
      country: c.getAttribute('data-country') || '', stat: c.getAttribute('data-stat') || '', statLabel: c.getAttribute('data-stat-label') || '',
      date: c.getAttribute('data-date') || '' };
  }

  // Paint one canvas at its on-screen size (sharp on high-density phones). exportSize = draw at exactly 1200 x 630.
  function paint(c, exportSize) {
    var rect = c.getBoundingClientRect(), dpr = exportSize ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    var cw = exportSize ? W : Math.round(rect.width * dpr), ch = exportSize ? H : Math.round(rect.height * dpr);
    if (!cw || !ch) return;
    c.width = cw; c.height = ch;
    var ctx = c.getContext('2d'), d = data(c);
    if (cw / ch > 1.4) { ctx.save(); ctx.scale(cw / W, ch / H); drawFull(ctx, d); ctx.restore(); }
    else drawTile(ctx, cw, ch, d);
    c.classList.add('is-drawn');
  }

  function start() {
    var list = Array.prototype.slice.call(document.querySelectorAll('canvas[data-cover]'));
    if (!list.length) return;
    var go = function () {
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { paint(e.target); io.unobserve(e.target); } }); }, { rootMargin: '300px' });
        list.forEach(function (c) { io.observe(c); });
      } else list.forEach(function (c) { paint(c); });
      // Redraw drawn covers when their size changes (rotating a phone, resizing a window)
      if ('ResizeObserver' in window) {
        var last = new WeakMap();
        var ro = new ResizeObserver(function (es) { es.forEach(function (e) {
          var w = Math.round(e.contentRect.width); if (last.get(e.target) !== w && e.target.classList.contains('is-drawn')) { last.set(e.target, w); paint(e.target); }
        }); });
        list.forEach(function (c) { ro.observe(c); });
      }
    };
    // Wait for the site font so headlines are measured and drawn in Plus Jakarta Sans
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px "Plus Jakarta Sans"'), document.fonts.load('700 24px "Plus Jakarta Sans"')]).then(go, go);
    else go();
  }

  window.MathuraCover = { paint: paint, size: { w: W, h: H } };   // used by the cover maker (blog-covers.html)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
