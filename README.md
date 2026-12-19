# Kestrel — the website

The product site for **Kestrel**, a swift, native file manager for Windows 11 and Linux.

- **Site:** https://kestrel.rajatmalik.dev/
- **Source:** https://github.com/malikrajat/kestrel
- **App repository (read-only from here):** `D:\project\explorer-2`

This repository contains the website only. It reads the application, captures its production UI and
describes it; it never modifies the app. All product facts, performance figures and limits come from
the Kestrel application's docs, source and audits (December 2026). The site deliberately carries no
product version number; the download URL is a stable, unversioned filename so a new build does not
leave version strings scattered across the copy, metadata and social card.

---

## Quick start

```bash
npm install
npm run dev        # local dev server at http://127.0.0.1:5173
npm run build      # typecheck + production build -> dist/
npm run preview    # serve dist/ at http://127.0.0.1:4174
npm run audit      # assertions against the built site in Chromium (needs build first)
npm run llms       # regenerate public/llms-full.txt from the rendered home page (needs build + preview)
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
| Hero | `top` | Privacy-first positioning — "Completely private. Completely offline. On your machine." — with highlighted keywords, the on-machine promise, two CTAs, a real capture framed in a dashed "your machine" boundary with privacy chips, live water background with click ripples and a floating "Click the water" hint |
| Seven views | `views` | Interactive tabs with real current captures (Icons, Tiles, List, Details, Columns, Gallery) and a Content row schematic |
| Finder flow | `flow` | Quick Look with docked Preview/Details panes, columns, tabs, tags/Smart Folders/Stacks, spring-loading, dual pane, undo |
| Power | `power` | An interactive Job Center illustration, conflicts, undo stack, archives, batch rename, command palette, power tools (including Copy Path As and Copy Folder Structure) |
| Speed | `speed` | Animated counters from the December 2026 reference audit plus a transparent methodology panel |
| Privacy & search | `privacy` | Four privacy pillars (0 telemetry, 0 accounts, 0 cloud, 100% on your machine), a working query-token demo over six sample files, four privacy cards and a link to the full privacy notice |
| Nearby Transfer | `nearby` | Labelled illustration of LAN pairing + TLS transfer, with honest limits |
| Platform | `platform` | Windows and Linux integration, an interactive keyboard-preset preview, extensibility, accessibility, recovery |
| Compare | `compare` | File Explorer vs Finder vs Kestrel table, with a sticky first column on narrow screens |
| About | `about` | The maker, Rajat Malik |
| Download | `download` | Direct Windows installer, SHA-256 copy button, Linux/source routes and straight-talk caveats |
| FAQ | `faq` | Ten native `<details>` questions matching the FAQPage structured data |

Static documents live in `public/` as self-contained HTML sharing `public/legal/legal.css` and
`public/legal/legal.js`:

- `/privacy/` — combined website + app privacy notice, including the contact form's two services
- `/terms/` — MIT licence note, download status, site terms
- `/about/` — colophon: how the site, the water effect and the contact form are built
- `/404.html` — branded not-found page with `noindex`

The **contact page** is a second Vite HTML entry (`contact/index.html`) so its script can be bundled
and typechecked:

- `/contact/` — "Talk to the person who built it": validated form (name, email, optional phone,
  message), hCaptcha spam check, Web3Forms delivery, direct email card, "What happens next" card and
  the other routes (GitHub issues, private security policy, developer links).
- With JavaScript off the form posts to `mailto:contact@rajatmalik.dev` with the browser's own
  validation. With JS and a configured key, it posts `FormData` to Web3Forms and requires
  `success === true`; a captcha failure becomes "tick the box and send again, or email ...".
- The hCaptcha script is loaded only on `/contact/`, inserted explicitly, themed to match the page and
  remounted when the visitor flips the theme. A blocked or failed widget does not disable the form:
  the endpoint's refusal is translated into an actionable sentence with the direct email.
- A hidden honeypot field answers "success" to bots without sending a request.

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

## Architecture decisions

- **Static HTML + Vite + vanilla TypeScript.** Home page content is in `index.html`, the contact form
  is in `contact/index.html`, and both are readable with JavaScript disabled. There is no UI
  framework and no runtime dependency; the home bundle is ~21 kB before gzip and the contact bundle
  ~5.5 kB.
- **One shared stylesheet for documents, plus one for the home page.** `src/styles/base.css` (tokens,
  type, buttons, cards, windows), `sections.css` (per-section layout) and `responsive.css`
  (breakpoints). Static documents and the contact page share `public/legal/legal.css`, including the
  form styles. No CSS-in-JS.
- **No third-party requests except the contact page's form.** Inter, Space Grotesk and JetBrains
  Mono are bundled under `public/fonts/` (SIL OFL 1.1). The home page, privacy, terms, about and 404
  load nothing from another origin. Only `/contact/` loads hCaptcha (and only posts to Web3Forms when
  the visitor submits), disclosed in the privacy notice, the terms, the about colophon and the home
  privacy card.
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
  `aggregateRating`. Performance numbers are reference measurements with a methodology note; limits
  (unsigned build, pending Store identity, English-only UI, deferred features) are stated in place.
- **No product version in the copy.** The installer is served as
  `public/downloads/Kestrel_x64-setup.exe` (5,602,797 bytes) with its `.sha256` sidecar. The hash is
  repeated in the page, structured data, `llms.txt` and checked by the audit. Structured data carries
  no `softwareVersion`.

---

## SEO and crawler files

| File | Purpose |
| --- | --- |
| `public/robots.txt` | Allows everything and names AI crawlers explicitly |
| `public/sitemap.xml` | Home plus the four static documents, with image entries for key screenshots |
| `public/llms.txt` | Curated, verifiable summary for language models |
| `public/llms-full.txt` | Generated from the rendered home page by `npm run llms` |
| `public/site.webmanifest` | Install metadata and shortcuts |
| `public/og-image.png` | 1200×630 social card (water rings, real Columns capture, measured stats, no version) |
| `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icons/icon-256.png` | Brand icons from the app |
| `public/.well-known/security.txt` | RFC 9116 pointer to the app's security policy |

Structured data in `index.html` is one connected graph: `WebSite`, `Person`, `SoftwareApplication`
(MIT, download URL, feature list) and `FAQPage` whose ten answers mirror the ten visible questions.
There is no `aggregateRating` and no version field.

---

## Deployment

The site is a static directory (`dist/`) intended for **Cloudflare Pages** on the custom domain
`kestrel.rajatmalik.dev`.

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node:** 22 or newer (developed on Node 27; Vite 8 requires Node 20.19+ / 22.12+)
- **Headers:** `public/_headers` is copied to `dist/_headers`; Pages applies it and never serves it.
  The general rule sets HSTS (host-only, no `includeSubDomains`), `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy`, a closed `Permissions-Policy` and a self-only CSP (`script-src 'self'`; inline
  styles allowed for small custom properties). A `/contact*` block detaches that policy and allows
  only hCaptcha (`script-src`, `frame-src`, `style-src`, `connect-src`, `worker-src blob:`) plus
  `https://api.web3forms.com` for submissions; `form-action` includes `mailto:` for the no-JS form.
