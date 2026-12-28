# Finder-style browsing on Windows 11, without the Mac.

> What Finder habits such as Miller columns, Quick Look, tags, Stacks and Smart Folders look like on Windows 11, how Kestrel rebuilds them natively, and where File Explorer still fits.

- Canonical URL: https://kestrel.rajatmalik.dev/guides/finder-style-file-manager-windows/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-26.

---

Guide · Browsing
People who like macOS Finder usually mean a few specific habits: columns you can drill through, Space to preview a file without opening an app, colourful tags, saved searches that stay fresh and a big friendly icon grid. Those habits are not Apple-only ideas. Here is how they translate to Windows 11 — and how Kestrel rebuilds them natively rather than running Finder or cloning Explorer.

## What “Finder-style” actually means
Kestrel is a fast, native file manager for Windows 11, Linux and macOS built from scratch with Tauri 2, a Rust backend and a React and TypeScript interface. It is not a fork of Windows File Explorer or macOS Finder; Finder concepts are re-implemented natively for Windows, Linux and macOS alongside Explorer’s file operations — one window with both sets of habits. On macOS, Kestrel is one universal app for Apple Silicon and Intel with native Finder, Quick Look, AppKit clipboard and drag-out, Trash with Put Back, and the macOS-style keyboard preset by default. Apple-only services such as AirDrop, Handoff and iCloud authentication remain out of scope.
| Finder habit | What Kestrel does | Shortcut |
| --- | --- | --- |
| Miller columns | Drill through nested folders in columns, with a preview shelf and sibling-folder menus on column headers. | `←` / `→` |
| Quick Look | Preview images, PDFs, text, code, CSV/JSON, Markdown, sanitized HTML, Office text, audio, video and archives over the folder. | `Space` |
| Tags | Colour tags with a dot and a real label; filter by multiple tags, drag items onto tags and manage tags in Settings. | Context menu |
| Stacks | Group loose files into tidy piles in Icons and Tiles views; per-folder sort, grouping and icon size are remembered. | View menu |
| Smart Folders | Save a search with criteria, scopes, default view and pin state; it updates live as files and the index change. | Search → Save |
| Tabs & split view | Tear a tab into a new window, reopen closed tabs, restore a session, or split two independent panes. | `Ctrl`+`T` · `Ctrl`+`Shift`+`D` |

