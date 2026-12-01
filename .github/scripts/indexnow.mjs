// indexnow.mjs — tells Bing (which ChatGPT search relies on), Yandex and other IndexNow engines which pages
// changed in this push, so they re-read them within hours instead of weeks. Run by .github/workflows/indexnow.yml.
// Nothing to set up: the key is the <32 letters>.txt file in the site's root folder (do not delete or rename it).
//
// Which pages are sent:
//   _posts/2026/12/2026-12-05-my-post.md   → https://mathuraoverseas.com/my-post.html  (+ blog.html)
//   mbbs-in-georgia.html (any page in the root) → that page
//   assets/data/latest-updates.json        → neet-2026-updates.html and the home page
// Template-only changes (_layouts, _includes, css) send nothing: those pages are re-read on Bing's normal visits.
import { execSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const SITE = 'https://mathuraoverseas.com';
const HOST = 'mathuraoverseas.com';
const SKIP = new Set(['404.html', 'offline.html', 'PAGE_TEMPLATE.html', 'blog-covers.html']);

const keyFile = readdirSync('.').find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) { console.log('No IndexNow key file in the root folder; nothing to do.'); process.exit(0); }
const key = keyFile.replace('.txt', '');

// Files changed in this push (BEFORE is the commit before the push; a brand-new branch has none)
const before = process.env.BEFORE && !/^0+$/.test(process.env.BEFORE) ? process.env.BEFORE : 'HEAD~1';
let changed = [];
try { changed = execSync(`git diff --name-only --diff-filter=AM ${before} HEAD`).toString().trim().split('\n').filter(Boolean); }
catch { console.log('Could not read the changed files; nothing to do.'); process.exit(0); }

const urls = new Set();
for (const f of changed) {
  const post = f.match(/^_posts\/.*\/\d{4}-\d{2}-\d{2}-(.+)\.md$/);
  if (post) { urls.add(`${SITE}/${post[1]}.html`); urls.add(`${SITE}/blog.html`); continue; }
  if (/^[^/_][^/]*\.html$/.test(f) && !SKIP.has(f)) { urls.add(f === 'index.html' ? `${SITE}/` : `${SITE}/${f}`); continue; }
  if (f === 'assets/data/latest-updates.json') { urls.add(`${SITE}/neet-2026-updates.html`); urls.add(`${SITE}/`); }
}
const urlList = [...urls];
if (!urlList.length) { console.log('No page changes to report.'); process.exit(0); }
if (process.env.DRY_RUN) { console.log('Would send:\n  ' + urlList.join('\n  ')); process.exit(0); }   // test: DRY_RUN=1 BEFORE=<commit> node .github/scripts/indexnow.mjs

// Wait until GitHub Pages has published this push (the first changed page answers), up to about 15 minutes
const probe = urlList[0];
for (let i = 0; i < 30; i++) {
  try { const r = await fetch(probe, { method: 'HEAD', cache: 'no-store' }); if (r.ok) break; } catch {}
  await new Promise((r) => setTimeout(r, 30000));
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `${SITE}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} page(s):\n  ${urlList.join('\n  ')}`);
// 200/202 = accepted. 403 = key file not reachable yet (it is fine; next push retries). 422 = a URL is not on this site.
