# Everything a writer needs to cover Kestrel.

> Press and media kit for Kestrel, a private, offline, no-account file manager for Windows 11 and Linux: boilerplate, quick facts, real screenshots, logos, share links and contact.

- Canonical URL: https://kestrel.rajatmalik.dev/press/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-22.

---

Press & media kit
**Kestrel** is a swift, native file manager for Windows 11 and Linux that is completely private, completely offline and runs entirely on your own machine — with no account creation, no credit card, no tracking and no remote logging. This page has the facts, plain-language boilerplate, real captures, logos and direct links to everything else. For interviews or comment, email [contact@rajatmalik.dev](mailto:contact@rajatmalik.dev?subject=Kestrel%20press) or use the [contact page](https://kestrel.rajatmalik.dev/contact/).

## Quick facts
- **Name**: Kestrel (never “Kestrel File Manager” as a product name; “Kestrel file manager” in running text is fine).
- **One line**: Completely private. Completely offline. On your machine.
- **What it is**: A native desktop file manager that pairs Windows File Explorer’s file-management power with Finder-style browsing: seven views, Quick Look, tabs, dual pane, tags, Smart Folders, archives, streaming copy/move, opt-in local search, encrypted LAN Nearby Transfer, built-in New-menu templates without Office, rich Item Info metadata and a read-only Volume Hub that lists physical disks, partitions and disk images.
- **Platforms**: Windows 11 and newer x64 (Arm64 best-effort); Linux with Wayland first and X11 supported (Ubuntu 24.04+ and Fedora current are the reference desktops; AppImage, .deb and .rpm). Windows 10, macOS, iOS and Android are not supported.
- **Price & licence**: Free and open source under the MIT License. No paid tier, subscription, trial, credit card, payment detail, account, sign-up or upsell. No ads.
- **Tech & footprint**: Tauri 2, Rust backend, React and TypeScript interface; WebView2 on Windows, WebKitGTK on Linux. No Electron, no bundled Chromium, no Node runtime. Measured: 5.3 MB standalone installer (MSI fallback 4.59 MiB, MSIX 3.74 MiB), 41.4 MB working set / 12.9 MB private for Kestrel’s own process at idle, 0.0% idle CPU, 804 ms cold start p50, 196 ms to scan 100,000 NTFS entries.
- **Privacy**: No telemetry, analytics, advertising, tracking, remote logging, accounts, credit card or cloud service. Files, tags, comments, settings, local diagnostic logs and search index never leave the machine. Optional update checks are the only online feature on by default and can be turned off; indexing and Nearby Transfer are off by default. Volume Hub discovery is read-only and writes nothing to drives.
- **Maker**: Designed, built and tested by [Rajat Malik](https://rajatmalik.dev/), Senior Lead Software Engineer at Siemens, in Gurgaon, India.
- **Download**: [Kestrel_x64-setup.exe](https://kestrel.rajatmalik.dev/downloads/Kestrel_x64-setup.exe) — 5.3 MB (5,602,797 bytes), one standalone Windows installer.
- **SHA-256**: `995bfdc57ae13dc9886311a04e688e354e64ab6aea0d6ae55ff1c278edd9eda4`
- **Website**: [kestrel.rajatmalik.dev](https://kestrel.rajatmalik.dev/)
- **Source**: [github.com/malikrajat/kestrel](https://github.com/malikrajat/kestrel) (MIT)
- **Release status**: The current Windows installer is a local release-candidate build. It is not yet Authenticode-signed and the Microsoft Store identity is still pending; SmartScreen may ask the user to confirm. The checksum above matches the exact file served.

## Boilerplate
Copy whichever length fits. Each block is plain text; the buttons copy it for you.
Kestrel is a swift, native file manager for Windows 11 and Linux that is completely private, completely offline and runs entirely on your own machine — free, MIT-licensed, with no account, no credit card, no tracking, no remote logging, no telemetry and no cloud.
Kestrel is a swift, native file manager for Windows 11 and Linux that pairs the file-management power of Windows File Explorer with the browsing flow of macOS Finder. It is completely private and offline by design: no account or credit card, no tracking, no remote logging, no telemetry and no cloud, so files, tags, search index, settings and local logs never leave your machine. It is free, open source under the MIT licence, and built with Tauri 2, Rust and React.
Kestrel is a swift, native file manager for Windows 11 and Linux built and maintained by Rajat Malik. It pairs familiar Windows File Explorer file operations — tabs, dual pane, streaming copy and move with pause and resume, archive browsing, undo, the Taskbar Jump List and built-in New-menu templates for Word, Excel, PowerPoint, ZIP and Bitmap without an office suite — with Finder-style browsing such as Columns with Item Info, Quick Look, tags, Stacks and Smart Folders. Privacy is the product, not a setting: Kestrel has no accounts, no credit card, no tracking, no remote logging, no telemetry, no cloud service and no advertising, and browsing, previews, archives, search and file operations all work offline. Your data is your data, and nothing leaves your machine. It is free and open source under the MIT licence, built on Tauri 2 with a Rust backend and a React and TypeScript interface; the Windows installer is a 5.3 MB download with a published SHA-256 checksum, its own process uses 41.4 MB working set at idle with 0.0% idle CPU, and a 100,000-entry folder scans in 196 ms on the reference machine.

## The honest angle
If you are writing about tools, privacy or the desktop, these are the points that are actually true and easy to verify from the site and the source:
- **Privacy is architectural, not a policy page.** There is no account system, no credit card, no telemetry SDK, no tracking and no remote logging. Browsing, previews, archives, search, New-menu templates and file operations work with the network off; optional GitHub release update checks are the only online feature enabled by default and can be disabled. Local diagnostic logs stay on disk.
- **Fresh features, genuinely local.** Recent additions include built-in New-menu templates for Bitmap, Word (.docx), PowerPoint (.pptx), Excel (.xlsx) and ZIP without an office suite; Sort and View menus plus per-column header menus; an Item Info column with rich metadata and live item counts; expanded keyboard shortcuts (Ctrl+Enter, Ctrl+Shift+A, Alt+Shift+↑/↓, Alt+P, Alt+Shift+P, Ctrl+B and more); and the read-only Volume Hub (This PC → Volumes on this PC) that lists disks, partitions and filesystems — including OS-unmounted volumes — and inspects disk images without mounting them or installing drivers.
- **Local search is opt-in twice.** No folder is indexed until the user adds one, and content extraction is off by default. Indexed data lives in a local SQLite FTS5 database.
- **Familiar ideas, rebuilt natively.** Kestrel is not a fork of Windows File Explorer or macOS Finder. It is built from scratch with a Rust backend and a React renderer inside Tauri 2; Finder concepts such as Columns, Quick Look, tags, Stacks and Smart Folders are re-implemented for Windows and Linux.
- **Nearby Transfer never touches a cloud.** When both devices opt in on the same LAN, they discover each other over UDP 47823 and connect directly over mutually authenticated TLS with a six-digit pairing code. There is no relay and no account.
- **Numbers have names attached.** Performance and footprint figures come from the December 2026 reference audit on a Windows 11 machine (Intel Core i7-10850H, 32 GB RAM, SSD): cold start p50 804 ms, 100,000 NTFS entries scanned in 196 ms, indexed search over 100,000 entries in 166 ms, 256 MiB copy at 2,811 MiB/s (95.3% of the native baseline), 5.3 MB installer (MSI fallback 4.59 MiB, MSIX 3.74 MiB), Kestrel’s own process 41.4 MB working set / 12.9 MB private at idle (full seven-process WebView2 tree 465.8 MB WS / 193.0 MB private), 0.0% idle CPU, and cache ceilings of 32 MiB previews / 600 thumbnails / 2,000 icons. The home page includes a methodology note.
**Please be precise about what is not there yet:** the installer is unsigned and the Microsoft Store identity is pending; Volume Hub currently discovers partitions, filesystems and disk images read-only — in-app browsing of unmounted volumes, copy-out and writing to drives are not available yet and no kernel driver or FUSE is installed; the optional elevated scan uses the normal Administrator/root prompt and falls back to OS mount metadata without it; in-app MTP browsing for phones is deferred to the system file manager fallback; RAR can be read only when 7-Zip is installed and RAR creation is not supported; folder compare is a read-only preview, not a two-way sync; secure delete is best-effort on SSDs and copy-on-write file systems; plugins are managed from Settings and automatic context-menu insertion is not wired yet; the interface ships in English. There are no user counts, download counts, ratings or testimonials on the site — please do not attribute invented ones to it.

## Brand assets
Use the icon and card unaltered to refer to Kestrel. Credit “Kestrel — kestrel.rajatmalik.dev” where practical.
- [Logo — SVG favicon.svg · scalable vector · 32×32 grid](https://kestrel.rajatmalik.dev/favicon.svg)
- [App icon — PNG icon-512.png · 512×512 · transparent edges](https://kestrel.rajatmalik.dev/icons/icon-512.png)
- [Social card — JPEG og-image.jpg · 1200×630 · hero capture, real numbers](https://kestrel.rajatmalik.dev/og-image.jpg)
- [Maskable icon — PNG icon-maskable-512.png · 512×512 · full-bleed background](https://kestrel.rajatmalik.dev/icons/icon-maskable-512.png)

## Screenshots
Every image below is a real capture of the Kestrel production interface using its built-in demo file set — no mockups, no stock photos and no composited features. Click or tap any image to download the full-size WebP. The Content-view anatomy, Job Center and Nearby Transfer panels on the home page are labelled schematics, not screenshots.
![Kestrel Icons view open to Documents with the navigation sidebar and distinct file-type icons.](https://kestrel.rajatmalik.dev/screenshots/hero-window-720.webp)
[**hero-window.webp** — Icons view, Documents folder (1440×900).](https://kestrel.rajatmalik.dev/screenshots/hero-window.webp)
![Kestrel Icons view with folders, an archive, a spreadsheet, an image, a video, an executable, audio and documents.](https://kestrel.rajatmalik.dev/screenshots/views-icons-720.webp)
[**views-icons.webp** — Icons view with Explorer-aligned file-type glyphs.](https://kestrel.rajatmalik.dev/screenshots/views-icons.webp)
![Kestrel Tiles view showing thumbnails with name, type, size and media details.](https://kestrel.rajatmalik.dev/screenshots/views-tiles-720.webp)
[**views-tiles.webp** — Tiles view with dimensions and media duration.](https://kestrel.rajatmalik.dev/screenshots/views-tiles.webp)
![Kestrel List view showing compact single-line rows for the Documents folder.](https://kestrel.rajatmalik.dev/screenshots/views-list-720.webp)
[**views-list.webp** — List view, compact single-line rows.](https://kestrel.rajatmalik.dev/screenshots/views-list.webp)
![Kestrel Details view with columns for name, date modified, type and size.](https://kestrel.rajatmalik.dev/screenshots/views-details-720.webp)
[**views-details.webp** — Details view with resizable columns and grouping.](https://kestrel.rajatmalik.dev/screenshots/views-details.webp)
![Kestrel Columns view drilling into Projects and plan.md with a preview shelf.](https://kestrel.rajatmalik.dev/screenshots/views-columns-720.webp)
[**views-columns.webp** — Finder-style Columns view with a preview shelf.](https://kestrel.rajatmalik.dev/screenshots/views-columns.webp)
![Kestrel Gallery view with a large preview, dimensions and a filmstrip.](https://kestrel.rajatmalik.dev/screenshots/views-gallery-720.webp)
[**views-gallery.webp** — Gallery view with large preview and filmstrip.](https://kestrel.rajatmalik.dev/screenshots/views-gallery.webp)
![Quick Look preview over the Documents folder with actions in the side panel.](https://kestrel.rajatmalik.dev/screenshots/flow-quicklook-720.webp)
[**flow-quicklook.webp** — Quick Look over the Documents folder.](https://kestrel.rajatmalik.dev/screenshots/flow-quicklook.webp)
![Kestrel command palette open over a dark Documents view.](https://kestrel.rajatmalik.dev/screenshots/flow-command-palette-720.webp)
[**flow-command-palette.webp** — Command palette with commands, settings and recents.](https://kestrel.rajatmalik.dev/screenshots/flow-command-palette.webp)
![Kestrel List view with docked Preview and Details panes open in the light theme.](https://kestrel.rajatmalik.dev/screenshots/flow-panes.webp)
[**flow-panes.webp** — Docked Preview and Details panes, light theme.](https://kestrel.rajatmalik.dev/screenshots/flow-panes.webp)
![Kestrel Home hub in the dark theme showing Quick Access, locations, drives and recent items.](https://kestrel.rajatmalik.dev/screenshots/home-dark.webp)
[**home-dark.webp** — Home hub with drives, capacities and recents.](https://kestrel.rajatmalik.dev/screenshots/home-dark.webp)
![Kestrel Settings Appearance panel in the dark theme with theme, accent, density and font scale controls.](https://kestrel.rajatmalik.dev/screenshots/settings-dark.webp)
[**settings-dark.webp** — Settings, Appearance, dark theme.](https://kestrel.rajatmalik.dev/screenshots/settings-dark.webp)
![Kestrel Settings Appearance panel in the light theme with theme, accent, density and font scale controls.](https://kestrel.rajatmalik.dev/screenshots/settings-light.webp)
[**settings-light.webp** — Settings, Appearance, light theme.](https://kestrel.rajatmalik.dev/screenshots/settings-light.webp)

## Share Kestrel
These are plain links to each network’s own share composer. Nothing loads from another site until you choose one.
- [Share on X](https://twitter.com/intent/tweet?url=https%3A%2F%2Fkestrel.rajatmalik.dev%2F&text=Kestrel%20%E2%80%94%20a%20completely%20private%2C%20offline%20file%20manager%20for%20Windows%2011%20and%20Linux.%20No%20account%2C%20no%20telemetry%2C%20no%20cloud.)
- [Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fkestrel.rajatmalik.dev%2F&title=Kestrel%20%E2%80%94%20private%2C%20offline%20file%20manager%20for%20Windows%2011%20%26%20Linux)
- [Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fkestrel.rajatmalik.dev%2F&t=Kestrel%20%E2%80%94%20a%20completely%20private%2C%20offline%20file%20manager)
- [LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fkestrel.rajatmalik.dev%2F)
- [Email](mailto:?subject=Kestrel%20%E2%80%94%20private%2C%20offline%20file%20manager&body=Thought%20you%20might%20like%20Kestrel%3A%20https%3A%2F%2Fkestrel.rajatmalik.dev%2F)

## Machine-readable files
The same facts are available as plain text and JSON for language models, scripts and agents:
- [llms.txt](https://kestrel.rajatmalik.dev/llms.txt) — curated index and facts for language models.
- [llms-full.txt](https://kestrel.rajatmalik.dev/llms-full.txt) — the home page and documents as one Markdown file.
- [kestrel.json](https://kestrel.rajatmalik.dev/kestrel.json) — download URL, byte size, SHA-256, platforms, limits and links as JSON.
- [press/index.md](https://kestrel.rajatmalik.dev/press/index.md) — this page as Markdown.
- [sitemap.xml](https://kestrel.rajatmalik.dev/sitemap.xml) — every indexable page and image.

## Contact and corrections
Email [contact@rajatmalik.dev](mailto:contact@rajatmalik.dev?subject=Kestrel%20press) for interviews, comment or asset requests, or use the [contact form](https://kestrel.rajatmalik.dev/contact/). Kestrel is a one-person project, so replies usually take a couple of days. If something on this page or the site is inaccurate, email the URL and the correction — factual fixes are welcome and get made in public.
**Writing about Kestrel?** The installer is free, unsigned and release-candidate; the source is MIT licensed.
