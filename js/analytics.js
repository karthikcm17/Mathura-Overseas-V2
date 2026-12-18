// analytics.js — Google Analytics 4, switched on ONLY after a visitor taps "Allow". Loaded on every page by
// _includes/scripts.html, right after js/pwa.js. You never need to edit this file.
//
// THE SWITCH: google_analytics_id in _config.yml (steps: ANALYTICS_SETUP.md). With it empty — or while you preview
// with "jekyll serve" — this file does nothing at all.
//
// HOW IT ASKS: the small card in _includes/analytics-consent.html, on the first page a visitor reads.
//   · Allow      → Google Analytics loads (after the page has finished loading, so it never slows the first paint).
//   · No thanks  → nothing loads, ever, until they change their mind on the privacy page.
//   · Ignored    → asked again on the next pages; after 3 unanswered pages it rests for 3 days (then 7, then 30).
//   · Browsers that send "Global Privacy Control" are treated as "No thanks" without asking.
// What the visitor chose is kept in this browser only (localStorage "mo-analytics").
//
// WHAT IT COUNTS AUTOMATICALLY (no other file needs changing):
//   whatsapp_click · phone_click · email_click   — any WhatsApp / tel: / mailto: link, with WHERE it was tapped
//   generate_lead      — every form that reaches your Google Sheet (Apply, Planner, Call me back, fee sheet, guide PDF)
//   push_enabled       — a visitor allowed NEET / counselling alerts
//   app_install_*, app_installed — from js/pwa.js · ask_opened, ask_question … — from js/assistant.js
// Every event also says whether it happened in the installed app or the browser (app_mode).
// NO names, phone numbers or messages are ever sent to Google — only what happened and where.
//
// For any other script: window.MOTrack('event_name', { any_detail: 'value' })
// (a name of its own on purpose: js/tools.js also uses the name "MO" for its helpers and replaces window.MO on the pages
//  that load it, so window.MO.track would go missing there. window.MOTrack never does.)
(function () {
  var MO = window.MO || (window.MO = {});
  var store = MO.store || {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var html = document.documentElement;
  var meta = document.querySelector('meta[name="mo-ga"]');
  var ID = meta ? String(meta.content || '').trim() : '';
  var KEY = 'mo-analytics';               // "yes" | "no"
  var started = false, queue = [];

  // Called by every other script. Before the visitor answers, events wait here; after "No thanks" they are dropped.
  MO.track = function (name, params) {
    if (!ID || !name) return;
    params = params || {};
    if (started) { window.gtag('event', name, params); return; }
    if (choice() !== 'no' && queue.length < 30) queue.push([name, params]);
  };
  window.MOTrack = MO.track;
  if (!ID) return;

  function choice() { return store.get(KEY); }
  function idle(fn) { if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 3000 }); else setTimeout(fn, 1); }

  // ---- Start Google Analytics (only after "Allow") ----
  function start() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    var gtag = window.gtag;
    // No advertising of any kind: ad storage, ad personalisation and Google signals stay off.
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      app_mode: html.classList.contains('is-app') ? 'installed_app' : 'browser'
    });
    queue.forEach(function (e) { gtag('event', e[0], e[1]); });
    queue = [];
    var load = function () {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
      document.head.appendChild(s);
    };
    if (document.readyState === 'complete') idle(load);
    else window.addEventListener('load', function () { idle(load); });
  }

  // ---- The card ----
  var card = document.getElementById('gaConsent');
  var gpc = navigator.globalPrivacyControl === true;
  if (gpc && !choice()) store.set(KEY, 'no');

  if (choice() === 'yes') start();
  else if (!choice() && card && !(MO.snoozed && MO.snoozed('analytics'))) ask();

  function ask() {
    MO.prompting = true;                    // the install banner and the alerts card wait for another page
    var asked = (parseInt(store.get('mo-ga-asked'), 10) || 0) + 1;
    store.set('mo-ga-asked', String(asked));
    var close = function () {
      card.classList.remove('is-in');
      setTimeout(function () { card.hidden = true; }, 300);   // MO.prompting stays on: one card per page is enough
    };
    card.querySelector('[data-ga-yes]').addEventListener('click', function () {
      store.set(KEY, 'yes'); start(); close();
    });
    card.querySelector('[data-ga-no]').addEventListener('click', function () {
      store.set(KEY, 'no'); queue = []; close();
    });
    if (asked >= 3 && MO.snooze) { MO.snooze('analytics'); store.set('mo-ga-asked', '0'); }   // ignored 3 times: rest a while
    var show = function () {
      // never on top of the app's opening screen: wait until it has gone
      if (document.body.classList.contains('has-welcome') || html.classList.contains('app-launch')) { setTimeout(show, 1000); return; }
      card.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('is-in'); }); });
    };
    (MO.launched || Promise.resolve()).then(function () { setTimeout(show, 1200); });
  }

  // ---- Privacy page: "Change my choice" button + a line saying what is chosen now ----
  document.querySelectorAll('[data-ga-status]').forEach(function (el) {
    el.textContent = choice() === 'yes' ? 'You have allowed visit statistics in this browser.'
      : choice() === 'no' ? 'You have said no to visit statistics in this browser.'
      : 'You have not been asked yet in this browser.';
  });
  document.querySelectorAll('[data-ga-reset]').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      store.set(KEY, ''); store.set('mo-ga-asked', '0');
      store.set('mo-snooze-analytics', '');
      // remove Google Analytics' own cookies (_ga, _ga_XXXX) from this site
      document.cookie.split(';').forEach(function (c) {
        var name = c.split('=')[0].trim();
        if (name.indexOf('_ga') !== 0) return;
        var host = location.hostname.replace(/^www\./, '');
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      });
      location.reload();
    });
  });

  // ---- Automatic events ----
  function where(el) {
    if (el.closest('.bottom-nav')) return 'bottom_nav';
    if (el.closest('.site-nav')) return 'menu';
    if (el.closest('.app-header')) return 'header';
    if (el.closest('.site-footer')) return 'footer';
    if (el.closest('.whatsapp-float')) return 'floating_button';
    if (el.closest('.ask, #askPanel')) return 'ask_mathura';
    if (el.closest('.hero, .uni-hero, [class*="-hero"]')) return 'hero';
    if (el.closest('.cta, .uni-lead, .uni-ask')) return 'call_to_action';
    return 'page';
  }
  // Links: capture phase, so it is counted even when a page script handles the click itself.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) MO.track('whatsapp_click', { link_location: where(a) });
    else if (/^tel:/i.test(href)) MO.track('phone_click', { link_location: where(a) });
    else if (/^mailto:/i.test(href)) MO.track('email_click', { link_location: where(a) });
  }, true);

  // Leads: every form posts to LEAD_ENDPOINT (js/tools.js) with fetch(). Watching that ONE address counts every
  // form on the site without changing any page script. Only the form's name ("source") is sent — never the details.
  // A lead that was saved on the phone while offline and re-sent later is counted once, not twice.
  if (typeof window.fetch === 'function') {
    var nativeFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var ep = typeof window.LEAD_ENDPOINT === 'string' ? window.LEAD_ENDPOINT : '';
        if (ep && url === ep && init && String(init.method || '').toUpperCase() === 'POST') leadSent(init.body);
      } catch (err) { /* never block the form */ }
      return nativeFetch.apply(this, arguments);
    };
  }
  function leadSent(body) {
    var text = typeof body === 'string' ? body : '';
    var h = 0;
    for (var i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
    var seen = (store.get('mo-leads-seen') || '').split(',');
    if (text && seen.indexOf(String(h)) > -1) return;           // the same lead re-sent after being offline
    store.set('mo-leads-seen', seen.concat(String(h)).slice(-20).join(','));
    var d = {};
    try { d = JSON.parse(text) || {}; } catch (e) {}
    MO.track('generate_lead', {
      lead_source: String(d.source || d.form || 'form').slice(0, 40),
      interest: String(d.interest || d.country || '').slice(0, 40)
    });
  }

  // Alerts: the moment a visitor allows notifications (from any card, the bell or the app's welcome screen).
  if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: 'notifications' }).then(function (status) {
      status.onchange = function () { if (status.state === 'granted') MO.track('push_enabled'); };
    }).catch(function () {});
  }
})();
