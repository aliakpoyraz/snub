// End-to-end test: loads the real unpacked extension into Chromium, serves a stand-in
// X page for https://x.com/*, and fakes X's API. No real account is touched.
// Run: source scripts/env.sh && node test/e2e.mjs
import { createHash } from 'node:crypto';
import { readFileSync, rmSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const here = dirname(fileURLToPath(import.meta.url));
const extPath = resolve(here, '..');
const out = resolve(here, 'out');
const profile = resolve(here, '.profile');
rmSync(profile, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Chrome derives an unpacked extension's id from its absolute path.
const extId = [...createHash('sha256').update(extPath).digest('hex').slice(0, 32)]
  .map((c) => String.fromCharCode(97 + parseInt(c, 16)))
  .join('');

const fixture = readFileSync(resolve(here, 'fixture.html'), 'utf8');
const avatar = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8+P9/PQAJYwPRo8Ky1QAAAABJRU5ErkJggg==',
  'base64',
);

const scheme = process.env.SCHEME || 'dark';
const lang = process.env.LANG_CODE || 'en';
const messages = JSON.parse(readFileSync(resolve(extPath, `_locales/${lang}/messages.json`), 'utf8'));
const msg = (key, sub = '') => messages[key].message.replace('$1', sub);
// macOS picks the browser UI language from AppleLanguages. Set it for the test browser only,
// and remove it again when the run ends.
const BUNDLE = 'com.google.chrome.for.testing';
if (process.platform === 'darwin') execFileSync('defaults', ['write', BUNDLE, 'AppleLanguages', '-array', lang]);
process.on('exit', () => {
  if (process.platform === 'darwin') {
    try { execFileSync('defaults', ['delete', BUNDLE, 'AppleLanguages'], { stdio: 'ignore' }); } catch {}
  }
});

const context = await chromium.launchPersistentContext(profile, {
  executablePath: process.env.CHROMIUM || undefined,
  headless: true,
  colorScheme: scheme,
  locale: lang,
  args: [`--disable-extensions-except=${extPath}`, `--load-extension=${extPath}`, `--lang=${lang}`],
  viewport: { width: 1100, height: 900 },
});

const calls = [];
await context.route('https://pbs.twimg.com/**', (route) =>
  route.fulfill({ status: 200, contentType: 'image/png', body: avatar }),
);
await context.route('https://x.com/**', async (route) => {
  const req = route.request();
  const url = new URL(req.url());
  if (!url.pathname.startsWith('/i/api/1.1/')) {
    return route.fulfill({ status: 200, contentType: 'text/html', body: fixture });
  }
  const endpoint = url.pathname.replace('/i/api/1.1/', '');
  const params = Object.fromEntries(new URLSearchParams(req.postData() || ''));
  const headers = req.headers();
  calls.push({ endpoint, params, csrf: headers['x-csrf-token'], auth: headers.authorization?.slice(0, 20) });
  const who = params.screen_name || `id${params.user_id}`;
  if (who === 'rate_limit_rex') return route.fulfill({ status: 429, body: '{}' });
  if (['broken_api', 'broken_nodlg', 'legacy_broken'].includes(who)) return route.fulfill({ status: 404, body: '{}' });
  return route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      id_str: params.user_id || String(1000 + who.length),
      screen_name: params.screen_name || who,
      name: `Name of ${who}`,
      profile_image_url_https: 'https://pbs.twimg.com/profile_images/1/x_normal.jpg',
    }),
  });
});
await context.addCookies([
  { name: 'ct0', value: 'csrf-test-token', domain: 'x.com', path: '/', secure: true, sameSite: 'Lax' },
]);

const page = await context.newPage();
await page.goto('https://x.com/home');
await page.waitForSelector('.snub-btn');

const lastCall = () => calls[calls.length - 1];
const toastText = () => page.locator('.snub-toast__text').textContent();
const btn = (handle, n = 0) => page.locator(`.snub-btn[data-handle="${handle}"]`).nth(n);
const step = (name) => console.log('ok -', name);

