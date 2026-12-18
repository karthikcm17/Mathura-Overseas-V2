// pwa.js — turns the website into an installable app (no Play Store). Loaded on every page by _includes/scripts.html.
// You never need to edit this file.
//
// 1. Registers sw.js (the offline helper). Its address is worked out from THIS file's own
//    location (js/pwa.js → ../sw.js), so it is always the site root.
// 2. Adds the class "is-app" to <html> when the site is opened as the installed app (from Chrome / Edge on a
//    phone or computer, or the Home Screen on an iPhone), so CSS can show or hide things only inside the app.
// 3. Holds the page under the opening screen when the app is opened from its icon (_includes/app-welcome.html).
// 4. "Install the app": when Chrome or Edge says the site can be installed, it adds the class "can-install" to <html>
//    (that shows the menu tile and the footer button) and, on phones, shows the install banner.
//    Any button with  data-install  opens the browser's own install window. iPhones get a short "Share → Add to
//    Home Screen" banner instead, because Apple has no install button. Never shown to people already in the app.
//
// "Not now" is polite and gets quieter each time: hidden 3 days, then 7 days, then 30 days (window.MO.snooze).
(function () {
  var script = document.currentScript;
  var root = new URL('../', script.src);
  var html = document.documentElement;
  var DAY = 86400000;

  // ---- Small shared helpers (also used by js/analytics.js and js/push.js) ----
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var STEPS = [3, 7, 30];
  var MO = window.MO = {
    store: store,
    snoozed: function (name) {
      try { var s = JSON.parse(store.get('mo-snooze-' + name) || '{}'); return Date.now() < (s.until || 0); } catch (e) { return false; }
    },
    snooze: function (name) {
      var s; try { s = JSON.parse(store.get('mo-snooze-' + name) || '{}'); } catch (e) { s = {}; }
      var n = (s.n || 0) + 1;
      store.set('mo-snooze-' + name, JSON.stringify({ n: n, until: Date.now() + STEPS[Math.min(n, STEPS.length) - 1] * DAY }));
    },
    views: 0,
    prompting: false        // true while a card (install, analytics or alerts) is on screen: never two at once
  };
  MO.views = (parseInt(store.get('mo-views'), 10) || 0) + 1;
  store.set('mo-views', String(MO.views));
  // Visit statistics (js/analytics.js) — safe to call from here even before that file has loaded.
  function track(name, params) { if (typeof MO.track === 'function') MO.track(name, params); }

  // ---- 2. Inside the app? ----
  var standalone = false;
  try {
    standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    var inApp = new URLSearchParams(location.search).get('source') === 'app' || standalone;
    if (inApp) sessionStorage.setItem('mo-app', '1');
    if (inApp || sessionStorage.getItem('mo-app') === '1') html.classList.add('is-app');
  } catch (e) { /* private mode: sessionStorage may be blocked — harmless */ }

  // ---- 3. Opening screen (the class "app-launch" is set by a tiny script in _includes/head.html) ----
  // While it is set, the page waits invisibly under the opening screen. js/push.js calls MO.endLaunch()
  // the moment the student enters, and the page is simply there — nothing plays in between.
  var endLaunch;
  MO.launched = new Promise(function (resolve) { endLaunch = resolve; });
  MO.endLaunch = function () { html.classList.remove('app-launch'); endLaunch(); };
  if (!html.classList.contains('app-launch')) endLaunch();
  else document.addEventListener('DOMContentLoaded', function () { if (!document.getElementById('appWelcome')) MO.endLaunch(); });

  // ---- 4. "Install the app" ----
  var ua = navigator.userAgent;
  if (/Android/i.test(ua)) html.classList.add('is-android');
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var installed = html.classList.contains('is-app');
  MO.hasApp = Promise.resolve(installed);   // kept so older page scripts that ask "is the app installed?" still work
  var deferred = null;                      // the browser's install offer, kept until a button uses it
  var banner = document.getElementById('appBanner');
  var bannerShown = false;

  function bannerAllowed() {
    return banner && !bannerShown && !installed && MO.views >= 2 && !MO.snoozed('app-banner') && !MO.prompting &&
      window.matchMedia('(max-width: 1023.98px)').matches;
  }
  function showBanner(ios) {
    bannerShown = true;
    MO.prompting = true;   // claim this page so the analytics and alerts cards wait for another one
    if (ios) {             // iPhone / iPad: no install button exists, so explain the two taps instead
      banner.querySelector('[data-banner-title]').textContent = 'Add the app to your Home Screen';
      banner.querySelector('[data-banner-line]').textContent = 'Tap the Share button, then \u201CAdd to Home Screen\u201D';
      banner.querySelector('[data-install]').hidden = true;
    }
    setTimeout(function () {
      banner.hidden = false;
      requestAnimationFrame(function () { banner.classList.add('is-in'); });
      track('app_banner_shown', { platform: ios ? 'ios' : 'browser' });
    }, 1500);
  }
  function hideBanner(snooze) {
    if (!banner || banner.hidden) return;
    if (snooze) MO.snooze('app-banner');
    banner.classList.remove('is-in');
    setTimeout(function () { banner.hidden = true; MO.prompting = false; }, 300);
  }
  if (banner) banner.querySelector('.app-banner__close').addEventListener('click', function () { hideBanner(true); });

  // Chrome / Edge / Samsung Internet (Android and Windows): the browser says "this site can be installed".
  // We keep the offer and show our own buttons instead of the browser's small automatic bar.
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    html.classList.add('can-install');
    if (bannerAllowed()) showBanner(false);
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    installed = true;
    html.classList.remove('can-install');
    hideBanner(false);
    track('app_installed');
  });

  // Any button with data-install (banner, menu tile, footer). data-install="menu" names where it was tapped.
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-install]');
    if (!btn) return;
    e.preventDefault();
    if (!deferred) return;
    var where = btn.getAttribute('data-install') || 'button';
    var offer = deferred;
    deferred = null;                       // the browser lets each offer be used once
    html.classList.remove('can-install');
    track('app_install_click', { link_location: where });
    offer.prompt();
    offer.userChoice.then(function (choice) {
      var yes = choice && choice.outcome === 'accepted';
      track(yes ? 'app_install_accepted' : 'app_install_dismissed', { link_location: where });
      hideBanner(!yes);                    // "Cancel" counts as "not now"; the browser offers again on a later visit
    }).catch(function () {});
  });

  // iPhone / iPad (Safari, and Chrome on iPhone): the short how-to banner. It waits a moment so the analytics
  // card (js/analytics.js, loaded right after this file) gets the first turn on a first visit.
  if (isIOS && !installed && banner) {
    setTimeout(function () { if (bannerAllowed()) showBanner(true); }, 2500);
  }

  // ---- 1. Register the offline helper after the page has finished loading ----
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register(new URL('sw.js', root).href).catch(function () { /* site still works normally */ });
  });
})();
