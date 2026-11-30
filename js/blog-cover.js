// blog-cover.js — draws the GENERATED COVER of every blog post (no image files needed on the website).
// Used on: blog.html, the home page "From the blog" section, and blog-covers.html (the cover maker, which saves
// each cover as the post's share picture). Article pages do not show the cover; it is their share picture.
//
// DESIGN ("premium magazine"): solid deep navy · a thin inner frame · top row = topic pill with its icon + the logo ·
// thin rules · a short teal accent line · a big white headline (or a big key number) · footer = date · read time
// and the website. No dots, rings or arcs.
//
// HOW IT WORKS: any  <canvas data-cover …>  is painted from its data- attributes:
//   data-title  the headline · data-cat  topic name · data-cat-key  topic slug (picks the icon)
//   data-stat / data-stat-label  a key number (optional, e.g. "23.9%") · data-date  e.g. "Jul 2026" · data-read  e.g. "4 min"
// The cover is designed at 1200 x 630 and scaled to the canvas. A canvas of another shape gets the same cover,
// centred on navy, so nothing is ever cropped or squashed.
// Colours come from css/variables.css (never written here), so a re-theme re-colours every cover.
// A post with a real photo ("image:" in its top block) shows the photo instead, and never reaches this script.
(function () {
  'use strict';

  var W = 1200, H = 630, PAD = 64;

  // Topic → line icon (24 x 24)
  var ICONS = {
    'country-guides':  ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z', 'M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
    'nmc-rules':       ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z', 'm9 12 2 2 4-4'],
    'neet-admissions': ['M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0', 'M16.5 12a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0'],
    'fees-budget':     ['M19 7V5.5A1.5 1.5 0 0 0 17.5 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-3', 'M3 6a2 2 0 0 0 2 2h14a1 1 0 0 1 1 1v3', 'M21 12h-4a2 2 0 0 0 0 4h4z'],
    'student-life':    ['m3 11 18-8-8 18-2-8-8-2Z']
  };
  var CAP = ['M20 9 7 15.5 20 22l13-6.5L20 9Z', 'M12 19.2V24c0 2.2 3.6 4 8 4s8-1.8 8-4v-4.8L20 24.4l-8-5.2Z'];   // logo cap (40 x 40)

  // Every colour comes from css/variables.css — change a colour there and the covers follow
  var css = getComputedStyle(document.documentElement);
  var v = function (n) { return (css.getPropertyValue(n) || '').trim(); };
  var T = {
    navy: v('--color-primary-ink'), blue: v('--color-blue'), blueLight: v('--color-blue-light'), pale: v('--color-blue-pale'),
    white: v('--color-text-inverse'), soft: v('--color-text-inverse-muted'), teal: v('--icon-teal-a'), tealDeep: v('--color-active')
  };
  var FONT = '"Plus Jakarta Sans", system-ui, sans-serif';
  var rgba = function (hex, a) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    var n = parseInt(h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  };
  var spacing = function (ctx, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; };

  function round(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function stroke(ctx, paths, x, y, size, box, color, width) {
    ctx.save(); ctx.translate(x, y); ctx.scale(size / box, size / box);
    ctx.strokeStyle = color; ctx.lineWidth = width * box / size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    paths.forEach(function (d) { ctx.stroke(new Path2D(d)); }); ctx.restore();
  }
  function wrap(ctx, text, maxW) {
    var words = text.split(/\s+/), lines = [], line = '';
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  // Largest size (max → min) at which the text fits in maxLines; shortens with … only as a last resort
  function fit(ctx, text, maxW, maxLines, max, min, weight) {
    for (var s = max; s >= min; s -= 2) { ctx.font = weight + ' ' + s + 'px ' + FONT; var l = wrap(ctx, text, maxW); if (l.length <= maxLines) return { size: s, lines: l }; }
    ctx.font = weight + ' ' + min + 'px ' + FONT; var all = wrap(ctx, text, maxW), cut = all.slice(0, maxLines);
    cut[maxLines - 1] = cut[maxLines - 1].replace(/\s*\S*$/, '') + '…'; return { size: min, lines: cut };
  }
  function hr(ctx, y) { ctx.fillStyle = rgba(T.white, .14); ctx.fillRect(PAD, y, W - PAD * 2, 2); }

  function draw(ctx, d) {
    // 1. Page: solid navy + a thin inner frame (the "trim" of a magazine page)
    ctx.fillStyle = T.navy; ctx.fillRect(0, 0, W, H);
    round(ctx, 24, 24, W - 48, H - 48, 16); ctx.strokeStyle = rgba(T.white, .12); ctx.lineWidth = 2; ctx.stroke();
    ctx.textBaseline = 'middle';

    // 2. Top row: topic pill (icon + name) on the left, logo + wordmark on the right, then a rule
    var cat = d.cat || 'Article', ico = ICONS[d.catKey] || ICONS['country-guides'];
    ctx.font = '700 25px ' + FONT; spacing(ctx, 0);
    var pw = ctx.measureText(cat).width + 92, py = 64, ph = 58;
    round(ctx, PAD, py, pw, ph, ph / 2); ctx.fillStyle = rgba(T.white, .08); ctx.fill();
    ctx.strokeStyle = rgba(T.white, .16); ctx.lineWidth = 2; ctx.stroke();
    stroke(ctx, ico, PAD + 20, py + 14, 30, 24, T.teal, 2.2);
    ctx.fillStyle = T.white; ctx.fillText(cat, PAD + 64, py + ph / 2 + 1);

    ctx.font = '800 22px ' + FONT; spacing(ctx, 3.5); ctx.textAlign = 'right';
    var ow = ctx.measureText('OVERSEAS').width, by = py + ph / 2 + 1;
    ctx.fillStyle = T.teal; ctx.fillText('OVERSEAS', W - PAD, by);
    ctx.fillStyle = T.white; ctx.fillText('MATHURA', W - PAD - ow - 14, by);
    var mw = ctx.measureText('MATHURA').width, lx = W - PAD - ow - 14 - mw - 54;
    spacing(ctx, 0); ctx.textAlign = 'left';
    var lg = ctx.createLinearGradient(lx, by - 20, lx + 40, by + 20); lg.addColorStop(0, T.blueLight); lg.addColorStop(1, T.blue);
    round(ctx, lx, by - 20, 40, 40, 12); ctx.fillStyle = lg; ctx.fill();
    ctx.save(); ctx.translate(lx, by - 20); ctx.fillStyle = T.white; CAP.forEach(function (p) { ctx.fill(new Path2D(p)); }); ctx.restore();
    hr(ctx, py + ph + 22);

    // 3. Footer: rule, then date · read time on the left and the website on the right
    var fy = H - PAD - 6;
    hr(ctx, fy - 40);
    ctx.font = '600 23px ' + FONT; ctx.fillStyle = T.pale;
    ctx.fillText([d.date, d.read ? d.read + ' read' : ''].filter(Boolean).join('  ·  '), PAD, fy);
    ctx.textAlign = 'right'; ctx.fillText('mathuraoverseas.com', W - PAD, fy); ctx.textAlign = 'left';

    // 4. Middle: teal accent line + the headline, or a big key number with its line and a smaller headline
    var top = py + ph + 24, bottom = fy - 42, maxW = W - PAD * 2 - 80, blocks = [];
    ctx.textBaseline = 'alphabetic';
    if (d.stat) {
      var st = fit(ctx, d.stat, maxW, 1, 150, 90, '800');
      var sl = fit(ctx, d.statLabel || '', maxW, 1, 28, 22, '700');
      var tt = fit(ctx, d.title, maxW, 2, 34, 26, '700');
      blocks = [{ f: '800', s: st.size, l: st.lines, c: T.white, lh: .95, gap: 18, ls: -3 },
                { f: '700', s: sl.size, l: d.statLabel ? sl.lines : [], c: T.teal, lh: 1.2, gap: 20, ls: .5 },
                { f: '700', s: tt.size, l: tt.lines, c: T.soft, lh: 1.3, gap: 0, ls: -.3 }];
    } else {
      var hd = fit(ctx, d.title, maxW, 3, 68, 46, '800');
      blocks = [{ f: '800', s: hd.size, l: hd.lines, c: T.white, lh: 1.12, gap: 0, ls: -1.2 }];
    }
    var accent = 30, total = accent + blocks.reduce(function (a, b) { return a + b.l.length * b.s * b.lh + (b.l.length ? b.gap : 0); }, 0);
    var y = top + Math.max(0, (bottom - top - total) / 2);
    round(ctx, PAD, y, 64, 6, 3); ctx.fillStyle = T.teal; ctx.fill();
    y += accent;
    blocks.forEach(function (b) {
      ctx.font = b.f + ' ' + b.s + 'px ' + FONT; ctx.fillStyle = b.c; spacing(ctx, b.ls);
      b.l.forEach(function (line) { y += b.s * b.lh; ctx.fillText(line, PAD - 2, y - b.s * (b.lh - 1) / 2 - b.s * .12); });
      if (b.l.length) y += b.gap;
    });
    spacing(ctx, 0);
  }

  function data(c) {
    var g = function (n) { return c.getAttribute('data-' + n) || ''; };
    return { title: g('title'), cat: g('cat'), catKey: g('cat-key'), stat: g('stat'), statLabel: g('stat-label'), date: g('date'), read: g('read') };
  }

  // Paint one canvas at its on-screen size (sharp on high-density phones). exportSize = exactly 1200 x 630.
  function paint(c, exportSize) {
    var rect = c.getBoundingClientRect(), dpr = exportSize ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    var cw = exportSize ? W : Math.round(rect.width * dpr), ch = exportSize ? H : Math.round(rect.height * dpr);
    if (!cw || !ch) return;
    c.width = cw; c.height = ch;
    var ctx = c.getContext('2d'), s = Math.min(cw / W, ch / H);
    ctx.fillStyle = T.navy; ctx.fillRect(0, 0, cw, ch);
    ctx.save(); ctx.translate((cw - W * s) / 2, (ch - H * s) / 2); ctx.scale(s, s); draw(ctx, data(c)); ctx.restore();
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
      // Redraw a drawn cover when its size changes (rotating a phone, resizing a window)
      if ('ResizeObserver' in window) {
        var last = new WeakMap();
        var ro = new ResizeObserver(function (es) { es.forEach(function (e) {
          var w = Math.round(e.contentRect.width); if (last.get(e.target) !== w && e.target.classList.contains('is-drawn')) { last.set(e.target, w); paint(e.target); }
        }); });
        list.forEach(function (c) { ro.observe(c); });
      }
    };
    // Wait for the site font so headlines are measured and drawn in Plus Jakarta Sans
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px "Plus Jakarta Sans"'), document.fonts.load('700 24px "Plus Jakarta Sans"'), document.fonts.load('600 24px "Plus Jakarta Sans"')]).then(go, go);
    else go();
  }

  window.MathuraCover = { paint: paint, size: { w: W, h: H } };   // used by the cover maker (blog-covers.html)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