// 1. Placement
assert.equal(await page.locator('.snub-btn[data-handle="me_myself"]').count(), 0, 'no button on own posts');
assert.equal(await page.locator('.snub-btn--post').count(), 9, 'one button per post author (current and old markup)');
assert.equal(await page.locator('.snub-btn[data-handle="quoted_qwerty"]').count(), 0, 'quoted posts get no button');
assert.equal(await page.locator('a[id$="-time"] + .snub-btn').count(), 7, 'button sits right after the timestamp');
const offsets = await page.$$eval('.snub-btn--post', (bs) => bs.map((b) => {
  const host = b.closest('[role="article"], article');
  const ref = (host.querySelector('a[id$="-time"], time') || host.querySelector('[id$="-author"], [data-testid="User-Name"]')).getBoundingClientRect();
  const r = b.getBoundingClientRect();
  return Math.abs(Math.round(r.top + r.height / 2 - (ref.top + ref.height / 2)));
}));
assert.ok(offsets.every((d) => d <= 3), `button is level with its row (${offsets})`);
assert.equal(await page.locator('[id$="-author"] > .snub-btn[data-handle="ad_account"]').count(), 1, 'ads: button at the end of the name row');
assert.equal(await page.locator('.snub-btn--cell').count(), 1, 'button in people list');
step('buttons placed, own account skipped');
await page.screenshot({ path: `${out}/timeline-${lang}-${scheme}.png` });

// 2. Block with one click
await btn('spam_bot_42').click();
await page.waitForSelector('.snub-toast--in');
assert.equal(lastCall().endpoint, 'blocks/create.json');
assert.equal(lastCall().params.screen_name, 'spam_bot_42');
assert.equal(lastCall().csrf, 'csrf-test-token');
assert.equal(await toastText(), msg('toastBlocked', 'spam_bot_42'));
assert.equal(await btn('spam_bot_42').getAttribute('data-state'), 'done');
assert.ok(!(await page.evaluate(() => window.__events.some((e) => e.startsWith('navigated')))), 'click does not open the post');
await page.waitForTimeout(300);
assert.equal(await page.locator('li[data-snub-gone]').count(), 2, 'both posts by the blocked account hidden');
step('block, toast, hide');
await page.screenshot({ path: `${out}/toast-${lang}-${scheme}.png` });

// 3. Undo from toast
await page.locator('.snub-toast__undo').click();
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastUnblocked', 'spam_bot_42'));
assert.equal(lastCall().endpoint, 'blocks/destroy.json');
assert.equal(lastCall().params.user_id, '1011');
assert.equal(await page.locator('[data-snub-gone]').count(), 0, 'posts back after undo');
assert.equal(await btn('spam_bot_42').getAttribute('data-state'), null);
step('undo from toast');

// 4. Shift-click mutes
await btn('reply_guy_3000').click({ modifiers: ['Shift'] });
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastMuted', 'reply_guy_3000'));
assert.equal(lastCall().endpoint, 'mutes/users/create.json');
step('shift-click mutes');

// 5. Rate limit shows an error, button resets
await btn('rate_limit_rex').click();
await page.waitForFunction(() => document.querySelector('.snub-toast')?.dataset.tone === 'error');
assert.equal(await toastText(), msg('errRate'));
assert.equal(await btn('rate_limit_rex').getAttribute('data-state'), null);
step('rate limit error');

// 6. API failure falls back to X's own menu
await btn('broken_nodlg').click();
await page.waitForFunction(() => window.__events.includes('menu-blocked:broken_nodlg'));
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastBlocked', 'broken_nodlg'));
step('menu fallback, current markup');

await btn('broken_api').click();
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastConfirmInX'));
assert.equal(await page.locator('[role="alertdialog"]').isVisible(), true);
assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-base-ui-portal]')).opacity), '1', 'dialog is shown to the user');
assert.equal(await btn('broken_api').getAttribute('data-state'), null);
await page.evaluate(() => document.querySelectorAll('[data-base-ui-portal]').forEach((p) => p.remove()));
step('menu fallback hands an unknown dialog to the user');

await btn('legacy_broken').click();
await page.waitForFunction(() => window.__events.includes('menu-blocked:legacy_broken'));
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastBlocked', 'legacy_broken'));
step('menu fallback, old markup');

// 7. People list
await btn('list_person').click();
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastBlocked', 'list_person'));
assert.ok(!(await page.evaluate(() => window.__events.includes('navigated:list_person'))));
step('block from people list');

