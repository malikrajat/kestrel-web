# Kestrel — the website

The product site for **Kestrel**, a swift, native file manager for Windows 11 and Linux.

- **Site:** https://kestrel.rajatmalik.dev/
- **Source:** https://github.com/malikrajat/kestrel
- **App repository (read-only from here):** `D:\project\kestrel`

This repository contains the website only. It reads the application, captures its production UI and
describes it; it never modifies the app. All product facts, performance figures and limits come from
the Kestrel application's docs, source and audits (December 2026), refreshed on 22 December 2026
against the current app pass (New-menu templates without Office, sort/column-header menus, Item Info
and live counts, expanded shortcuts, and the read-only Volume Hub with disk-image inspection). The
site deliberately carries no product version number; the download URL is a stable, unversioned
filename so a new build does not leave version strings scattered across the copy, metadata and social
card.

---

## Quick start

```bash
npm install
npm run dev        # local dev server at http://127.0.0.1:5173
npm run build      # typecheck + production build -> dist/
npm run preview    # serve dist/ at http://127.0.0.1:4174
npm run audit      # 394 assertions against the built site in Chromium (needs build first)
npm run llms       # regenerate public/llms-full.txt and every per-page index.md mirror (needs build + preview)
npm run icons      # regenerate PWA/touch icons from public/favicon.svg (Chromium)
npm run shots      # regenerate 720px WebP variants of the nine home screenshots (Chromium)
npm run indexnow   # submit public/sitemap.xml URLs to IndexNow after deploying (-- --dry-run supported)
```

`audit` and `llms` start `vite preview` themselves if nothing is listening on port 4174. Chromium must
be available once: `npx playwright install chromium`.

The contact form's Web3Forms access key lives in `.env` (`VITE_WEB3FORMS_ACCESS_KEY`). A Web3Forms
access key only routes mail to its owner's inbox and is public by design; `.env.example` documents how
to override it in `.env.local` or CI. Without a key the contact form falls back to the visitor's
`mailto:` app.

---

## What is on the page

| Section | `id` | What it does |
| --- | --- | --- |
| Hero | `top` | Privacy-first positioning — "Completely private. Completely offline. On your machine." — with highlighted keywords, no account/credit card/tracking/remote logging, the on-machine promise, two CTAs, a real capture framed in a dashed "your machine" boundary with privacy chips, live water background with click ripples and a floating "Click the water" hint |
| Seven views | `views` | Interactive tabs with real current captures (Icons, Tiles, List, Details, Columns, Gallery) and a Content row schematic; Details column header menus and Columns Item Info/counts called out |
| Finder flow | `flow` | Quick Look with docked Preview/Details panes, columns, tabs, tags/Smart Folders/Stacks, spring-loading, dual pane, undo |
| Power | `power` | An interactive Job Center illustration, conflicts, undo stack, archives, batch rename, command palette, power tools (including Copy Path As and Copy Folder Structure), plus a "Fresh in Kestrel" grid: New-menu templates without Office, sort/column-header menus, Item Info/counts, and read-only Volume Hub discovery + disk-image inspection |
| Speed | `speed` | Animated counters from the December 2026 reference audit, a measured footprint panel (installer size, app-process memory, full seven-process WebView2 total, cache caps, idle CPU), and a transparent methodology panel |
| Privacy & search | `privacy` | Four privacy pillars (0 telemetry/no tracking/no remote logging, 0 accounts/no credit card, 0 cloud, 100% on your machine), a working query-token demo over six sample files, four privacy cards and a link to the full privacy notice |
| Nearby Transfer | `nearby` | Labelled illustration of LAN pairing + TLS transfer, with honest limits |
| Platform | `platform` | Windows and Linux integration, expanded keyboard shortcuts with preset preview, read-only Volumes on this PC note, extensibility, accessibility, recovery |
| Compare | `compare` | File Explorer vs Finder vs Kestrel table (13 moment rows, including unmounted drives, measured footprint and price/no card), with a sticky first column on narrow screens |
| About | `about` | The maker, Rajat Malik |
| Download | `download` | Direct Windows installer, SHA-256 copy button, Linux/source routes, no-card/no-account/no-tracking copy and straight-talk caveats |
| FAQ | `faq` | Thirteen native `<details>` questions matching the FAQPage structured data |

