import './styles/base.css';
import './styles/sections.css';
import './styles/responsive.css';
import { createWater, type WaterSurface } from './water';

const root = document.documentElement;
const $ = <T extends Element>(selector: string, scope: ParentNode = document) =>
  scope.querySelector<T>(selector);
const $$ = <T extends Element>(selector: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<T>(selector));

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode or blocked storage: the session still works */
  }
};

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const hoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ========================================================================== *
 * Water surface
 * ========================================================================== */

const canvas = $<HTMLCanvasElement>('#water-canvas');
let water: WaterSurface | null = null;
try {
  water = canvas ? createWater(canvas) : null;
} catch (error) {
  console.warn('[kestrel-water] disabled:', error);
  water = null;
}
if (!water) root.classList.add('no-webgl');

let waterOn = root.dataset.water !== 'off';
let interacted = false;
let rippleCount = 0;
root.dataset.ripples = '0';

const waterHint = $<HTMLElement>('[data-water-hint]');
/** The floating "click the water" hint has done its job after the first press. */
function dismissWaterHint(): void {
  if (waterHint && !root.classList.contains('ripple-known')) root.classList.add('ripple-known');
}

water?.setLight(root.dataset.theme === 'light');
water?.setReducedMotion(motionQuery.matches);

/** Add a user-triggered ripple and keep a small counter for QA/debugging. */
function rippleAt(clientX: number, clientY: number, strength: number): void {
  if (!water || !waterOn || motionQuery.matches) return;
  water.drop(clientX, clientY, strength);
  rippleCount += 1;
  root.dataset.ripples = String(rippleCount);
}
function rippleFrom(el: Element, strength: number): void {
  if (!water || !waterOn || motionQuery.matches) return;
  water.dropFromElement(el, strength);
  rippleCount += 1;
  root.dataset.ripples = String(rippleCount);
}

const waterToggle = $<HTMLButtonElement>('[data-water-toggle]');
function renderWaterToggle(): void {
  if (!waterToggle) return;
  waterToggle.setAttribute('aria-pressed', String(waterOn));
  waterToggle.setAttribute('aria-label', waterOn ? 'Turn the water ripple effect off' : 'Turn the water ripple effect on');
  waterToggle.title = waterOn ? 'Water ripples: on' : 'Water ripples: off';
  waterToggle.classList.toggle('is-off', !waterOn);
}
waterToggle?.addEventListener('click', () => {
  waterOn = !waterOn;
  root.dataset.water = waterOn ? 'on' : 'off';
  save('kestrel-water', waterOn ? 'on' : 'off');
  water?.setEnabled(waterOn);
  renderWaterToggle();
  if (waterOn && waterToggle) {
    // A welcome ripple that makes the toggle's effect obvious.
    water?.dropFromElement(waterToggle, 1.35);
  }
});
renderWaterToggle();

/* Pointer presses anywhere on the page feed the pool. */
window.addEventListener(
  'pointerdown',
  (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    interacted = true;
    dismissWaterHint();
    rippleAt(event.clientX, event.clientY, event.pointerType === 'touch' ? 1.08 : 0.95);
  },
  { passive: true },
);

/* The invite button (keyboard activation) and any other explicit ripple control. */
$$<HTMLElement>('[data-ripple]').forEach((el) => {
  el.addEventListener('click', (event) => {
    dismissWaterHint();
    // Mouse presses already produced a drop at the exact pointer position.
    if ((event as MouseEvent).detail === 0) rippleFrom(el, 1.35);
  });
});

/* One gentle opening drop over the hero visual, only if nobody has clicked yet. */
window.setTimeout(() => {
  if (!interacted && waterOn && !motionQuery.matches) water?.intro();
}, 1300);

motionQuery.addEventListener('change', () => {
  water?.setReducedMotion(motionQuery.matches);
});

/* ========================================================================== *
 * Theme
 * ========================================================================== */

