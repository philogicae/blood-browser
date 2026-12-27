import { chromium } from 'playwright-core';
const exe = process.argv[2] || '/usr/bin/google-chrome';
const b = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox','--disable-blink-features=AutomationControlled'] });
const p = await b.newPage();
await p.goto('https://example.com/', { waitUntil:'domcontentloaded' });
console.log(JSON.stringify(await p.evaluate(() => {
  const proto = Navigator.prototype;
  const names = Object.getOwnPropertyNames(proto);
  const consoleDesc = Object.getOwnPropertyDescriptor(console, 'log');
  return {
    navProtoNames: names.sort(),
    hasOscpu: 'oscpu' in navigator, oscpu: navigator.oscpu,
    hasTaint: 'taintEnabled' in navigator, taintType: typeof navigator.taintEnabled,
    hasPlugins: 'plugins' in navigator,
    consoleProto: Object.getPrototypeOf(console)?.constructor?.name,
    consoleOwn: Object.getOwnPropertyNames(console),
    consoleLogDesc: consoleDesc && { w: consoleDesc.writable, e: consoleDesc.enumerable, c: consoleDesc.configurable, type: typeof consoleDesc.value },
    chromeDesc: (()=>{const d=Object.getOwnPropertyDescriptor(window,'chrome'); return d&&{w:d.writable,e:d.enumerable,c:d.configurable,type:typeof d.value}})(),
    navDesc: (()=>{const d=Object.getOwnPropertyDescriptor(window,'navigator'); return d&&{e:d.enumerable,c:d.configurable,get:!!d.get}})(),
    webdriver: navigator.webdriver,
    screen: [screen.width,screen.height,screen.availWidth,screen.availHeight,screen.colorDepth,screen.pixelDepth],
    window: [innerWidth,innerHeight,outerWidth,outerHeight,screenX,screenY,devicePixelRatio],
  };
}), null, 2));
await b.close();
