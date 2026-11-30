// blog.js — blog.html only. Shows the first 12 articles; "Show more articles" reveals the next 12.
// (All articles are already in the page for Google; this only keeps the list short on phones.)
(function () {
  'use strict';
  var btn = document.getElementById('blogMore');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var rest = document.querySelectorAll('#blogList .is-more[hidden]');
    for (var i = 0; i < rest.length && i < 12; i++) rest[i].hidden = false;
    if (rest.length <= 12) btn.parentNode.hidden = true;
  });
})();