Static documents live in `public/` as self-contained HTML sharing `public/legal/legal.css` and
`public/legal/legal.js`:

- `/press/` — press & media kit: quick facts, short/medium/long boilerplate with copy buttons,
  honest caveats, logo/social-card downloads, all 13 real captures with full-size download links,
  plain share links and press contact.
- `/guides/` — guides hub plus four practical guides:
  - `/guides/private-file-manager-windows/` — a seven-question privacy checklist and how to test
    a file manager offline, with Kestrel's answers and limits.
  - `/guides/finder-style-file-manager-windows/` — Finder-style Columns, Quick Look, tags, Stacks
    and Smart Folders on Windows 11, plus where File Explorer still fits.
  - `/guides/transfer-files-windows-linux-without-cloud/` — USB, SMB, SFTP, Syncthing or Kestrel
    Nearby Transfer, with step-by-step LAN pairing and troubleshooting.
  - `/guides/copy-folder-structure-to-markdown/` — copying path variants and a bounded folder
    tree for docs, issue reports and AI prompts.
- `/privacy/` — combined website + app privacy notice, including local-only diagnostic logs,
  read-only elevated volume scanning and the contact form's two services; explicitly no account,
  no credit card, no tracking and no remote logging
- `/terms/` — MIT licence note, download status, site terms and press-asset permission
- `/about/` — colophon: how the site, the water effect and the contact form are built
- `/404.html` — branded not-found page with `noindex`

The home page also ends with a privacy-friendly **share strip** (native share when the browser
supports it, copy-link, and plain compose links for X, Reddit, Hacker News, LinkedIn and email —
no scripts or trackers) and the download card spells out the three steps: download, verify in
PowerShell, install (including the SmartScreen "More info → Run anyway" path for the unsigned
release candidate).

The **contact page** is a second Vite HTML entry (`contact/index.html`) so its script can be bundled
and typechecked:

- `/contact/` — "Talk to the person who built it": validated form (name, email, optional phone,
  message), hCaptcha spam check, Web3Forms delivery, direct email card, "What happens next" card and
  the other routes (GitHub issues, private security policy, developer links).
- With JavaScript off the form posts to `mailto:contact@rajatmalik.dev` with the browser's own
  validation. With JS and a configured key, it posts `FormData` to Web3Forms and requires
  `success === true`; a captcha failure becomes "tick the box and send again, or email ...".
- Validation and delivery feedback is shown in a themed, accessible corner toast (personalised on
  success, with a dismiss button, pause on hover/focus, Escape to close and an auto-dismiss timer)
  instead of an inline status line that shifts the form.
- The hCaptcha script is loaded only on `/contact/`, inserted explicitly, themed to match the page and
  remounted when the visitor flips the theme. A blocked or failed widget does not disable the form:
  the endpoint's refusal is translated into an actionable sentence with the direct email.
- A hidden checkbox honeypot answers "success" to bots without sending a request and cannot be
  tripped by browser autofill.

---

## The interactive water background

`src/water.ts` is a dependency-free WebGL renderer: one full-screen triangle and one fragment shader.

