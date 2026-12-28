/**
 * Kestrel site audit.
 *
 * Drives the BUILT site in Chromium and asserts behaviour, accessibility,
 * responsive layout, local links, crawler files, theme/water preferences and
 * the published installer checksum. Run `npm run build` first.
 */
import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensurePreview } from './server.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SHA = '995bfdc57ae13dc9886311a04e688e354e64ab6aea0d6ae55ff1c278edd9eda4';
const INSTALLER = 'Kestrel_x64-setup.exe';
const VERSION_PATTERN = /\b(?:v)?1\.3(?:\.\d+)?\b/i;

let passed = 0;
const failures = [];
function check(condition, message) {
  if (condition) passed += 1;
  else failures.push(message);
}
function section(title) {
  console.log(`\n— ${title}`);
}
const near = (value, limit) => value <= limit + 1;
const GTM_ID = 'GTM-N7MLV3HZ';
const TAG_URL = /^https:\/\/(?:[^/]+\.)?(?:googletagmanager\.com|google-analytics\.com|analytics\.google\.com)\//i;

const server = await ensurePreview();
const origin = new URL(server.url).origin;
const browser = await chromium.launch();

function watch(page, sink) {
  page.on('console', (message) => {
    if (message.type() === 'error') sink.console.push(message.text());
  });
  page.on('pageerror', (error) => sink.errors.push(error.message));
  page.on('requestfailed', (request) => sink.failed.push(`${request.method()} ${request.url()}`));
  page.on('request', (request) => {
    const url = request.url();
    if (!/^https?:/i.test(url) || new URL(url).origin === origin) return;
    if (TAG_URL.test(url)) sink.tagManager.push(url);
    else sink.external.push(url);
  });
}
function newSink() {
  return { console: [], errors: [], failed: [], external: [], tagManager: [] };
}
async function stubTagManager(context) {
  await context.route(TAG_URL, async (route) => {
    const url = route.request().url();
    if (/\/gtm\.js/.test(url)) {
      await route.fulfill({ status: 200, contentType: 'application/javascript', body: `/* tag stub for the audit (${GTM_ID}) */` });
    } else {
      await route.fulfill({ status: 204, contentType: 'text/plain', body: '' });
    }
  });
}
function cleanSink(sink) {
  return sink.console.length === 0 && sink.errors.length === 0 && sink.failed.length === 0 && sink.external.length === 0;
}
function describeSink(sink) {
  return JSON.stringify(sink);
}

