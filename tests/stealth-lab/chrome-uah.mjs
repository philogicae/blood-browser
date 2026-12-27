import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const p = await browser.newPage();
await p.goto('https://example.com/', { waitUntil:'domcontentloaded' });
console.log(JSON.stringify(await p.evaluate(async () => ({
  ua: navigator.userAgent,
  brands: navigator.userAgentData.brands,
  uah: await navigator.userAgentData.getHighEntropyValues(['architecture','bitness','platformVersion','model','uaFullVersion','fullVersionList','wow64','formFactors']),
  platform: navigator.userAgentData.platform,
  mobile: navigator.userAgentData.mobile
})), null, 2));
await browser.close();