- **Download headers:** `/downloads/*` is served with `Content-Disposition: attachment` and a one-day
  cache.
- **Environment:** `.env` carries `VITE_WEB3FORMS_ACCESS_KEY` (public routing key). Override in
  `.env.local` or the Pages build environment if a dedicated key is created.
- **Domain:** bind `kestrel.rajatmalik.dev` to the Pages project. `public/CNAME` is kept for hosts
  that read it; Cloudflare Pages itself uses the dashboard binding.

After deploying, verify the headers, contact form and installer once:

```bash
curl -sI https://kestrel.rajatmalik.dev/ | grep -i -E 'strict-transport|content-security|x-frame|permissions-policy'
curl -sI https://kestrel.rajatmalik.dev/contact/ | grep -i content-security-policy
curl -sL https://kestrel.rajatmalik.dev/downloads/Kestrel_x64-setup.exe | sha256sum
```

Only the home page, documents and contact page are loaded from this origin except on `/contact/`, so
the general CSP stays self-only and the contact rule is the only place hCaptcha/Web3Forms hosts are
named.

---

## Checks

`npm run build` runs `tsc --noEmit` then Vite (home + contact entries). `npm run audit` drives the
built site in Chromium and asserts **204 checks**:

- clean load: no console errors, failed requests or third-party requests on the home page;
- one `h1`, a privacy-led hero headline, the on-machine promise, the hero "your machine" boundary
  label, four privacy pillars, canonical, meta description, complete JSON-LD graph and matching FAQ
  count (including the data-never-leaves question);
