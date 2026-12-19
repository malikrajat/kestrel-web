/**
 * Regenerates the PWA / touch icons from public/favicon.svg in Chromium so
 * the site ships crisp 180, 192 and 512 px PNGs alongside the SVG.
 * Run with `node tools/make-icons.mjs` after changing the favicon.
 */
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = await readFile(join(ROOT, 'public', 'favicon.svg'), 'utf8');
const svgData = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

const outputs = [
  { file: 'public/apple-touch-icon.png', size: 180, pad: 0.14, background: '#04101f' },
  { file: 'public/icons/icon-192.png', size: 192, pad: 0, background: 'transparent' },
  { file: 'public/icons/icon-512.png', size: 512, pad: 0, background: 'transparent' },
  { file: 'public/icons/icon-maskable-512.png', size: 512, pad: 0.18, background: '#04101f' },
];

const browser = await chromium.launch();
try {
  for (const item of outputs) {
    const page = await browser.newPage({
      viewport: { width: item.size, height: item.size },
      deviceScaleFactor: 1,
    });
    const inner = Math.round(item.size * (1 - item.pad * 2));
    await page.setContent(
      `<!doctype html><html><head><style>
        html,body{margin:0;width:${item.size}px;height:${item.size}px;background:${item.background};}
        img{display:block;width:${inner}px;height:${inner}px;margin:${Math.round(item.size * item.pad)}px;}
      </style></head><body><img src="${svgData}" alt="" /></body></html>`,
      { waitUntil: 'load' },
    );
    await page.evaluate(() => {
      const img = document.querySelector('img');
      return img && img.decode ? img.decode() : null;
    });
    const buffer = await page.screenshot({
      path: join(ROOT, item.file),
      omitBackground: item.background === 'transparent',
      type: 'png',
    });
    await writeFile(join(ROOT, item.file), buffer);
    console.log(`${item.file} (${item.size}px, ${(buffer.length / 1024).toFixed(1)} KB)`);
    await page.close();
  }
} finally {
  await browser.close();
}
