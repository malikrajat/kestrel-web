# Privacy, in plain language.

> Kestrel's privacy promise in plain language: the app is completely private and offline with no account, credit card, tracking or telemetry; this website's Google Tag Manager and contact-form services are explained.

- Canonical URL: https://kestrel.rajatmalik.dev/privacy/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-26.

---

Privacy
There are two things to explain here: this website and the Kestrel application. The short version: **Kestrel is completely private, completely offline and fast — your data stays on your local machine and never leaves it.** The app has no account, credit card, sign-up, tracking or remote logging. The website itself loads Google Tag Manager (GTM-N7MLV3HZ) and Cloudflare Web Analytics to count visits, and its contact form uses two named services only when you choose to write. The app keeps your files, settings, tags, local diagnostic logs and index on your own computer.

## The short version
- **No telemetry, analytics, advertising, tracking, remote logging, accounts or credit card** in Kestrel. There is no sign-up, login, payment detail, subscription or paid tier.
- **Completely private, completely offline, completely yours: your data stays on your local machine.** Kestrel does not upload files, file names, paths, contents, tags, comments or previews anywhere. Browsing, previews, file operations, archives, search, in-app volume browsing and settings work with no network connection. Kestrel runs on Windows 11, Linux and macOS (one universal app for Apple Silicon and Intel).
- **App: no cookies or analytics. Site: Google Tag Manager and Cloudflare Web Analytics.** The app contains no analytics or tracking. This website loads Google Tag Manager (which can load measurement tags that may set cookies) and Cloudflare's cookieless beacon; the contact form loads hCaptcha and submits through Web3Forms only when you open and use it. All three website services are detailed below.
- **Local logs only, never uploaded.** Kestrel writes rotating diagnostic logs on your PC so problems can be diagnosed; nothing is sent automatically and diagnostics stay on your PC unless you choose to export and share them.
- **Your data is your data.** It stays under your user profile under your control; you can export settings or delete the local folders at any time.
- **Opt-in by default:** search indexing, content extraction and Nearby Transfer are off until you enable them. Raw volume discovery, opening an unmounted volume, enabling FAT/exFAT editing and using the optional system authorization prompt happen only when you choose that action.
- **One online feature is on by default:** optional update checks against the public GitHub Releases API for the repository you configure. You can turn it off or clear the repository.

## This website

### What is stored in your browser
This site stores three small preferences in `localStorage` so your choices survive a reload:
- `kestrel-theme` — `light` or `dark`.
- `kestrel-water` — whether the interactive water background is `on` or `off`.
- `kestrel-keymap` — the keyboard preset shown in the shortcut preview.
These values never leave your browser and are not sent to any server. Clearing site data in your browser removes them. Google Tag Manager and any measurement tags it loads may store first-party cookies (such as `_ga` and `_ga_…`) to distinguish visits, as described below.

