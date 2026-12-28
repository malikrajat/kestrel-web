# How to choose a private, offline file manager for Windows 11.

> A practical checklist for choosing a file manager that does not phone home: offline operation, telemetry, local indexing, network calls, open-source code and checksum verification.

- Canonical URL: https://kestrel.rajatmalik.dev/guides/private-file-manager-windows/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-26.

---

Guide · Privacy
Every file manager shows you your files. The question a privacy page rarely answers is what the file manager shows *other people* about your files. This guide is a practical checklist for judging any Windows file manager — including Kestrel — on what it does offline, what it stores, what it sends and whether you can verify the answer yourself.

## Why “private” needs questions
A file manager normally sees more of your computer than almost any other app: every folder you open, every file name, every thumbnails, sometimes document text and your search history. Most mainstream file managers bundle a cloud driver, a telemetry SDK or a search index that syncs. None of that is always bad — but you should know it is happening.
“We respect your privacy” is not a feature. The useful questions are narrower: can the app do its job with the network cable pulled? Where does its search index live? Which background services does it start? And can you check the source and the installer digest?

## The seven-question checklist
Ask these of any file manager before you trust it with your folder tree.
| Question | Green flag | Red flag |
| --- | --- | --- |
| Does it work with the network off? | Browsing, previews, copy/move, archives, search and settings work offline. | Core browsing asks you to sign in, or search only works through a server. |
| What does it send automatically? | No analytics, telemetry, tracking, remote logging, crash uploads or ad SDKs; update checks are optional and can be cleared. | An account, credit card, “anonymous usage statistics” you cannot turn off, or an embedded browser/analytics SDK. |
| Where is the search index? | Local file; no folder indexed until you choose one; content extraction off by default. | An index built into your Home folder on first launch without asking. |
| What do cloud features do? | Reads only sync roots the OS already manages; no provider API calls and no stored accounts. | Asks you to connect Google Drive, OneDrive or Dropbox with OAuth to browse local files. |
| Is it open source? | Source code and licence are public; you can build it yourself. | Closed binaries only, with claims that cannot be checked. |
| Can you verify the download? | Published SHA-256 checksum matching the served file; signed releases where possible; clear signing status. | No checksum, “latest” links that silently change, or no disclosure that the build is unsigned. |
| What about LAN and sharing features? | Opt-in, local-network only, encrypted and paired; off until you enable it. | Nearby sharing enabled by default, or routed through a relay server. |

## How to test a file manager yourself
- **Start with the network off.** Disable Wi-Fi/Ethernet, open the app, browse a few folders, preview files, search an unindexed folder, copy and rename something. If core work still succeeds, the app is genuinely local.
- **Watch the firewall.** The first time the app makes an outbound request, Windows Defender Firewall or a network monitor records it. Optional update checks should be explainable and switchable; unexpected analytics endpoints are not.
- **Find the data directory.** Search `%APPDATA%` and `%LOCALAPPDATA%` for the app’s folder. Look at the settings file, logs and any database. Confirm the paths match what the privacy notice claims.
- **Read the privacy notice like a spec.** It should name every optional service (update feeds, forms, captchas), what triggers it and how to turn it off. Vague “trusted partners” wording fails.
- **Verify the checksum before running.** In PowerShell, after downloading: `(Get-FileHash .\Kestrel_x64-setup.exe -Algorithm SHA256).Hash` Compare it character-for-character with the digest published on the download page. If the build is unsigned, the page should say so — as Kestrel’s does.
```
(Get-FileHash .\Kestrel_x64-setup.exe -Algorithm SHA256).Hash
```
- **Check the source if it is open.** For a Tauri app, look for the dependency list, network plugins, updater configuration and the permission allowlist. Reproducible-looking answers are better than promises.