// 8. Popup: totals, history, undo through the X tab
const popup = await context.newPage();
await popup.setViewportSize({ width: 360, height: 600 });
await popup.goto(`chrome-extension://${extId}/popup/popup.html`);
await popup.waitForSelector('.row');
assert.equal(await popup.locator('#total').textContent(), '4');
assert.equal(await popup.locator('.row').count(), 4);
await popup.screenshot({ path: `${out}/popup-activity-${lang}-${scheme}.png` });
await popup.locator('.row', { hasText: 'reply_guy_3000' }).locator('.row__undo').click();
await popup.waitForFunction(() => document.querySelectorAll('.row').length === 3);
assert.equal(lastCall().endpoint, 'mutes/users/destroy.json');
assert.equal(await popup.locator('#total').textContent(), '3');
step('popup history and undo');

// 9. Settings: confirm mode needs two clicks
await popup.locator('#tab-settings').click();
await popup.screenshot({ path: `${out}/popup-settings-${lang}-${scheme}.png` });
await popup.locator('[data-setting="confirm"]').check();
await page.bringToFront();
await page.waitForTimeout(200);
const before = calls.length;
await btn('nice_person').click();
assert.equal(await btn('nice_person').getAttribute('data-state'), 'armed');
assert.equal(await btn('nice_person').getAttribute('aria-label'), msg('btnArmedBlock', 'nice_person'));
const size = (b) => b.evaluate((el) => `${el.offsetWidth}x${el.offsetHeight}`);
assert.equal(await size(btn('nice_person')), await size(btn('rate_limit_rex')), 'armed button keeps its size');
assert.equal(calls.length, before, 'first click does not block');
await page.screenshot({ path: `${out}/armed-${lang}-${scheme}.png` });
await btn('nice_person').click();
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastBlocked', 'nice_person'));
step('confirm mode');

// 10. Turning Snub off hides every button
await popup.locator('#enabled').uncheck();
await page.waitForTimeout(200);
assert.equal(await btn('rate_limit_rex').isVisible(), false);
await popup.locator('#enabled').check();
await page.waitForTimeout(200);
assert.equal(await btn('rate_limit_rex').isVisible(), true);
step('on/off switch');

// 11. A post's own page: the opened post gets a button in its name row and stays visible
await popup.locator('#tab-settings').click();
await popup.locator('[data-setting="confirm"]').uncheck();
await page.bringToFront();
await page.goto('https://x.com/focal_fred/status/777');
await page.waitForSelector('.snub-btn[data-handle="focal_fred"]');
assert.equal(await page.locator('.namerow > .snub-btn[data-handle="focal_fred"]').count(), 1, 'opened post: button in the name row');
assert.equal(await page.locator('.snub-btn[data-handle="focal_fred"]').count(), 1, 'opened post: one button');
const fredDy = await page.evaluate(() => {
  const b = document.querySelector('.snub-btn[data-handle="focal_fred"]').getBoundingClientRect();
  const n = document.querySelector('.namerow a').getBoundingClientRect();
  return Math.abs(Math.round(b.top + b.height / 2 - (n.top + n.height / 2)));
});
assert.ok(fredDy <= 3, `opened post: button level with the name (${fredDy})`);
await page.screenshot({ path: `${out}/focal-${lang}-${scheme}.png` });
await btn('focal_fred').click();
await page.waitForFunction((t) => document.querySelector('.snub-toast__text')?.textContent === t, msg('toastBlocked', 'focal_fred'));
assert.equal(lastCall().params.screen_name, 'focal_fred');
await page.waitForTimeout(400);
assert.equal(await page.locator('li[data-index="0"][data-snub-gone]').count(), 0, 'opened post stays visible');
assert.equal(await btn('focal_fred').getAttribute('data-state'), 'done');
step('opened post on its own page');

await popup.locator('#tab-activity').click();
await popup.screenshot({ path: `${out}/popup-final-${lang}-${scheme}.png` });

const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
assert.equal(errors.length, 0);
await context.close();
rmSync(profile, { recursive: true, force: true });
console.log(`\nall passed (${calls.length} API calls)`);
