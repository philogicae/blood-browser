import { chromium } from 'playwright-core';

const exe = process.argv[2] || process.env.BLOOD_EXE || 'blood-browser';
const url = process.argv[3] || 'https://example.com/';
const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1365, height: 768 }, locale: 'en-US', timezoneId: 'Europe/Bucharest', colorScheme: 'dark' });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
const fp = await page.evaluate(async () => {
  const gl = document.createElement('canvas').getContext('webgl');
  const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
  const safe = async (fn, read) => { try { return await fn(read) } catch (e) { return 'ERR:' + e.name + ':' + String(e.message).slice(0, 80) } };
  const perms = {};
  for (const n of ['geolocation','notifications','camera','microphone','clipboard-read','local-fonts']) {
    perms[n] = await navigator.permissions.query({ name: n }).then(p => p.state).catch(e => 'ERR:' + e.name);
  }
  return {
    ua: navigator.userAgent,
    uad: navigator.userAgentData ? navigator.userAgentData.toJSON() : null,
    uah: await safe(() => navigator.userAgentData.getHighEntropyValues(['architecture','bitness','platformVersion','model','uaFullVersion','fullVersionList','wow64','formFactors']), navigator.userAgentData),
    webdriver: navigator.webdriver,
    vendor: navigator.vendor,
    platform: navigator.platform,
    oscpu: 'oscpu' in navigator ? navigator.oscpu : null,
    languages: navigator.languages,
    plugins: Array.from(navigator.plugins, p => [p.name, p.filename, p.description, p.length]),
    mimeTypes: Array.from(navigator.mimeTypes, m => [m.type, m.suffixes, m.description, m.enabledPlugin?.name]),
    pdfViewerEnabled: navigator.pdfViewerEnabled,
    javaEnabled: navigator.javaEnabled(),
    chrome: window.chrome ? { keys: Object.getOwnPropertyNames(window.chrome), app: !!window.chrome.app, csi: typeof window.chrome.csi, loadTimes: typeof window.chrome.loadTimes } : 'absent',
    hardwareConcurrency: navigator.hardwareConcurrency,
    deviceMemory: navigator.deviceMemory,
    maxTouchPoints: navigator.maxTouchPoints,
    mediaDevices: await safe(async () => (await navigator.mediaDevices.enumerateDevices()).length),
    webgl: gl ? {
      version: gl.getParameter(gl.VERSION), vendor: gl.getParameter(gl.VENDOR), renderer: gl.getParameter(gl.RENDERER),
      sl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      unmaskedVendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : null,
      unmaskedRenderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null,
      extensions: gl.getSupportedExtensions().length,
    } : null,
    webgl2: typeof WebGL2RenderingContext,
    audioContext: typeof AudioContext,
    offlineAudio: typeof OfflineAudioContext,
    rtc: typeof RTCPeerConnection,
    webAuthn: typeof PublicKeyCredential,
    speechVoices: typeof speechSynthesis === 'undefined' ? 'absent' : speechSynthesis.getVoices().length,
    outer: [outerWidth, outerHeight], inner: [innerWidth, innerHeight],
    screen: [screen.width, screen.height, screen.availWidth, screen.availHeight, screenX, screenY], dpr: devicePixelRatio,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    locale: Intl.DateTimeFormat().resolvedOptions().locale,
    permissions: perms,
    consoleLog: Function.prototype.toString.call(console.log),
    globals: Object.getOwnPropertyNames(window).filter(k => /playwright|puppeteer|__pw|__playwright|blood/i.test(k)).slice(0, 20),
  };
});
console.log(JSON.stringify({ exe, url, fp }, null, 2));
await browser.close();