- no product version string in home copy, structured data, documents, contact page or `llms*.txt`;
- WebGL water initialised, floating "Click the water" hint visible and dismissed after first
  interaction, ripple counter increments on pointer/touch, water toggle persists, theme toggle
  persists, reduced motion suppresses ripples and hides the hint, mobile hides the floating hint and
  keeps the inline invite;
- all seven view tabs select exactly one panel and respond to arrow keys;
- query demo token combinations (2 → 1 → 0 → 6 → 3 → 2), keyboard preset switching, Job Center pause,
  checksum copy to clipboard, FAQ open/close;
- contact page: fields, mailto fallback action, hCaptcha widget mounted, theme remount, empty/invalid
  validation with all errors, successful mocked Web3Forms submission and payload contents, reset
  after success, captcha-refusal wording with data kept, honeypot dropped without network, no-JS
  fallback, allowed-hosts-only and no console errors, axe in dark theme and 360 px overflow;
- every in-page anchor and local link resolves (HTTP 200);
- no horizontal overflow at ten widths from 320 px to 1920 px, on mobile and on all documents;
- scroll reveals leave nothing hidden after a jump to the bottom;
- counters finish on their true values (`804`, `196`, `166.2`, `95.3`) and every image loads;
- axe-core WCAG A/AA reports zero violations on the home page in light and dark themes, on the contact
  page and on all four other static documents;
- JavaScript-disabled home and contact fallbacks, reduced-motion and mobile-menu/mobile-touch flows;
- documents serve 200, share the theme key with the home page and keep their links alive;
- installer size + SHA-256 (unversioned filename), `robots.txt`, `sitemap.xml` URLs, `llms.txt`,
  `llms-full.txt`, `site.webmanifest`, `security.txt`, `og-image.png` and `_headers` directives
  (general CSP self-only, contact CSP detached with only hCaptcha + Web3Forms).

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
  screenshots/             WebP captures of the production UI (demo file set)
  fonts/                   Inter, Space Grotesk, JetBrains Mono + OFL licences
  icons/                   app icon PNGs
  legal/                   legal.css (includes contact form styles) + legal.js shared by static docs
  privacy/ terms/ about/   static documents
  theme.js                 pre-paint theme + water preference bootstrap
  robots.txt sitemap.xml llms.txt llms-full.txt site.webmanifest _headers CNAME 404.html og-image.png
tools/
  audit.mjs                Playwright + axe audit of the built site
  make-llms-full.mjs       regenerates llms-full.txt from the rendered page
  server.mjs               starts/reuses vite preview for the tools
```

---

## Notes for the next edit

- If a product fact, measurement or limit changes in the app repository, update **all** the places
  that repeat it: `index.html` (visible copy + JSON-LD), the FAQ, `public/llms.txt`, the static
  privacy/terms/about pages where relevant, and the installer/hash if a new build is published.
- Then run `npm run build && npm run llms && npm run build && npm run audit`.
- When a new installer is dropped into `public/downloads/Kestrel_x64-setup.exe`, update the SHA-256
  constant in `tools/audit.mjs`, the copy button's `data-copy-sha`, the visible hash, the JSON-LD
  download URL and `public/llms.txt`. Do not add a version to the filename or copy.
- The water shader palette lives at the top of `scene()` in `src/water.ts`; light/dark factors are the
  `uLight` values in the same function. The floating hint copy/markup is `[data-water-hint]` in
  `index.html`, styled in `src/styles/sections.css`, dismissed in `src/main.ts`.
- The contact form's key is `.env` → `VITE_WEB3FORMS_ACCESS_KEY`; the hCaptcha site key and endpoint
  are constants at the top of `src/contact.ts`. The delivery note and cards are in
  `contact/index.html`; privacy disclosures must be kept in sync with what the form sends.
- No git commits are created by tooling; keep the working tree uncommitted unless the owner asks.
