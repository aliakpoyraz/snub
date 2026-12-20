// Renders HTML/SVG files to PNG with headless Chromium.
// Usage: node scripts/render.mjs <input[?query]> <output.png> <width> <height> [--transparent]
// Set PLAYWRIGHT to the playwright-core entry and CHROMIUM to a Chromium binary if they are not on the default path.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const [input, output, w, h, flag] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const [file, query] = input.split('?');
await page.goto(pathToFileURL(resolve(file)).href + (query ? `?${query}` : ''));
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: output, omitBackground: flag === '--transparent' });
await browser.close();
console.log('wrote', output);
