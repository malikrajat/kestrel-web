/**
 * Regenerates the machine-readable Markdown mirrors from the rendered site:
 *   - public/llms-full.txt (home page + documents + guides + press in one file)
 *   - public/<page>/index.md for every static document, guide, press and contact page
 * Requires `npm run build` first (vite preview serves dist/).
 */
import { chromium } from '@playwright/test';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensurePreview } from './server.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SITE_DATE = '2026-12-26';
const SITE = 'https://kestrel.rajatmalik.dev';

const PAGES = [
  '/privacy/',
  '/terms/',
  '/about/',
  '/press/',
  '/guides/',
  '/guides/private-file-manager-windows/',
  '/guides/finder-style-file-manager-windows/',
  '/guides/transfer-files-windows-linux-without-cloud/',
  '/guides/copy-folder-structure-to-markdown/',
  '/contact/',
];

const server = await ensurePreview();
const origin = new URL(server.url).origin;
const browser = await chromium.launch();

async function readPage(path, includeTitle) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    return route.abort();
  });
  try {
    await page.goto(path === '/' ? server.url : `${origin}${path}`, { waitUntil: 'networkidle' });
    return await page.evaluate(() => {
      const SITE = 'https://kestrel.rajatmalik.dev';
      const clean = (value) => (value || '').replace(/\s+/g, ' ').trim();
      const abs = (href) => {
        if (!href) return '';
        try {
          return new URL(href, `${SITE}/`).href;
        } catch {
          return href;
        }
      };

      function inlineText(node) {
        if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
        if (node.nodeType !== Node.ELEMENT_NODE) return '';
        const tag = node.tagName;
        const children = () => Array.from(node.childNodes).map(inlineText).join('');
        if (tag === 'A') {
          const label = clean(children());
          const href = node.getAttribute('href');
          if (!label) return '';
          if (!href) return label;
          return `[${label}](${abs(href)})`;
        }
        if (tag === 'CODE' || tag === 'KBD') {
          const value = clean(node.textContent);
          return value ? `\`${value}\`` : '';
        }
        if (tag === 'STRONG' || tag === 'B') {
          const value = clean(children());
          return value ? `**${value}**` : '';
        }
        if (tag === 'EM' || tag === 'I') {
          const value = clean(children());
          return value ? `*${value}*` : '';
        }
        if (tag === 'BR') return ' ';
        if (tag === 'SVG' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'BUTTON') return '';
        return children();
      }

      const main = document.querySelector('main');
      if (!main) throw new Error('No <main> on the page');

      const meta = {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        h1: clean(document.querySelector('h1')?.textContent || ''),
      };

      const clone = main.cloneNode(true);
      clone
        .querySelectorAll(
          'script, style, svg, button, noscript, form, nav.toc, .doc-footer, .skip, .captcha, .float, .ticker, .window, .anatomy, .nearby-visual, .job-demo, .compare-hint, .views-note, .hero__media, .query-demo__note, .mini-options, .undo-strip, .preset-switch, .about-card__mark',
        )
        .forEach((el) => el.remove());
      clone.querySelectorAll('[hidden]').forEach((el) => el.removeAttribute('hidden'));
      clone.querySelectorAll('details').forEach((details) => details.setAttribute('open', ''));

      const out = [];
      const blockTags = new Set(['H1', 'H2', 'H3', 'H4', 'P', 'LI', 'DT', 'DD', 'SUMMARY', 'TR', 'PRE', 'FIGCAPTION', 'A']);
      const walker = document.createTreeWalker(clone, NodeFilter.SHOW_ELEMENT);
      let table = null;
      let rowIndex = 0;
      let node;

      const push = (line) => {
        if (!line) return;
        if (out[out.length - 1] === line) return;
        out.push(line);
      };

      while ((node = walker.nextNode())) {
        if (!blockTags.has(node.tagName)) continue;
        if (node.closest('[aria-hidden="true"]')) continue;

        const tag = node.tagName;

        if (tag === 'A') {
          if (node.closest('.share-row')) {
            const label = clean(node.textContent);
            const href = node.getAttribute('href');
            if (label && href) push(`- [${label}](${abs(href)})`);
            continue;
          }
          if (!node.hasAttribute('download') || node.closest('figure')) continue;
          if (node.closest('li, p, td, th, h1, h2, h3, h4, summary, .colophon')) continue;
          const label = clean(node.textContent);
          const href = node.getAttribute('href');
          if (label && href) push(`- [${label}](${abs(href)})`);
          continue;
        }

        if (tag === 'P' && node.closest('li, td, th, summary')) continue;
        if (tag === 'LI' && node.parentElement?.closest('li')) continue;

        const text = clean(inlineText(node));
        if (!text) continue;

        if (tag === 'H1') continue;
        if (tag === 'H2') {
          table = null;
          push(`\n## ${text}`);
        } else if (tag === 'H3') {
          table = null;
          push(`\n### ${text}`);
        } else if (tag === 'H4') {
          push(`\n#### ${text}`);
        } else if (tag === 'P') {
          if (node.classList.contains('eyebrow')) push(`\n*${clean(node.textContent).toUpperCase()}*`);
          else push(text);
        } else if (tag === 'LI') {
          const first = node.firstElementChild;
          if (node.closest('.colophon') && first && (first.tagName === 'STRONG' || first.tagName === 'B')) {
            const label = clean(first.textContent);
            const rest = clean(
              Array.from(node.childNodes)
                .filter((child) => child !== first)
                .map(inlineText)
                .join(' '),
            );
            push(rest ? `- **${label}**: ${rest}` : `- **${label}**`);
          } else {
            push(`- ${text}`);
          }
        } else if (tag === 'DT') {
          push(`- **${text}**`);
        } else if (tag === 'DD') {
          push(`  ${text}`);
        } else if (tag === 'SUMMARY') {
          push(`\n**${text}**`);
        } else if (tag === 'TR') {
          const currentTable = node.closest('table');
          if (currentTable !== table) {
            table = currentTable;
            rowIndex = 0;
            push('');
          }
          const cells = Array.from(node.children).map((cell) =>
            clean(inlineText(cell)).replace(/\|/g, '\\|'),
          );
          push(`| ${cells.join(' | ')} |`);
          if (rowIndex === 0) push(`| ${cells.map(() => '---').join(' | ')} |`);
          rowIndex += 1;
        } else if (tag === 'PRE') {
          table = null;
          push(`\`\`\`\n${node.textContent.trim()}\n\`\`\``);
        } else if (tag === 'FIGCAPTION') {
          const figure = node.closest('figure');
          if (figure) {
            const img = figure.querySelector('img[src]');
            if (img) push(`![${clean(img.getAttribute('alt') || '')}](${abs(img.getAttribute('src'))})`);
            const download = figure.querySelector('a[download][href]');
            push(download ? `[${text}](${abs(download.getAttribute('href'))})` : `*${text}*`);
          } else {
            push(`*${text}*`);
          }
        }
      }

      return {
        ...meta,
        markdown: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(),
      };
    });
  } finally {
    await page.close();
  }
}

