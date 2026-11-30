# Blog — how to publish a post

Not published on the website (listed under `exclude` in `_config.yml`).

## How it is organised

- **One Markdown file per article**, in a folder per year and month:
  ```
  _posts/
    2026/
      12/
        2026-12-02-mbbs-in-georgia-fees.md
        2026-12-09-nmc-rules-explained.md
  ```
- The design is in ONE file, `_layouts/post.html`. A post file holds only its top block and its text.
  Changing the layout changes every post at once, so a post never needs maintenance after it is published.
- Everything else updates itself when you publish: `blog.html`, the 3 newest on the home page, the Blog card
  in the phone menu, the sitemap (so Google and Ask Mathura find it), and the "From our blog" links on the
  matching country / university page.

## Publish a post

1. Copy `_drafts/post-template.md` into `_posts/YYYY/MM/` (create the month folder if it is new).
2. Rename it `YYYY-MM-DD-keywords.md` using **today's date**:
   `2026-12-02-mbbs-in-georgia-fees.md` → `mathuraoverseas.com/mbbs-in-georgia-fees.html`
   - Lowercase words with hyphens: what a student would search for.
   - Never a name that already exists as a page (e.g. never `mbbs-in-georgia.md`).
3. Fill in the top block: `title`, `description`, `category`, `image`, `image_alt`, and, if the post is about one,
   `country:` and/or `university:`.
4. Add the photo (ideas for every post: `BLOG_IMAGE_IDEAS.md`): `assets/images/blog/YYYY/<same-name-as-post>.jpg`, **1200 × 630 px JPG, under 150 KB**.
   One photo per post. Landmarks or scenery, never people. The same photo is the WhatsApp preview and the push picture.
5. Write the article under the second `---`.
6. Preview on your computer: `jekyll serve`, then open `http://localhost:4000/blog.html`.
7. Commit and push when you are happy.
8. Send the push alert yourself (below).

## Send the push alert (manual)

On `/admin`:
1. **Type:** Announcement.
2. **Title / Message:** the post title and a one-line summary.
3. **Opens this page:** "Another page…" → `/mbbs-in-georgia-fees.html`
4. **Picture:** `/assets/images/blog/2026/mbbs-in-georgia-fees.jpg`
5. Send, after the post is live (open the address once to check).

## Linking a post to a country or university page

| In the post's top block | Effect |
|---|---|
| `country: georgia` | The post shows a "MBBS in Georgia" link at the end, and the Georgia page lists the post under "From our blog". |
| `university: "UV Gullas College of Medicine"` | Same, with the UV Gullas page. |

- `country` uses the `slug` from `_data/countries.yml` (philippines, timor-leste, uzbekistan, russia, georgia,
  kyrgyzstan, vietnam, nepal, bangladesh, mauritius, caribbean, kazakhstan).
- `university` must match `name:` in `_data/universities.yml` exactly. The link to the university page appears
  only when that university has a `page:` there.
- Country and university pages show the 3 newest matching posts, and nothing at all until one exists.

## Categories

Pick ONE and always spell it the same way:
`Country guides` · `Fees & budget` · `NEET & admissions` · `NMC rules` · `Student life`

## Writing in Markdown

| You type | You get |
|---|---|
| `## Heading` | A section heading |
| `### Smaller heading` | A sub-heading |
| `**bold**` | **bold** |
| `[MBBS in Georgia](mbbs-in-georgia.html)` | A link to our own page (no `/` at the start) |
| `- item` / `1. item` | Bullet / numbered list |

Tables: one line per row, `|` between columns, a `|---|---|` line under the header row.

Highlighted box:
```
> **Counsellor's tip:** shown in a soft blue box.
{: .note}

> **Check first:** shown with an orange edge.
{: .warn}
```

## Dates

Use **today's date** in the file name. GitHub Pages hides posts dated in the future until the next publish after
that date. To show that facts were revised, add `updated: 2027-01-10` instead of renaming (renaming changes the address).

## Content rules (same as the rest of the site)

- Every fact has a source. Anything that changes yearly gets "as of Month Year".
- Never state the number of countries or colleges.
- Fees: "from ₹X" or averages only; the full fee sheet stays on WhatsApp.
