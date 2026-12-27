import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--disable-blink-features=AutomationControlled'] });
const p = await browser.newPage();
await p.goto('https://example.com/', { waitUntil:'domcontentloaded' });
console.log(JSON.stringify(await p.evaluate(() => {
  const c = window.chrome;
  const d = (o,k)=> { const x=Object.getOwnPropertyDescriptor(o,k); return x ? {w:x.writable,e:x.enumerable,c:x.configurable,type:typeof x.value,name:x.value?.name?.slice?.(0,40)} : null; };
  return {
    descriptor: d(window,'chrome'),
    proto: Object.getPrototypeOf(c)?.constructor?.name,
    keys: Reflect.ownKeys(c).map(String),
    names: Object.getOwnPropertyNames(c),
    app: c.app ? {keys:Object.getOwnPropertyNames(c.app), isInstalled:c.app.isInstalled, installState:c.app.InstallState, runningState:c.app.runningState, getDetails: typeof c.app.getDetails, getIsInstalled: typeof c.app.getIsInstalled} : null,
    runtime: c.runtime ? {keys:Object.getOwnPropertyNames(c.runtime), id: c.runtime.id, proto: Object.getPrototypeOf(c.runtime)?.constructor?.name} : null,
    csi: typeof c.csi, csiResult: typeof c.csi==='function' ? c.csi() : null,
    loadTimes: typeof c.loadTimes, loadTimesResult: typeof c.loadTimes==='function' ? c.loadTimes() : null,
    chromeKeysOnProto: c ? Object.getOwnPropertyNames(Object.getPrototypeOf(c)) : null,
    runtimeInWindow: 'runtime' in c,
    webdriver: navigator.webdriver,
    plugins: [...navigator.plugins].map(p=>[p.name,p.filename,p.description,p.length,[...p].map(m=>[m.type,m.suffixes,m.description])]),
    mimeTypes: [...navigator.mimeTypes].map(m=>[m.type,m.suffixes,m.description,m.enabledPlugin?.name]),
    prototypeNames: Object.getOwnPropertyNames(PluginArray.prototype),
    pluginProtoNames: Object.getOwnPropertyNames(Plugin.prototype),
    mimeProtoNames: Object.getOwnPropertyNames(MimeType.prototype),
    mimeArrayProtoNames: Object.getOwnPropertyNames(MimeTypeArray.prototype),
  };
}), null, 2));
await browser.close();