try {
  const home = await readPage('/', false);
  const pages = [];
  for (const path of PAGES) {
    const page = await readPage(path, false);
    pages.push({ path, ...page });
  }

  const header = `# Kestrel — the site as Markdown

> Windows power. Finder flow. Kestrel speed.
> A fast, private, offline file manager for Windows 11, Linux and macOS (one universal app for Apple Silicon and Intel). Your data stays on your local machine. Free, MIT licensed, no account, no credit card, no tracking, no telemetry, no cloud.

- Canonical URL: https://kestrel.rajatmalik.dev/
- Source: https://github.com/malikrajat/kestrel
- Download: https://kestrel.rajatmalik.dev/downloads/Kestrel_x64-setup.exe (5,602,797 bytes)
- SHA-256: \`995bfdc57ae13dc9886311a04e688e354e64ab6aea0d6ae55ff1c278edd9eda4\`
- Generated from the rendered pages on ${SITE_DATE}.
- Curated index for language models: https://kestrel.rajatmalik.dev/llms.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json

## Contents

- Home page (below)
${pages.map((page) => `- ${page.h1 || page.title} — ${SITE}${page.path}`).join('\n')}

---

# Home page

${home.markdown}
`;

  const sections = [header];
  for (const page of pages) {
    sections.push(
      `\n---\n\n# ${page.h1 || page.title}\n\n- Canonical URL: ${page.canonical || `${SITE}${page.path}`}\n- Markdown mirror: ${SITE}${page.path}index.md\n\n${page.markdown}\n`,
    );
  }
  const full = sections.join('\n');

  await writeFile(join(ROOT, 'public', 'llms-full.txt'), full, 'utf8');
  if (existsSync(DIST)) await copyFile(join(ROOT, 'public', 'llms-full.txt'), join(DIST, 'llms-full.txt'));

  for (const page of pages) {
    const relativeDir = page.path.replace(/^\/|\/$/g, '');
    const outPath = join(ROOT, 'public', relativeDir, 'index.md');
    const front = `# ${page.h1 || page.title}

> ${page.description}

- Canonical URL: ${page.canonical || `${SITE}${page.path}`}
- Full site Markdown: https://kestrel.rajatmalik.dev/llms-full.txt
- Machine-readable facts: https://kestrel.rajatmalik.dev/kestrel.json
- Generated from the rendered page on ${SITE_DATE}.

---

${page.markdown}
`;
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, front, 'utf8');
    if (existsSync(DIST)) {
      const distPath = join(DIST, relativeDir, 'index.md');
      await mkdir(dirname(distPath), { recursive: true });
      await copyFile(outPath, distPath);
    }
  }

  console.log(`llms-full.txt written (${(full.length / 1024).toFixed(1)} KB); ${pages.length} Markdown mirrors written.`);
} finally {
  await browser.close();
  await server.stop();
}
