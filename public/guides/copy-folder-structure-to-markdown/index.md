# Copy a folder structure as Markdown or text.

> Capture a folder tree as Markdown, relative paths, file URLs or absolute paths without screenshots, using Kestrel's developer copy tools — and share structure without leaking private paths.

- Canonical URL: https://kestrel.rajatmalik.dev/guides/copy-folder-structure-to-markdown/
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on 2026-12-26.

---

Guide · Developer workflow
Explaining a project layout in a README, an issue or an AI prompt usually ends with either a screenshot nobody can search or a request to “just run `tree`”. Kestrel puts the tree and the path you need on the clipboard straight from the file manager — no terminal, no extension and no upload.

## The two copy tools
Kestrel has developer copy options in the right-click menu for any selection. They run locally — the text goes to your clipboard and nowhere else.
- **Copy Path As** — right-click a selection to copy its path in one of several formats: absolute path, path relative to the current folder, quoted path, Unix-style or quoted Unix path, `file://` URL, parent folder path, or a Markdown link.
- **Copy Folder Structure** — right-click a folder (or the empty background inside a folder) to copy a bounded tree of what is inside. Heavy dependency and VCS folders such as `node_modules`, `target` and `.git` are marked as skipped rather than dumped in full.
- **Quick path copy** — `Ctrl`+`Shift`+`C` copies the path of the current selection when you do not need a special format.
**Open in Terminal** and **Open in Editor / IDE** sit in the same menu when Kestrel detects a terminal or editor.

## Copy Path As: which format when
For a file at `C:\Users\you\Projects\app\src\main.ts`, the useful variants look roughly like this:
| Format | Typical output | Best for |
| --- | --- | --- |
| Absolute | `C:\Users\you\Projects\app\src\main.ts` | Pasting into a terminal, File Explorer or an app dialog. |
| Relative to current folder | `src\main.ts` | READMEs, code comments, issue reports and prompts that should stay portable. |
| Quoted | `"C:\Users\you\My Project\src\main.ts"` | Paths containing spaces in a shell command. |
| Unix-style | `src/main.ts` or `/c/Users/you/...` | Git Bash, WSL notes, cross-platform docs. |
| file:// URL | `file:///C:/Users/you/Projects/app/src/main.ts` | Markdown or HTML links that open locally. |
| Markdown link | `[main.ts](src/main.ts)` | Docs, changelogs and chat messages that render Markdown. |
Use relative paths or Markdown links whenever the text will be shared — they read the same on every machine and do not expose your user name.

## Copy Folder Structure step by step
- Open the project folder in Kestrel.
- Right-click the folder in the sidebar, in the file list, or on empty background inside it.
- Choose **Copy Folder Structure**. Kestrel walks a bounded tree; heavy dependency and VCS folders (`node_modules`, `target`, `.git`) are marked skipped so the output stays readable.
- Paste into your README, issue, notes or prompt. Trim anything you do not want to share.
- For a specific file inside that tree, right-click it → **Copy Path As** → **Markdown link** or **Relative** and add it next to the structure.
The copied structure is a snapshot; it does not keep updating. Copy it again after adding or renaming folders.

## Using it in docs and AI prompts
A folder structure is often the cheapest context you can give a person or a language model. Instead of pasting a screenshot, paste text — it is searchable, diffable and accessible to screen readers. A useful pattern is: the file tree first, then the specific files you want to discuss as relative Markdown links. For example, a README section can show a layout like this:
```
app/
├── src/
│   ├── main.ts
│   └── ui/
├── tests/
└── package.json
```
That snippet is just an example of the kind of text you can paste. You can pair it with Kestrel’s **Calculate SHA-256** action in the same context menu when you need to identify a file, or **Open in Terminal** when you want to run `tree` yourself with custom filters.

## Keep private paths out
- **Your clipboard is local.** Kestrel copies text to your machine’s clipboard; it has no telemetry or cloud service, and nothing is uploaded by the copy action.
- **Paths leak user names and project names.** Prefer relative, Unix-style or Markdown-link formats in public issues and prompts. Avoid absolute paths when pasting into a chat with a hosted model or a public issue tracker.
- **Check the tree before sending.** Even a bounded structure can reveal internal project names, client names or folder conventions. Read it once before hitting send.
- **Heavy folders are skipped.** That keeps the output useful and avoids accidentally listing thousands of dependency files.

### Keep reading
- [Finder-style browsing on Windows 11: Columns, Quick Look, tags and Stacks](https://kestrel.rajatmalik.dev/guides/finder-style-file-manager-windows/)
- [How to choose a private, offline file manager for Windows 11](https://kestrel.rajatmalik.dev/guides/private-file-manager-windows/)
- [How to transfer files between Windows and Linux without the cloud](https://kestrel.rajatmalik.dev/guides/transfer-files-windows-linux-without-cloud/)
**Developer tools, no terminal required.** Copy Path As, Copy Folder Structure, Open in Terminal and Calculate SHA-256 are built into Kestrel on Windows 11, Linux and macOS.
