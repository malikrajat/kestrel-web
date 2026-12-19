/**
 * Regenerates public/llms-full.txt from the rendered home page, so the
 * Markdown copy cannot drift from the visible copy. Requires `npm run build`
 * first (vite preview serves dist/).
 */
import { chromium } from '@playwright/test';
import { copyFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensurePreview } from './server.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const server = await ensurePreview();
const browser = await chromium.launch();

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(server.url, { waitUntil: 'networkidle' });

  const body = await page.evaluate(() => {
    const main = document.querySelector('main');
    if (!main) throw new Error('No <main> on the page');
    const clone = main.cloneNode(true);

    // Remove navigation controls and decorative widgets that are not prose.
    clone
      .querySelectorAll(
        'script, style, svg, button, .float, .ticker, .window, .anatomy, .nearby-visual, .job-demo, .compare-hint, .views-note, .hero__media, .query-demo__note, .mini-options, .undo-strip, .preset-switch, .about-card__mark',
      )
      .forEach((el) => el.remove());
    clone.querySelectorAll('[hidden]').forEach((el) => el.removeAttribute('hidden'));
    clone.querySelectorAll('details').forEach((details) => details.setAttribute('open', ''));

    const out = [];
    const blockTags = new Set(['H1', 'H2', 'H3', 'H4', 'P', 'LI', 'DT', 'DD', 'SUMMARY', 'TR', 'PRE', 'FIGCAPTION']);
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_ELEMENT);
    let table = null;
    let rowIndex = 0;
    let node;

    const clean = (value) => (value || '').replace(/\s+/g, ' ').trim();
    const push = (line) => {
      if (!line) return;
      if (out[out.length - 1] === line) return;
      out.push(line);
    };

    while ((node = walker.nextNode())) {
      if (!blockTags.has(node.tagName)) continue;
      if (node.closest('[aria-hidden="true"]')) continue;

      const tag = node.tagName;
      if (tag === 'P' && node.closest('li, td, th, summary')) continue;
      if (tag === 'LI' && node.parentElement?.closest('li')) continue;

      const text = clean(node.textContent);
      if (!text) continue;

      if (tag === 'H1') continue; // the document title is written by the generator
      if (tag === 'H2') {
        table = null;
        push(`\n## ${text}`);
      } else if (tag === 'H3') {
        table = null;
        push(`\n### ${text}`);
      } else if (tag === 'H4') {
        push(`\n#### ${text}`);
      } else if (tag === 'P') {
        if (node.classList.contains('eyebrow')) push(`\n*${text.toUpperCase()}*`);
        else push(text);
      } else if (tag === 'LI') {
        push(`- ${text}`);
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
        const cells = Array.from(node.children).map((cell) => clean(cell.textContent).replace(/\|/g, '\\|'));
        push(`| ${cells.join(' | ')} |`);
        if (rowIndex === 0) push(`| ${cells.map(() => '---').join(' | ')} |`);
        rowIndex += 1;
      } else if (tag === 'PRE') {
        table = null;
        push(`\`\`\`\n${node.textContent.trim()}\n\`\`\``);
      } else if (tag === 'FIGCAPTION') {
        push(`*${text}*`);
      }
    }

    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  });

  const header = `# Kestrel — the home page as Markdown

> Windows power. Finder flow. Kestrel speed.
> A swift, native file manager for Windows 11 and Linux. Free, MIT licensed, no telemetry.

- Canonical URL: https://kestrel.rajatmalik.dev/
- Source: https://github.com/malikrajat/kestrel
- Generated from the rendered home page on 2026-12-19.
- Curated index for language models: https://kestrel.rajatmalik.dev/llms.txt

---
`;

  const output = `${header}\n${body}\n`;
  await writeFile(join(ROOT, 'public', 'llms-full.txt'), output, 'utf8');
  const dist = join(ROOT, 'dist', 'llms-full.txt');
  if (existsSync(join(ROOT, 'dist'))) await copyFile(join(ROOT, 'public', 'llms-full.txt'), dist);
  console.log(`llms-full.txt written (${(output.length / 1024).toFixed(1)} KB)`);
} finally {
  await browser.close();
  await server.stop();
}