const themeToggle = $<HTMLButtonElement>('[data-theme-toggle]');
function renderThemeToggle(): void {
  const isLight = root.dataset.theme === 'light';
  if (!themeToggle) return;
  const label = isLight ? 'Switch to the dark theme' : 'Switch to the light theme';
  themeToggle.setAttribute('aria-label', label);
  themeToggle.title = label;
}
function applyTheme(theme: 'light' | 'dark', persist: boolean): void {
  root.dataset.theme = theme;
  if (persist) save('kestrel-theme', theme);
  water?.setLight(theme === 'light');
  renderThemeToggle();
}
applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
themeToggle?.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
});
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem('kestrel-theme');
  } catch {
    stored = null;
  }
  if (stored !== 'light' && stored !== 'dark') applyTheme(event.matches ? 'light' : 'dark', false);
});

/* ========================================================================== *
 * Header, mobile menu, scroll progress and active section
 * ========================================================================== */

const header = $<HTMLElement>('#site-header');
const menuToggle = $<HTMLButtonElement>('[data-menu-toggle]');
const navAnchors = $$<HTMLAnchorElement>('.nav-link');
const progressBar = $<HTMLElement>('#scroll-progress');

function setMenu(open: boolean): void {
  if (!header || !menuToggle) return;
  header.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuToggle?.addEventListener('click', () => {
  setMenu(!header?.classList.contains('is-open'));
});
navAnchors.forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('pointerdown', (event) => {
  if (!header?.classList.contains('is-open')) return;
  if (event.target instanceof Node && !header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header?.classList.contains('is-open')) {
    setMenu(false);
    menuToggle?.focus();
  }
});

const sectionIds = [
  'views',
  'flow',
  'power',
  'speed',
  'privacy',
  'nearby',
  'platform',
  'compare',
  'about',
  'download',
  'faq',
];
let scrollTicking = false;

function updateScrollUi(): void {
  scrollTicking = false;
  const y = window.scrollY || document.documentElement.scrollTop;
  header?.classList.toggle('is-stuck', y > 18);

  if (progressBar) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? clamp(y / max, 0, 1) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }

  let active = '';
  for (const id of sectionIds) {
    const section = document.getElementById(id);
    if (!section) continue;
    if (section.getBoundingClientRect().top <= 170) active = id;
  }
  for (const link of navAnchors) {
    const isActive = link.hash === `#${active}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
function requestScrollUi(): void {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(updateScrollUi);
}
window.addEventListener('scroll', requestScrollUi, { passive: true });
window.addEventListener('resize', requestScrollUi, { passive: true });
updateScrollUi();

/* ========================================================================== *
 * Scroll reveal — hidden only after JS has measured it below the fold
 * ========================================================================== */

function initReveal(): void {
  const items = $$<HTMLElement>('[data-reveal]');
  if (motionQuery.matches) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const viewportHeight = window.innerHeight || 800;
  const pending: HTMLElement[] = [];

  for (const item of items) {
    const rect = item.getBoundingClientRect();
    if (rect.top < viewportHeight * 0.95) {
      item.classList.add('is-visible');
    } else {
      item.classList.add('reveal');
      pending.push(item);
    }
  }
  if (!pending.length) return;

  // Geometry on scroll beats IntersectionObserver here: a fast jump or a
  // fling on a phone can skip an intersection entirely, and an element that is
  // on screen but still at opacity 0 is a bug, not a subtle animation. The
  // list is tiny (about thirty items), so a throttled rAF pass is cheap.
  let ticking = false;
  const check = () => {
    ticking = false;
    const height = window.innerHeight || 800;
    for (let index = pending.length - 1; index >= 0; index -= 1) {
      const item = pending[index];
      if (!item) continue;
      const rect = item.getBoundingClientRect();
      // Once an item's top edge has crossed the reveal threshold it is shown —
      // even if a fast jump or a scrollbar drag skipped straight past it.
      if (rect.top < height * 0.97) {
        item.classList.add('is-visible');
        pending.splice(index, 1);
      }
    }
    if (!pending.length) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(check);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  // Catch layout shifts after fonts and images settle, and any jump that
  // happened before the listener attached.
  window.setTimeout(check, 250);
  window.setTimeout(check, 1100);
}
initReveal();

/* ========================================================================== *
 * Seven-view showcase tabs
 * ========================================================================== */

const viewTabs = $$<HTMLButtonElement>('[data-view-tab]');
const viewPanels = $$<HTMLElement>('[data-view-panel]');

function activateView(name: string, focus = false): void {
  for (const tab of viewTabs) {
    const selected = tab.dataset.viewTab === name;
    tab.classList.toggle('is-active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected && focus) tab.focus();
  }
  for (const panel of viewPanels) {
    const selected = panel.dataset.viewPanel === name;
    panel.hidden = !selected;
    panel.classList.toggle('is-active', selected);
  }
}

viewTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateView(tab.dataset.viewTab ?? 'icons'));
  tab.addEventListener('keydown', (event) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % viewTabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + viewTabs.length) % viewTabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = viewTabs.length - 1;
    else return;
    event.preventDefault();
    const target = viewTabs[next];
    if (target?.dataset.viewTab) activateView(target.dataset.viewTab, true);
  });
});

/* ========================================================================== *
 * Performance counters
 * ========================================================================== */

const counters = $$<HTMLElement>('[data-count]');

function formatCount(value: number, decimals: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function animateCounter(el: HTMLElement): void {
  if (el.dataset.counted === '1') return;
  el.dataset.counted = '1';
  const target = Number.parseFloat(el.dataset.count ?? '0');
  const decimals = Number.parseInt(el.dataset.decimals ?? '0', 10);
  if (!Number.isFinite(target)) return;
  if (motionQuery.matches) {
    el.textContent = formatCount(target, decimals);
    return;
  }
  const duration = 1500;
  const startedAt = performance.now();
  el.textContent = formatCount(0, decimals);
  const tick = (now: number) => {
    const progress = clamp((now - startedAt) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = formatCount(progress < 1 ? target * eased : target, decimals);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if (!motionQuery.matches && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        animateCounter(entry.target as HTMLElement);
        counterObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.45 },
  );
  counters.forEach((counter) => counterObserver.observe(counter));
}

/* ========================================================================== *
 * Search query demo
 * ========================================================================== */

const queryChips = $$<HTMLButtonElement>('.query-chip');
const demoFiles = $$<HTMLElement>('[data-demo-file]');
const demoList = $<HTMLElement>('[data-demo-files]');
const queryText = $<HTMLElement>('[data-query-text]');
const queryCount = $<HTMLElement>('[data-query-count]');
const queryEmpty = $<HTMLElement>('[data-query-empty]');
const queryClear = $<HTMLButtonElement>('[data-query-clear]');

function updateQueryDemo(): void {
  const active = queryChips
    .filter((chip) => chip.getAttribute('aria-pressed') === 'true')
    .map((chip) => chip.dataset.token ?? '')
    .filter(Boolean);

  let visible = 0;
  for (const file of demoFiles) {
    const tokens = (file.dataset.tokens ?? '').split(' ').filter(Boolean);
    const matches = active.every((token) => tokens.includes(token));
    file.hidden = !matches;
    if (matches) visible += 1;
  }

  if (queryText) queryText.textContent = active.length ? active.join(' ') : 'all files';
  if (queryCount) queryCount.textContent = String(visible);
  if (queryEmpty) queryEmpty.hidden = visible !== 0;
  if (demoList) demoList.hidden = visible === 0;
  if (queryClear) queryClear.disabled = active.length === 0;
}

queryChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const next = chip.getAttribute('aria-pressed') !== 'true';
    chip.setAttribute('aria-pressed', String(next));
    updateQueryDemo();
  });
});
queryClear?.addEventListener('click', () => {
  queryChips.forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
  updateQueryDemo();
});
updateQueryDemo();

/* ========================================================================== *
 * Keyboard preset preview
 * ========================================================================== */

const presetButtons = $$<HTMLButtonElement>('[data-keymap-preset]');
const keyEls = $$<HTMLElement>('[data-win][data-mac]');

function applyKeymapPreset(preset: 'win' | 'mac', persist: boolean): void {
  for (const button of presetButtons) {
    const active = button.dataset.keymapPreset === preset;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  for (const key of keyEls) {
    key.textContent = preset === 'mac' ? (key.dataset.mac ?? '') : (key.dataset.win ?? '');
  }
  if (persist) save('kestrel-keymap', preset);
}
presetButtons.forEach((button) => {
  button.addEventListener('click', () => {
    applyKeymapPreset(button.dataset.keymapPreset === 'mac' ? 'mac' : 'win', true);
  });
});
applyKeymapPreset('win', false);

/* ========================================================================== *
 * Job Center illustration
 * ========================================================================== */

const jobToggle = $<HTMLButtonElement>('[data-job-toggle]');
const jobDemo = $<HTMLElement>('[data-job-demo]');
const jobState = $<HTMLElement>('[data-job-state]');
let jobPaused = false;
jobToggle?.addEventListener('click', () => {
  jobPaused = !jobPaused;
  jobDemo?.classList.toggle('is-paused', jobPaused);
  jobToggle.setAttribute('aria-pressed', String(jobPaused));
  const label = jobPaused ? 'Resume copy illustration' : 'Pause copy illustration';
  jobToggle.setAttribute('aria-label', label);
  jobToggle.title = label;
  if (jobState) jobState.textContent = jobPaused ? 'Paused · 3 items' : 'Copying 3 items';
});

/* ========================================================================== *
 * Copy checksum
 * ========================================================================== */

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

const copyButton = $<HTMLButtonElement>('[data-copy-sha]');
const copyStatus = $<HTMLElement>('[data-copy-status]');
let copyResetTimer = 0;
copyButton?.addEventListener('click', async () => {
  const ok = await copyToClipboard(copyButton.dataset.copySha ?? '');
  if (copyStatus) copyStatus.textContent = ok ? 'Copied to clipboard' : 'Select the hash to copy';
  copyButton.classList.toggle('is-copied', ok);
  window.clearTimeout(copyResetTimer);
  copyResetTimer = window.setTimeout(() => {
    if (copyStatus) copyStatus.textContent = '';
    copyButton.classList.remove('is-copied');
  }, 2400);
});

/* ========================================================================== *
 * Share strip: native share when available, copy-link everywhere
 * ========================================================================== */

const shareUrl = 'https://kestrel.rajatmalik.dev/';
const shareTitle = 'Kestrel - Completely private. Completely offline. Fast. On your machine.';
const nativeShareButton = $<HTMLButtonElement>('[data-share-native]');
if (nativeShareButton) {
  if (typeof navigator.share === 'function') {
    nativeShareButton.hidden = false;
    nativeShareButton.addEventListener('click', () => {
      navigator
        .share({ title: shareTitle, text: shareTitle, url: shareUrl })
        .catch(() => {
          /* dismissed or unavailable: the other share links stay usable */
        });
    });
  }
}

const copyLinkButton = $<HTMLButtonElement>('[data-copy-link]');
const copyLinkStatus = $<HTMLElement>('[data-copy-link-status]');
let copyLinkTimer = 0;
copyLinkButton?.addEventListener('click', async () => {
  const ok = await copyToClipboard(shareUrl);
  copyLinkButton.textContent = ok ? 'Link copied' : 'Copy failed — select the address bar';
  copyLinkButton.classList.toggle('is-copied', ok);
  if (copyLinkStatus) copyLinkStatus.textContent = ok ? 'Link copied to clipboard: https://kestrel.rajatmalik.dev/' : 'Copy failed. The address bar still has the link.';
  window.clearTimeout(copyLinkTimer);
  copyLinkTimer = window.setTimeout(() => {
    copyLinkButton.textContent = 'Copy link';
    copyLinkButton.classList.remove('is-copied');
    if (copyLinkStatus) copyLinkStatus.textContent = '';
  }, 2400);
});

/* ========================================================================== *
 * Pointer-following spotlight on cards and gentle hero tilt
 * ========================================================================== */

if (hoverFine) {
  for (const card of $$<HTMLElement>('[data-spotlight]')) {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
      const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  }

  const tilt = $<HTMLElement>('[data-tilt]');
  const tiltInner = tilt ? $<HTMLElement>('[data-tilt-inner]', tilt) : null;
  if (tilt && tiltInner && !motionQuery.matches) {
    tilt.addEventListener('pointermove', (event) => {
      const rect = tilt.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      tiltInner.style.setProperty('--ry', `${(-6 + px * 7).toFixed(2)}deg`);
      tiltInner.style.setProperty('--rx', `${(1.5 - py * 4).toFixed(2)}deg`);
    });
    tilt.addEventListener('pointerleave', () => {
      tiltInner.style.setProperty('--ry', '-6deg');
      tiltInner.style.setProperty('--rx', '1.5deg');
    });
  }
}