## Columns you can drill through
In Columns view, each folder opens the next column to the right. Press `←` and the parent column selects the child you came from, so moving back and forth never loses your place. A preview shelf on the right shows the selected item with actions and metadata, and the final **Item Info** column gathers kind, size, dates, title, author, artist, album, dimensions, duration, tags, comments, path and folder contents. Column headers show item counts (including selected/total) and offer sibling-folder menus for sideways jumps; column widths are remembered per folder, and a single click immediately refreshes Preview and Details.
![Kestrel Columns view drilling from Users into Documents, Projects and plan.md, with a preview shelf on the right.](https://kestrel.rajatmalik.dev/screenshots/views-columns.webp)
*Columns view in Kestrel with the preview shelf open on plan.md. Real capture of the production UI using the built-in demo file set.*

## Quick Look with Space
Select anything and press `Space`. Quick Look opens over whatever you are doing — no double-click, no separate app launch. Arrow keys keep moving through the folder underneath, `Alt`+`Shift`+`Space` toggles full screen, and `Esc` returns focus to the file view.
Previews cover images (with rotate/undo), PDFs through the bundled PDF.js viewer, text and code, CSV/JSON/XML, Markdown, sanitized HTML/SVG, Office and ODF text, audio and video where the platform codecs support them, archive listings, fonts and metadata cards. Markdown and HTML previews strip scripts, inline handlers, remote images and unsafe links; links open only through allowlisted HTTPS hosts. If you prefer panes to overlays, docked Preview and Details panes toggle with `Alt`+`P` and `Alt`+`Shift`+`P`.
![Quick Look preview over the Documents folder with Open, Open With, Share, Nearby Transfer, Open in Terminal and Calculate SHA-256 actions.](https://kestrel.rajatmalik.dev/screenshots/flow-quicklook.webp)
*Quick Look over the Documents folder, with actions for the selected file in the side panel.*

## Tags, Stacks, Smart Folders and tabs
- **Tags** are colour dots with accessible text labels — colour is never the only indicator. Filter by several tags at once (AND), drag files onto a sidebar tag, or edit tags from the context menu, sidebar or Get Info.
- **Stacks** gather loose items into piles in Icons and Tiles views, while per-folder view, sort, grouping and column widths are remembered automatically. Seven views are available: Icons, Tiles, Content, List, Details, Columns and Gallery.
- **Smart Folders** save any search — its tokens, scopes, default view/sort/group and pin state — and update live as files or the index change. The query language includes tokens such as `kind:`, `ext:`, `name:`, `tag:`, `size:`, `modified:`, `content:` and more.
- **Tabs** tear off into new windows or drag between windows. `Ctrl`+`Shift`+`T` reopens a closed tab, and the next session restores where you left off.
- **Spring-loaded folders** open when you drag a file over them; keep dragging to go deeper, then drop. Right-drag offers copy, move or alias.

## The Windows power is still there
Finder flow is only half the story. Kestrel keeps the Windows file-management muscle:
- `Win`+`Shift`+`E` opens or focuses Kestrel from anywhere; `Win`+`E` still opens File Explorer. A lightweight helper keeps the shortcut alive after you close the window and starts with Windows.
- Taskbar Jump List entries for New Window, New Tab, Home, Desktop, Documents, Downloads, Pictures, Settings and recent places.
- New-menu templates that work offline without an office suite: Bitmap, Word (`.docx`), PowerPoint (`.pptx`), Excel (`.xlsx`), ZIP, Folder, Shortcut and Text Document.
- Sort and View menus with Sort by / Group by submenus, plus per-column header menus in Details for sorting, grouping, selection, fitting, resetting widths and hiding columns.
- Shell context menus with Kestrel’s actions plus a delta-only “Show more options” for classic verbs, so commands are never duplicated.
- Drives with capacity bars and native drive tools, mapped SMB drives, detected cloud sync roots, WSL distro shortcuts, native properties/sharing/history bridges, and a default-file-manager hook.
- Streaming copy and move with pause, resume, cancel, speed and ETA in the Job Center; conflict choices Replace, Skip, Keep Both, Merge and apply-to-all; undo/redo and a crash-recovery journal.
- Linux is a first-class target too: Wayland first with X11 supported, XDG launchers, portals, GVFS mounts/eject and freedesktop Trash with Put Back. AppImage, .deb and .rpm packages come from the same release workflow.
- macOS is a universal Mac app: `pnpm dist:mac` builds one `.app` + `.dmg` for Apple Silicon and Intel, with Finder/Quick Look integration, Keychain network mounts, `diskutil`/`hdiutil` drives and Disk Utility, macOS Trash with Put Back, AppKit clipboard and drag-out, and the macOS-style keyboard preset by default. Local builds are unsigned unless Apple Developer signing/notarization is configured, and real-Mac interactive QA remains manual.

## Where File Explorer still fits
Kestrel is honest about gaps. The in-app volume browser opens readable foreign partitions and disk images: NTFS, ext2/3/4, APFS and HFS+ stay read-only, while FAT12/16/32 and exFAT can be edited in-app only after explicit consent; dirty, hibernated or OS-mounted volumes stay read-only, ext4/HFS+ write helpers and BitLocker/LUKS unlock engines are gated and not shipped, and btrfs/XFS/ReFS/classic HFS/swap/LVM2 are detect-only. In-app MTP browsing for phones and portable devices is deferred to the system file manager fallback; RAR archives can be read only when 7-Zip is installed and RAR creation is not supported; folder compare is a read-only preview, not a two-way sync; secure delete is best-effort and cannot guarantee erasure on SSDs or copy-on-write file systems; plugins are managed and tested from Settings and automatic context-menu insertion is not wired yet; and the interface ships in English. The current Windows installer is an unsigned release candidate and the Microsoft Store identity is still pending; the macOS universal app is built from source with `pnpm dist:mac`, is unsigned unless Apple signing/notarization is configured, and real-Mac QA remains manual. If you need those today, File Explorer or another tool may still be the right fallback — Kestrel is designed to sit beside it, not break it.

### Keep reading
- [How to choose a private, offline file manager for Windows 11](https://kestrel.rajatmalik.dev/guides/private-file-manager-windows/)
- [How to transfer files between Windows and Linux without the cloud](https://kestrel.rajatmalik.dev/guides/transfer-files-windows-linux-without-cloud/)
- [Copy a folder structure as Markdown or text for docs and AI prompts](https://kestrel.rajatmalik.dev/guides/copy-folder-structure-to-markdown/)
- [The side-by-side comparison table on the home page](https://kestrel.rajatmalik.dev/#compare)
**Windows power. Finder flow. Kestrel speed.** Free, MIT licensed, completely private, offline and fast on Windows 11, Linux and macOS.
