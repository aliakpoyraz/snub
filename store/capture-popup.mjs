// Captures the real popup with sample data, for the store screenshots.
// Run: source scripts/env.sh && node store/capture-popup.mjs
import { createHash } from 'node:crypto';
import { rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const here = dirname(fileURLToPath(import.meta.url));
const extPath = resolve(here, '..');
const extId = [...createHash('sha256').update(extPath).digest('hex').slice(0, 32)]
  .map((c) => String.fromCharCode(97 + parseInt(c, 16)))
  .join('');
const BUNDLE = 'com.google.chrome.for.testing';

const min = 60_000;
const now = Date.now();
const history = [
  { handle: 'airdrop_bot_9000', name: 'Airdrop Bot 9000', action: 'block', at: now - 2 * min },
  { handle: 'engagement_farm_7', name: 'Engagement Farm', action: 'block', at: now - 14 * min },
  { handle: 'reply_guy_3000', name: 'Reply Guy', action: 'mute', at: now - 58 * min },
  { handle: 'promo_dm_me_42', name: 'DM me for promo', action: 'block', at: now - 3 * 60 * min },
  { handle: 'giveaway_alrt', name: 'Giveaway Alerts', action: 'block', at: now - 26 * 60 * min },
  { handle: 'f4f_train_88', name: 'Follow Train', action: 'block', at: now - 50 * 60 * min },
  { handle: 'hot_takes_only', name: 'Hot Takes Only', action: 'mute', at: now - 4 * 24 * 60 * min },
].map((e, i) => ({ id: String(9000 + i), avatar: null, ...e }));

for (const lang of ['en', 'tr']) {
  for (const scheme of ['light', 'dark']) {
    const profile = resolve(here, `.profile-${lang}-${scheme}`);
    rmSync(profile, { recursive: true, force: true });
    execFileSync('defaults', ['write', BUNDLE, 'AppleLanguages', '-array', lang]);
    const ctx = await chromium.launchPersistentContext(profile, {
      executablePath: process.env.CHROMIUM || undefined,
      headless: true,
      colorScheme: scheme,
      deviceScaleFactor: 2,
      viewport: { width: 360, height: 800 },
      args: [`--disable-extensions-except=${extPath}`, `--load-extension=${extPath}`],
    });
    const page = await ctx.newPage();
    await page.goto(`chrome-extension://${extId}/popup/popup.html`);
    await page.evaluate(
      (h) => chrome.storage.local.set({ history: h, totals: { block: 137, mute: 12 } }),
      history,
    );
    await page.reload();
    await page.waitForSelector('.row');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    const height = await page.evaluate(() => Math.ceil(document.body.getBoundingClientRect().height));
    // Clip instead of resizing the viewport: resizing an extension page at 2x can tile the capture.
    const clip = { x: 0, y: 0, width: 360, height };
    await page.screenshot({ path: resolve(here, `img/popup-activity-${lang}-${scheme}.png`), clip });
    await page.click('#tab-settings');
    await page.waitForTimeout(100);
    await page.screenshot({ path: resolve(here, `img/popup-settings-${lang}-${scheme}.png`), clip });
    await ctx.close();
    rmSync(profile, { recursive: true, force: true });
    console.log('captured', lang, scheme, height);
  }
}
try { execFileSync('defaults', ['delete', BUNDLE, 'AppleLanguages'], { stdio: 'ignore' }); } catch {}
