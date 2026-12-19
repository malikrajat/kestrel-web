/**
 * Submits every URL in public/sitemap.xml to IndexNow (Bing, Yandex, Seznam,
 * Naver and other participating engines). The key file lives in public/ as
 * `<key>.txt` and must already be deployed at https://kestrel.rajatmalik.dev/<key>.txt.
 *
 * Usage:
 *   npm run indexnow            # submit the full sitemap
 *   npm run indexnow -- --dry-run
 *
 * No secrets are needed: the key is public by design and lives in the URL.
 */
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const HOST = 'kestrel.rajatmalik.dev';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const dryRun = process.argv.includes('--dry-run');

const keyFiles = (await readdir(PUBLIC)).filter((name) => /^[a-f0-9]{32}\.txt$/i.test(name));
if (keyFiles.length !== 1) {
  console.error(`Expected exactly one IndexNow key file in public/ (32 hex chars + .txt), found ${keyFiles.length}.`);
  process.exit(1);
}
const keyFile = keyFiles[0];
const key = (await readFile(join(PUBLIC, keyFile), 'utf8')).trim();
if (key !== keyFile.replace(/\.txt$/, '')) {
  console.error(`${keyFile} does not contain its own key.`);
  process.exit(1);
}

const sitemap = await readFile(join(PUBLIC, 'sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).filter((url) => url.startsWith(`https://${HOST}/`));
if (!urlList.length) {
  console.error('No URLs found in public/sitemap.xml');
  process.exit(1);
}

const payload = {
  host: HOST,
  key,
  keyLocation: `https://${HOST}/${keyFile}`,
  urlList,
};

if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
const body = await response.text();
console.log(`IndexNow responded ${response.status} ${response.statusText} for ${urlList.length} URLs.`);
if (body.trim()) console.log(body.trim());
if (!response.ok) process.exit(1);