- **Discoverability:** until the first interaction, a floating glass hint over the open water on
  desktop says **Click the water — Make ripples anywhere on the page**, with animated rings and a
  clicking pointer. The inline hero button ("Click the water. Make a ripple anywhere — or press this
  button.") stays as a keyboard and mobile affordance. The floating hint fades out on the first press
  (`html.ripple-known`); it is hidden on mobile, under reduced motion, with water off, and without
  WebGL so it never promises a ripple that cannot happen.
- **Ambient swell:** analytic sum of directional sines, a slow domain warp, drifting caustic
  filaments and two broad glows taken from the Kestrel icon — folder blue and eye gold.
- **Click ripples:** every primary pointer press adds a drop. Each drop is a wave packet (a dominant
  front ring plus a trailing capillary packet and a soft leading swell) whose analytic height
  gradient feeds the surface normal. The normal refracts the scene beneath with slight chromatic
  dispersion and drives specular glints from the cool and warm lights. No two clicks are identical.
- **Themes:** the shader cross-fades between a deep navy night pool and a lit shallow-lagoon palette
  when the site theme changes.
- **Restraint:** a header button turns the surface off (saved in `localStorage` as
  `kestrel-water`). Under `prefers-reduced-motion: reduce` the shader draws one still frame, ambient
  motion is frozen, clicks do not create ripples and the hint is hidden. Without WebGL the canvas
  stays hidden and the CSS gradient in `.water-fallback` takes over.
- **Performance:** internal resolution is capped at 2 megapixels and DPR 1.6. The loop stops when the
  tab is hidden or water is off; reduced motion draws a single frame and stops.

---

## Reach, media and AI readability

- **One social card, optimised.** `public/og-image.jpg` is a 1200×630 JPEG (~128 KB, down from a
  503 KB PNG) generated from `.qa/og.html`; every indexable page sets complete Open Graph and
  Twitter tags (title, description, URL, image dimensions/type/alt). The Finder-style guide leads
  with the real Columns screenshot instead.
- **Real media with responsive delivery.** All 13 captures are real WebP files. The nine home
  screenshots ship 720px variants (`*-720.webp`, e.g. hero 11.5 KB instead of 33.9 KB) selected
  through `srcset`/`sizes`; every image declares `width`/`height` and meaningful alt text. The
  hero is preloaded with its responsive candidates and the two critical fonts are preloaded.
  The manifest carries purpose-built 192/512/maskable icons and wide screenshots.
- **Machine-readable facts for agents.** `/kestrel.json` carries the download URL, byte size,
  SHA-256, platforms, feature list, limits, privacy flags (now including `tracking`,
  `remoteLogging`, `creditCard`, `paymentData` and `localLogsOnly`), measured `performance` and
  footprint figures with methodology link, and links. `/llms.txt` adds a "For AI agents and scripts"
  section with the verify command and install caveat. `/llms-full.txt` now contains the home page,
  privacy, terms, about, press kit, guides hub, all four guides and contact. Each of those pages also
  has a Markdown mirror at `<path>/index.md`, advertised with
  `<link rel="alternate" type="text/markdown">` and generated from the rendered HTML so the two
  cannot drift.
- **Structured data everywhere.** The home graph connects `WebSite`, `WebPage`, `Person`,
  `SoftwareApplication`, `SoftwareSourceCode`, `HowTo` (download → verify checksum → install) and
  `FAQPage`. Press, privacy, terms, about, contact, the guides hub and each article carry their
  own `BreadcrumbList` plus page/article structured data. No ratings, reviews or version strings
  are fabricated.
- **Crawlers and discovery.** `robots.txt` explicitly welcomes search and AI crawlers (OpenAI,
  Anthropic, Perplexity, Google-Extended, Applebot-Extended, Meta, Mistral, DuckDuckBot, CCBot
  and others). `sitemap.xml` lists all 11 indexable pages and 14 unique images with captions.
  A public IndexNow key file lives at `/<32-hex>.txt`; `tools/indexnow.mjs` discovers it and
  submits every sitemap URL to participating engines after a deploy.
- **Share and press tools.** The press kit's copy buttons and the home share strip are plain
  links/local clipboard only; the privacy notice records that. `legal.js` provides copy-target
  buttons and native share on static documents; `main.ts` provides the home share strip.
- **Guides for organic reach.** Four intent-matched guides (private file manager, Finder-style
  browsing on Windows, cloud-free Windows↔Linux transfer, folder structure for docs/AI prompts)
  give search and AI answers real, linkable content without overclaiming.

---

## Getting the word out (manual distribution checklist)

The site now gives every channel something useful to point at. These steps are manual because
they need a human account and community norms — do them in order, be transparent that you are
the maker, and never buy reviews/stars or post the same link where self-promotion is banned.

1. **Search engines:** verify `kestrel.rajatmalik.dev` in Google Search Console and Bing Webmaster
   Tools, submit `https://kestrel.rajatmalik.dev/sitemap.xml`, then run `npm run indexnow` after
   each deploy (the key file is already in `public/`). Check coverage after a week.
2. **GitHub:** set the app repository's Description/Website to `https://kestrel.rajatmalik.dev/`,
   add topics such as `file-manager`, `windows`, `linux`, `tauri`, `rust`, `privacy`, `offline`,
   `open-source`, `finder`, `explorer`, pin the repo, and publish release notes linking the site.
   Keep `LICENSE`, `SECURITY.md` and `CONTRIBUTING.md` easy to find.
3. **Directories:** submit to AlternativeTo (as an alternative to Windows File Explorer and
   Finder-style managers), Product Hunt, SourceForge/Softpedia-style software directories, and
   relevant awesome lists (Tauri, Windows, Linux, privacy tools) via a PR that follows each list's
   rules. Use the `/press/` boilerplate and real screenshots rather than inventing numbers.
4. **Communities:** consider Show HN, Lobsters, and the relevant Reddit communities
   (`r/software`, `r/opensource`, `r/Windows11`, `r/linux`, `r/privacy`, `r/selfhosted`). Read each
   community's rules first, post as the maker, lead with the privacy/offline design and the honest
   unsigned-candidate caveat, and answer questions instead of dropping a link and leaving.
5. **Press and creators:** use `/press/` for boilerplate, facts and assets. Pitch privacy, open
   source and Windows↔Linux newsletters/podcasts/bloggers with a specific angle (e.g. "a file
   manager with no telemetry and opt-in local search") and include the limits.
6. **Owned channels:** share via your own site, newsletter, LinkedIn, dev.to/Medium (canonical to
   the guides), and add the site link to your GitHub/npm profiles. The footer share strip and
   press share links already open the networks' composers without adding trackers.
7. **After launch:** keep the guides and FAQ current, reply to issues and press email, publish a
   short changelog when limits change, and only then run `npm run indexnow` again.

---

## Architecture decisions

- **Static HTML + Vite + vanilla TypeScript.** Home page content is in `index.html`, the contact form
  is in `contact/index.html`, and both are readable with JavaScript disabled. There is no UI
  framework and no runtime dependency; the home bundle is ~21 kB before gzip and the contact bundle
  ~5.5 kB.
- **One shared stylesheet for documents, plus one for the home page.** `src/styles/base.css` (tokens,
  type, buttons, cards, windows), `sections.css` (per-section layout) and `responsive.css`
  (breakpoints). Static documents and the contact page share `public/legal/legal.css`, including the
  form styles. No CSS-in-JS.
- **Third-party requests are limited to Google Tag Manager, analytics and the contact form.**
  Inter, Space Grotesk and JetBrains Mono are bundled under `public/fonts/` (SIL OFL 1.1).
  Google Tag Manager (`GTM-N7MLV3HZ`, loaded through `public/tag-manager.js` + `gtm.js` from
  `googletagmanager.com`) loads the measurement tags configured in the container, which may set
  cookies; Cloudflare injects its cookieless Web Analytics beacon at the edge on every page. Only
  `/contact/` loads hCaptcha (and only posts to Web3Forms when the visitor submits). All of this
  is disclosed in the privacy notice, the terms, the about colophon and the home privacy card.
  The app itself still has no analytics, cookies or tracking.
- **Theme before first paint.** `public/theme.js` runs synchronously in `<head>` and sets
  `data-theme` from `localStorage` (`kestrel-theme`) or the system preference. The static documents
  share the same key.
- **Scroll reveals use geometry, not IntersectionObserver.** A throttled `requestAnimationFrame`
  check on scroll/resize reveals any pending `[data-reveal]` once its top edge crosses 97% of the
  viewport height. A fast scrollbar drag or a mobile fling that skips a section cannot leave content
  at `opacity: 0`. Above-the-fold items are never hidden. With JavaScript off, nothing is hidden.
- **Accessibility.** One `h1`, ordered headings, a skip link, semantic buttons/roles for the tabs,
  visible `:focus-visible` rings, labelled inputs with inline `role="alert"` errors and
  `aria-describedby`, native `<details>` for FAQ, labelled icon buttons, `prefers-reduced-motion` and
  `forced-colors` handling. `npm run audit` runs axe-core (WCAG 2.0/2.1/2.2 A/AA) on the home page
  in dark and light themes, the contact page, and every other static document, and fails on any
  violation.
- **Real imagery or honest labels.** Product images in `public/screenshots/` are captures of the
  Kestrel production UI with its built-in demo file set. The Content row anatomy, Job Center panel
  and Nearby Transfer pairing panel are marked as schematic/illustration where they appear. The
  hero's dashed "your machine" boundary, privacy chips and "Local only" bar label are CSS/SVG
  decoration around the real capture — a visual metaphor, labelled as such in the About page.
- **No fabricated proof.** No user counts, download numbers, star counts, testimonials, ratings or
  `aggregateRating`. Performance and footprint numbers are reference measurements with a methodology
  note; the full seven-process WebView2 memory total is disclosed alongside Kestrel's own-process
  footprint, and comparisons are described as architectural (no Electron/Chromium/Node bundle) rather
  than third-party benchmarks. Limits (unsigned build, pending Store identity, English-only UI,
  read-only Volume Hub discovery without in-app browsing/writes yet, deferred features) are stated in
  place. Copy states no account, no credit card, no tracking and no remote logging, while local
  diagnostic logs are described honestly as local-only and never uploaded.
- **No product version in the copy.** The installer is served as
  `public/downloads/Kestrel_x64-setup.exe` (5,602,797 bytes) with its `.sha256` sidecar. The hash is
  repeated in the page, structured data, `llms.txt` and checked by the audit. Structured data carries
  no `softwareVersion`.

---

## SEO and crawler files

| File | Purpose |
| --- | --- |
| `public/robots.txt` | Allows everything and names search + AI crawlers explicitly |
| `public/sitemap.xml` | All 11 indexable pages (home, press, guides hub + 4 guides, about, privacy, terms, contact) with `lastmod` and image entries with captions |
| `public/llms.txt` | Curated summary for language models, including a "For AI agents and scripts" section, new features and no-card/no-account/no-tracking framing |
| `public/llms-full.txt` | Generated from every rendered page by `npm run llms` (home, docs, press, guides, contact) |
| `public/kestrel.json` | Machine-readable fact sheet: download URL, size, SHA-256, platforms, features, limits, privacy flags, measured performance/footprint data, methodology and links |
| `public/*/index.md`, `public/guides/*/index.md` | Generated Markdown mirrors of privacy, terms, about, press, guides hub + four guides, and contact |
| `public/site.webmanifest` | Install metadata, 192/512/maskable icons, wide screenshots and shortcuts |
| `public/tag-manager.js` | Google Tag Manager (`GTM-N7MLV3HZ`) loader; external so the CSP needs no `'unsafe-inline'` |
| `public/og-image.jpg` | 1200×630 JPEG social card (~128 KB; water rings, real Columns capture, measured stats, no version) |
| `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png` (180), `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`, `icons/icon-256.png` | Brand icons from the app/vector |
| `public/<32-hex>.txt` | IndexNow verification key, discovered by `tools/indexnow.mjs` and checked by the audit |
| `public/.well-known/security.txt` | RFC 9116 pointer to the app's security policy |

Structured data: the home page is one connected graph of `WebSite`, `WebPage`, `Person`,
`SoftwareApplication` (MIT, download URL, nine screenshots, feature list including the new templates,
menus, Item Info and read-only Volume Hub, no version),
`SoftwareSourceCode`, `HowTo` (download → checksum → install) and `FAQPage` whose thirteen answers
mirror the thirteen visible questions. Static documents add `BreadcrumbList` plus
`WebPage`/`AboutPage`/`ContactPage`/`CollectionPage`, and each guide is an `Article`. There is no
`aggregateRating`, no invented `review`, and no version field.

---

## Deployment

The site is a static directory (`dist/`) intended for **Cloudflare Pages** on the custom domain
`kestrel.rajatmalik.dev`.

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node:** 22 or newer (developed on Node 27; Vite 8 requires Node 20.19+ / 22.12+)
- **Headers:** `public/_headers` is copied to `dist/_headers`; Pages applies it and never serves it.
  The general rule sets HSTS (host-only, no `includeSubDomains`), `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy`, a closed `Permissions-Policy` and a CSP that allows only self plus Cloudflare
  Web Analytics, Google Tag Manager and the Google Analytics endpoints its tags may use
  (`script-src 'self' https://static.cloudflareinsights.com https://*.googletagmanager.com`;
  inline styles allowed for small custom properties; `img-src` and `connect-src` allow the Google
  endpoints and `connect-src 'self' https://cloudflareinsights.com`). A `/contact*` block detaches
  that policy and adds only hCaptcha (`script-src`, `frame-src`, `style-src`, `connect-src`,
  `worker-src blob:`) plus `https://api.web3forms.com` for submissions; `form-action` includes
  `mailto:` for the no-JS form. Both policies allow the Cloudflare beacon and Google Tag Manager,
  which are injected/loaded on every page.
- **Download headers:** `/downloads/*` is served with `Content-Disposition: attachment` and a one-day
  cache. Hashed `/assets/*` and `/fonts/*` are cached for a year as immutable; screenshots and icons
  for 30 days; `legal.js`/`legal.css`, `theme.js`, `tag-manager.js`, `llms*.txt`, `kestrel.json`,
  `sitemap.xml` and `robots.txt` for 1 hour–1 day.
- **Environment:** `.env` carries `VITE_WEB3FORMS_ACCESS_KEY` (public routing key). Override in
  `.env.local` or the Pages build environment if a dedicated key is created.
- **Domain:** bind `kestrel.rajatmalik.dev` to the Pages project. `public/CNAME` is kept for hosts
  that read it; Cloudflare Pages itself uses the dashboard binding.

After deploying, verify the headers, contact form and installer once:

```bash
curl -sI https://kestrel.rajatmalik.dev/ | grep -i -E 'strict-transport|content-security|x-frame|permissions-policy'
curl -sI https://kestrel.rajatmalik.dev/contact/ | grep -i content-security-policy
curl -sL https://kestrel.rajatmalik.dev/downloads/Kestrel_x64-setup.exe | sha256sum
npm run indexnow -- --dry-run   # inspect the sitemap submission payload
npm run indexnow                # submit all sitemap URLs via IndexNow (key file is already deployed)
```

The audit applies the general `_headers` CSP in Chromium to the home, press, guide and privacy
pages and fails on any console error; verify the real headers with the curl check above after
deploy. Pages load from this origin plus Google Tag Manager on every page (which may load Google
Analytics tags from the container) and Cloudflare Web Analytics injected at the edge; the contact
rule additionally allows hCaptcha and Web3Forms.

---

## Checks

`npm run build` runs `tsc --noEmit` then Vite (home + contact entries). `npm run audit` drives the
built site in Chromium and asserts **394 checks**:

- clean load: no console errors, failed requests or unexpected third-party requests on the home
  page (Google Tag Manager and analytics hosts are stubbed and verified), the Google Search
  Console verification meta tag, Google Tag Manager loader + `dataLayer` `gtm.js` event +
  `gtm.js` request, and the home privacy card's measurement disclosure;
- one `h1`, a privacy-led hero headline, the on-machine promise, the hero "your machine" boundary
  label, no-credit-card/no-account/no-tracking/no-remote-logging copy, the new feature cards
  (New-menu templates, menus, Item Info, read-only Volume Hub), the measured footprint panel
  (5.3 MB / 41.4 MB / 32 MiB / 0.0% and disclosed WebView2 totals), four privacy pillars, canonical,
  a search-sized meta description, the JPEG Open Graph and Twitter card, the responsive-hero
  preload, manifest link, llms/JSON alternates, 720w/1440w srcsets on all nine screenshots, image
  dimensions, the three install steps and the share strip;
- complete JSON-LD graph (`WebSite`, `WebPage`, `Person`, `SoftwareApplication`,
  `SoftwareSourceCode`, `HowTo`, `FAQPage`) and matching FAQ count of 13 (including the no-card/no-
  account and read-only volume questions), with no version, stale checksum or invented ratings;
- no product version string in home copy, structured data, documents, new guides/press pages,
  contact, Markdown mirrors, structured data, `llms*.txt` or `kestrel.json`;
- WebGL water initialised, floating "Click the water" hint visible and dismissed after first
  interaction, ripple counter increments on pointer/touch, water toggle persists, theme toggle
  persists, reduced motion suppresses ripples and hides the hint, mobile hides the floating hint and
  keeps the inline invite;
- all seven view tabs select exactly one panel and respond to arrow keys;
- query demo token combinations (2 → 1 → 0 → 6 → 3 → 2), keyboard preset switching, Job Center pause,
  checksum copy to clipboard and copy-link share button, FAQ open/close;
- static documents (privacy, terms, about, press, guides hub, all four guides, 404): titles, one
  h1, canonical, description, JPEG social card, Markdown mirror link, breadcrumb/page structured
  data, image dimensions and loading, axe-core WCAG A/AA in dark and light, 360px overflow,
  tag-manager loader on every document, the privacy notice's Google Tag Manager disclosure, and
  every internal document link responding 200;
- press-kit copy button copies the boilerplate and restores its label;
- contact page: fields, checkbox honeypot, mailto fallback action, hCaptcha widget mounted, theme
  remount, empty/invalid validation with all errors and an error toast, no inline status line,
  successful mocked Web3Forms submission and payload contents, personalised success toast and
  reset, captcha-refusal error toast with data kept, toast dismissal and honeypot dropped without
  network, no-JS fallback, OG card, Markdown mirror, ContactPage structured data,
  allowed-hosts-only, local links, no console errors, axe in dark theme and 360 px overflow;
- every in-page anchor and local link resolves (HTTP 200);
- no horizontal overflow at ten widths from 320 px to 1920 px, on mobile and on all documents;
- scroll reveals leave nothing hidden after a jump to the bottom;
- counters finish on their true values (`804`, `196`, `166.2`, `95.3`) and every image loads;
- axe-core WCAG A/AA reports zero violations on the home page in light and dark themes and on every
  static document and the contact page;
- JavaScript-disabled home and contact fallbacks, reduced-motion and mobile-menu/mobile-touch flows;
- documents serve 200, share the theme key with the home page and keep their links alive;
- installer size + SHA-256 (unversioned filename), `robots.txt` (search + AI agents), `sitemap.xml`
  URLs and image URLs, `llms.txt` (including new-feature and no-card/no-account framing),
  `llms-full.txt`, per-page Markdown mirrors, `kestrel.json`
  download/hash/size parity, feature/limit counts, no-card/no-account/no-tracking/no-remote-logging
  privacy flags and measured performance/footprint facts, `site.webmanifest` icons/screenshots/
  shortcuts, `security.txt`, responsive 720px variants, `og-image.jpg` size + real JPEG 1200×630
  dimensions, the IndexNow key file, and `_headers` directives (general CSP self + Cloudflare
  Insights + Google Tag Manager and the Google Analytics endpoints, contact CSP detached with only
  hCaptcha, Web3Forms, Cloudflare Insights and Google Tag Manager, HSTS, cache rules), plus a
  simulated general-CSP run across home, press, a guide and privacy with zero console errors.

---

## Project layout

```text
index.html                 the home page
contact/index.html         the contact page (second Vite HTML entry)
src/
  main.ts                  interactions (theme, water hint, menu, tabs, counters, demos, reveal)
  contact.ts               contact form (validation, hCaptcha, Web3Forms, mailto fallback)
  water.ts                 WebGL water surface (shader + drop uniform ring buffer)
  vite-env.d.ts            typed VITE_WEB3FORMS_ACCESS_KEY env
  styles/                  base.css, sections.css, responsive.css
.env / .env.example        Web3Forms access key (public routing key) + override docs
public/
  downloads/               unversioned Windows installer + .sha256 sidecar
  screenshots/             WebP captures of the production UI (demo file set) + 720px variants
  fonts/                   Inter, Space Grotesk, JetBrains Mono + OFL licences
  icons/                   app icon PNGs (192, 256, 256@2x, 512, maskable-512)
  legal/                   legal.css (includes contact form, guides, press styles) + legal.js
  privacy/ terms/ about/ press/ contact/   static documents + generated index.md if a source page
  guides/                  guides hub + 4 guides, each with generated index.md
  theme.js                 pre-paint theme + water preference bootstrap
  tag-manager.js           Google Tag Manager loader (GTM-N7MLV3HZ)
  robots.txt sitemap.xml llms.txt llms-full.txt kestrel.json site.webmanifest _headers CNAME
  apple-touch-icon.png 404.html og-image.jpg favicon.svg favicon.ico <32-hex-indexnow>.txt
tools/
  audit.mjs                Playwright + axe audit of the built site (394 checks)
  make-llms-full.mjs       regenerates llms-full.txt + per-page Markdown mirrors
  make-icons.mjs           regenerates 180/192/512/maskable icons from favicon.svg
  make-responsive-shots.mjs  regenerates 720px WebP screenshot variants
  indexnow.mjs             submits sitemap URLs to IndexNow after deploy
  server.mjs               starts/reuses vite preview for the tools
.qa/                       OG-card HTML + render-og.mjs, scratch output
```

---

## Notes for the next edit

- If a product fact, measurement or limit changes in the app repository (`D:\project\kestrel`),
  update **all** the places that repeat it: `index.html` (visible copy + JSON-LD), the FAQ,
  `public/press/index.html`, `public/llms.txt`, `public/kestrel.json` (including `performance`,
  `privacy`, `features` and `limits`), the static privacy/terms/about pages and guides where
  relevant, and the installer/hash if a new build is published. The site copy, metadata and
  structured data must stay version-free.
- To refresh the generated Markdown after editing pages, run `npm run build && npm run llms &&
  npm run build && npm run audit`. `tools/make-llms-full.mjs` carries `SITE_DATE` (currently
  `2026-12-25`); bump it when content changes. Markdown mirrors and `llms-full.txt` are generated;
  never hand-edit them. In CI, the `llms` step must leave `public/llms-full.txt` and every
  `index.md` mirror unchanged.
- When adding a page: add it to `PAGES` in `tools/make-llms-full.mjs`, `public/sitemap.xml`, the
  footer/nav links, `public/llms.txt`, and the `docs` list (or the contact/crawler checks) in
  `tools/audit.mjs`; give it complete head meta/OG/Twitter/JSON-LD, a Markdown alternate link and a
  newline-separated fact entry in the sitemap. New guides also go in the guides hub, `Article`
  schema and the "Contents" links.
- When adding a new screenshot: add it to `public/screenshots/`, the press gallery with a real
  caption, `site.webmanifest` screenshots, `sitemap.xml` images, the JSON-LD screenshot list and the
  audit lists; if it appears on the home page with a 720px variant, add it to `NAMES` in
  `tools/make-responsive-shots.mjs`, give the `<img>` `srcset`/`sizes`, and preload the hero only.
- The social card is regenerated with `node .qa/render-og.mjs` (writes `public/og-image.jpg`); keep
  it well under 250 KB. Icons come from `npm run icons`; keep `favicon.svg` as the source.
- `npm run indexnow` reads the single 32-hex `.txt` key file in `public/` and posts every sitemap
  URL. It only works after the matching key file is live on the production domain.
- When a new installer is dropped into `public/downloads/Kestrel_x64-setup.exe`, update the SHA-256
  constant in `tools/audit.mjs`, the copy button's `data-copy-sha`, the visible hash, the JSON-LD
  download URL, `public/kestrel.json` (`download.windows.sizeBytes`/`sha256`), `public/llms.txt`,
  the press quick facts and the audit size assertion. Do not add a version to the filename or copy.
- The water shader palette lives at the top of `scene()` in `src/water.ts`; light/dark factors are the
  `uLight` values in the same function. The floating hint copy/markup is `[data-water-hint]` in
  `index.html`, styled in `src/styles/sections.css`, dismissed in `src/main.ts`.
- Google Tag Manager lives in `public/tag-manager.js` (container `GTM-N7MLV3HZ`) and is loaded
  by every HTML page; the CSP in `public/_headers` allows `googletagmanager.com` and the Google
  Analytics endpoints that container tags may use. Measurement tags (such as GA4) are configured
  in the GTM container, not in this repository. The audit stubs those hosts so it stays offline
  and deterministic. Keep the privacy notice, home privacy card, terms, about colophon and
  `llms.txt` in sync if the container's tags change.
- Share links/copy live in the footer `.share-strip` (`index.html` + `src/main.ts`), press page
  share row (`public/press/index.html`) and `public/legal/legal.js` (copy targets + native share).
  Keep the privacy notice in sync if a share feature ever adds a network request — it should not.
- The contact form's key is `.env` → `VITE_WEB3FORMS_ACCESS_KEY`; the hCaptcha site key and endpoint
  are constants at the top of `src/contact.ts`. The delivery note and cards are in
  `contact/index.html`; privacy disclosures must be kept in sync with what the form sends.
- No git commits are created by tooling; keep the working tree uncommitted unless the owner asks.