try {
  /* ====================================================================== *
   * 1. Home page — desktop, dark theme, JavaScript on
   * ====================================================================== */
  section('Home page (desktop, dark)');
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
  await desktop.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await stubTagManager(desktop);
  const page = await desktop.newPage();
  const sink = newSink();
  watch(page, sink);
  const response = await page.goto(server.url, { waitUntil: 'networkidle' });
  check(response && response.status() === 200, 'home responds 200');
  check(sink.console.length === 0 && sink.errors.length === 0 && sink.failed.length === 0 && sink.external.length === 0, `home loads cleanly: ${describeSink(sink)}`);

  const meta = await page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
    h1s: document.querySelectorAll('h1').length,
    h1: document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    theme: document.documentElement.dataset.theme,
    water: document.documentElement.dataset.water,
    jsonLd: document.querySelector('script[type="application/ld+json"]')?.textContent ?? '',
    ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '',
    twitterImage: document.querySelector('meta[name="twitter:image"]')?.getAttribute('content') ?? '',
    twitterCard: document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') ?? '',
    preloadHero: document.querySelector('link[rel="preload"][as="image"]')?.getAttribute('href') ?? '',
    preloadHeroSrcset: document.querySelector('link[rel="preload"][as="image"]')?.getAttribute('imagesrcset') ?? '',
    preloadHeroSizes: document.querySelector('link[rel="preload"][as="image"]')?.getAttribute('imagesizes') ?? '',
    manifest: document.querySelector('link[rel="manifest"]')?.getAttribute('href') ?? '',
    alternates: Array.from(document.querySelectorAll('link[rel="alternate"]')).map((link) => link.getAttribute('href') ?? ''),
    srcsets: Array.from(document.querySelectorAll('img[srcset]')).map((img) => img.getAttribute('srcset') ?? ''),
    imagesMissingDims: Array.from(document.images).filter((img) => !img.getAttribute('width') || !img.getAttribute('height')).length,
    installSteps: Array.from(document.querySelectorAll('.install-steps li')).map((item) => item.textContent?.replace(/\s+/g, ' ').trim() ?? ''),
    shareLinks: Array.from(document.querySelectorAll('.share-strip a')).map((link) => link.getAttribute('href') ?? ''),
    shareTitle: document.querySelector('.share-strip__copy strong')?.textContent?.trim() ?? '',
    googleSiteVerification: document.querySelector('meta[name="google-site-verification"]')?.getAttribute('content') ?? '',
    tagManagerLoader: Boolean(document.querySelector('script[src="/tag-manager.js"]')),
    tagManagerData: Array.isArray(window.dataLayer) && window.dataLayer.some((entry) => entry && entry.event === 'gtm.js' && 'gtm.start' in entry),
  }));
  check(meta.title.startsWith('Kestrel —'), 'home title names Kestrel');
  check(meta.googleSiteVerification === 'lTgQD1uJlZUR7Iqd2vCEJ54on_Gtxdhb-zX2o-NGDJQ', 'home carries the Google Search Console verification meta tag');
  check(meta.tagManagerLoader && meta.tagManagerData, 'home loads Google Tag Manager (GTM-N7MLV3HZ) through the local loader');
  check(sink.tagManager.some((url) => url.includes(`googletagmanager.com/gtm.js?id=${GTM_ID}`)), 'home requests gtm.js for GTM-N7MLV3HZ');
  check(meta.description.length > 110 && meta.description.length <= 165, `home meta description is present and search-sized (${meta.description.length} chars)`);
  check(meta.canonical === 'https://kestrel.rajatmalik.dev/', 'home canonical URL');
  check(meta.h1s === 1, 'exactly one h1 on home');
  check(meta.h1.includes('Completely private.') && meta.h1.includes('Completely offline.') && meta.h1.includes('On your machine.'), 'hero headline leads with privacy');
  check(meta.theme === 'dark', 'dark theme is default under prefers-color-scheme: dark');
  check(meta.water === 'on', 'water is on by default');
  check(meta.ogImage === 'https://kestrel.rajatmalik.dev/og-image.jpg' && meta.twitterImage === meta.ogImage && meta.twitterCard === 'summary_large_image', 'home uses the optimised JPEG social card for Open Graph and Twitter');
  check(meta.preloadHero.includes('hero-window') && meta.preloadHeroSrcset.includes('hero-window-720.webp 720w') && meta.preloadHeroSrcset.includes('hero-window.webp 1440w') && meta.preloadHeroSizes.includes('700px'), 'hero image is preloaded with its responsive 720w/1440w candidates');
  check(meta.manifest === '/site.webmanifest', 'home links the web app manifest');
  check(['/llms.txt', '/llms-full.txt', '/kestrel.json'].every((href) => meta.alternates.includes(href)), 'home advertises llms.txt, llms-full.txt and kestrel.json alternates');
  check(meta.srcsets.length >= 9 && meta.srcsets.every((set) => set.includes('-720.webp 720w') && set.includes('1440w')), 'all nine home screenshots carry 720w/1440w srcset candidates');
  check(meta.imagesMissingDims === 0, 'every home image declares width and height');
  check(meta.installSteps.length === 3 && meta.installSteps.join(' ').includes('Get-FileHash') && meta.installSteps.join(' ').includes('More info') && meta.installSteps.join(' ').includes('Run anyway'), 'download card shows download, verify and SmartScreen install steps');
  check(meta.shareLinks.some((href) => href.includes('twitter.com/intent')) && meta.shareLinks.some((href) => href.includes('reddit.com/submit')) && meta.shareLinks.some((href) => href.includes('news.ycombinator.com')) && meta.shareLinks.some((href) => href.includes('linkedin.com/sharing')) && meta.shareLinks.some((href) => href.startsWith('mailto:')) && meta.shareTitle.includes('word of mouth'), 'footer offers plain share links for the main networks plus email');
  const heroPromiseText = (await page.locator('.hero__promise').innerText()).replace(/\s+/g, ' ');
  check(heroPromiseText.includes('Your data stays on your local machine') && heroPromiseText.includes('Your data is your data') && heroPromiseText.includes('no account, no credit card'), 'hero carries the local-machine, data-ownership and no-account/no-card promise');
  check((await page.locator('.hero__title').innerText()).includes('Fast.'), 'hero headline highlights speed alongside privacy and offline');
  check((await page.locator('.hero__boundary-label').innerText()).toLowerCase().includes('your machine'), 'hero visual frames the app inside the visitor’s machine');
  check((await page.locator('.privacy-pillar').count()) === 4, 'privacy section shows the four privacy pillars');
  check((await page.locator('.faq__item summary').allTextContents()).some((text) => text.includes('Does my data ever leave my machine?')), 'FAQ answers whether data leaves the machine');
  const homeText = await page.locator('body').innerText();
  check(
    homeText.includes('No credit card. No account creation.') &&
      homeText.includes('No tracking. No remote logging.') &&
      homeText.includes('Your data is your data'),
    'home copy states no credit card, no account creation, no tracking, no remote logging and data ownership',
  );
  check(
    homeText.includes('Now on Mac. One universal app.') &&
      homeText.includes('Every drive, opened inside Kestrel.') &&
      homeText.includes('Safe by default on foreign drives.') &&
      homeText.includes('Item Info') &&
      homeText.includes('New menu, no office suite needed.') &&
      homeText.includes('Menus that answer back.'),
    'home copy documents the new macOS app, in-app volume browser, safe foreign-drive handling, Item Info, New-menu templates and menu features',
  );
  check(
    homeText.includes('Windows 11') && homeText.includes('macOS 11+') && homeText.includes('Apple Silicon') && homeText.includes('FAT12/16/32 and exFAT'),
    'home copy names Windows, Linux and macOS, Apple Silicon/Intel and the volume filesystem support',
  );
  check(homeText.includes('Google Tag Manager') && homeText.includes('Cloudflare Web Analytics'), 'home privacy card discloses website measurement');
  const footprintText = await page.locator('.footprint').innerText();
  check(
    ['5.3 MB', '41.4 MB', '32 MiB', '0.0%', '4.59 MiB', '3.74 MiB', '465.8 MB', '193.0 MB'].every((needle) => footprintText.includes(needle)),
    'footprint panel carries the measured installer, memory, cache and idle-CPU numbers',
  );

  let graph = null;
  try {
    graph = JSON.parse(meta.jsonLd)['@graph'];
  } catch {
    graph = null;
  }
  check(Array.isArray(graph), 'JSON-LD parses');
  const types = Array.isArray(graph) ? graph.map((item) => item['@type']) : [];
  check(['WebSite', 'WebPage', 'Person', 'SoftwareApplication', 'SoftwareSourceCode', 'HowTo', 'FAQPage'].every((type) => types.includes(type)), 'JSON-LD graph includes WebSite, WebPage, Person, SoftwareApplication, SoftwareSourceCode, HowTo and FAQPage');
  check(!meta.jsonLd.includes('aggregateRating') && !meta.jsonLd.includes('"review"'), 'no invented ratings or reviews in structured data');
  const appType = graph?.find((item) => item['@type'] === 'SoftwareApplication');
  check(appType && !('softwareVersion' in appType), 'structured data does not pin a product version');
  check(appType?.downloadUrl === `https://kestrel.rajatmalik.dev/downloads/${INSTALLER}`, `structured data download URL points at ${INSTALLER}`);
  check(appType?.license?.includes('/LICENSE') && appType?.offers?.price === '0', 'structured data names MIT licence and a zero price');
  check(appType?.inLanguage === 'en' && Array.isArray(appType?.screenshot) && appType.screenshot.length >= 9 && typeof appType?.softwareRequirements === 'string', 'structured data lists language, requirements and nine screenshots');
  const webPage = graph?.find((item) => item['@type'] === 'WebPage');
  const sourceType = graph?.find((item) => item['@type'] === 'SoftwareSourceCode');
  const howTo = graph?.find((item) => item['@type'] === 'HowTo');
  check(webPage?.['@id'] === 'https://kestrel.rajatmalik.dev/#webpage' && webPage?.primaryImageOfPage?.url === 'https://kestrel.rajatmalik.dev/og-image.jpg', 'WebPage structured data links the page and primary image');
  check(sourceType?.codeRepository === 'https://github.com/malikrajat/kestrel' && sourceType?.programmingLanguage?.includes('Rust'), 'SoftwareSourceCode structured data points at the public repository');
  check(howTo?.step?.length === 3 && howTo.step.some((step) => (step.text || '').includes(SHA)) && howTo.step.some((step) => (step.text || '').includes('SmartScreen')), 'HowTo structured data covers download, checksum verification and install');
  const pageText = await page.locator('body').innerText();
  check(!VERSION_PATTERN.test(pageText) && !VERSION_PATTERN.test(meta.jsonLd), 'no product version string in home copy or structured data');
  check(!meta.jsonLd.includes('b84d4fb97d585671'), 'no previous installer checksum in the home page');
  const faqType = graph?.find((item) => item['@type'] === 'FAQPage');
  const faqCount = await page.locator('.faq__item').count();
  check(faqType?.mainEntity?.length === faqCount, `FAQ structured data matches visible questions (${faqType?.mainEntity?.length} vs ${faqCount})`);
  check(faqCount >= 8, 'FAQ has at least eight questions');
  check(
    faqCount === 15 &&
      faqType?.mainEntity?.some((question) => question.name === 'Do I need an account, a credit card or a subscription?') &&
      faqType?.mainEntity?.some((question) => question.name === 'Does Kestrel run on macOS?') &&
      faqType?.mainEntity?.some((question) => question.name === 'Can Kestrel open drives formatted for another OS?') &&
      faqType?.mainEntity?.some((question) => question.name === 'Can I use a Windows NTFS pen drive on a MacBook?') &&
      faqType?.mainEntity?.some((question) => question.name === 'What is not included yet?'),
    'FAQ structured data covers no card/no account, macOS, foreign-drive and NTFS questions',
  );

  /* Water surface + interactions */
  section('Water, theme, menu and interactions');
  const canvasInfo = await page.evaluate(() => {
    const canvas = document.querySelector('#water-canvas');
    return { w: canvas?.width ?? 0, h: canvas?.height ?? 0, ripples: document.documentElement.dataset.ripples, noWebgl: document.documentElement.classList.contains('no-webgl') };
  });
  check(canvasInfo.w > 0 && canvasInfo.h > 0, 'water canvas has a drawing buffer');
  check(!canvasInfo.noWebgl, 'WebGL water surface initialised');
  check(canvasInfo.ripples === '0', 'ripple counter starts at zero');

  // The ripple interaction must be discoverable before the first click.
  const waterHint = page.locator('[data-water-hint]');
  check(await waterHint.isVisible(), 'floating "Click the water" hint is visible on load');
  check((await waterHint.innerText()).includes('Click the water'), 'ripple hint names the interaction');
  check(await page.locator('.ripple-invite').isVisible(), 'inline ripple invite is visible in the hero');

  // The floating hint bobs gently, so skip Playwright's stability wait and click it.
  await waterHint.click({ force: true });
  await page.waitForTimeout(650);
  const hintHidden = !(await waterHint.isVisible());
  const hintKnown = await page.evaluate(() => document.documentElement.classList.contains('ripple-known'));
  check(hintHidden && hintKnown, `ripple hint dismisses after the first interaction (hidden=${hintHidden}, known=${hintKnown})`);
  await page.mouse.click(900, 520);
  await page.waitForTimeout(120);
  check((await page.evaluate(() => document.documentElement.dataset.ripples)) === '2', 'each pointer press adds a ripple');

  // Water toggle
  await page.locator('[data-water-toggle]').click();
  await page.waitForTimeout(150);
  check((await page.evaluate(() => document.documentElement.dataset.water)) === 'off', 'water toggle switches water off');
  check((await page.evaluate(() => localStorage.getItem('kestrel-water'))) === 'off', 'water preference is persisted');
  check((await page.locator('[data-water-toggle]').getAttribute('aria-pressed')) === 'false', 'water toggle reports pressed state');
  await page.locator('[data-water-toggle]').click();
  await page.waitForTimeout(150);
  check((await page.evaluate(() => document.documentElement.dataset.water)) === 'on', 'water toggle switches water back on');
  check((await page.evaluate(() => localStorage.getItem('kestrel-water'))) === 'on', 'water preference restores on');

  // Theme toggle
  await page.locator('[data-theme-toggle]').click();
  await page.waitForTimeout(500);
  check((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme toggle switches to light');
  check((await page.evaluate(() => localStorage.getItem('kestrel-theme'))) === 'light', 'theme preference is persisted');
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(ROOT, '.qa', 'audit-light-hero.png') }).catch(() => {});

  // Axe in light theme
  const axeLight = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  check(axeLight.violations.length === 0, `no axe violations in light theme: ${axeLight.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ')}`);

  await page.locator('[data-theme-toggle]').click();
  await page.waitForTimeout(500);
  check((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'theme toggle returns to dark');
  const axeDark = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  check(axeDark.violations.length === 0, `no axe violations in dark theme: ${axeDark.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ')}`);

  // Seven-view tabs
  const tabIds = ['icons', 'tiles', 'content', 'list', 'details', 'columns', 'gallery'];
  check((await page.locator('[data-view-tab]').count()) === 7, 'seven view tabs exist');
  let tabsOk = true;
  for (const id of tabIds) {
    await page.locator(`[data-view-tab="${id}"]`).click();
    const state = await page.evaluate((view) => {
      const tab = document.querySelector(`[data-view-tab="${view}"]`);
      const panel = document.querySelector(`[data-view-panel="${view}"]`);
      const activePanels = Array.from(document.querySelectorAll('[data-view-panel]')).filter((p) => !p.hidden).length;
      return { selected: tab?.getAttribute('aria-selected'), hidden: panel?.hidden, activePanels, heading: panel?.querySelector('h3')?.textContent ?? '' };
    }, id);
    if (state.selected !== 'true' || state.hidden !== false || state.activePanels !== 1 || !state.heading) tabsOk = false;
  }
  check(tabsOk, 'every view tab activates exactly its own panel');
  await page.locator('[data-view-tab="icons"]').focus();
  await page.keyboard.press('ArrowRight');
  check((await page.locator('[data-view-tab="tiles"]').getAttribute('aria-selected')) === 'true', 'view tabs support keyboard navigation');
  await page.locator('[data-view-tab="icons"]').click();

  // Query demo
  const visibleFiles = () => page.locator('[data-demo-file]:visible').count();
  check((await visibleFiles()) === 2, 'query demo starts with two image results');
  check((await page.locator('[data-query-text]').textContent()) === 'kind:image', 'query bar shows the active token');
  await page.locator('.query-chip[data-token="tag:Work"]').click();
  check((await visibleFiles()) === 1, 'query demo combines tokens (kind:image + tag:Work)');
  await page.locator('.query-chip[data-token="ext:pdf"]').click();
  check((await visibleFiles()) === 0, 'query demo can produce an empty result');
  check(await page.locator('[data-query-empty]').isVisible(), 'empty-state message appears');
  await page.locator('[data-query-clear]').click();
  check((await visibleFiles()) === 6, 'clearing the query restores all six demo files');
  await page.locator('.query-chip[data-token="tag:Work"]').click();
  check((await visibleFiles()) === 3, 'tag:Work matches three demo files');
  await page.locator('[data-query-clear]').click();
  await page.locator('.query-chip[data-token="kind:image"]').click();
  check((await visibleFiles()) === 2, 'query demo returns to its initial state');

  // Keymap preset
  await page.locator('[data-keymap-preset="mac"]').click();
  check((await page.locator('[data-win="F2"]').textContent()) === 'Enter', 'macOS-style preset changes Rename to Enter');
  check((await page.locator('[data-win="Ctrl+L"]').textContent()) === 'Ctrl+Shift+G', 'macOS-style preset changes Go to Folder');
  await page.locator('[data-keymap-preset="win"]').click();
  check((await page.locator('[data-win="F2"]').textContent()) === 'F2', 'Windows preset restores Rename to F2');

  // Job Center illustration
  await page.locator('[data-job-toggle]').click();
  check((await page.locator('[data-job-toggle]').getAttribute('aria-pressed')) === 'true', 'job illustration pause control toggles');
  check(await page.locator('[data-job-demo]').evaluate((el) => el.classList.contains('is-paused')), 'job illustration enters paused state');
  check((await page.locator('[data-job-state]').textContent())?.includes('Paused'), 'job state label says Paused');
  await page.locator('[data-job-toggle]').click();
  check((await page.locator('[data-job-state]').textContent())?.includes('Copying'), 'job state label returns to Copying');

  // Copy checksum
  await page.locator('[data-copy-sha]').scrollIntoViewIfNeeded();
  await page.locator('[data-copy-sha]').click();
  await page.waitForTimeout(150);
  check((await page.locator('[data-copy-status]').textContent())?.includes('Copied'), 'copy checksum reports success');
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  check(clip === SHA, 'copied checksum matches the published SHA-256');

  // Share strip: copy-link button writes the canonical URL to the clipboard.
  const copyLink = page.locator('[data-copy-link]');
  await copyLink.scrollIntoViewIfNeeded();
  await copyLink.click();
  await page.waitForTimeout(150);
  check((await copyLink.textContent())?.trim() === 'Link copied', 'copy-link button reports success');
  check((await page.locator('[data-copy-link-status]').textContent())?.includes('https://kestrel.rajatmalik.dev/'), 'copy-link status names the copied URL');
  const sharedClip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  check(sharedClip === 'https://kestrel.rajatmalik.dev/', 'copy-link button copies the canonical site URL');
  check(!(await page.locator('[data-share-native]').isVisible()) || (await page.locator('[data-share-native]').isEnabled()), 'native share stays hidden unless the browser supports it');

  // FAQ details
  const firstFaq = page.locator('.faq__item').first();
  await firstFaq.locator('summary').click();
  check(await firstFaq.evaluate((el) => el.hasAttribute('open')), 'FAQ item opens');
  await firstFaq.locator('summary').click();
  check(!(await firstFaq.evaluate((el) => el.hasAttribute('open'))), 'FAQ item closes');

  // Reveal on scroll
  for (const id of ['views', 'flow', 'power', 'speed', 'privacy', 'nearby', 'platform', 'compare', 'about', 'download', 'faq']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(260);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(600);
  const hiddenReveals = await page.evaluate(() => Array.from(document.querySelectorAll('[data-reveal]')).filter((el) => !el.classList.contains('is-visible')).length);
  check(hiddenReveals === 0, `scroll reveals leave nothing hidden (${hiddenReveals} stuck)`);

  const counters = await page.evaluate(() => Array.from(document.querySelectorAll('[data-count]')).map((el) => el.textContent?.trim()));
  check(JSON.stringify(counters) === JSON.stringify(['804', '196', '166.2', '95.3']), `counters finish on their real values (${counters.join(', ')})`);

  const brokenImages = await page.evaluate(() => Array.from(document.images).filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute('src')));
  check(brokenImages.length === 0, `all images load (${brokenImages.join(', ')})`);

  /* Internal links and anchors */
  const linkCheck = await page.evaluate(() => {
    const badAnchors = [];
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      const id = anchor.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)) badAnchors.push(anchor.getAttribute('href'));
    });
    const locals = Array.from(new Set(Array.from(document.querySelectorAll('a[href^="/"]')).map((a) => a.getAttribute('href'))));
    return { badAnchors, locals };
  });
  check(linkCheck.badAnchors.length === 0, `every in-page anchor resolves (${linkCheck.badAnchors.join(', ')})`);
  let localLinksOk = true;
  for (const href of linkCheck.locals) {
    const res = await fetch(new URL(href, origin));
    if (res.status !== 200) {
      localLinksOk = false;
      failures.push(`local link ${href} returned ${res.status}`);
    }
  }
  check(localLinksOk, `all ${linkCheck.locals.length} local links respond 200`);

  /* Overflow at ten widths */
  const widths = [320, 360, 390, 480, 600, 768, 1024, 1280, 1440, 1920];
  const overflows = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(140);
    const metrics = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    if (!near(metrics.sw, metrics.cw)) overflows.push(`${width}px: ${metrics.sw} > ${metrics.cw}`);
  }
  check(overflows.length === 0, `no horizontal page overflow at 10 widths (${overflows.join('; ')})`);
  await page.setViewportSize({ width: 1440, height: 1000 });

  check(cleanSink(sink), `no console errors, failed requests or unexpected third-party requests on home: ${describeSink(sink)}`);
  await desktop.close();

  /* ====================================================================== *
   * 2. Mobile — dark, touch, menu
   * ====================================================================== */
  section('Mobile (390 × 844)');
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  await stubTagManager(mobileCtx);
  const mobile = await mobileCtx.newPage();
  const mSink = newSink();
  watch(mobile, mSink);
  await mobile.goto(server.url, { waitUntil: 'networkidle' });
  await mobile.waitForTimeout(300);
  const mOverflow = await mobile.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  check(near(mOverflow.sw, mOverflow.cw), `mobile home has no horizontal overflow (${mOverflow.sw} vs ${mOverflow.cw})`);
  check(!(await mobile.locator('[data-water-hint]').isVisible()), 'floating ripple hint stays hidden on mobile');
  check(await mobile.locator('.ripple-invite').isVisible(), 'inline ripple invite is visible on mobile');
  await mobile.locator('[data-menu-toggle]').tap();
  await mobile.waitForTimeout(300);
  check((await mobile.locator('[data-menu-toggle]').getAttribute('aria-expanded')) === 'true', 'mobile menu opens');
  check(await mobile.locator('#primary-nav').isVisible(), 'mobile navigation panel is visible');
  const menuBox = await mobile.locator('#primary-nav').boundingBox();
  check(menuBox && menuBox.width > 300 && menuBox.height > 300, 'mobile navigation panel has usable size');
  await mobile.locator('#primary-nav a[href="#views"]').tap();
  await mobile.waitForTimeout(700);
  check((await mobile.locator('[data-menu-toggle]').getAttribute('aria-expanded')) === 'false', 'mobile menu closes after choosing a link');
  const scrolled = await mobile.evaluate(() => window.scrollY);
  check(scrolled > 300, 'mobile nav link scrolls to its section');
  // tap creates a ripple
  const beforeTap = Number(await mobile.evaluate(() => document.documentElement.dataset.ripples));
  await mobile.touchscreen.tap(190, 400);
  await mobile.waitForTimeout(100);
  const afterTap = Number(await mobile.evaluate(() => document.documentElement.dataset.ripples));
  check(afterTap === beforeTap + 1, 'touch press creates a ripple');
  const mHidden = await mobile.evaluate(async () => {
    // Jump straight to the bottom with instant scrolling: the reveal pass must
    // cope with a scrollbar drag or fling that skips every intermediate section.
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 700));
    return Array.from(document.querySelectorAll('[data-reveal]')).filter((el) => !el.classList.contains('is-visible')).length;
  });
  check(mHidden === 0, `mobile reveals finish (${mHidden} stuck)`);
  check(cleanSink(mSink), `mobile loads cleanly: ${describeSink(mSink)}`);
  await mobileCtx.close();

  /* ====================================================================== *
   * 3. Reduced motion
   * ====================================================================== */
  section('Reduced motion');
  const reduceCtx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await stubTagManager(reduceCtx);
  const reduced = await reduceCtx.newPage();
  const rSink = newSink();
  watch(reduced, rSink);
  await reduced.goto(server.url, { waitUntil: 'networkidle' });
  await reduced.waitForTimeout(250);
  await reduced.mouse.click(800, 400);
  await reduced.waitForTimeout(150);
  check((await reduced.evaluate(() => document.documentElement.dataset.ripples)) === '0', 'reduced motion suppresses ripple drops');
  check(!(await reduced.locator('[data-water-hint]').isVisible()), 'reduced motion hides the ripple hint so it never promises motion');
  const reducedReveal = await reduced.evaluate(() => {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    return items.every((el) => getComputedStyle(el).opacity === '1' && getComputedStyle(el).transform === 'none');
  });
  check(reducedReveal, 'reduced motion keeps all content visible without transforms');
  check(cleanSink(rSink), `reduced-motion page loads cleanly: ${describeSink(rSink)}`);
  await reduceCtx.close();

  /* ====================================================================== *
   * 4. JavaScript disabled
   * ====================================================================== */
  section('JavaScript disabled');
  const noJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const noJs = await noJsCtx.newPage();
  const noRes = await noJs.goto(server.url, { waitUntil: 'load' });
  check(noRes && noRes.status() === 200, 'home responds without JavaScript');
  const noJsInfo = await noJs.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    text: document.body.innerText,
    faq: document.querySelectorAll('.faq__item').length,
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  check(noJsInfo.h1 === 1, 'one h1 without JavaScript');
  check(noJsInfo.text.includes('Windows power.') && noJsInfo.text.includes('Big jobs. Small fuss.') && noJsInfo.text.includes('Get Kestrel. Keep your files.'), 'all main copy is present without JavaScript');
  check(noJsInfo.faq === faqCount, 'FAQ items exist without JavaScript');
  check(near(noJsInfo.over, 0), `no-JS mobile page has no overflow (${noJsInfo.over}px)`);
  await noJsCtx.close();

  /* ====================================================================== *
   * 5. Static documents
   * ====================================================================== */
  section('Static documents');
  const docs = [
    ['/privacy/', 'Privacy — Kestrel', true],
    ['/terms/', 'Terms — Kestrel', true],
    ['/about/', 'About this site — Kestrel', true],
    ['/press/', 'Press & media kit — Kestrel', true],
    ['/guides/', 'Guides — Kestrel', true],
    ['/guides/private-file-manager-windows/', 'How to choose a private, offline file manager for Windows 11 — Kestrel guides', true],
    ['/guides/finder-style-file-manager-windows/', 'Finder-style file browsing on Windows 11 — Kestrel guides', true],
    ['/guides/transfer-files-windows-linux-without-cloud/', 'Transfer files between Windows and Linux without the cloud — Kestrel guides', true],
    ['/guides/copy-folder-structure-to-markdown/', 'Copy a folder structure as Markdown or text — Kestrel guides', true],
    ['/404.html', 'Page not found — Kestrel', false],
  ];
  const docsCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  await docsCtx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await stubTagManager(docsCtx);
  const docPage = await docsCtx.newPage();
  const docSink = newSink();
  watch(docPage, docSink);
  let docsOk = true;
  let docsTagManagerOk = true;
  const allDocLinks = new Set();
  for (const [path, expectedTitle, hasCanonical] of docs) {
    const res = await docPage.goto(new URL(path, origin).href, { waitUntil: 'networkidle' });
    const info = await docPage.evaluate(() => ({
      title: document.title,
      h1: document.querySelectorAll('h1').length,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '',
      twitterCard: document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') ?? '',
      twitterImage: document.querySelector('meta[name="twitter:image"]')?.getAttribute('content') ?? '',
      markdown: document.querySelector('link[rel="alternate"][type="text/markdown"]')?.getAttribute('href') ?? '',
      jsonLd: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((node) => node.textContent ?? ''),
      missingDims: Array.from(document.querySelectorAll('main img')).filter((img) => !img.getAttribute('width') || !img.getAttribute('height')).length,
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      fontOk: document.fonts.check('16px Inter'),
      text: document.body.innerText,
      links: Array.from(new Set(Array.from(document.querySelectorAll('a[href^="/"]')).map((a) => a.getAttribute('href')))),
      tagManager: Boolean(document.querySelector('script[src="/tag-manager.js"]')),
    }));
    if (!info.tagManager) docsTagManagerOk = false;
    check(res?.status() === 200, `${path} responds 200`);
    check(info.title === expectedTitle, `${path} title is "${expectedTitle}" (got "${info.title}")`);
    check(info.h1 === 1, `${path} has one h1`);
    check(!VERSION_PATTERN.test(info.text), `${path} carries no product version string`);
    check(info.missingDims === 0, `${path} images declare width and height`);
    check(info.fontOk, `${path} loads the bundled Inter font`);
    for (const href of info.links) allDocLinks.add(href);
    if (hasCanonical) {
      check(info.canonical === `https://kestrel.rajatmalik.dev${path}`, `${path} canonical is correct`);
      check(info.description.length >= 80, `${path} has a useful meta description (${info.description.length} chars)`);
      check(
        ['https://kestrel.rajatmalik.dev/og-image.jpg', 'https://kestrel.rajatmalik.dev/screenshots/views-columns.webp'].includes(info.ogImage) &&
          info.twitterImage === info.ogImage &&
          info.twitterCard === 'summary_large_image',
        `${path} shares a JPEG social card or its lead screenshot on Open Graph and Twitter`,
      );
      check(info.markdown.endsWith('index.md'), `${path} links its Markdown mirror`);
      let docGraph = null;
      try {
        docGraph = JSON.parse(info.jsonLd[0] || '{}')['@graph'];
      } catch {
        docGraph = null;
      }
      const docTypes = Array.isArray(docGraph) ? docGraph.map((item) => item['@type']) : [];
      check(Array.isArray(docGraph) && docTypes.includes('BreadcrumbList') && docTypes.some((type) => ['WebPage', 'AboutPage', 'CollectionPage', 'Article'].includes(type)), `${path} carries breadcrumb and page/article structured data`);
      const mdRes = await fetch(new URL(info.markdown, origin));
      check(mdRes.status === 200, `${path} Markdown mirror responds 200`);
      const docImageCount = await docPage.evaluate(() => document.querySelectorAll('main img').length);
      if (docImageCount > 0) {
        const brokenDocImages = await docPage.evaluate(async () => {
          const images = Array.from(document.querySelectorAll('main img'));
          for (const img of images) {
            img.scrollIntoView({ block: 'center' });
            await new Promise((resolve) => setTimeout(resolve, 40));
          }
          window.scrollTo(0, document.documentElement.scrollHeight);
          await Promise.all(
            images.map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((resolve) => {
                    img.addEventListener('load', resolve, { once: true });
                    img.addEventListener('error', resolve, { once: true });
                    setTimeout(resolve, 5000);
                  }),
            ),
          );
          return images
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.getAttribute('src'));
        });
        check(brokenDocImages.length === 0, `${path} loads all ${docImageCount} document images (broken: ${brokenDocImages.join(', ')})`);
      }
    }
    if (path === '/404.html') check(info.robots.includes('noindex'), '404 page is noindex');
    if (path === '/privacy/') check(info.text.includes('Google Tag Manager') && info.text.includes('GTM-N7MLV3HZ'), 'privacy notice discloses Google Tag Manager and its container ID');
    check(near(info.over, 0), `${path} has no desktop overflow (${info.over}px)`);
    const axeDoc = await new AxeBuilder({ page: docPage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    check(axeDoc.violations.length === 0, `${path} has no axe violations: ${axeDoc.violations.map((v) => `${v.id}(${v.nodes.length})`).join(', ')}`);
    await docPage.setViewportSize({ width: 360, height: 800 });
    await docPage.waitForTimeout(80);
    const smallOver = await docPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(near(smallOver, 0), `${path} has no 360px overflow (${smallOver}px)`);
    await docPage.setViewportSize({ width: 1440, height: 900 });
    if (res?.status() !== 200) docsOk = false;
  }
  // Internal links across every static document
  let docLinksOk = true;
  for (const href of allDocLinks) {
    const res = await fetch(new URL(href, origin));
    if (res.status !== 200) {
      docLinksOk = false;
      failures.push(`document link ${href} returned ${res.status}`);
    }
  }
  check(docLinksOk, `all ${allDocLinks.size} internal document links respond 200`);
  check(docsTagManagerOk, 'every static document loads the tag-manager.js loader');
  // Theme toggle on documents + persistence to the home page
  // Press-kit copy buttons copy boilerplate and restore their label.
  await docPage.goto(new URL('/press/', origin).href, { waitUntil: 'networkidle' });
  const pressCopy = docPage.locator('[data-copy-target="press-short"]');
  await pressCopy.click();
  await docPage.waitForTimeout(180);
  check((await pressCopy.textContent())?.includes('Copied'), 'press boilerplate copy button reports copied');
  check((await docPage.evaluate(() => navigator.clipboard.readText().catch(() => ''))).includes('Kestrel is a fast, native file manager'), 'press boilerplate copy button copies the paragraph text');
  await docPage.waitForTimeout(2300);
  check((await pressCopy.textContent()) === 'Copy one-liner', 'press boilerplate copy button label restores');
  await docPage.goto(new URL('/privacy/', origin).href, { waitUntil: 'networkidle' });
  const themeBefore = await docPage.evaluate(() => document.documentElement.dataset.theme);
  await docPage.locator('[data-theme-toggle]').click();
  const themeAfter = await docPage.evaluate(() => document.documentElement.dataset.theme);
  check(themeBefore !== themeAfter, 'document theme toggle changes theme');
  await docPage.goto(server.url, { waitUntil: 'networkidle' });
  check((await docPage.evaluate(() => document.documentElement.dataset.theme)) === themeAfter, 'document theme choice carries to the home page');
  check((await docPage.evaluate(() => localStorage.getItem('kestrel-theme'))) === themeAfter, 'document theme choice is stored under the shared key');
  check(cleanSink(docSink), `documents load cleanly with no unexpected third-party requests: ${describeSink(docSink)}`);
  await docsCtx.close();

  /* ====================================================================== *
   * 5b. Contact page - form, captcha, Web3Forms delivery (mocked) and no-JS
   * ====================================================================== */
  section('Contact page and form');
  const allowedContactHost = (host) =>
    host === 'hcaptcha.com' ||
    host.endsWith('.hcaptcha.com') ||
    host === 'hcaptcha.net' ||
    host.endsWith('.hcaptcha.net') ||
    host === 'api.web3forms.com' ||
    host === 'web3forms.com';
  const contactCtx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
  await stubTagManager(contactCtx);
  const contact = await contactCtx.newPage();
  const contactExternal = [];
  const contactConsole = [];
  const contactErrors = [];
  contact.on('console', (message) => {
    if (message.type() === 'error') contactConsole.push(message.text());
  });
  contact.on('pageerror', (error) => contactErrors.push(error.message));
  contact.on('request', (request) => {
    const url = request.url();
    if (!/^https?:/i.test(url)) return;
    if (new URL(url).origin !== origin && !allowedContactHost(new URL(url).hostname) && !TAG_URL.test(url)) contactExternal.push(url);
  });

  const contactRes = await contact.goto(new URL('/contact/', origin).href, { waitUntil: 'domcontentloaded' });
  check(contactRes?.status() === 200, '/contact/ responds 200');
  await contact.waitForSelector('[data-captcha-host][data-captcha-ready="true"]', { timeout: 20000 }).catch(() => {});
  await contact.waitForTimeout(600);

  const contactMeta = await contact.evaluate(() => {
    const form = document.querySelector('[data-contact-form]');
    const captchaHost = document.querySelector('[data-captcha-host]');
    return {
      title: document.title,
      h1s: document.querySelectorAll('h1').length,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
      text: document.body.innerText,
      action: form?.getAttribute('action') ?? '',
      delivery: form?.dataset.delivery ?? '',
      fieldNames: Array.from(form?.querySelectorAll('input:not([type="hidden"]), textarea') ?? []).map((field) => field.getAttribute('name') ?? ''),
      honeypotType: form?.querySelector('input[name="botcheck"]')?.getAttribute('type') ?? '',
      captchaReady: captchaHost?.getAttribute('data-captcha-ready') ?? '',
      captchaFrames: document.querySelectorAll('[data-captcha-host] iframe').length,
      captchaFallbackHidden: document.querySelector('[data-captcha-fallback]')?.hasAttribute('hidden') ?? false,
      note: document.querySelector('[data-delivery-note]')?.textContent ?? '',
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '',
      twitterImage: document.querySelector('meta[name="twitter:image"]')?.getAttribute('content') ?? '',
      markdown: document.querySelector('link[rel="alternate"][type="text/markdown"]')?.getAttribute('href') ?? '',
      jsonLd: document.querySelector('script[type="application/ld+json"]')?.textContent ?? '',
      links: Array.from(new Set(Array.from(document.querySelectorAll('a[href^="/"]')).map((a) => a.getAttribute('href')))),
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      tagManager: Boolean(document.querySelector('script[src="/tag-manager.js"]')),
    };
  });
  check(contactMeta.title === 'Contact — Kestrel', `contact title is "Contact — Kestrel" (got "${contactMeta.title}")`);
  check(contactMeta.tagManager, 'contact page loads the tag-manager.js loader');
  check(contactMeta.ogImage === 'https://kestrel.rajatmalik.dev/og-image.jpg' && contactMeta.twitterImage === contactMeta.ogImage, 'contact page uses the shared JPEG social card');
  check(contactMeta.markdown === '/contact/index.md', 'contact page links its Markdown mirror');
  let contactGraph = null;
  try {
    contactGraph = JSON.parse(contactMeta.jsonLd)['@graph'];
  } catch {
    contactGraph = null;
  }
  check(Array.isArray(contactGraph) && contactGraph.some((item) => item['@type'] === 'ContactPage') && contactGraph.some((item) => item['@type'] === 'BreadcrumbList'), 'contact page carries ContactPage and breadcrumb structured data');
  let contactLinksOk = true;
  for (const href of contactMeta.links) {
    const res = await fetch(new URL(href, origin));
    if (res.status !== 200) {
      contactLinksOk = false;
      failures.push(`contact link ${href} returned ${res.status}`);
    }
  }
  check(contactLinksOk, `all ${contactMeta.links.length} contact page internal links respond 200`);
  check(contactMeta.links.includes('/press/') && contactMeta.links.includes('/guides/'), 'contact page links the press kit and guides');
  check(contactMeta.h1s === 1, 'contact page has one h1');
  check(contactMeta.canonical === 'https://kestrel.rajatmalik.dev/contact/', 'contact canonical is correct');
  check(!VERSION_PATTERN.test(contactMeta.text), 'contact page carries no product version string');
  check(contactMeta.text.includes('Talk to the person who built it'), 'contact page has its heading copy');
  check(contactMeta.text.includes('contact@rajatmalik.dev') && /what happens next/i.test(contactMeta.text), 'contact page shows direct email and what-happens-next copy');
  check(contactMeta.text.includes('I usually reply within a couple of days'), 'contact page carries the reply-time note');
  check(contactMeta.action.startsWith('mailto:contact@rajatmalik.dev'), 'contact form keeps a mailto fallback action');
  check(['name', 'email', 'phone', 'message', 'botcheck'].every((name) => contactMeta.fieldNames.includes(name)), 'contact form asks for name, email, optional phone, message and a honeypot');
  check(contactMeta.honeypotType === 'checkbox', 'contact honeypot is a checkbox so autofill cannot silently drop messages');
  check(contactMeta.delivery === 'service', 'contact form is wired to Web3Forms in this build');
  check(contactMeta.captchaReady === 'true' && contactMeta.captchaFrames > 0, 'hCaptcha widget mounts on the contact form');
  check(contactMeta.captchaFallbackHidden, 'hCaptcha fallback note stays hidden when the widget loads');
  check(contactMeta.note.includes('Web3Forms') && contactMeta.note.includes('contact@rajatmalik.dev'), 'contact delivery note names Web3Forms and the inbox');
  check(near(contactMeta.over, 0), `contact page has no desktop overflow (${contactMeta.over}px)`);
  await contact.screenshot({ path: join(ROOT, '.qa', 'audit-contact.png') }).catch(() => {});

  const axeContact = await new AxeBuilder({ page: contact }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  check(axeContact.violations.length === 0, `contact page has no axe violations: ${axeContact.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ')}`);

  await contact.setViewportSize({ width: 360, height: 800 });
  await contact.waitForTimeout(120);
  const contactSmallOver = await contact.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(near(contactSmallOver, 0), `contact page has no 360px overflow (${contactSmallOver}px)`);
  await contact.setViewportSize({ width: 1440, height: 1000 });

  // Empty and invalid submissions show every field error and focus the first one.
  await contact.locator('[data-submit]').click();
  await contact.waitForTimeout(120);
  const emptyErrors = await contact.locator('.field__error:visible').allTextContents();
  check(emptyErrors.length === 3, `empty submit marks the three required fields (got ${emptyErrors.length})`);
  const emptyToast = await contact.evaluate(() => {
    const toast = document.querySelector('[data-toast]');
    return {
      hidden: toast instanceof HTMLElement ? toast.hidden : true,
      kind: toast instanceof HTMLElement ? toast.dataset.kind ?? '' : '',
      title: document.querySelector('[data-toast-title]')?.textContent ?? '',
      text: document.querySelector('[data-toast-text]')?.textContent ?? '',
      inlineStatus: document.querySelectorAll('[data-form-status], .contact-form__status').length,
    };
  });
  check(
    !emptyToast.hidden && emptyToast.kind === 'error' && emptyToast.title.includes('3 fields need a look') && emptyToast.text.includes('highlighted fields'),
    'empty submit shows a friendly error toast explaining what to fix',
  );
  check(emptyToast.inlineStatus === 0, 'inline form status message is removed');
  check((await contact.evaluate(() => document.activeElement?.id)) === 'contact-name', 'empty submit focuses the first invalid field');

  await contact.fill('#contact-name', 'A');
  await contact.fill('#contact-email', 'not-an-email');
  await contact.fill('#contact-phone', 'abc');
  await contact.fill('#contact-message', 'short');
  await contact.locator('[data-submit]').click();
  await contact.waitForTimeout(120);
  const badErrors = await contact.locator('.field__error:visible').allTextContents();
  check(badErrors.length === 4, `invalid fields each show their own message (got ${badErrors.length})`);
  check((await contact.locator('#contact-name').getAttribute('aria-invalid')) === 'true', 'invalid field is marked with aria-invalid');

  // Successful delivery through Web3Forms (intercepted so the audit sends no mail).
  let postedBody = '';
  let postCount = 0;
  const web3Success = async (route) => {
    postCount += 1;
    postedBody = route.request().postData() ?? '';
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, message: 'Email sent' }) });
  };
  await contact.route('https://api.web3forms.com/submit', web3Success);
  await contact.fill('#contact-name', 'Rajat Tester');
  await contact.fill('#contact-email', 'rajat@example.com');
  await contact.fill('#contact-phone', '+91 98765 43210');
  await contact.fill('#contact-message', 'Hello from the Kestrel site audit. This message is a test.');
  check((await contact.locator('[data-message-count]').textContent()) === '58 / 5,000', 'message counter tracks typed characters');
  await contact.locator('[data-submit]').click();
  await contact.waitForTimeout(450);
  check(postCount === 1, `valid submit posts once to Web3Forms (posted ${postCount})`);
  check(
    postedBody.includes('name="access_key"') &&
      postedBody.includes('New message from Kestrel') &&
      postedBody.includes('Rajat Tester') &&
      postedBody.includes('rajat@example.com') &&
      postedBody.includes('+91 98765 43210') &&
      postedBody.includes('Hello from the Kestrel site audit.'),
    'Web3Forms submission carries access_key, subject, sender, reply-to, phone and message',
  );
  const successInfo = await contact.evaluate(() => {
    const toast = document.querySelector('[data-toast]');
    return {
      toastHidden: toast instanceof HTMLElement ? toast.hidden : true,
      toastKind: toast instanceof HTMLElement ? toast.dataset.kind ?? '' : '',
      toastTitle: document.querySelector('[data-toast-title]')?.textContent ?? '',
      toastText: document.querySelector('[data-toast-text]')?.textContent ?? '',
      live: document.querySelector('[data-toast-live]')?.textContent ?? '',
      name: document.querySelector('#contact-name')?.value ?? '',
      message: document.querySelector('#contact-message')?.value ?? '',
      counter: document.querySelector('[data-message-count]')?.textContent ?? '',
    };
  });
  check(!successInfo.toastHidden && successInfo.toastKind === 'success', 'successful send shows a success toast');
  check(
    successInfo.toastTitle.includes('Message sent') &&
      successInfo.toastTitle.includes('Rajat') &&
      successInfo.toastText.includes('rajat@example.com'),
    'success toast is personal and confirms the reply-to address',
  );
  check(successInfo.live.includes('Message sent') && successInfo.live.includes('rajat@example.com'), 'success toast is announced politely to assistive tech');
  check(successInfo.name === '' && successInfo.message === '' && successInfo.counter === '0 / 5,000', 'form resets after a successful send');

  // hCaptcha refusal: friendly wording, entered text kept, no false success.
  await contact.unroute('https://api.web3forms.com/submit');
  await contact.route('https://api.web3forms.com/submit', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'hCaptcha Token is mandatory' }) }),
  );
  await contact.fill('#contact-name', 'Rajat Tester');
  await contact.fill('#contact-email', 'rajat@example.com');
  await contact.fill('#contact-message', 'Another test message kept on failure.');
  await contact.locator('[data-submit]').click();
  await contact.waitForTimeout(350);
  const failureToast = await contact.evaluate(() => {
    const toast = document.querySelector('[data-toast]');
    return {
      hidden: toast instanceof HTMLElement ? toast.hidden : true,
      kind: toast instanceof HTMLElement ? toast.dataset.kind ?? '' : '',
      title: document.querySelector('[data-toast-title]')?.textContent ?? '',
      text: document.querySelector('[data-toast-text]')?.textContent ?? '',
    };
  });
  check(
    !failureToast.hidden &&
      failureToast.kind === 'error' &&
      failureToast.title.includes('Message not sent') &&
      failureToast.text.includes('spam check was not completed') &&
      failureToast.text.includes('contact@rajatmalik.dev'),
    'captcha refusal becomes a friendly error toast with the direct email',
  );
  check((await contact.inputValue('#contact-message')) === 'Another test message kept on failure.', 'failed send keeps the typed message');

  // Honeypot: pretend success and never touch the network.
  await contact.unroute('https://api.web3forms.com/submit');
  let honeypotPosts = 0;
  await contact.route('https://api.web3forms.com/submit', async (route) => {
    honeypotPosts += 1;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
  });
  await contact.evaluate(() => {
    const trap = document.querySelector('#contact-company');
    if (trap instanceof HTMLInputElement) trap.checked = true;
  });
  await contact.locator('[data-submit]').click();
  await contact.waitForTimeout(250);
  check(honeypotPosts === 0, 'honeypot submission is dropped without a network request');
  const honeypotToast = await contact.evaluate(() => {
    const toast = document.querySelector('[data-toast]');
    return {
      hidden: toast instanceof HTMLElement ? toast.hidden : true,
      kind: toast instanceof HTMLElement ? toast.dataset.kind ?? '' : '',
      text: toast?.textContent ?? '',
    };
  });
  check(!honeypotToast.hidden && honeypotToast.kind === 'success' && honeypotToast.text.includes('Message sent'), 'honeypot answer looks like success to a bot');

  // The toast can be dismissed without touching the form.
  await contact.locator('[data-toast-close]').click();
  check(await contact.locator('[data-toast]').isHidden(), 'toast close button dismisses the notification');

  // Theme flip remounts hCaptcha in the matching theme, keeping one widget.
  await contact.locator('[data-theme-toggle]').click();
  await contact.waitForTimeout(700);
  const contactAfterTheme = await contact.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    frames: document.querySelectorAll('[data-captcha-host] iframe').length,
    fallbackHidden: document.querySelector('[data-captcha-fallback]')?.hasAttribute('hidden') ?? false,
  }));
  check(contactAfterTheme.theme === 'light' && contactAfterTheme.frames === 1 && contactAfterTheme.fallbackHidden, 'theme flip remounts one hCaptcha widget in the new theme');

  check(contactExternal.length === 0, `contact page only contacts its allowed services (unexpected: ${contactExternal.join(', ')})`);
  check(contactConsole.length === 0 && contactErrors.length === 0, `contact page has no console or script errors: ${JSON.stringify({ console: contactConsole, errors: contactErrors })}`);
  await contactCtx.close();

  // No-JavaScript fallback: the same form, posting through the visitor's mail app.
  const contactNoJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  const contactNoJs = await contactNoJsCtx.newPage();
  const contactNoJsRes = await contactNoJs.goto(new URL('/contact/', origin).href, { waitUntil: 'load' });
  check(contactNoJsRes?.status() === 200, 'contact page responds without JavaScript');
  const contactNoJsInfo = await contactNoJs.evaluate(() => {
    const form = document.querySelector('[data-contact-form]');
    return {
      action: form?.getAttribute('action') ?? '',
      fields: Array.from(form?.querySelectorAll('input:not([type="hidden"]), textarea') ?? []).length,
      note: document.querySelector('[data-delivery-note]')?.textContent ?? '',
      captcha: document.querySelectorAll('[data-captcha-host] iframe, [data-captcha-host] script').length,
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  check(contactNoJsInfo.action === 'mailto:contact@rajatmalik.dev', 'no-JS contact form falls back to mailto');
  check(contactNoJsInfo.fields === 5, `no-JS contact form keeps every field (${contactNoJsInfo.fields})`);
  check(contactNoJsInfo.note.includes('email app'), 'no-JS contact form explains the mail-app fallback');
  check(contactNoJsInfo.captcha === 0, 'no-JS contact page loads no third-party captcha widget');
  check(near(contactNoJsInfo.over, 0), `no-JS contact page has no 360px overflow (${contactNoJsInfo.over}px)`);
  await contactNoJsCtx.close();

  /* ====================================================================== *
   * 6. Installer, checksum, crawler files, headers
   * ====================================================================== */
  section('Download, checksum, crawler files and headers');
  const installerPath = join(DIST, 'downloads', INSTALLER);
  check(existsSync(installerPath), 'installer is present in dist/downloads');
  if (existsSync(installerPath)) {
    const bytes = await readFile(installerPath);
    const digest = createHash('sha256').update(bytes).digest('hex');
    check(digest === SHA, 'installer SHA-256 matches the published checksum');
    check(bytes.length === 5_602_797, `installer size matches (${bytes.length})`);
    const head = await fetch(new URL(`/downloads/${INSTALLER}`, origin));
    check(head.status === 200 && Number(head.headers.get('content-length')) === 5_602_797, 'installer downloads with 200 and expected size');
    const shaRes = await fetch(new URL(`/downloads/${INSTALLER}.sha256`, origin));
    const shaText = await shaRes.text();
    check(shaRes.status === 200 && shaText.includes(SHA), 'published .sha256 sidecar matches');
  }
  const crawlerFiles = {
    '/robots.txt': ['Sitemap: https://kestrel.rajatmalik.dev/sitemap.xml', 'GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'meta-externalagent', 'MistralAI-User', 'DuckAssistBot', 'CCBot'],
    '/sitemap.xml': ['https://kestrel.rajatmalik.dev/', 'https://kestrel.rajatmalik.dev/privacy/', 'https://kestrel.rajatmalik.dev/about/', 'https://kestrel.rajatmalik.dev/press/', 'https://kestrel.rajatmalik.dev/guides/', 'https://kestrel.rajatmalik.dev/guides/private-file-manager-windows/', 'https://kestrel.rajatmalik.dev/og-image.jpg'],
    '/llms.txt': ['# Kestrel', 'Windows power. Finder flow. Kestrel speed.', INSTALLER, SHA, 'contact@rajatmalik.dev', 'Web3Forms and hCaptcha', 'Google Tag Manager', '## For AI agents and scripts', 'kestrel.json', '/guides/', '/press/', 'press/index.md', 'no credit card', 'Volumes on this PC', '41.4 MB'],
    '/llms-full.txt': ['## Seven ways to look at the same folder.', '## Big jobs. Small fuss.', 'Why does Windows warn about the installer?', '# Privacy, in plain language.', '## Boilerplate', '# How to choose a private, offline file manager for Windows 11.', '# Everything a writer needs to cover Kestrel.', '# Talk to the person who built it.'],
    '/site.webmanifest': ['"name"', '"start_url"', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', '"screenshots"'],
    '/.well-known/security.txt': ['Contact:', 'Expires:'],
    '/kestrel.json': ['"sha256"', '"sizeBytes"', '"limits"', '"platforms"', '"privacy"'],
    '/og-image.jpg': [],
    '/favicon.svg': ['<svg'],
    '/press/index.md': ['# Everything a writer needs to cover Kestrel.', '## Quick facts', '## Boilerplate', '## Screenshots', '## Share Kestrel'],
    '/privacy/index.md': ['# Privacy, in plain language.', '## The short version', '### The contact form', 'Google Tag Manager'],
    '/terms/index.md': ['# Terms, without the fine-print maze.', '## Downloads, checksums and release status', 'Google Tag Manager'],
    '/about/index.md': ['# A small site about a fast tool.', '## Why the water?', 'Google Tag Manager'],
    '/contact/index.md': ['# Talk to the person who built it.', 'contact@rajatmalik.dev', '## Other ways in'],
    '/guides/index.md': ['# Guides for calm, private file management.', 'How to transfer files between Windows and Linux without the cloud'],
    '/guides/private-file-manager-windows/index.md': ['# How to choose a private, offline file manager for Windows 11.', '## The seven-question checklist'],
    '/guides/finder-style-file-manager-windows/index.md': ['# Finder-style browsing on Windows 11, without the Mac.', '## Quick Look with Space'],
    '/guides/transfer-files-windows-linux-without-cloud/index.md': ['# Move files between Windows and Linux without the cloud.', '## How Kestrel Nearby Transfer works'],
    '/guides/copy-folder-structure-to-markdown/index.md': ['# Copy a folder structure as Markdown or text.', '## Using it in docs and AI prompts'],
    [`/downloads/${INSTALLER}.sha256`]: [SHA],
  };
  for (const [path, needles] of Object.entries(crawlerFiles)) {
    const res = await fetch(new URL(path, origin));
    const ok = res.status === 200;
    check(ok, `crawler/static file ${path} responds 200`);
    if (ok && needles.length) {
      const text = await res.text();
      check(needles.every((needle) => text.includes(needle)), `${path} contains expected content`);
    }
  }
  // No version strings anywhere in the Markdown / JSON mirrors.
  const versionFree = ['/llms.txt', '/llms-full.txt', '/kestrel.json', '/press/index.md', '/privacy/index.md', '/terms/index.md', '/about/index.md', '/contact/index.md', '/guides/index.md', '/guides/private-file-manager-windows/index.md', '/guides/finder-style-file-manager-windows/index.md', '/guides/transfer-files-windows-linux-without-cloud/index.md', '/guides/copy-folder-structure-to-markdown/index.md'];
  let versionFreeOk = true;
  for (const path of versionFree) {
    const text = await (await fetch(new URL(path, origin))).text();
    if (VERSION_PATTERN.test(text) || text.includes('spike tiles') || text.includes('b84d4fb97d585671')) {
      versionFreeOk = false;
      failures.push(`${path} carries a version string or stale checksum`);
    }
  }
  check(versionFreeOk, 'llms, Markdown mirrors and kestrel.json carry no product version or stale checksum');

  // Machine-readable fact sheet
  const facts = await (await fetch(new URL('/kestrel.json', origin))).json();
  check(facts.name === 'Kestrel' && facts.license?.name === 'MIT' && facts.price?.amount === 0, 'kestrel.json names Kestrel, MIT and a zero price');
  check(facts.download?.windows?.url === `https://kestrel.rajatmalik.dev/downloads/${INSTALLER}` && facts.download.windows.sha256 === SHA && facts.download.windows.sizeBytes === 5_602_797, 'kestrel.json download metadata matches the served installer');
  check(Array.isArray(facts.features) && facts.features.length >= 15 && Array.isArray(facts.limits) && facts.limits.length >= 6, 'kestrel.json lists features and honest limits');
  check(facts.privacy?.telemetry === false && facts.privacy?.accounts === false && facts.privacy?.worksOffline === true, 'kestrel.json states no telemetry, no accounts and offline operation');
  check(
    facts.privacy?.creditCard === false &&
      facts.privacy?.paymentData === false &&
      facts.privacy?.tracking === false &&
      facts.privacy?.remoteLogging === false &&
      facts.privacy?.localLogsOnly === true,
    'kestrel.json states no credit card, payment data, tracking or remote logging and local-only logs',
  );
  check(
    facts.features.some((feature) => feature.includes('In-app universal volume browser')) &&
      facts.features.some((feature) => feature.includes('Universal macOS app')) &&
      facts.features.some((feature) => feature.includes('New menu templates')) &&
      facts.features.some((feature) => feature.includes('Item Info')) &&
      facts.limits.some((limit) => limit.includes('read-only')) &&
      facts.limits.some((limit) => limit.includes('macOS')) &&
      facts.limits.some((limit) => limit.includes('FAT12/16/32')),
    'kestrel.json lists the new macOS, volume-browser, templates and Item Info features and honest limits',
  );
  check(
    facts.performance?.installer?.standaloneBytes === 5_602_797 &&
      facts.performance?.idleMemory?.appProcessWsMb === 41.4 &&
      facts.performance?.idleMemory?.webviewTreeWsMb === 465.8 &&
      facts.performance?.idleCpuPercent === 0 &&
      facts.performance?.coldStartMs?.p50 === 804 &&
      facts.performance?.scan100kEntriesMs?.full === 196,
    'kestrel.json carries the measured performance and footprint facts',
  );

  // Manifest: icons, screenshots and shortcuts resolve
  const manifest = await (await fetch(new URL('/site.webmanifest', origin))).json();
  const iconSources = (manifest.icons || []).map((icon) => icon.src);
  check(iconSources.includes('/icons/icon-192.png') && iconSources.includes('/icons/icon-512.png') && iconSources.some((src) => src.includes('maskable')), 'manifest ships 192, 512 and maskable icons');
  let manifestAssetsOk = true;
  for (const src of [...iconSources, ...(manifest.screenshots || []).map((shot) => shot.src), '/apple-touch-icon.png']) {
    const res = await fetch(new URL(src, origin));
    if (res.status !== 200) {
      manifestAssetsOk = false;
      failures.push(`manifest asset ${src} returned ${res.status}`);
    }
  }
  check(manifestAssetsOk, 'every manifest icon, screenshot and touch icon responds 200');
  check((manifest.screenshots || []).length >= 4 && (manifest.screenshots || []).every((shot) => shot.sizes === '1440x900' && shot.form_factor === 'wide'), 'manifest lists wide app screenshots');
  check((manifest.shortcuts || []).length >= 3 && manifest.shortcuts.some((shortcut) => shortcut.url === '/press/'), 'manifest shortcuts include download, compare and press kit');

  // Responsive screenshot variants referenced by srcset
  const responsiveShots = ['hero-window', 'views-icons', 'views-tiles', 'views-list', 'views-details', 'views-columns', 'views-gallery', 'flow-quicklook', 'flow-command-palette'];
  let responsiveOk = true;
  for (const name of responsiveShots) {
    const full = await fetch(new URL(`/screenshots/${name}.webp`, origin));
    const small = await fetch(new URL(`/screenshots/${name}-720.webp`, origin));
    if (full.status !== 200 || small.status !== 200) {
      responsiveOk = false;
      failures.push(`responsive screenshot ${name} full=${full.status} small=${small.status}`);
    }
  }
  check(responsiveOk, 'all nine 720px responsive screenshot variants exist alongside their originals');

  // Sitemap URLs and image entries
  const sitemapText = await (await fetch(new URL('/sitemap.xml', origin))).text();
  const sitemapUrls = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  let sitemapOk = sitemapUrls.length >= 11;
  for (const url of sitemapUrls) {
    // Sitemap entries use the production domain; verify the matching local path.
    const local = new URL(new URL(url).pathname, origin);
    const res = await fetch(local);
    if (res.status !== 200) {
      sitemapOk = false;
      failures.push(`sitemap URL ${url} (${local.pathname}) returned ${res.status}`);
    }
  }
  check(sitemapOk, `all ${sitemapUrls.length} sitemap URLs respond 200 (guides, press and documents included)`);
  const sitemapImages = [...new Set([...sitemapText.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]))];
  let sitemapImagesOk =
    sitemapImages.length >= 14 &&
    sitemapImages.includes('https://kestrel.rajatmalik.dev/og-image.jpg') &&
    sitemapImages.includes('https://kestrel.rajatmalik.dev/screenshots/flow-panes.webp') &&
    sitemapImages.includes('https://kestrel.rajatmalik.dev/screenshots/settings-light.webp');
  for (const url of sitemapImages) {
    const res = await fetch(new URL(new URL(url).pathname, origin));
    if (res.status !== 200) {
      sitemapImagesOk = false;
      failures.push(`sitemap image ${url} returned ${res.status}`);
    }
  }
  check(sitemapImagesOk, `all ${sitemapImages.length} sitemap image URLs respond 200`);

  // IndexNow key file is deployed next to the site and matches its filename
  const keyFiles = (await readdir(DIST)).filter((name) => /^[a-f0-9]{32}\.txt$/i.test(name));
  let keyOk = keyFiles.length === 1;
  if (keyOk) {
    const keyText = (await readFile(join(DIST, keyFiles[0]), 'utf8')).trim();
    keyOk = keyText === keyFiles[0].replace(/\.txt$/, '') && existsSync(join(ROOT, 'tools', 'indexnow.mjs'));
  }
  check(keyOk, 'IndexNow key file is deployed and matches tools/indexnow.mjs');

  const headersPath = join(DIST, '_headers');
  check(existsSync(headersPath), '_headers is copied into dist');
  if (existsSync(headersPath)) {
    const headers = await readFile(headersPath, 'utf8');
    const directives = headers
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.trim().startsWith('#'))
      .join('\n');
    const [generalCsp = '', contactCsp = ''] = directives.split(/^\/contact\*\s*$/m);
    check(
      generalCsp.includes('Content-Security-Policy:') &&
        generalCsp.includes("default-src 'self'") &&
        generalCsp.includes("script-src 'self' https://static.cloudflareinsights.com https://*.googletagmanager.com;") &&
        generalCsp.includes("img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com;") &&
        generalCsp.includes("connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com;") &&
        !/hcaptcha|web3forms/i.test(generalCsp),
      'general CSP stays self plus Cloudflare Insights and Google Tag Manager',
    );
    check(
      contactCsp.includes('! Content-Security-Policy') &&
        contactCsp.includes('https://js.hcaptcha.com') &&
        contactCsp.includes('https://*.hcaptcha.com') &&
        contactCsp.includes('https://api.web3forms.com') &&
        contactCsp.includes('https://static.cloudflareinsights.com') &&
        contactCsp.includes('https://cloudflareinsights.com') &&
        contactCsp.includes('https://*.googletagmanager.com') &&
        contactCsp.includes('https://*.google-analytics.com') &&
        contactCsp.includes('https://*.analytics.google.com') &&
        contactCsp.includes("frame-src https://hcaptcha.com https://*.hcaptcha.com https://*.hcaptcha.net") &&
        contactCsp.includes("form-action 'self' mailto:"),
      'contact CSP detaches the general policy and allows only hCaptcha, Web3Forms, Cloudflare Insights and Google Tag Manager',
    );
    const hsts = directives.split(/\r?\n/).find((line) => line.trim().startsWith('Strict-Transport-Security:')) ?? '';
    check(hsts.includes('max-age=31536000') && !/includeSubDomains/i.test(hsts), 'HSTS present without includeSubDomains');
    check(directives.includes('X-Frame-Options: DENY') && directives.includes('X-Content-Type-Options: nosniff'), 'frame and sniffing headers present');
    check(directives.includes('/assets/*') && directives.includes('max-age=31536000, immutable') && directives.includes('/fonts/*') && directives.includes('/screenshots/*') && directives.includes('max-age=2592000'), 'cache headers cover hashed assets, fonts and screenshots');
    // Apply the general CSP to the built pages in Chromium and confirm the
    // policy does not break scripts, styles, fonts or inline JSON-LD.
    const generalCspPolicy = generalCsp
      .split(/\r?\n/)
      .find((line) => line.trim().startsWith('Content-Security-Policy:'))
      ?.trim()
      .replace(/^Content-Security-Policy:\s*/, '');
    const cspCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await cspCtx.route('**/*', async (route) => {
      const url = route.request().url();
      if (TAG_URL.test(url)) {
        if (/\/gtm\.js/.test(url)) {
          await route.fulfill({ status: 200, contentType: 'application/javascript', body: `/* tag stub for the audit (${GTM_ID}) */` });
        } else {
          await route.fulfill({ status: 204, contentType: 'text/plain', body: '' });
        }
        return;
      }
      if (!url.startsWith(origin)) return route.continue();
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': generalCspPolicy } });
    });
    const cspErrors = [];
    for (const path of ['/', '/press/', '/guides/private-file-manager-windows/', '/privacy/']) {
      const cspPage = await cspCtx.newPage();
      cspPage.on('console', (message) => {
        if (message.type() === 'error') cspErrors.push(`${path}: ${message.text()}`);
      });
      cspPage.on('pageerror', (error) => cspErrors.push(`${path}: ${error.message}`));
      await cspPage.goto(new URL(path, origin).href, { waitUntil: 'networkidle' });
      if (path === '/') {
        const jsonLd = await cspPage.evaluate(() => Boolean(document.querySelector('script[type="application/ld+json"]')?.textContent));
        check(jsonLd, 'general CSP keeps structured data in the DOM');
      }
      await cspPage.close();
    }
    check(cspErrors.length === 0, `general CSP causes no console errors on home, press, guide or privacy (${cspErrors.join('; ')})`);
    await cspCtx.close();
  }
  const ogBytes = await readFile(join(DIST, 'og-image.jpg'));
  check(ogBytes.length > 20_000 && ogBytes.length < 250_000, `og-image.jpg is a sensible size (${Math.round(ogBytes.length / 1024)} KB)`);
  check(ogBytes[0] === 0xff && ogBytes[1] === 0xd8 && ogBytes[2] === 0xff, 'og-image.jpg is a real JPEG');
  // JPEG SOF segment carries the dimensions; confirm 1200×630.
  let jpegSize = null;
  for (let i = 2; i < ogBytes.length - 9; ) {
    if (ogBytes[i] !== 0xff) break;
    const marker = ogBytes[i + 1];
    const length = ogBytes.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      jpegSize = { height: ogBytes.readUInt16BE(i + 5), width: ogBytes.readUInt16BE(i + 7) };
      break;
    }
    i += 2 + length;
  }
  check(jpegSize?.width === 1200 && jpegSize?.height === 630, `og-image.jpg dimensions are 1200×630 (${jpegSize?.width}×${jpegSize?.height})`);
} finally {
  await browser.close();
  await server.stop();
}

console.log(`\n${'='.repeat(56)}`);
if (failures.length === 0) {
  console.log(`AUDIT PASSED — ${passed} checks.`);
  process.exit(0);
} else {
  console.log(`AUDIT FAILED — ${passed} passed, ${failures.length} failed:\n`);
  for (const failure of failures) console.log(`  ✗ ${failure}`);
  process.exit(1);
}
