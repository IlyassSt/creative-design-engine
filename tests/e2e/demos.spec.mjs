// One parameterized spec for every demo: layout overflow, keyboard focus,
// accessibility (axe), reduced motion, offline assets and console errors.
// Pixel comparisons run only when a baseline exists for this platform
// (create them with `npm run e2e:update`); CI does not compare pixels.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const DEMOS = ['product-showcase', 'operations-dashboard', 'congress-app', 'procedural-motion'];
const WIDTHS = [320, 375, 1440];
const SHOTS = process.env.CAPTURE_SHOTS === '1';
// Measure the resting state: finite time-based entry animations (fades, settles) must finish
// first. Scroll-driven animations never finish on their own and are excluded.
// Without this, axe intermittently measured congress-app text mid-fade at 3.6-4.2:1.
const settle = (page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.timeline instanceof DocumentTimeline && a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => null)),
    ),
  );

for (const demo of DEMOS) {
  test.describe(demo, () => {
    test('no horizontal overflow, no external requests, no console errors', async ({ page }) => {
      const errors = [];
      const external = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('request', (r) => !r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && external.push(r.url()));
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: width < 800 ? 800 : 900 });
        await page.goto(`/${demo}/`);
        await page.waitForLoadState('networkidle');
        await settle(page);
        const m = await measureOverflow(page);
        expect(m.overflow, `horizontal overflow at ${width}px: ${JSON.stringify(m)}`).toBeLessThanOrEqual(0);
      }
      expect(external, 'demos must work offline').toEqual([]);
      expect(errors).toEqual([]);
    });

    // Distinctiveness, rendered: the decisions claimed in creative-direction.json
    // must show up in computed styles, not only exist somewhere in the source.
    test('claimed design decisions are visible when rendered', async ({ page }) => {
      const file = path.join('examples', demo, 'creative-direction.json');
      const anchors = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).decisions.flatMap((d) => d.evidence.filter((a) => a.selector)) : [];
      test.skip(!anchors.length, 'no rendered anchors declared');
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${demo}/?still=1`);
      for (const a of anchors) {
        const value = await page
          .locator(a.selector)
          .first()
          .evaluate((el, [prop, pseudo]) => getComputedStyle(el, pseudo ?? null).getPropertyValue(prop), [a.property, a.pseudo]);
        if (a.includes) expect(value, `${a.selector} ${a.property}`).toContain(a.includes);
        if (a.min !== undefined) expect(parseFloat(value), `${a.selector} ${a.property}`).toBeGreaterThanOrEqual(a.min);
      }
    });

    test('keyboard focus is visible and moves', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${demo}/`);
      const seen = new Set();
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          const visible = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? true : s.boxShadow !== 'none';
          return { key: el.outerHTML.slice(0, 80), visible };
        });
        expect(info, 'Tab must reach an element').not.toBeNull();
        expect(info.visible, `focus indicator visible on ${info.key}`).toBe(true);
        seen.add(info.key);
      }
      expect(seen.size).toBeGreaterThan(1);
    });

    test('no serious or critical axe violations', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${demo}/`);
      await settle(page);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      expect(serious.map((v) => `${v.id}: ${v.nodes.length} nodes`)).toEqual([]);
    });

    test('reduced motion: content is complete and nothing animates continuously', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${demo}/`);
      await page.waitForTimeout(300);
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length);
      expect(running, 'infinite animations under reduced motion').toBe(0);
      await expect(page.locator('h1')).toBeVisible();
    });

    test('visual regression (where a baseline exists for this platform)', async ({ page }, info) => {
      const baseline = info.snapshotPath(`${demo}.png`);
      test.skip(!fs.existsSync(baseline) && info.config.updateSnapshots === 'none', `no ${process.platform} baseline; create with npm run e2e:update`);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${demo}/?still=1`);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${demo}.png`);
    });

    test('screenshots', async ({ page }) => {
      test.skip(!SHOTS, 'set CAPTURE_SHOTS=1 to write review screenshots');
      const dir = path.resolve('docs/screenshots');
      fs.mkdirSync(dir, { recursive: true });
      for (const [name, w, h] of [
        ['desktop', 1440, 900],
        ['mobile', 390, 844],
      ]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto(`/${demo}/?still=1`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(600);
        await page.screenshot({ path: path.join(dir, `${demo}-${name}.png`) });
      }
    });
  });
}

// Motion frames must not depend on installed fonts: text in the film is drawn as
// geometry, so the same Chromium renders the same frame on every operating system.

// Horizontal overflow plus the elements that cause it, so a failure explains itself.
async function measureOverflow(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const limit = root.clientWidth;
    // Content inside a scroll container cannot widen the page; skip it so the real culprit shows.
    const scrolls = (el) => ['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(el).overflowX);
    const contained = (el) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (scrolls(p)) return true;
      return false;
    };
    const culprits = [...document.querySelectorAll('body *')]
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ el, r }) => r.right > limit + 0.01 && r.width > 0 && !contained(el))
      .slice(0, 8)
      .map(
        ({ el, r }) =>
          `${el.tagName.toLowerCase()}#${el.id}.${[...el.classList].join('.')} right=${r.right.toFixed(2)} w=${r.width.toFixed(1)} "${(el.textContent ?? '').trim().slice(0, 40)}"`,
      );
    return { overflow: root.scrollWidth - limit, viewport: `${innerWidth}x${innerHeight}`, clientWidth: limit, culprits };
  });
}

