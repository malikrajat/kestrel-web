# Kestrel — the website

[![Sponsor Kestrel on GitHub Sponsors](https://img.shields.io/badge/Sponsor%20Kestrel-%E2%9D%A4-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/malikrajat)

The product site for **Kestrel**, a fast, native, completely private and offline file manager for
Windows 11, Linux and macOS (one universal app for Apple Silicon and Intel).

- **Site:** https://kestrel.rajatmalik.dev/
- **Source:** https://github.com/malikrajat/kestrel
- **App repository (read-only from here):** `D:\project\kestrel`

This repository contains the website only. It reads the application, captures its production UI and
describes it; it never modifies the app. All product facts, performance figures and limits come from
the Kestrel application's docs, source and audits (December 2026), refreshed on 26 December 2026
against the current app pass (universal macOS app, in-app volume browser for foreign partitions and
disk images with consent-gated FAT/exFAT writes, New-menu templates without Office,
sort/column-header menus, Item Info and live counts, expanded shortcuts, and Nearby Transfer across
Windows, Linux and macOS). The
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
npm run audit      # 396 assertions against the built site in Chromium (needs build first)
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
| Hero | `top` | Privacy-, offline- and speed-first positioning — "Completely private. Completely offline. Fast. On your machine." — with highlighted keywords and `<mark>` callouts, "Your data stays on your local machine" promise, no account/credit card/tracking/telemetry/cloud, two CTAs, a real capture framed in a dashed "your machine" boundary with privacy chips, live water background with click ripples and a floating "Click the water" hint |
| Seven views | `views` | Interactive tabs with real current captures (Icons, Tiles, List, Details, Columns, Gallery) and a Content row schematic; Details column header menus and Columns Item Info/counts called out |
| Finder flow | `flow` | Quick Look with docked Preview/Details panes, columns, tabs, tags/Smart Folders/Stacks, spring-loading, dual pane, undo |
| Power | `power` | An interactive Job Center illustration, conflicts, undo stack, archives, batch rename, command palette, power tools (including Copy Path As and Copy Folder Structure), plus a "Fresh in Kestrel" grid: universal macOS app, in-app volume browser, safe foreign-drive handling, New-menu templates without Office, sort/column-header menus and Item Info/counts |
| Speed | `speed` | Animated counters from the December 2026 reference audit, a measured footprint panel (installer size, app-process memory, full seven-process WebView2 total, cache caps, idle CPU), current Vitest/Rust test counts, and a transparent methodology panel |
| Privacy & search | `privacy` | Four privacy pillars (0 telemetry/no tracking/no remote logging, 0 accounts/no credit card, 0 cloud, 100% on your machine), a working query-token demo over six sample files, four privacy cards and a link to the full privacy notice |
| Nearby Transfer | `nearby` | Labelled illustration of LAN pairing + TLS transfer across Windows, Linux and macOS, UDP 47823 / TCP 47824, with honest limits |
| Platform | `platform` | Windows, Linux and universal macOS integration cards, expanded keyboard shortcuts with preset preview, in-app volume-browser note, extensibility, accessibility, recovery |
| Compare | `compare` | File Explorer vs Finder vs Kestrel table (14 moment rows, including foreign/unmounted drives, universal Mac app, measured footprint and price/no card), with a sticky first column on narrow screens |
| About | `about` | The maker, Rajat Malik |
| Download | `download` | Direct Windows installer, SHA-256 copy button, macOS universal build route, Linux/source routes, no-card/no-account/no-tracking copy and straight-talk caveats |
| FAQ | `faq` | Fifteen native `<details>` questions matching the FAQPage structured data |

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
  in-app volume browser with on-demand elevation and consent-gated FAT/exFAT writes, macOS local
  paths, Apple-only services out of scope, and the contact form's two services; explicitly no
  account, no credit card, no tracking and no remote logging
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
  than third-party benchmarks. Limits (unsigned Windows build, pending Store identity, local macOS
  builds unsigned unless Apple signing/notarization is configured, real-Mac QA manual, English-only
  UI, in-app volume browsing read-only for NTFS/ext/APFS/HFS+, only FAT/exFAT editable after
  consent, gated unlock/write helpers not shipped, Apple-only services out of scope, deferred
  features) are stated in place. Copy states no account, no credit card, no tracking and no remote
  logging, while local diagnostic logs are described honestly as local-only and never uploaded.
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
`SoftwareApplication` (MIT, download URL, nine screenshots, feature list including the universal
macOS app, in-app volume browser with consent-gated FAT/exFAT writes, New-menu templates, menus and
Item Info, no version), `SoftwareSourceCode`, `HowTo` (download → checksum → install) and `FAQPage`
whose fifteen answers mirror the fifteen visible questions. Static documents add `BreadcrumbList`
plus `WebPage`/`AboutPage`/`ContactPage`/`CollectionPage`, and each guide is an `Article`. There is
no `aggregateRating`, no invented `review`, and no version field.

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
built site in Chromium and asserts **396 checks**:

- clean load: no console errors, failed requests or unexpected third-party requests on the home
  page (Google Tag Manager and analytics hosts are stubbed and verified), the Google Search
  Console verification meta tag, Google Tag Manager loader + `dataLayer` `gtm.js` event +
  `gtm.js` request, and the home privacy card's measurement disclosure;
- one `h1`, a privacy-, offline- and speed-led hero headline ("Completely private. Completely
  offline. Fast. On your machine."), the local-machine promise, the hero "your machine" boundary
  label, no-credit-card/no-account/no-tracking/no-remote-logging copy, the new feature cards
  (universal macOS app, in-app volume browser, safe foreign-drive handling, New-menu templates,
  menus, Item Info), the measured footprint panel (5.3 MB / 41.4 MB / 32 MiB / 0.0% and disclosed
  WebView2 totals), four privacy pillars, canonical, a search-sized meta description, the JPEG Open
  Graph and Twitter card, the responsive-hero preload, manifest link, llms/JSON alternates,
  720w/1440w srcsets on all nine screenshots, image dimensions, the three install steps, macOS
  build route and the share strip;
- complete JSON-LD graph (`WebSite`, `WebPage`, `Person`, `SoftwareApplication`,
  `SoftwareSourceCode`, `HowTo`, `FAQPage`) and matching FAQ count of 15 (including the no-card/no-
  account, macOS, foreign-drive and NTFS/pairing questions), with no version, stale checksum or
  invented ratings;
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
  download/hash/size parity, macOS build route, feature/limit counts, no-card/no-account/no-tracking/no-remote-logging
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
  audit.mjs                Playwright + axe audit of the built site (396 checks)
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
  `2026-12-26`); bump it when content changes. Markdown mirrors and `llms-full.txt` are generated;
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





## Sponsor

[![Sponsor Kestrel on GitHub Sponsors](https://img.shields.io/badge/%E2%9D%A4%20Sponsor%20Kestrel%20on%20GitHub-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/malikrajat)

**Sponsor link:** https://github.com/sponsors/malikrajat

Kestrel is free and MIT-licensed. If it helps you or your company, please consider sponsoring development: **https://github.com/sponsors/malikrajat**.

The same Sponsor button appears in the software itself — in the footer of every page and on the home page's About card — so you can support the project without leaving the site. You can also help at no cost by starring the repository, sharing Kestrel with a teammate, reporting bugs with clear steps, or contributing documentation and fixes. Thank you for being part of this journey.

GitHub also shows a **Sponsor** button on the repository thanks to [`.github/FUNDING.yml`](.github/FUNDING.yml).

## License

MIT — see [LICENSE](LICENSE). The MIT License covers original AtlasGit source code, documentation, interface copy and assets only. Third-party product names and trademarks (including Git, GitHub, GitLab, Bitbucket, Azure DevOps, Jira and Trello) remain the property of their owners and are used only for identification and interoperability; no third-party copyrighted material is licensed under MIT. Open-source dependencies remain under their own licenses — see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Run `npm run check:provenance` to run the repository originality and copy-accuracy guard.

## Other Libraries

### UI Components

| Library                            | Description                                                                                     | npm Link                                                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **@codewithrajat/rm-ng-drop**      | Angular 22 file drop, file preview and searchable dropdown with signals and zone-less rendering | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-ng-drop.svg)](https://www.npmjs.com/package/@codewithrajat/rm-ng-drop)     |
| **rm-range-slider**                | Lightweight two-thumb range slider with tooltips and color customization                        | [![npm](https://img.shields.io/npm/v/rm-range-slider.svg)](https://www.npmjs.com/package/rm-range-slider)                         |
| **rm-ng-range-slider**             | Angular-specific version of the dual range slider                                               | [![npm](https://img.shields.io/npm/v/rm-ng-range-slider.svg)](https://www.npmjs.com/package/rm-ng-range-slider)                   |
| **rm-carousel**                    | Simple, responsive carousel component                                                           | [![npm](https://img.shields.io/npm/v/rm-carousel.svg)](https://www.npmjs.com/package/rm-carousel)                                 |
| **rm-image-slider**                | Minimal image slider with smooth transitions                                                    | [![npm](https://img.shields.io/npm/v/rm-image-slider.svg)](https://www.npmjs.com/package/rm-image-slider)                         |
| **rm-ng-star-rating**              | Configurable Angular star rating component with readonly mode                                   | [![npm](https://img.shields.io/npm/v/rm-ng-star-rating.svg)](https://www.npmjs.com/package/rm-ng-star-rating)                     |
| **@codewithrajat/rm-ng-typeahead** | Angular autocomplete/typeahead component with search suggestions and keyboard navigation        | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-ng-typeahead.svg)](https://www.npmjs.com/package/@codewithrajat/rm-ng-typeahead) |
| **@codewithrajat/rm-ng-editor**    | Rich text editor component for Angular applications with customizable toolbar support           | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-ng-editor.svg)](https://www.npmjs.com/package/@codewithrajat/rm-ng-editor) |
| **@codewithrajat/universal-document-viewer**    | Rich text editor component for Angular applications with customizable toolbar support           | [![npm](https://img.shields.io/npm/v/@codewithrajat/universal-document-viewer.svg)](https://www.npmjs.com/package/@codewithrajat/universal-document-viewer) |
| **@codewithrajat/universal-player** | Framework-agnostic universal media player for video, audio, images and embeds. One headless TypeScript core, one `<universal-player>` web component and adapters for React, Vue, Angular, Svelte 4 and Svelte 5. Automatic engine selection across native, HLS, DASH, YouTube, Vimeo, generic embed and chunked playback. **Zero runtime dependencies, tree-shakeable, ESM-only** — built-in captions, quality, chapters, playlists, surveys, theming, i18n, keyboard shortcuts and WCAG 2.2 AA-oriented markup. |  [![npm](https://img.shields.io/badge/npm-1.0.0-blue?logo=npm)](https://www.npmjs.com/package/@codewithrajat/universal-player) |

---

### Monitoring & Diagnostics

| Library                        | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Link                                                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| **@codewithrajat/rm-logvault** | Offline-first browser error tracking, logging and one-file diagnostics export. Redacts PII before writing, stores in IndexedDB, uploads only to your own endpoint. **Zero dependencies, tree-shakeable, framework-agnostic** — React, Vue, Angular, axios and TanStack Query adapters included.| [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-logvault.svg)](https://www.npmjs.com/package/@codewithrajat/rm-logvault) |
| **@codewithrajat/tracepulse**  | Zero-dependency API request monitoring, timing and performance observability. Instruments `fetch()` and XHR automatically, measures queue, time-to-response, response-body and UI-render phases, classifies warning/critical thresholds and prints colour-coded console reports or self-contained HTML/JSON exports — no backend, agent or account. **Zero dependencies, tree-shakeable, framework-agnostic** — React, Angular, Vue, Svelte, Node and edge-runtime recipes included. | [![npm](https://img.shields.io/badge/npm-1.0.0-blue?logo=npm)](https://www.npmjs.com/package/@codewithrajat/tracepulse)         |
| **@codewithrajat/runtime-debug-panel** | Framework-independent runtime diagnostics overlay for browser JavaScript. A Lit/Web Components floating panel in Shadow DOM with an Overview tab (this tab's JavaScript heap, event-loop-derived CPU estimate, origin storage, fourteen-day local trends) and a TracePulse tab listing live request timings from the optional `@codewithrajat/tracepulse` peer. Powered by a headless runtime core: lifecycle controller, strictly serial sampling engine, collector registry, bounded frozen snapshot store and capability detection. **Explicit ESM subpath exports, tree-shakeable, no backend, agent or account.** | [![npm](https://img.shields.io/npm/v/@codewithrajat/runtime-debug-panel.svg)](https://www.npmjs.com/package/@codewithrajat/runtime-debug-panel) |

---

### PDF & Export Libraries

| Library                                | Description                                                                        | npm Link                                                                                                                                        |
| -------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **rm-ng-export-to-csv**                | Export JSON data to CSV with zero dependencies                                     | [![npm](https://img.shields.io/npm/v/rm-ng-export-to-csv.svg)](https://www.npmjs.com/package/rm-ng-export-to-csv)                               |
| **@codewithrajat/rm-ng-pdf-export**    | Image-based PDF export tool for Angular applications                               | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-ng-pdf-export.svg)](https://www.npmjs.com/package/@codewithrajat/rm-ng-pdf-export)       |
| **@codewithrajat/rm-ng-structure-pdf** | Generate structured PDFs for reports, invoices, or documents                       | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-ng-structure-pdf.svg)](https://www.npmjs.com/package/@codewithrajat/rm-ng-structure-pdf) |
| **@codewithrajat/rm-ng-pdf-viewer**    | Angular PDF viewer component with zoom, navigation, and document rendering support | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-ng-pdf-viewer.svg)](https://www.npmjs.com/package/@codewithrajat/rm-ng-pdf-viewer)       |

---

### Chrome Extension

| Library                | Description                                                          | Link                                                                                                                                    |
| ---------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **quickocr**           | Chrome extension that extracts text from images using OCR technology | [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/quickocr/releases)           |
| **readLoude**          | Chrome extension that reads web pages aloud, e.g. articles           | [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/readLoude/releases)          |
| **ai-assistant-reply** | AI Chrome extension to auto-generate replies on LinkedIn posts       | [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/ai-assistant-reply/releases) |

---

### VS Code Extension

| Library                   | Description                                                                                         | Link                                                                                                                                                                                                                                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **dead-css-cleaner**      | VS Code extension for identifying and cleaning unused CSS styles                                    | [![Install](https://img.shields.io/badge/Install-VS_Code-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=RajatMalik.dead-css-cleaner) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/dead-css-cleaner/releases)           |
| **file-coverage-insight** | VS Code extension for automatically generated component file coverage on open                       | [![Install](https://img.shields.io/badge/Install-VS_Code-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=RajatMalik.file-coverage-insight) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/file-coverage-insight/releases) |
| **npmDepScript**          | Run npm scripts and review outdated, deprecated and vulnerable dependencies without leaving VS Code | [![Install](https://img.shields.io/badge/Install-VS_Code-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=RajatMalik.npm-dep-script) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/npmDepScript)                          |
| **CommitWriter** | Generate AI commit messages from your staged Git diff in VS Code — OpenAI, Claude, Gemini, DeepSeek, OpenRouter, Ollama, LM Studio, llama.cpp, vLLM or OpenCode. Keys stay in the OS keychain. Never commits. | [![Install](https://img.shields.io/badge/Install-VS_Code-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=RajatMalik.commitwriter) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/CommitWriter) |

---

### JetBrains Plugin

| Library | Description | Link |
| --- | --- | --- |
| **Commit Generator** | AI commit messages from the files you check in the Commit panel. Works in all JetBrains IDEs with OpenAI, Claude, Gemini, DeepSeek, Ollama and more. Keys stay in the OS keychain. Never commits. | [![Install](https://img.shields.io/badge/Install-JetBrains-000000?logo=jetbrains&logoColor=white)](https://plugins.jetbrains.com/plugin/36380-commit-generator) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/commit-generator) |

---

### Desktop Applications - All Platforms

| Library       | Description                                                                       | Link                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **deepwork**  | Cross-platform productivity application for focus sessions and deep work tracking | [![Website](https://img.shields.io/badge/Website-deepwork.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://deepwork.rajatmalik.dev/) [![Web App](https://img.shields.io/badge/Web_App-app.deepwork.rajatmalik.dev-success?logo=googlechrome&logoColor=white)](https://app.deepwork.rajatmalik.dev/) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/deepwork/releases) |
| **JsSandbox** | Free, open-source desktop JavaScript playground that runs your code as you type. Node.js, sandboxed browser and hybrid runtimes, TypeScript/JSX, in-app npm and optional bring-your-own-key AI. No account, no telemetry. | [![Website](https://img.shields.io/badge/Website-jsandbox.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://jsandbox.rajatmalik.dev/) [![Download](https://img.shields.io/badge/Download-Windows-success?logo=windows&logoColor=white)](https://jsandbox.rajatmalik.dev/download.html) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/JsSandbox) |
| **Snapleaf** | Local-first screenshot studio for Windows 10/11. Press PrtSc, capture a rectangle, circle or freehand lasso, annotate inline or in a full studio editor, then copy, save or share via a local QR link. No account, no telemetry, MIT licensed. | [![Website](https://img.shields.io/badge/Website-snapleaf.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://snapleaf.rajatmalik.dev/) [![Download](https://img.shields.io/badge/Download-Windows_x64-success?logo=windows&logoColor=white)](https://github.com/malikrajat/snapleaf/releases/latest) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/snapleaf) |
| **AtlasGit** | Free, open-source, local-first visual Git workbench built with Rust, Tauri 2 and React 19. Multi-lane history map, three-pane Conflict Studio, interactive rebase, Gitflow and optional bring-your-own-key AI. No account needed. Windows and Linux, MIT licensed. | [![Website](https://img.shields.io/badge/Website-atlesgit.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://atlesgit.rajatmalik.dev/) [![Download](https://img.shields.io/badge/Download-Windows_%7C_Linux-success?logo=github&logoColor=white)](https://github.com/malikrajat/atlasgit/releases/latest) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/atlasgit) |
| **Kestrel** | Fast, private file manager for Windows 11, Linux and macOS (one universal app for Apple Silicon and Intel), pairing File Explorer's file-management power with Finder-style browsing. Seven views, tabs, Quick Look, tags, Smart Folders, fast indexed search, Nearby Transfer and an in-app volume browser. | [![Website](https://img.shields.io/badge/Website-kestrel.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://kestrel.rajatmalik.dev/) [![Download](https://img.shields.io/badge/Download-Windows_%7C_Linux_%7C_macOS-success?logo=github&logoColor=white)](https://github.com/malikrajat/kestrel/releases/latest) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/kestrel) |
| **HabitPilot** | Local-first health and habit tracking with consent-gated AI — Tauri v2 desktop app + React/PWA, on-device webcam chew counting, deterministic analytics, and a Fastify AI gateway | [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/HabitPilot-main/releases) |
---

### Device Detection

| Library                    | Description                                    | npm Link                                                                                                                |
| -------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **rm-ng-device-detection** | Detect device type, OS, and browser in Angular | [![npm](https://img.shields.io/npm/v/rm-ng-device-detection.svg)](https://www.npmjs.com/package/rm-ng-device-detection) |

---

### Notifications

| Library                                  | Description                                                                                      | npm Link                                                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **rm-pushnotify**                        | Lightweight push-style toast notification utility                                                | [![npm](https://img.shields.io/npm/v/rm-pushnotify.svg)](https://www.npmjs.com/package/rm-pushnotify)                                               |
| **@codewithrajat/rm-toast-notification** | Cross-platform toast and desktop notification library for web, Angular, and desktop applications | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-toast-notification.svg)](https://www.npmjs.com/package/@codewithrajat/rm-toast-notification) |

---

### Layout & Dynamic Rendering

| Library                  | Description                                                                                 | Link                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **@codewithrajat/rm-ng-dynamic-layout** | Dynamic layout rendering engine for Angular applications using JSON-driven UI configuration | [![npm](https://img.shields.io/npm/v/@codewithrajat/rm-ng-dynamic-layout.svg)](https://www.npmjs.com/package/@codewithrajat/rm-ng-dynamic-layout) |

---

### Developer Tools & Extensions

| Library                        | Description                                                     | npm Link                                                                                                                        |
| ------------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **rm-colorful-console-logger** | Structured and colorized console logging utility for developers | [![npm](https://img.shields.io/npm/v/rm-colorful-console-logger.svg)](https://www.npmjs.com/package/rm-colorful-console-logger) |

---

### Meta & Personal Branding

| Library         | Description                                                      | npm Link                                                                                          |
| --------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **about-rajat** | Developer portfolio package for branding and quick personal info | [![npm](https://img.shields.io/npm/v/about-rajat.svg)](https://www.npmjs.com/package/about-rajat) |


---

### Websites & Live Products

| Website | Description | Link |
| --- | --- | --- |
| **rajatmalik.dev** | Personal portfolio and engineering site: role fit, skills, 15+ years of experience, 30+ open-source libraries and tools, talks, selected product work and 150+ technical articles. Hand-written HTML and CSS with **no framework and no build step**, published from GitHub Pages with structured data and plain-text profiles for search engines and AI assistants. | [![Website](https://img.shields.io/badge/Website-rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://rajatmalik.dev/) |
| **dailymilk.rajatmalik.dev** | **DailyMilk** — free, installable dairy operations PWA for milk delivery businesses. Tracks milkmen, daily milk entries, milk rates and price lists, purchases and customer payments, then turns them into CSV and PDF reports, with full JSON database export/import and offline support. Built with an **Angular signals** dashboard and Firebase auth/storage; installable on Android, iOS, Windows, macOS and Linux. | [![Website](https://img.shields.io/badge/Website-dailymilk.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://dailymilk.rajatmalik.dev/) |
| **rent.rajatmalik.dev** | **Rents Collections** — a calm, secure workspace for landlords and property managers to keep tenancies, rent schedules and payment reminders in one place instead of scattered across spreadsheets and notes. Responsive React interface with a dark, focused UI. | [![Website](https://img.shields.io/badge/Website-rent.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://rent.rajatmalik.dev/) |
| **metapurge.rajatmalik.dev** | **Remove image metadata** — a calm, private workspace where you drop a photo, see every field it carries (GPS coordinates, camera serial, timestamps, software tags, XMP/IPTC blocks, embedded thumbnails) and strip the ones you choose. Everything runs in the browser: no upload, no account, no server, and JPEG, PNG, WebP, GIF, TIFF, SVG and ICO are rewritten without recompressing a single pixel. Dark, responsive, keyboard-friendly UI with per-field control and a verified result. | [![Website](https://img.shields.io/badge/Website-metapurge.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://metapurge.rajatmalik.dev/) |
| **deepwork.rajatmalik.dev** | **Product site for DeepWork** — the page that explains a free, local-first focus timer, task board and habit tracker, and hands you the download. Angular 22, prerendered at build time into one static `index.html`, so every word reads with JavaScript off and for crawlers that never run it; no router, no lazy loading, no animation library, no component styles. Eight written guides and four legal documents ship as plain static files, every screenshot is a production build of the real app, the visitor count is a first-party beacon, and a 500-assertion audit drives the built page at ten widths. | [![Website](https://img.shields.io/badge/Website-deepwork.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://deepwork.rajatmalik.dev/) |
| **DeepWork** | **Free, open-source, 100% local focus timer, task board and habit tracker** — a Tauri 2 desktop app for Windows, macOS and Linux plus an installable Angular 22 PWA, with SQLite on disk through `tauri-plugin-sql` (localStorage in the browser), fourteen screens covering the Pomodoro timer, Eisenhower matrix, Jira-style task board, day planner, habits, journal, standing reminders and Time by Task, and analysis that is deterministic arithmetic and rules rather than AI; no account, no backend, no telemetry in the desktop build, MIT licensed. Ships five CI-built installers, 1,514 Vitest cases across 106 spec files, 127 Playwright flows, a 90% coverage gate on the logic layer and 17 written feature specs. | [![Web App](https://img.shields.io/badge/Web%20App-app.deepwork.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://app.deepwork.rajatmalik.dev/) |
| **canvas.rajatmalik.dev** | **Canvas Studio** — "Your words, art-directed." | [![Website](https://img.shields.io/badge/Website-canvas.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://canvas.rajatmalik.dev/) |
| **checkrolefit.rajatmalik.dev** | **Role Fit Analyzer** — privacy-first, frontend-only web app that scores a resume against one job posting (0–100, with matched, partial and missing requirements) and builds a truthful, job-specific LaTeX PDF in the browser. No account, no upload server. | [![Website](https://img.shields.io/badge/Website-checkrolefit.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://checkrolefit.rajatmalik.dev/) |
| **jsandbox.rajatmalik.dev** | **JsSandbox** — free, open-source desktop JavaScript playground that runs your code as you type, with a download page for the Windows installer. | [![Website](https://img.shields.io/badge/Website-jsandbox.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://jsandbox.rajatmalik.dev/) |
| **snapleaf.rajatmalik.dev** | **Snapleaf** — free, local-first screenshot studio for Windows 10/11 with inline and studio annotation, auto-numbered steps, pixelate redaction and QR sharing. No account, no telemetry, MIT licensed. | [![Website](https://img.shields.io/badge/Website-snapleaf.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://snapleaf.rajatmalik.dev/) |
| **atlesgit.rajatmalik.dev** | **AtlasGit** — official site with downloads and documentation for the local-first visual Git workbench, with an interactive Conflict Studio demo and real app screenshots. Static HTML, CSS and vanilla JavaScript. | [![Website](https://img.shields.io/badge/Website-atlesgit.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://atlesgit.rajatmalik.dev/) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/atlesgit-web) |
| **kestrel.rajatmalik.dev** | **Kestrel** - product site for the fast, private, offline file manager for Windows 11, Linux and macOS, showing its seven views, Finder-style flow, in-app volume browser, power tools and performance figures. | [![Website](https://img.shields.io/badge/Website-kestrel.rajatmalik.dev-blue?logo=googlechrome&logoColor=white)](https://kestrel.rajatmalik.dev/) [![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/malikrajat/kestrel-web) |

---


### All Packages

Browse all my packages:

- [npm: @codewithrajat](https://www.npmjs.com/~codewithrajat)
- [npm: rajatmalik](https://www.npmjs.com/~rajatmalik)
- [GitHub: @malikrajat](https://github.com/malikrajat?tab=repositories)

---

## Author

**Rajat Malik**

Full-Stack Developer and Frontend Architect at Siemens with 14+ years building scalable enterprise platforms, specializing in micro-frontends, AI-native development, React, and Angular.
Author of 10+ open-source libraries and 100+ technical articles, driving innovation through developer-friendly tools, performance optimization, and AI-assisted workflows.

### GET IN TOUCH

- Portfolio:  [rajatmalik.dev](https://rajatmalik.dev)
- Email:      [support@rajatmalik.dev](mailto:support@rajatmalik.dev)
- LinkedIn:   [errajatmalik](https://linkedin.com/in/errajatmalik)
- GitHub:     [@malikrajat](https://github.com/malikrajat)
- npm:        [rajatmalik](https://www.npmjs.com/~rajatmalik)

### SOCIAL PRESENCE

- Threads:    [rajatmalik](https://www.threads.net/@er.rajatmalik)
- Twitter/X:  [rajatmalik](https://x.com/er_rajatmalik)
- BlueSky:    [rajatmalik](http://devrajat.bsky.social)

### CONTENT & WRITING

- Medium:    [rajatmalik](https://medium.com/@codewithrajat)
- Dev.to:    [rajatmalik](https://dev.to/codewithrajat)
- Substack:   [rajatmalik](https://codewithrajat.substack.com)
- Hashnode:   [rajatmalik](https://hashnode.com/@codeswithrajat)

---

<p align="center">
  Made with dedication by <a href="https://rajatmalik.dev">Rajat Malik</a>
</p>
