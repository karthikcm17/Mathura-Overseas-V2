# Being found on Google and AI assistants (ChatGPT, Gemini, Claude, Perplexity)

When someone asks an AI "best MBBS abroad consultancy in Trichy", it mostly repeats what OTHER sites say about
us (Google reviews, listings, directories, news), checked against our website. The website side is done
(see "Already done" at the bottom). This guide is the outside work: listings, reviews and mentions.

---

## 1. Copy these details EXACTLY, everywhere

AI tools trust a business more when the name, address and phone are identical on every site.
Copy-paste from here; never retype.

```
Name:      Mathura Overseas
Category:  Educational consultant  (Google: "Educational consultant"; also add "Study abroad consultant" if offered)
Address:   Thottiyam, Trichy, Tamil Nadu 621215
Phone:     +91 93608 59919
WhatsApp:  +91 93608 59919
Email:     mathuraoverseas@gmail.com
Website:   https://mathuraoverseas.com
Founded:   2014
Founder:   Karthikeyan
Short description (use as is):
  Mathura Overseas is an MBBS abroad consultancy in Thottiyam, Trichy, Tamil Nadu, guiding Indian students
  since 2014. Free counselling, NMC-compliant universities, written fees, visa and travel support.
```

The same details live in `_data/business.yml` (the website reads them from there). If anything changes,
change it there AND on every listing below on the same day.

---

## 2. Listings — in this order

| # | Where | Why it matters |
|---|-------|----------------|
| 1 | **Google Business Profile** (business.google.com) | Gemini and Google AI Overviews read it first. Fill EVERY field, add 10+ photos (office, team, events — no student faces without consent), opening hours, services. |
| 2 | **Bing Places** (bingplaces.com) | ChatGPT search uses Bing. You can import straight from Google Business Profile. |
| 3 | **Bing Webmaster Tools** (bing.com/webmasters) | Add the website (import from Google Search Console = 2 clicks). Lets Bing read every page. |
| 4 | **Apple Business Connect** (businessconnect.apple.com) | iPhone Maps and Siri. |
| 5 | **Justdial** | India's biggest directory; AI tools read it. |
| 6 | **Sulekha** | Indian services directory. |
| 7 | **Facebook page** | Add the same address, phone and website in "About". |
| 8 | **Instagram / YouTube** | Same name; put the website link and "Thottiyam, Trichy" in the bio. |
| 9 | **LinkedIn company page** | Founded 2014, founder, website. |
| 10 | **Shiksha / CollegeDunia** (counsellor or partner listings, if available) | Education-specific sites AI tools trust. |

After creating Google Business Profile: paste its link into `google_business_url:` in `_data/business.yml`.
A "Google reviews" link then appears in the site footer, and search engines connect the profile to the site.

**Doing many listings at once:** bulk tools (Yext, Synup, Semrush Listing Management, BrightLocal) are built
mainly for US/UK directories; for one office in India the 10 above done by hand (about 2 hours) is better.
Justdial's paid plan can also manage the Google Business Profile from the same dashboard.

---

## 3. Reviews — the strongest signal

- Ask EVERY placed student and parent for a Google review, a week after they reach campus.
- Make it easy: send the review link on WhatsApp (Google Business Profile → "Ask for reviews" gives the link).
- Ask them to mention, in their own words: the country/university, Trichy, and what you helped with.
- Reply to every review within a week (thank them; answer complaints calmly).
- Steady beats bursts: a few every month is better than 30 in one week.
- **Never** buy reviews, write them yourself, or offer gifts for reviews — Google removes them and can
  suspend the profile, and AI tools stop trusting the business.

---

## 4. Mentions on other sites

- **Local news:** The Hindu / Times of India / Dinamalar Trichy editions — e.g. "Thottiyam students leave for
  MBBS in the Philippines", a free NEET guidance session, a parents' meet.
- **Partner universities:** ask each to list Mathura Overseas as their representative on their website.
- **YouTube:** short student testimonial videos (with consent), titled like
  "MBBS in Uzbekistan — student from Trichy | Mathura Overseas".
- **Quora / Reddit:** answer real questions about MBBS abroad honestly, signed "Karthikeyan, Mathura Overseas".
  Help first; link the relevant page only when it actually answers the question.

---

## 5. Check every month (10 minutes)

Ask ChatGPT, Gemini, Claude and Perplexity these, and note whether Mathura Overseas appears:

1. Best MBBS abroad consultancy in Trichy
2. MBBS abroad consultants in Tamil Nadu
3. Trusted MBBS abroad agent near Thottiyam
4. Who can help me with MBBS in the Philippines from Tamil Nadu?
5. MBBS in Uzbekistan consultant in Trichy
6. Is Mathura Overseas good for MBBS abroad?
7. Mathura Overseas Trichy reviews

Expect weeks for listings to show, and a few months of steady reviews and mentions before AI answers change.

---

## Already done on the website

- Business details for search engines and AI on the home, About and Apply pages (`_includes/org-schema.html`):
  address with pincode, founder, founding year, areas served, parent company, social profiles.
- About page "Quick facts" (also given to search engines as questions and answers).
- "Trichy" and the full address in the footer of every page; "Since 2014" everywhere.
- `robots.txt` explicitly allows the AI search crawlers (ChatGPT, Claude, Perplexity, Gemini, Bing, Apple).
- **IndexNow:** every push to GitHub automatically tells Bing (and so ChatGPT search) which pages are new or
  changed (`.github/workflows/indexnow.yml`). The `6535e9e2….txt` file in the root folder is its key —
  do not delete or rename it.
- Short Google titles and descriptions on every page (`seo_title` / `seo_description` for long blog posts).
