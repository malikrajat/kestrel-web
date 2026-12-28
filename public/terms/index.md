# Terms, without the fine-print maze.

> Terms for the Kestrel website and software: the app is MIT-licensed open source, the site is informational, and downloads are provided as-is with a published checksum.

- Canonical URL: https://kestrel.rajatmalik.dev/terms/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-26.

---

Terms
This page covers two separate things: the Kestrel desktop application (open source under the MIT License) and this website (an informational product site). Using either means you have read these notes; if you do not agree, please do not use them.

## The Kestrel application
Kestrel is free and open-source software released under the **MIT License**. The licence text is the one that governs your rights to use, copy, modify and distribute the application; it ships in the repository as [LICENSE](https://github.com/malikrajat/kestrel/blob/main/LICENSE). There is no account, credit card, payment, trial, subscription or paid tier. In short, the software is provided “as is”, without warranty of any kind, express or implied, and the authors are not liable for any claim, damages or other liability arising from the software or its use. You are responsible for keeping your own backups of important files.
The application is a file manager: it can copy, move, rename, replace and delete files when you ask it to. Undo, Trash, conflict prompts and recovery journals are there to reduce the chance of mistakes, but no software can make file operations risk-free. Review confirmations, especially for permanent deletion and hard undo, before you approve them.

## Downloads, checksums and release status
The installer offered on this site is a local release-candidate build of Kestrel. The SHA-256 checksum shown next to the download matches the exact file served here, so you can verify its integrity after downloading. At the time of writing this Windows build is not Authenticode code-signed and the Microsoft Store listing is still pending; Windows SmartScreen or other security software may ask you to confirm before running it. The macOS universal `.app`/`.dmg` is built from the same source on a Mac with `pnpm dist:mac`; no signed or notarized macOS artifact is hosted on this page yet, and unsigned local builds open via right-click, Open. Real-Mac hardware QA, Apple Developer signing/notarization and VoiceOver checks remain manual release steps.
Download Kestrel only from this site or from the project's GitHub repository. The project does not distribute modified installers, bundleware or ad-wrapped downloads. If a mirror asks you to install something extra, it is not from us.
Automatic update checks are optional and can be turned off in Settings. When a GitHub release is published with a checksum, Kestrel verifies downloaded installers before you choose to install them. Future versions may add, change or remove features, and no particular release schedule or support period is promised.

## This website
This website is provided for information about Kestrel: what it does, where to download it and how it handles your data. You may read it, link to it and quote short passages with attribution. You may not attack or overload the site or its hosting, attempt to inject malicious code, scrape it in a way that degrades service for others, or misrepresent an affiliation with Kestrel or its author.
The site is provided “as is” and “as available”, without warranties of any kind. It may be unavailable, change or be updated at any time. The interactive search demo runs entirely in your browser on a fixed set of sample file names; it is an illustration of Kestrel's query language, not a live search of your computer.

## Accuracy and performance figures
Product descriptions on this site are drawn from Kestrel's source code, documentation and verification reports. Performance and footprint numbers on the home page come from the project's December 2026 audit on one reference Windows 11 machine (Intel Core i7-10850H, 32 GB RAM, SSD, 125% display scaling), with the release build and the noted fixtures. They are measurements, not guarantees: your hardware, storage, antivirus and folders will produce different results. Comparisons against other file managers are architectural (no Electron, no bundled Chromium, no Node runtime), not third-party benchmarks. Where something is partial or not yet included — unsigned builds, pending Store identity, English-only UI, read-only in-app browsing for APFS/NTFS/ext4/HFS+ (only FAT/exFAT can be edited in-app, after explicit consent), gated encrypted-volume unlock and ext4/HFS+ write helpers not shipped, deferred features, real-Mac interactive QA and Apple signing — the site says so.

## Third-party links and services
Links to GitHub, rajatmalik.dev, LinkedIn, npm and other sites are offered for convenience. Those sites are operated by other people and have their own terms and privacy policies; the Kestrel project does not control them and is not responsible for their content or availability. When you download from GitHub Releases, use GitHub's service under GitHub's terms.
Website measurement and the [contact form](https://kestrel.rajatmalik.dev/contact/) rely on other companies: Google Tag Manager (Google, container GTM-N7MLV3HZ) loads the measurement tags configured in it, Cloudflare Web Analytics counts visits, hCaptcha provides the spam check and Web3Forms delivers the message to the project's inbox. Their services are subject to their own terms and privacy policies, and the [privacy notice](https://kestrel.rajatmalik.dev/privacy/) explains what each receives. Nothing is sent to hCaptcha or Web3Forms unless you open the contact page and use the form.

## Names, marks and licences
The Kestrel name, the Kestrel folder-and-wing logo, the site design and the site's original text and illustrations are © 2026 Rajat Malik, except for the open-source components and typefaces noted here. The Kestrel application's source code is MIT licensed; that licence does not grant rights to use the Kestrel name or logo to imply endorsement of a modified product. Journalists and reviewers may use the logo, screenshots and boilerplate in the [press & media kit](https://kestrel.rajatmalik.dev/press/) to refer to Kestrel, with credit to “Kestrel — kestrel.rajatmalik.dev”.
- **Typefaces:** Inter, Space Grotesk and JetBrains Mono are bundled with this site under the SIL Open Font License 1.1. Licence texts ship in `/fonts/`.
- **Screenshots:** product images show the Kestrel production interface with its built-in demo file set. The pairing and Job Center visuals are labelled illustrations — they move for demonstration and are not screenshots or live transfers.
- **Trademarks:** Windows, File Explorer, Microsoft Store, macOS, Finder, AirDrop, Linux, GitHub, npm and LinkedIn are names or trademarks of their respective owners. Kestrel is an independent project and is not affiliated with, sponsored by or endorsed by any of them.

## Privacy
How the site and the app handle data is explained in the [privacy notice](https://kestrel.rajatmalik.dev/privacy/). In short: Kestrel is completely private and works offline — your data never leaves your machine. This site uses Google Tag Manager (which loads measurement tags that may set cookies) and Cloudflare Web Analytics to count visits, and the contact form uses hCaptcha and Web3Forms; the app itself sends no telemetry, has no analytics or accounts, no credit card, and no tracking or remote logging, and keeps your files on your computer.

## Changes and contact
These terms may be updated as the site and the app evolve; the effective date at the top will change when they do. Nothing in these terms limits rights you have under mandatory consumer law where you live. Questions can go through the [contact page](https://kestrel.rajatmalik.dev/contact/) or the public [issue tracker](https://github.com/malikrajat/kestrel/issues).
