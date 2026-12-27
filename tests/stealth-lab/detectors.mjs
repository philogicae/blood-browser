import { chromium } from 'playwright-core';

const exe = process.argv[2] || process.env.BLOOD_EXE || 'blood-browser';
const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1365, height: 768 }, locale: 'en-US', timezoneId: 'Europe/Bucharest' });
const page = await ctx.newPage();
const consoleMsgs = [];
page.on('console', m => consoleMsgs.push(m.text().slice(0, 120)));
async function get(url, waitMs, fn) {
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(waitMs);
    const r = await page.evaluate(fn);
    console.log('\n### ' + url + '\n' + (typeof r === 'string' ? r : JSON.stringify(r, null, 2)));
  } catch (e) {
    console.log('\n### ' + url + ' ERROR ' + e.message.split('\n')[0].slice(0, 200));
  }
}
await get('https://bot.sannysoft.com/', 3000, () => {
  const rows = [...document.querySelectorAll('table tr')].map(tr => [...tr.children].map(td => td.innerText.trim().replace(/\s+/g, ' ')));
  return {
    title: document.title,
    failed: [...document.querySelectorAll('td.failed')].map(td => (td.previousElementSibling?.innerText || td.innerText).trim().slice(0, 60)),
    passed: [...document.querySelectorAll('td.passed')].length,
    warns: [...document.querySelectorAll('td.warn')].length,
    rows: rows.filter(r => r.length >= 2).slice(0, 22)
  };
});
await get('https://bot-detector.rebrowser.net/', 5000, () => document.body.innerText.slice(0, 2600));
await get('https://abrahamjuliot.github.io/creepjs/', 8000, () => {
  const t = document.body.innerText;
  return { title: document.title, text: t.slice(0, 1800) };
});
await get('https://deviceandbrowserinfo.com/are_you_a_bot', 6000, () => document.body.innerText.slice(0, 2000));
await browser.close();