### Website measurement and cookies
This site uses two third-party services to measure visits and see which pages are read:
- **Google Tag Manager (Google LLC).** Every page loads a small local loader (`/tag-manager.js`) that loads `gtm.js` from `www.googletagmanager.com` for container `GTM-N7MLV3HZ`. Google Tag Manager loads the measurement tags configured in that container (for example, a Google Analytics tag), which may set first-party cookies such as `_ga` and `_ga_…` and receive standard request data — your IP address (which Google uses to derive approximate location), browser and device details, page URL, referrer and interaction events — to produce aggregate traffic reports for the site owner. Google processes this under its own [privacy policy](https://policies.google.com/privacy); see [how Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites). This site does not add advertising, remarketing, session-recording, heat-map or A/B-testing tags.
- **Cloudflare Web Analytics (Cloudflare, Inc.).** The hosting provider injects its cookieless analytics beacon at the edge on every page. It does not set cookies or use client-side fingerprinting; Cloudflare processes standard request data to provide aggregate page-view statistics.
You can block Google Tag Manager and Cloudflare's beacon with a browser setting, an ad/tracker blocker or by disabling JavaScript; every page remains readable and usable without them. The rest of the site — the interactive water effect, the query demo, the theme switch and copy buttons — runs locally. Fonts, styles, scripts, screenshots and the installer are served from this domain, apart from Google Tag Manager and Cloudflare's analytics beacon. Share buttons are plain links to those networks’ own share pages, and the copy buttons use your own clipboard — nothing is sent to another site unless you choose a link.

### The contact form
The [contact page](https://kestrel.rajatmalik.dev/contact/) adds two more third-party services beyond the tag manager and analytics described above. Nothing is sent to hCaptcha or Web3Forms until you choose to open that page or press *Send message*.
- **hCaptcha (Intuition Machines, Inc.).** Opening the contact page loads hCaptcha's script and challenge frame to tell people from bots. hCaptcha receives standard request data — such as your IP address, browser details and the page address — and may set its own storage or cookies inside its challenge frame. It is not loaded on any other page of this site.
- **Web3Forms.** When you press *Send message*, the name, email address, optional phone number, message and hCaptcha token you entered are posted to Web3Forms (api.web3forms.com). Web3Forms emails them to the site owner at [contact@rajatmalik.dev](mailto:contact@rajatmalik.dev) with your email address as the reply-to. Nothing is posted publicly, there is no mailing list and the message is kept only as long as needed to answer it.
- **No JavaScript or blocked spam check?** Without JavaScript the form opens your own email app instead. If hCaptcha is blocked you can still try the form; if the service refuses it, email [contact@rajatmalik.dev](mailto:contact@rajatmalik.dev) directly.
The form asks you not to send passwords, licence keys or private files. hCaptcha and Web3Forms handle their own data under their respective privacy policies ([hcaptcha.com/privacy](https://www.hcaptcha.com/privacy) and [web3forms.com/privacy](https://web3forms.com/privacy)).

### Hosting and downloads
Like any website, the hosting provider that serves these static files (Cloudflare Pages) may process standard request information — such as your IP address, user agent, requested URL, timestamp and referring page — to deliver the site and protect it from abuse. Cloudflare Web Analytics, described above, is also injected by the host. That information is handled under Cloudflare's own policy; the site owner does not use it to identify you and does not combine it with any other data. Downloading the Windows installer is a direct file download from this domain; the SHA-256 checksum printed on the home page lets you verify that the file you received is the file that was published.

## The Kestrel app
Kestrel is a native desktop file manager for **Windows 11 and newer** (x64; Arm64 best-effort), **Linux** (Wayland first, X11 supported) and **macOS 11+** (one universal app for Apple Silicon and Intel). It is built to keep your files and activity on your own computer. It does not require an account, credit card or a connection, and it contains no third-party analytics, advertising, tracking, session-recording, remote-logging or crash-reporting SDKs. It does not bundle a browser or execute remote code as part of its own interface.
**Volume browsing is local and explicit.** The Volume Hub reads partition tables and filesystem metadata to list disks, partitions and disk images. Readable foreign partitions open in Kestrel read-only by default: **FAT12/16/32, exFAT, NTFS, ext2/3/4, APFS (including child volumes), HFS+/HFSX, ISO 9660 and UDF**. Only **FAT12/16/32 and exFAT** can be edited in-app, and only after an explicit per-session confirmation; dirty, hibernated or OS-mounted volumes stay read-only. NTFS, ext2/3/4, APFS and HFS+ remain read-only in-app. Accessing a raw unmounted partition or enabling editing can request elevation through the normal operating-system prompt (Windows UAC, Linux `pkexec`, or macOS administrator authorization via `osascript`). A one-shot helper serves only bounded ranges for the confirmed volume, verifies device identity, and exits when the session closes; no kernel driver, FUSE layer or background service is installed. Permanent deletes on raw volumes do not use Trash, are not undoable and require a confirmation with count and size. Kestrel never formats, partitions or repairs drives. Temporary preview, Open With and drag-out staging copies are bounded (preview staging is capped at 64 MiB) and cleaned up automatically; optional volume consent stores only a stable volume id when you tick “Remember for this volume” (off by default), never passwords or file contents. Native OS mounts remain the primary path when available.

## What Kestrel stores locally
Everything below stays in your local user profile. Kestrel does not upload any of it.
| Data | Location on Windows | Purpose |
| --- | --- | --- |
| **Settings** | `%APPDATA%\Kestrel\config\settings.json` plus a backup | Theme, layout, update preferences and other app settings |
| **App data and metadata** | `%LOCALAPPDATA%\Kestrel\app.db` and related files | Tags, comments, saved view preferences, recent items, favorites, tab session restore and the operation recovery journal |
| **Search index** | `%LOCALAPPDATA%\Kestrel\index.db` (only if you opt in) | Local SQLite FTS5 index of locations you explicitly add; extracted text only if you enable content search |
| **Logs** | `%LOCALAPPDATA%\Kestrel\logs\` | Rotating diagnostic logs, `panic.log` and `ui-errors.log` recording app version, error message and developer contact details when something fails |
| **Diagnostics exports** | `%LOCALAPPDATA%\Kestrel\diagnostics\` | Created only when you click **Export diagnostics**: a local zip of logs, versions and settings, never file contents (paths are redacted if you enable that option) |
| **Downloaded updates** | `%LOCALAPPDATA%\Kestrel\updates\` | Installer packages downloaded after an update notification, verified by size and SHA-256 when GitHub publishes a digest |
| **Caches** | `%LOCALAPPDATA%\Kestrel\cache\` | Local thumbnail, icon, view and preview caches so browsing stays fast |
On **Linux** the equivalent files live under the XDG directories used by Kestrel (`~/.config/kestrel`, `~/.local/share/kestrel`, `~/.cache/kestrel`, `~/.local/state/kestrel/logs`). On **macOS** they live under `~/Library/Application Support/Kestrel` (settings, app database, search index, diagnostics), `~/Library/Caches/Kestrel` (caches and staged previews) and `~/Library/Logs/Kestrel` (rotating logs). Portable mode stores its data next to the application executable. You can delete these folders at any time. Uninstalling the app removes the program but leaves your settings, tags and logs in place unless you remove them yourself.

## When Kestrel uses the network
Kestrel makes network requests only in the following cases:
- **Update checks (optional, on by default).** When update checks are enabled, Kestrel requests the public GitHub Releases API for the repository configured in **Settings → About & Updates** (default `malikrajat/kestrel`): `https://api.github.com/repos/<owner>/<repo>/releases/latest` for the Stable channel, or `.../releases?per_page=20` for the Beta channel. If a newer release exists and you choose to download it, Kestrel downloads the matching installer or macOS universal `.dmg` from `https://github.com/<owner>/<repo>/releases/download/...` and verifies its size and SHA-256 digest when one is published. Nothing is downloaded or installed automatically. GitHub receives your IP address, the app's User-Agent (`Kestrel/<version>`) and standard request metadata under GitHub's Privacy Statement. Kestrel sends no identifiers, file names or usage data with these requests. You can turn update checks off or clear the repository field at any time.
- **Nearby Transfer (optional, off by default).** When you enable Nearby Transfer and send or receive files, Kestrel discovers devices on your local network using UDP broadcast on port 47823 and connects directly to the chosen device on TCP port 47824 over mutually authenticated TLS. Windows, Linux and macOS use the same protocol. Files travel only between the two devices on your LAN; there is no cloud relay, no internet service and no account. The discovery broadcast and transfer connection are not used for anything else.
- **Links you click.** Buttons such as this website, the developer portfolio, GitHub repository or bug report link open in your default browser only when you click them.
- **Microsoft Store builds.** If you installed Kestrel from the Microsoft Store, updates are delivered by the Microsoft Store; the app itself does not download or install Store updates.
- **Operations you start through your operating system.** Network drives, SMB shares and cloud placeholder files are handled by Windows, Linux or macOS (Finder network mounts and the macOS Keychain for remembered credentials) and the provider clients installed on your machine. Kestrel makes no cloud-provider API calls, does not link Apple services such as iCloud authentication, AirDrop, Handoff or Continuity, and stores no cloud accounts.

## Diagnostics and indexing
**Search indexing is opt-in.** A fresh install has no indexed locations. You choose folders in **Settings → Search**, and content extraction is off by default. Extracted text, when enabled, is stored only in the local index database. If `index.db` is corrupted it is preserved as `index.corrupt-*.db` and rebuilt automatically. Network, UNC and disabled folders are searched live and never indexed.
**Logs stay local and are never uploaded.** When an error occurs, Kestrel writes a local entry to its rotating logs and/or `ui-errors.log`. Entries include the app version, operating system, error message or stack and developer contact details; they never include file contents. Nothing is sent automatically; there is no remote logging service. **Export diagnostics** creates a local zip that you may choose to share with the developer. If you enable **Redact paths**, configured path-like fields and log file paths are replaced in the export.

## Permissions
- **Internet (`internetClient`):** used only for optional GitHub update checks and links you open.
- **Full trust (`runFullTrust`) on Windows/MSIX:** Kestrel is a desktop file manager and needs normal access to the files and folders you browse, copy, move, tag or move to the Recycle Bin, and to local storage for its metadata database.
- **Administrator / root / macOS authorization (optional, on demand):** only when you press the Volume Hub raw scan or open an action that needs raw disk access, the system UAC, `pkexec` or macOS administrator authorization prompt opens a one-shot helper that reads partition metadata or serves bounded ranges for the confirmed volume. It leaves no background service or kernel driver and exits when closed; volume passwords are sent only to the local helper, zeroized after the attempt and never logged or saved.
- Kestrel does not request camera, microphone, location, contacts, calendar, phone-call or background-task permissions.

## Your choices and deleting data
- Turn off update checks or clear the update repository in **Settings → About & Updates**.
- Leave Nearby Transfer disabled, or forget allowed devices in **Settings → Nearby Transfer**.
- Remove indexed locations, rebuild or clear the local index in **Settings → Search**.
- Export settings as JSON, or reset individual sections / all settings, in **Settings → Advanced**.
- Delete the data folders listed above at any time, or use **Export diagnostics** only when you decide to share a report.
- Clear this website's local storage in your browser to remove its theme, water and keymap preferences.
- Block or delete measurement cookies (such as `_ga`) in your browser, or use an ad/tracker blocker, to stop website measurement.

## Children and sensitive data
The Kestrel app does not knowingly collect personal information from anyone, including children, and does not process payment data, health data, location data or biometric data. The website's analytics are aggregate traffic measurements and are not directed at children.

## International users
Because the Kestrel app does not collect or transmit personal data to the developer, there is no international transfer of app data. Website analytics and hosting-provider request data are processed by Google and Cloudflare as described above, which may involve processing outside your country.

## Changes and contact
If this policy changes, the updated version will be published at this address with a new effective date and, where appropriate, noted in the app's release notes.
Questions about privacy can be sent through the [contact page](https://kestrel.rajatmalik.dev/contact/), the developer's website at [rajatmalik.dev](https://rajatmalik.dev/), or the public repository's issue tracker at [github.com/malikrajat/kestrel](https://github.com/malikrajat/kestrel/issues).