## How Kestrel answers the checklist
Kestrel is a fast, native file manager for Windows 11, Linux and macOS (one universal app for Apple Silicon and Intel) built by one developer and released under the MIT licence. Here is how it maps to the same questions — with limits stated plainly.
- **Offline by default.** Browsing, previews, file operations, archive browsing, search, New-menu templates and settings work with no network connection. The only online feature enabled by default is an optional GitHub Releases update check for the repository you configure; you can turn it off or clear the repository in Settings.
- **No telemetry, accounts, credit card or remote logging.** No analytics, advertising, tracking, remote-logging or crash-upload SDK, no sign-in and no payment details. Files, tags, comments, settings, local diagnostic logs and the search index stay on your computer under `%APPDATA%\Kestrel` and `%LOCALAPPDATA%\Kestrel` on Windows, the XDG directories on Linux, or `~/Library/Application Support/Kestrel`, `~/Library/Caches/Kestrel` and `~/Library/Logs/Kestrel` on macOS. Your data is your data.
- **Lightweight and fast where it counts.** With no Electron, no bundled Chromium and no Node runtime, the standalone installer is 5.3 MB (MSI fallback 4.59 MiB, MSIX 3.74 MiB), Kestrel’s own process uses 41.4 MB working set / 12.9 MB private at idle, idle CPU is 0.0%, cold start to interactive is 804 ms p50, scanning 100,000 entries takes 196 ms, and a 256 MiB copy reaches 95.3% of native speed on the reference machine. The full seven-process WebView2 memory total (465.8 MB WS / 193.0 MB private) is disclosed in the methodology note.
- **Opt-in local search.** A fresh install has no indexed locations until you add one in Settings. Content extraction is off by default. Indexed search uses a local SQLite FTS5 database; unindexed folders can be searched live with progress and Cancel.
- **Cloud roots without cloud APIs.** Kestrel detects sync roots the operating system already manages (OneDrive, Dropbox, Google Drive, Nextcloud and similar) and makes no provider API calls or stored cloud accounts. OS-mediated SMB/cloud operations go through the OS and its providers.
- **Nearby Transfer is opt-in and LAN-only.** Off by default. When enabled on both devices, it discovers peers over UDP 47823 and transfers directly on TCP 47824 over mutually authenticated TLS using ephemeral certificates and a six-digit pairing code. Windows, Linux and macOS all speak the same protocol. There is no cloud relay.
- **Open source.** Source, licence and build instructions live at [github.com/malikrajat/kestrel](https://github.com/malikrajat/kestrel). It is built with Tauri 2, a Rust backend and a React/TypeScript interface — no Electron, no bundled Chromium runtime.
- **Verifiable download.** The [download section](https://kestrel.rajatmalik.dev/#download) publishes the SHA-256 digest of the exact installer it serves (and the `.sha256` sidecar sits next to the file). The current Windows installer is an unsigned release-candidate build and the Microsoft Store identity is still pending; the site says so rather than hiding it. The macOS universal `.app`/`.dmg` is built from the same source with `pnpm dist:mac`; local builds are unsigned unless Apple Developer signing/notarization credentials are configured, and real-Mac interactive QA remains manual.
![Kestrel Settings Appearance panel in the dark theme, with theme, accent colour, density, UI font scale, reduced motion and toolbar label options.](https://kestrel.rajatmalik.dev/screenshots/settings-dark.webp)
*Kestrel’s Settings → Appearance in the dark theme. Search indexing, content extraction and Nearby Transfer each have their own opt-in switches elsewhere in Settings.*
**One honest caveat:** no third-party file manager can switch off Windows’ own operating-system telemetry or Microsoft account services. Kestrel keeps its own behaviour local; your OS settings remain yours to manage. Read the [full privacy notice](https://kestrel.rajatmalik.dev/privacy/) for every stored file and optional network request.

## What to still watch for
Privacy is not the only axis. Kestrel’s current limits are documented on the site: the Windows installer is unsigned and the Microsoft Store identity is pending; local macOS builds are unsigned unless Apple Developer signing/notarization is configured, no signed `.dmg` is hosted here, and real-Mac QA remains manual. In-app volume browsing opens NTFS, ext2/3/4, APFS and HFS+ read-only; only FAT12/16/32 and exFAT can be edited in-app after explicit consent. ext4/HFS+ write helpers and BitLocker/LUKS unlock engines are gated and not shipped, FileVault APFS unlock has not been validated on a real FileVault image, and btrfs/XFS/ReFS/classic HFS/swap/LVM2 are detect-only. In-app MTP browsing for phones is deferred to the system file manager fallback, RAR archives can be read only when 7-Zip is installed (creation is not supported), folder compare is a read-only preview rather than a two-way sync, secure delete is best-effort on SSDs and copy-on-write file systems, plugins are managed from Settings with automatic context-menu insertion not wired yet, Apple-only AirDrop/Handoff/iCloud authentication are out of scope, and the interface ships in English. Judge the app on those too.

### Keep reading
- [Finder-style browsing on Windows 11: Columns, Quick Look, tags and Stacks](https://kestrel.rajatmalik.dev/guides/finder-style-file-manager-windows/)
- [How to transfer files between Windows and Linux without the cloud](https://kestrel.rajatmalik.dev/guides/transfer-files-windows-linux-without-cloud/)
- [Kestrel’s full privacy notice](https://kestrel.rajatmalik.dev/privacy/) · [How Kestrel compares with Explorer and Finder](https://kestrel.rajatmalik.dev/#compare)
**Kestrel is free, MIT licensed and local by default.** Windows 11+, Linux and macOS 11+ universal; no account, no credit card, no telemetry, no cloud.