// Layout stability: cumulative layout shift from first paint until the page settles, on a
// phone and a desktop viewport. A single local reading of 0.178 on the dashboard prompted this.
for (const demo of DEMOS)
  test(`${demo}: layout shift stays below 0.1 while loading`, async ({ page }) => {
    await page.addInitScript(() => {
      window.__cls = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          if (!e.hadRecentInput)
            window.__cls.push({ value: e.value, sources: e.sources.map((s) => s.node?.nodeName + '.' + (s.node?.className?.baseVal ?? s.node?.className ?? '')) });
      }).observe({ type: 'layout-shift', buffered: true });
    });
    for (const [width, height] of [
      [375, 800],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(`/${demo}/`);
      await page.waitForLoadState('networkidle');
      await settle(page);
      await page.waitForTimeout(500);
      const shifts = await page.evaluate(() => window.__cls);
      const total = shifts.reduce((a, s) => a + s.value, 0);
      expect(total, `CLS at ${width}px: ${JSON.stringify(shifts)}`).toBeLessThan(0.1);
    }
  });

test('procedural motion: frames are deterministic and never use system text rendering', async ({ page }) => {
  await page.addInitScript(() => {
    window.__textCalls = 0;
    for (const name of ['fillText', 'strokeText', 'measureText']) {
      const original = CanvasRenderingContext2D.prototype[name];
      CanvasRenderingContext2D.prototype[name] = function (...args) {
        window.__textCalls++;
        return original.apply(this, args);
      };
    }
  });
  await page.goto('/procedural-motion/?still=1');
  await page.waitForFunction(() => window.ready === true);
  const frames = await page.evaluate(() => {
    const grab = (t) => (window.seek(t), document.getElementById('stage').toDataURL('image/png'));
    return { a: grab(2.2), b: grab(1.1), c: grab(2.2), start: grab(0), end: grab(window.DURATION) };
  });
  expect(frames.a).toBe(frames.c);
  expect(frames.start).toBe(frames.end);
  expect(frames.a).not.toBe(frames.b);
  expect(await page.evaluate(() => window.__textCalls)).toBe(0);
});

// On phones the exploded watch pins under the masthead: once fully separated,
// every layer is on screen at the same time (it used to explode half off-screen).
for (const query of ['', '?fallback=1'])
  test(`product showcase: on a phone the exploded diagram is fully visible while it separates ${query || '(scroll-driven CSS)'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto(`/product-showcase/${query}`);
    const top = await page.evaluate(() => document.querySelector('.x-track').getBoundingClientRect().top + scrollY);
    await page.evaluate((y) => window.scrollTo(0, y + innerHeight * 0.66), top);
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.x-scene')).getPropertyValue('--p')) > 0.95);
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.x-layer > :first-child')].map((el) => el.getBoundingClientRect().toJSON()));
    const masthead = await page.evaluate(() => document.querySelector('.masthead').getBoundingClientRect().bottom);
    for (const b of boxes) {
      expect(b.top).toBeGreaterThanOrEqual(masthead - 1);
      expect(b.bottom).toBeLessThanOrEqual(664 + 1);
    }
  });

// Desktop: the pinned stage scrubs --p from 0 to 1 (a regression once left it stuck at 1).
for (const query of ['', '?fallback=1'])
  test(`product showcase: on desktop the exploded view scrubs with scroll ${query || '(scroll-driven CSS)'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/product-showcase/${query}`);
    const top = await page.evaluate(() => document.querySelector('.x-scene').getBoundingClientRect().top + scrollY);
    const p = async (offset) => {
      await page.evaluate((y) => window.scrollTo(0, y), top + offset);
      await page.waitForTimeout(300);
      return page.evaluate(() => Number(getComputedStyle(document.querySelector('.x-scene')).getPropertyValue('--p')));
    };
    const start = await p(0);
    const middle = await p(900 * 0.75);
    const end = await p(900 * 1.6);
    expect(start).toBeLessThan(0.1);
    expect(middle).toBeGreaterThan(0.2);
    expect(middle).toBeLessThan(0.8);
    expect(end).toBeGreaterThan(0.95);
  });

// Comparison pages (conventional and polished-generic levels) must meet the same
// functional floor as the demos, so that comparisons measure design, not broken basics.
for (const page_ of ['comparisons/watch-conventional', 'comparisons/watch-polished', 'comparisons/ops-conventional', 'comparisons/ops-polished', 'experiments/meridian-type']) {
  test(`reference page ${page_}: offline, no overflow, no console errors, no serious axe violations`, async ({ page }) => {
    const errors = [];
    const external = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('request', (r) => !r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && external.push(r.url()));
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${page_}/?still=1`);
      await page.waitForLoadState('networkidle');
      await settle(page);
      const m = await measureOverflow(page);
      expect(m.overflow, `overflow at ${width}: ${JSON.stringify(m)}`).toBeLessThanOrEqual(0);
    }
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3)}`)).toEqual([]);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('experiment meridian-type: the masked reveal scrubs with scroll and is open under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/experiments/meridian-type/');
  const clip = async (f) => {
    await page.evaluate((f) => window.scrollTo(0, innerHeight * f), f);
    await page.waitForTimeout(250);
    return page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.aperture')).clipPath.match(/circle\(([\d.]+)%/)[1]));
  };
  expect(await clip(0.5)).toBeLessThan(10);
  const mid = await clip(1.2);
  expect(mid).toBeGreaterThan(10);
  expect(mid).toBeLessThan(40);
  expect(await clip(1.8)).toBeGreaterThan(44);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.aperture')).clipPath)).toContain('46%');
});
