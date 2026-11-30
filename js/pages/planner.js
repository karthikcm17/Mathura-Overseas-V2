// planner.js — the MBBS Planner page (mbbs-abroad-planner.html). Needs js/tools.js loaded first: ALL numbers live there.
// This file only does the maths and the drawing.
// Cost and Compare show STARTING figures (the lowest fee we list in each country), not every detail:
// the exact university-by-university fees are what a counsellor sends on WhatsApp.
// The home-page quick planner links here with what the visitor already typed, e.g.
//   ?score=250&cat=general#eligibility   ?budget=25#cost   ?cmp=philippines,uzbekistan#compare
document.addEventListener('DOMContentLoaded', function () {
  if (typeof MO === 'undefined') return;
  function $(id) { return document.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function setVar(el, name, value) { el.style.setProperty(name, value); }
  var params = new URLSearchParams(location.search);
  var profile = null;   // set once eligibility is complete; reused in WhatsApp messages

  /* ================= TABS (deep-linkable: #eligibility, #cost, #compare) ================= */
  var tabs = all('.pl-switch__tab'), panels = all('.pl-panel'), IDS = ['eligibility', 'cost', 'compare'];
  function selectTab(id, scroll) {
    if (IDS.indexOf(id) === -1) return;
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('aria-controls') === id ? 'true' : 'false'); });
    panels.forEach(function (p) { p.hidden = p.id !== id; });
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#' + id);
    if (scroll) $('tools').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t.getAttribute('aria-controls')); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click();
    });
  });
  window.addEventListener('hashchange', function () { selectTab(location.hash.slice(1), true); });
  var startTab = location.hash.slice(1);
  if (IDS.indexOf(startTab) !== -1) { selectTab(startTab); setTimeout(function () { $('tools').scrollIntoView({ block: 'start' }); }, 60); }

  /* ================= NUMBERS FROM tools.js (rules, facts, FAQ) ================= */
  var latest = MO.latestYear();
  var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five'];
  var fills = {
    pcb: PCB_REQUIREMENT.general + '% General · ' + PCB_REQUIREMENT.other + '% OBC / SC / ST',
    age: MIN_AGE + ' by 31 December',
    valid: (NEET_VALID_EXTRA_YEARS + 1) + ' admission years',
    extra: WORDS[NEET_VALID_EXTRA_YEARS] || NEET_VALID_EXTRA_YEARS,
    year: latest, 'cut-general': NEET_CUTOFFS[latest].general, 'cut-other': NEET_CUTOFFS[latest].other,
    'pcb-general': PCB_REQUIREMENT.general + '%', 'pcb-other': PCB_REQUIREMENT.other + '%', 'age-num': MIN_AGE, asof: FEES_AS_OF
  };
  all('[data-fill]').forEach(function (el) { if (fills[el.dataset.fill] !== undefined) el.textContent = fills[el.dataset.fill]; });

  /* ================= 1. ELIGIBILITY (live) ================= */
  var form = $('eligForm');
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  function cat() { return form.querySelector('input[name="category"]:checked').value; }
  function val(id) { return MOFields.num($(id)); }   // a whole number inside the box's range, or NaN (js/main.js)

  // Hand-off from the home page
  if (params.get('cat') && CATEGORIES[params.get('cat')]) { var c = form.querySelector('input[name="category"][value="' + params.get('cat') + '"]'); if (c) c.checked = true; }
  if (/^\d{1,3}$/.test(params.get('score') || '') && +params.get('score') >= 1 && +params.get('score') <= 720) {
    $('inNeetScore').value = +params.get('score');
    $('eligHandoff').hidden = false;
    // computers only: jump to the next box. On phones that would pop the keyboard over the page they just opened.
    var touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (startTab === 'eligibility' && !touch) setTimeout(function () { $('inPcb').focus({ preventScroll: true }); }, 400);
  }

  function checkRow(label, v, min, unit, max) {
    var state = isNaN(v) ? 'is-pending' : (v >= min ? 'is-ok' : 'is-short');
    var gap = MO.num(v - min);
    var note = isNaN(v) ? 'Minimum ' + min + unit
      : v >= min ? (gap > 0 ? gap + unit + ' above minimum' : 'Meets the minimum') : (-gap) + unit + ' short of ' + min + unit;
    return '<li class="pl-check ' + state + '">' +
      '<span class="pl-check__dot">' + MO.icon(state === 'is-short' ? 'close' : 'check') + '</span>' +
      '<div class="pl-check__body">' +
        '<div class="pl-check__top"><b>' + label + '</b><span>' + (isNaN(v) ? '–' : v + unit) + '</span></div>' +
        '<div class="pl-check__track"><i class="pl-check__fill" data-s="' + (isNaN(v) ? 0 : Math.min(v / max, 1)).toFixed(3) + '"></i><i class="pl-check__min" data-l="' + Math.min(min / max * 100, 100).toFixed(1) + '%"></i></div>' +
        '<small>' + note + '</small>' +
      '</div></li>';
  }

  function renderElig() {
    var score = val('inNeetScore'), pcb = val('inPcb'), age = val('inAge');
    var y = $('inNeetYear').value, r = MO.rules(y, cat());
    $('eligChecks').innerHTML =
      checkRow('NEET score', score, r.neet, '', 720) +
      checkRow('Class 12 PCB', pcb, r.pcb, '%', 100) +
      checkRow('Age', age, r.age, '', 25);
    all('.pl-check__fill', $('eligChecks')).forEach(function (b) { setVar(b, '--s', b.dataset.s); });
    all('.pl-check__min', $('eligChecks')).forEach(function (m) { setVar(m, '--l', m.dataset.l); });

    var vals = [score >= r.neet, pcb >= r.pcb, age >= r.age], filled = [score, pcb, age].filter(function (v) { return !isNaN(v); }).length;
    var passed = vals.filter(Boolean).length, done = filled === 3, eligible = done && passed === 3;
    var verdict = $('eligVerdict');
    verdict.className = 'pl-verdict' + (done ? (eligible ? ' is-ok' : ' is-short') : '');
    setVar($('eligRing'), '--off', (100 - passed / 3 * 100).toFixed(1));
    $('eligCount').textContent = passed + '/3';
    $('eligTitle').textContent = !done ? (filled ? 'Keep going…' : 'Your result') : eligible ? 'You’re eligible for MBBS abroad' : 'Not eligible yet';
    $('eligSub').textContent = !done ? (3 - filled) + ' detail' + (3 - filled === 1 ? '' : 's') + ' left · ' + r.label + ' · NEET ' + y
      : eligible ? 'You meet every rule for ' + r.label + ', NEET ' + y + '.' : (3 - passed) + ' of 3 rules not met yet.';

    var after = $('eligAfter');
    if (!done) { after.hidden = true; profile = null; updateCta(); return; }
    profile = 'NEET ' + score + ' (' + y + '), ' + r.label + ', PCB ' + pcb + '%, age ' + age;
    var msg = 'Hi Mathura Overseas, I checked my eligibility on your website: ' + profile + '. ' +
      (eligible ? 'I meet the criteria — please suggest suitable universities.' : 'I don’t meet every criterion yet — can a counsellor check my options?');
    var keep = { phone: $('eligPhone') ? $('eligPhone').value : '' };
    after.innerHTML =
      '<p class="pl-valid">' + MO.icon('clock') + '<span>Your NEET ' + y + ' score counts for admissions up to the <b>' + (+y + NEET_VALID_EXTRA_YEARS) + ' intake</b>.</span></p>' +
      (eligible
        ? '<div class="pl-next"><button type="button" data-tab="cost">' + MO.icon('wallet') + 'Plan the cost' + MO.icon('arrow-right') + '</button><button type="button" data-tab="compare">' + MO.icon('columns') + 'Compare' + MO.icon('arrow-right') + '</button></div>'
        : (!vals[0] ? '<p class="pl-tip">' + MO.icon('info') + '<span>Have a higher score from an earlier year? Scores from NEET ' + (+latest - NEET_VALID_EXTRA_YEARS) + ' onwards still count &mdash; change the year.</span></p>' : '')) +
      '<div class="pl-lead"><b>' + (eligible ? 'Get your free university shortlist' : 'A counsellor can explain your options &mdash; free') + '</b>' +
        '<a class="btn btn--primary btn--block" href="' + MO.wa(msg) + '" target="_blank" rel="noopener">' + MO.icon('whatsapp', true) + (eligible ? 'Get my shortlist on WhatsApp' : 'Ask on WhatsApp') + '</a>' +
        '<form class="pl-callback" id="eligLead" novalidate><label class="sr-only" for="eligPhone">Mobile number</label>' +
          '<div class="phone-field phone-field--sm"><span class="phone-cc" aria-hidden="true"><i class="phone-cc__flag"></i>+91</span><input type="tel" id="eligPhone" data-phone placeholder="98765 43210"><svg class="icon phone-field__ok" aria-hidden="true"><use href="#i-check"></use></svg></div>' +
          '<button type="submit" class="btn btn--outline btn--sm">Call me</button></form>' +
        '<p class="pl-callback__msg" id="eligMsg" role="status"></p></div>';
    MOFields.init(after);
    $('eligPhone').value = keep.phone;
    $('eligPhone').dispatchEvent(new Event('input'));
    after.hidden = false;
    all('[data-tab]', after).forEach(function (b) { b.addEventListener('click', function () { selectTab(b.dataset.tab, true); }); });
    $('eligLead').addEventListener('submit', function (ev) {
      ev.preventDefault();
      MO.submitLead($('eligPhone'), $('eligMsg'), { source: 'planner-eligibility', result: eligible ? 'eligible' : 'not-eligible', profile: profile, message: msg });
    });
    updateCta();
  }
  ['inNeetScore', 'inPcb', 'inAge', 'inNeetYear'].forEach(function (id) { $(id).addEventListener('input', renderElig); });
  all('input[name="category"]', form).forEach(function (r) { r.addEventListener('change', renderElig); });

  /* ================= 2. COST (starting figures) ================= */
  var ALL = MO.allDestinations(), allKeys = Object.keys(ALL);
  function options(selected, withNone) {
    return (withNone ? '<option value="">None</option>' : '') + allKeys.map(function (k) {
      return '<option value="' + k + '"' + (k === selected ? ' selected' : '') + '>' + ALL[k].label + '</option>';
    }).join('');
  }
  var costDest = $('costDest'), budget = $('costBudget'), costOut = $('costOut');
  var startCost = ALL[params.get('country')] ? params.get('country') : 'philippines';
  costDest.innerHTML = options(startCost);
  var SCALE = Math.ceil(Math.max.apply(null, allKeys.map(function (k) { return MO.total(ALL[k]); })) / 10) * 10;   // slider end, next ₹10L
  budget.max = SCALE;
  $('costBudgetMax').textContent = '₹' + SCALE + 'L+';
  if (params.get('budget')) {
    // the home page sends a TUITION budget; here the budget covers tuition + living, so start a little higher
    var b = parseInt(params.get('budget'), 10);
    if (!isNaN(b)) budget.value = Math.min(SCALE, Math.max(10, Math.round(b * 1.4)));
  }
  function renderCost() {
    var d = ALL[costDest.value], v = parseInt(budget.value, 10), max = parseInt(budget.max, 10);
    var t = MO.tuition(d), l = MO.livingTotal(d), tot = t + l, share = Math.round(t / tot * 100);
    $('costBudgetOut').textContent = '₹' + v + 'L' + (v >= max ? '+' : '');
    setVar(budget, '--fill', ((v - 10) / (max - 10) * 100).toFixed(1) + '%');
    var gap = Math.round(v - tot);
    var verdict = gap >= 0 ? ['is-ok', 'check', 'Your ₹' + v + 'L budget covers the starting cost. Ask which universities fit it.']
                           : ['is-short', 'info', 'Starts about ₹' + (-gap) + 'L above your ₹' + v + 'L budget. A counsellor can suggest options that fit.'];
    var msg = 'Hi Mathura Overseas, please send me the university-wise fee sheet for MBBS in ' + d.label + '. My total budget is about ₹' + v + 'L' + (profile ? ' (' + profile + ')' : '') + '.';
    costOut.innerHTML =
      '<div class="pl-total">' +
        '<span class="pl-label">Full course, starting from &middot; ' + (d.page ? '<a href="' + d.page + '">' + d.label + MO.icon('arrow-right') + '</a>' : d.label) + '</span>' +
        '<b>' + MO.aboutL(tot) + '</b>' +
        '<div class="pl-split" aria-hidden="true"><i data-w="' + share + '%"></i></div>' +
        '<div class="pl-split__key"><span><i class="pl-legend__t"></i>Tuition</span><span><i class="pl-legend__l"></i>Hostel &amp; meals</span></div>' +
      '</div>' +
      '<dl class="pl-rows">' +
        '<div><dt>' + MO.icon('cap') + 'Tuition <small>' + (d.course != null ? 'one course fee, from ' + MO.lakh(d.course) : 'from ' + MO.lakh(d.fee) + ' a year') + '</small></dt><dd>' + MO.aboutL(t) + '</dd></div>' +
        '<div><dt>' + MO.icon('home') + 'Hostel &amp; meals <small>' + d.length + '</small></dt><dd>' + MO.aboutL(l) + '</dd></div>' +
      '</dl>' +
      '<p class="pl-status ' + verdict[0] + '">' + MO.icon(verdict[1]) + '<span>' + verdict[2] + '</span></p>' +
      '<div class="pl-lock">' + MO.icon('file') + '<span><b>University-wise fees, seats and the exact year-by-year plan</b> are on our fee sheet for ' + d.label + '.</span></div>' +
      '<a class="btn btn--primary btn--block" href="' + MO.wa(msg) + '" target="_blank" rel="noopener">' + MO.icon('whatsapp', true) + 'Get the ' + d.label + ' fee sheet</a>' +
      '<p class="pl-note">Starting figures as of ' + FEES_AS_OF + ': the lowest fee among the universities we list. Flights, visa and insurance are extra.</p>';
    var split = costOut.querySelector('.pl-split i'); setVar(split, '--w', split.dataset.w);
  }
  costDest.addEventListener('change', renderCost);
  budget.addEventListener('input', renderCost);

  /* ================= 3. COMPARE (2 or 3 countries, starting figures, no "winner" badges) ================= */
  var table = $('cmpTable'), selA = $('cmpA'), selB = $('cmpB'), selC = $('cmpC');
  var start = (params.get('cmp') || 'philippines,uzbekistan').split(',').filter(function (k) { return ALL[k]; });
  selA.innerHTML = options(start[0] || 'philippines');
  selB.innerHTML = options(start[1] && start[1] !== start[0] ? start[1] : (start[0] === 'uzbekistan' ? 'philippines' : 'uzbekistan'));
  selC.innerHTML = options(start[2] || '', true);

  // [label, value]
  var ROWS = [
    ['Tuition', function (d) { return d.course != null ? MO.fromL(d.course) + '<small>one fee, full course</small>' : MO.fromL(d.fee) + '<small>a year</small>'; }],
    ['Full course', function (d) { return MO.aboutL(MO.total(d)) + '<small>tuition + hostel &amp; meals</small>'; }],
    ['Course length', function (d) { return d.length; }],
    ['Why students go', function (d) { return d.why; }],
    ['Fee sheet', function (d) {
      return '<a class="pl-cmp__ask" href="' + MO.wa('Hi Mathura Overseas, please send me the university-wise fee sheet for MBBS in ' + d.label + (profile ? ' (' + profile + ')' : '') + '.') + '" target="_blank" rel="noopener">' + MO.icon('whatsapp', true) + 'Get it</a>';
    }]
  ];
  function renderCompare() {
    var chosen = [selA.value, selB.value, selC.value].filter(function (k, i, arr) { return k && arr.indexOf(k) === i; });
    if (chosen.length < 2) {
      table.innerHTML = '<tbody><tr><td class="pl-cmp__empty">' + MO.icon('columns') + 'Pick two different countries.</td></tr></tbody>';
      table.classList.add('is-empty'); return;
    }
    table.classList.remove('is-empty');
    setVar(table, '--n', chosen.length);
    var D = chosen.map(function (k) { return ALL[k]; });
    var html = '<thead><tr><td></td>' + D.map(function (d) {
      return '<th scope="col">' + (d.page ? '<a href="' + d.page + '">' + d.label + MO.icon('arrow-right') + '</a>' : '<span>' + d.label + '</span>') + '</th>';
    }).join('') + '</tr></thead><tbody>';
    ROWS.forEach(function (row) {
      html += '<tr' + (row[0] === 'Why students go' ? ' class="pl-cmp__why"' : '') + '><th scope="row">' + row[0] + '</th>' + D.map(function (d) {
        return '<td>' + row[1](d) + '</td>';
      }).join('') + '</tr>';
    });
    table.innerHTML = html + '</tbody>';
    var names = D.map(function (d) { return d.label; });
    $('cmpAsk').href = MO.wa('Hi Mathura Overseas, I’m comparing ' + names.join(', ').replace(/, ([^,]*)$/, ' and $1') + (profile ? ' (' + profile + ')' : '') + '. Which would suit me?');
  }
  $('cmpAsOf').textContent = 'Starting figures as of ' + FEES_AS_OF + '. A counsellor confirms exact fees.';
  [selA, selB, selC].forEach(function (s) { s.addEventListener('change', renderCompare); });

  /* ================= NMC CHECKLIST ================= */
  var ticks = all('#nmcTicks input'), bar = $('nmcBar');
  function renderTicks() {
    var n = ticks.filter(function (t) { return t.checked; }).length;
    $('nmcCount').textContent = n + ' of ' + ticks.length;
    $('nmcText').textContent = n === ticks.length ? 'all confirmed — ask us to double-check before you pay' : 'conditions confirmed';
    setVar(bar, '--off', (100 - n / ticks.length * 100).toFixed(1));
    bar.parentNode.parentNode.classList.toggle('is-done', n === ticks.length);
  }
  ticks.forEach(function (t) { t.addEventListener('change', renderTicks); });

  /* ================= CLOSING CTA ================= */
  function updateCta() {
    $('ctaWa').href = MO.wa('Hi Mathura Overseas, please make me a university shortlist' + (profile ? ' — ' + profile : '') + '.');
  }
  $('ctaForm').addEventListener('submit', function (e) {
    e.preventDefault();
    MO.submitLead($('ctaPhone'), $('ctaMsg'), { source: 'planner-cta', profile: profile || '', message: 'Hi Mathura Overseas, please make me a university shortlist' + (profile ? ' (' + profile + ')' : '') + '.' });
  });

  renderElig(); renderCost(); renderCompare(); renderTicks(); updateCta();
});
