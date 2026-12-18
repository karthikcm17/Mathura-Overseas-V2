# Mathura Overseas — Google Analytics, Search Console and Bing

This file stays in your repository but is not published (it is listed under `exclude:` in `_config.yml`).

**How it works in one line:** you paste one ID into `_config.yml`; the website asks each visitor once
("Help us improve this site?"), and Google Analytics loads **only** after they tap **Allow**. Your privacy policy
promised exactly this, so the policy page was updated in the same change.

---

## 1. Google Analytics 4 (5 minutes)

1. GA4 → **Admin** (bottom-left gear) → **Data streams** → click your website stream.
2. Copy the **Measurement ID** (it starts with `G-`).
3. Open `_config.yml` and paste it between the quotes:
   ```yaml
   google_analytics_id: "G-XXXXXXXXXX"
   ```
4. Commit and push. That's all the code needs.

**Why it does nothing on your PC:** while you preview with `jekyll serve`, analytics stays off on purpose,
so your own testing never shows up in the numbers. It switches on only on mathuraoverseas.com.

### Check it is working (after the push is live)
1. On your phone, open mathuraoverseas.com in a **private / incognito tab** (so it asks you fresh).
2. Tap **Allow** on the small card.
3. GA4 → **Reports → Realtime**. Within a minute you should see 1 user. Tap the WhatsApp tab on your phone —
   `whatsapp_click` appears in the Realtime "Event count" box.

### Settings to change once in GA4 (Admin)
| Where | Set to | Why |
|---|---|---|
| Data collection and modification → **Data retention** | **2 months** (the default) | Matches the privacy policy, section 6 |
| Data collection → **Google signals** | **Off** | No cross-device / advertising profiles (the site also switches it off) |
| Product links → **Search Console links** | Link your Search Console property | Search queries appear next to visits |
| Data streams → your stream → **Enhanced measurement** | Leave **On** | Adds scrolls, outbound clicks and PDF downloads for free |

### Mark your leads as "Key events" (what really matters)
GA4 → **Admin → Key events → New key event**, type each name exactly, **Save**:

| Event name | What it means |
|---|---|
| `generate_lead` | A form reached your Google Sheet (Apply, Planner, Call me back, fee sheet, Guide PDF) |
| `whatsapp_click` | Someone tapped any WhatsApp button or link |
| `phone_click` | Someone tapped your phone number |
| `app_installed` | Someone installed the website as an app |
| `push_enabled` | Someone turned on NEET / counselling alerts |

### Make the extra details readable (optional, 2 minutes)
The events carry small details. To see them in reports: **Admin → Custom definitions → Create custom dimension**,
scope **Event**, one for each:

| Dimension name | Event parameter | Shows |
|---|---|---|
| Link location | `link_location` | Where the tap happened: `bottom_nav`, `menu`, `hero`, `footer`, `page`… |
| Lead source | `lead_source` | Which form sent the lead, e.g. `university-page` |
| Interest | `interest` | Country the student picked on the form (if any) |
| App mode | `app_mode` | `installed_app` or `browser` |

### Everything the site counts automatically
| Event | Sent by |
|---|---|
| `page_view`, scrolls, outbound clicks, file downloads | Google Analytics itself |
| `whatsapp_click`, `phone_click`, `email_click`, `generate_lead`, `push_enabled` | `js/analytics.js` |
| `app_banner_shown`, `app_install_click`, `app_install_accepted`, `app_install_dismissed`, `app_installed` | `js/pwa.js` |
| `ask_opened`, `ask_question`, `ask_answer`, `ask_fallback` | `js/assistant.js` (Ask Mathura) |

No names, phone numbers, NEET scores or chat questions are ever sent to Google.

### Your UTM links still work
Add `?utm_source=instagram&utm_medium=bio&utm_campaign=neet2027` to links you post. GA4 shows them under
**Reports → Acquisition → Traffic acquisition** (choose "Session source / medium").

---

## 2. Google Search Console

- **Domain property verified by DNS** (recommended): nothing to add to the website.
- **URL-prefix property with the "HTML tag" method**: copy only the `content="…"` value into
  `google_site_verification:` in `_config.yml`, push, then click **Verify**.

Then: **Sitemaps → Add a new sitemap →** `sitemap.xml` → **Submit**.

---

## 3. Bing Webmaster Tools

- **Imported from Google Search Console**: already verified, nothing to add. Check the sitemap is listed under
  **Sitemaps**; if not, submit `https://mathuraoverseas.com/sitemap.xml`.
- **Verified with "HTML Meta Tag"**: copy only the `content="…"` value into `bing_site_verification:` in
  `_config.yml`, push, wait 2–3 minutes, then click **Verify** in Bing.
- **Verified with the XML file (BingSiteAuth.xml)**: put that file in the main folder of the repository (next to
  `index.html`) and push. Nothing goes in `_config.yml`.

**IndexNow is already automatic:** every push tells Bing (and so ChatGPT search and Copilot) which pages changed
(`.github/workflows/indexnow.yml`). The `6535e9e2….txt` file in the main folder is its key — never delete or rename it.

---

## 4. Sitemap dates

`sitemap.xml` now gives Google a "last changed" date for every blog post, and for any other page that has an
`updated:` line in its top block. When you change a page's fees, rules or dates, add (or change) one line:
```yaml
updated: 2026-12-18
```
Google ignores a sitemap whose dates are guessed, so pages without the line simply get no date — that is fine.
