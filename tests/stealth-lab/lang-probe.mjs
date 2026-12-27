import { chromium } from 'playwright-core';
for (const args of [[], ['--lang=ro-RO']]) {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', ...args] });
  const p = await b.newPage();
  await p.goto('https://example.com/');
  console.log(JSON.stringify(args), await p.evaluate(() => JSON.stringify({lang:navigator.language, langs:navigator.languages, al: navigator.language, acc: Intl.DateTimeFormat().resolvedOptions().locale})));
  await b.close();
}
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--accept-lang=ro-RO,ro'] });
const p = await b.newPage(); await p.goto('https://example.com/');
console.log('accept-lang', await p.evaluate(() => JSON.stringify({lang:navigator.language, langs:navigator.languages})));
await b.close();
