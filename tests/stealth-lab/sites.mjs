import { chromium } from 'playwright-core';
import fs from 'node:fs';

const exe = process.argv[2] || process.env.BLOOD_EXE || 'blood-browser';
const listPath = process.argv[3] || new URL('./sites.json', import.meta.url);
const sites = JSON.parse(fs.readFileSync(listPath, 'utf8'));
const only = process.env.ONLY_TIER ? process.env.ONLY_TIER.split(',') : null;
const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1365, height: 768 }, locale: 'en-US', timezoneId: 'Europe/Bucharest' });
const results = [];
for (const site of sites) {
  if (only && !only.includes(site.tier)) continue;
  const page = await ctx.newPage();
  const t0 = Date.now();
  let status = 'ok', http = null, title = '', finalUrl = '', note = '';
  try {
    const res = await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: site.timeoutMs ?? 20000 });
    http = res?.status() ?? null;
    await page.waitForTimeout(site.waitMs ?? 1500);
    title = await page.title();
    finalUrl = page.url();
    const text = (await page.evaluate(() => document.body?.innerText?.slice(0, 4000) ?? '').catch(() => '')) || '';
    const markers = [];
    if (/just a moment|un instant|einen moment|doar un moment/i.test(title + ' ' + text)) markers.push('challenge');
    if (/datadome/i.test(text) || site.vendor === 'DataDome') markers.push('datadome');
    if (/turnstile/i.test(await page.content().catch(() => ''))) markers.push('turnstile');
    if (/captcha|robot|verify you are human|security check/i.test(title + ' ' + text)) markers.push('bot-page');
    note = markers.join(',');
    if (markers.includes('challenge') || markers.includes('bot-page')) status = 'challenged';
    if (http === 401 || http === 403) status = 'blocked';
  } catch (e) {
    status = 'error'; note = e.message.split('\n')[0].slice(0, 140);
  }
  const ms = Date.now() - t0;
  results.push({ id: site.id, url: site.url, tier: site.tier, status, http, ms, title: title.slice(0, 80), finalUrl: finalUrl.slice(0, 100), note });
  await page.close().catch(() => {});
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
