# A small site about a swift tool.

> How kestrel.rajatmalik.dev is made: the water shader, the real screenshots, the typefaces, the privacy choices and the maker behind Kestrel.

- Canonical URL: https://kestrel.rajatmalik.dev/about/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-25.

---

About this site
This is the product site for **Kestrel**, a native file manager for Windows 11 and Linux. The app lives in its own repository and is never modified from here; this project only describes it, shows real captures of it and links to the installer. Every claim on the home page can be traced to the application's source, documentation or performance audit.

## Why the water?
Kestrel is about flow — moving through folders without friction — and its icon is a folder in deep navy and kestrel-gold. So the backdrop is a quiet night pool in the same colours. Press anywhere on the page and a drop lands where you clicked: concentric gravity–capillary wave packets expand from that point, bending the light and caustics beneath them, catching cool highlights from the pool light and warm glints from the gold glow. The rings are not a looping video or a CSS circle — each click is simulated in a single WebGL fragment shader with analytic gradients, so no two clicks look the same.
The effect is decorative and optional. A floating hint over the open water says *Click the water* until the first interaction, so the ripples are discoverable without guessing. The wave button in the header switches the effect off, and it is remembered across visits. If your system asks for reduced motion, the pool renders as a single still frame with no ambient drift and clicks do not start ripples. Without WebGL the page falls back to a static gradient and every word remains readable.

## How it is built
- **Stack**: Vite, TypeScript and plain HTML and CSS — no UI framework. The home page uses one small module for interactions and one for the water shader; the contact page is a second Vite entry with its own small script for validation, mail delivery and the hCaptcha widget. Both pages are static HTML, so crawlers and visitors without JavaScript still get every word and a working mail fallback.
- **Typefaces**: Inter for reading, Space Grotesk for display and JetBrains Mono for labels and keys. All three are bundled from this domain under the SIL Open Font License 1.1; their licence texts ship in `/fonts/`.
- **Screenshots**: Every product image in `/screenshots/` is a capture of the Kestrel production interface using its built-in demo file set, exported as WebP. The Content-view row anatomy, the Job Center and the Nearby Transfer pairing panel are labelled illustrations or schematics, not screenshots. The hero wraps the real capture in a decorative “your machine” boundary, privacy chips and a “Local only” bar label drawn in CSS and inline SVG — a visual metaphor, not an extra app feature.
- **Performance numbers**: Taken from the December 2026 Kestrel performance and footprint audit on a Windows 11 reference machine. The home page's “How these numbers were measured” panel explains the host, the full seven-process WebView2 memory total and the limits; the full methodology lives in the repository at `docs/qa/performance.md`.
- **Privacy**: The Kestrel app is private by design: no analytics, no cookies, no ads, no tracking and no remote logging inside the application. This website uses Google Tag Manager (GTM-N7MLV3HZ) and Cloudflare Web Analytics to count visits; the home page and static documents load no third-party fonts, videos or iframes, and the [contact page](https://kestrel.rajatmalik.dev/contact/) adds Web3Forms and hCaptcha only when you open and use its form. Browser storage is three local preferences (theme, water on/off, and keyboard preset preview) plus cookies that measurement tags in the Google Tag Manager container may set, described in the [privacy notice](https://kestrel.rajatmalik.dev/privacy/) — your files never leave your machine.
- **Crawlers & agents**: The site is static HTML readable without JavaScript, with a [sitemap](https://kestrel.rajatmalik.dev/sitemap.xml) (including image captions), [robots.txt](https://kestrel.rajatmalik.dev/robots.txt) that welcomes search and AI crawlers, [llms.txt](https://kestrel.rajatmalik.dev/llms.txt), a full plain-Markdown copy in [llms-full.txt](https://kestrel.rajatmalik.dev/llms-full.txt), Markdown mirrors of each document, and a machine-readable [kestrel.json](https://kestrel.rajatmalik.dev/kestrel.json) fact sheet with the installer URL, byte size and SHA-256 digest. Structured data covers the app, author, FAQ, install steps, articles and press assets. An IndexNow key and script help search engines pick up new pages after deployment. There are no invented ratings, user counts or testimonials anywhere on this site.
- **Media & sharing**: Social cards use one optimised 1200×630 JPEG with complete Open Graph and Twitter metadata on every indexable page. Screenshots are real WebP captures with responsive 720 px variants and dimensions on every `<img>`. The [press & media kit](https://kestrel.rajatmalik.dev/press/) collects boilerplate, honest caveats, logos, all captures and plain share links; [guides](https://kestrel.rajatmalik.dev/guides/) cover private file management, Finder-style browsing, cloud-free Windows↔Linux transfer and developer copy tools.

## The maker
**Rajat Malik** is a Senior Lead Software Engineer at Siemens and a frontend architect with more than 15 years of experience building large web interfaces. He writes *The Angular Insider* and maintains open-source libraries and developer tools on npm and GitHub.
Kestrel is designed, built and tested by him. Find more work at [rajatmalik.dev](https://rajatmalik.dev/) or on [GitHub](https://github.com/malikrajat).
[Back to Kestrel →](https://kestrel.rajatmalik.dev/) [Press & media kit](https://kestrel.rajatmalik.dev/press/)
