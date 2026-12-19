/**
 * Regenerates 720px-wide WebP variants of the home page screenshots so phones
 * do not download 1440px captures. The full-size originals stay the source of
 * truth; index.html references both through srcset.
 * Run with `node tools/make-responsive-shots.mjs`.
 */
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAMES = [
  'hero-window',
  'views-icons',
  'views-tiles',
  'views-list',
  'views-details',
  'views-columns',
  'views-gallery',
  'flow-quicklook',
  'flow-command-palette',
];
const WIDTH = 720;
const HEIGHT = 450;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body></body></html>');
  for (const name of NAMES) {
    const source = await readFile(join(ROOT, 'public', 'screenshots', `${name}.webp`));
    const dataUrl = `data:image/webp;base64,${source.toString('base64')}`;
    const result = await page.evaluate(
      async ({ dataUrl, width, height }) => {
        const img = new Image();
        img.src = dataUrl;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        return canvas.toDataURL('image/webp', 0.78);
      },
      { dataUrl, width: WIDTH, height: HEIGHT },
    );
    const out = Buffer.from(result.split(',')[1], 'base64');
    const target = join(ROOT, 'public', 'screenshots', `${name}-720.webp`);
    await writeFile(target, out);
    console.log(`${name}-720.webp: ${(out.length / 1024).toFixed(1)} KB (from ${(source.length / 1024).toFixed(1)} KB)`);
  }
} finally {
  await browser.close();
}
