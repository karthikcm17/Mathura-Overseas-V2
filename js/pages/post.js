// post.js — the Share button (under the title) and the share card (end of every blog post, _layouts/post.html).
// WhatsApp and Facebook are plain links (they work without this script). This script adds:
//   • Share button: phones open the phone's own share sheet; computers scroll to the share card.
//   • Copy link: copies the article address.
//   • Instagram: Instagram cannot receive a website link. So it copies the link, and on phones opens the share
//     sheet with the post's share picture (choose Instagram → Story, then add the link with the link sticker).
(function () {
  'use strict';
  var card = document.getElementById('share');
  if (!card) return;
  var url = card.getAttribute('data-url'), title = card.getAttribute('data-title'), image = card.getAttribute('data-image');
  var note = document.getElementById('shareNote'), noteTimer;

  function say(text) {
    clearTimeout(noteTimer); note.textContent = text; note.hidden = false;
    noteTimer = setTimeout(function () { note.hidden = true; }, 6000);
  }
  function copy() {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(url);
    return new Promise(function (ok, fail) {   // older browsers
      var t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.className = 'sr-only';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? ok() : fail(); } catch (e) { fail(e); }
      document.body.removeChild(t);
    });
  }

  // Share button under the title
  var open = document.querySelector('[data-share-open]');
  if (open) open.addEventListener('click', function () {
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var first = card.querySelector('.share__btn'); if (first) first.focus({ preventScroll: true });
  });

  // Copy link
  var copyBtn = card.querySelector('[data-share-copy]'), copyLabel = card.querySelector('[data-share-copy-label]');
  copyBtn.addEventListener('click', function () {
    copy().then(function () {
      copyLabel.textContent = 'Link copied'; copyBtn.classList.add('is-done');
      setTimeout(function () { copyLabel.textContent = 'Copy link'; copyBtn.classList.remove('is-done'); }, 2200);
    }, function () { say('Could not copy. Press and hold the address bar to copy the link.'); });
  });

  // Instagram
  card.querySelector('[data-share-ig]').addEventListener('click', function () {
    copy().catch(function () {});
    var touch = window.matchMedia('(pointer: coarse)').matches;
    if (!touch || !navigator.canShare || !window.fetch) { say('Link copied. Paste it in your Instagram Story, bio or a message.'); return; }
    fetch(image).then(function (r) { return r.blob(); }).then(function (b) {
      var file = new File([b], 'mathura-overseas.jpg', { type: b.type || 'image/jpeg' });
      if (!navigator.canShare({ files: [file] })) throw new Error('no file share');
      say('Link copied. Choose Instagram, then add the link with the link sticker.');
      return navigator.share({ files: [file], title: '' });   // an empty title lets Instagram offer Story as well as Reel
    }).catch(function (e) {
      if (!e || e.name !== 'AbortError') say('Link copied. Paste it in your Instagram Story, bio or a message.');
    });
  });
})();
