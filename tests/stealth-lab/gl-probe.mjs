import { chromium } from 'playwright-core';
const exe = process.argv[2] || '/usr/bin/google-chrome';
const b = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
const p = await b.newPage();
await p.goto('https://example.com/', { waitUntil:'domcontentloaded' });
console.log(JSON.stringify(await p.evaluate(() => {
  const c=document.createElement('canvas');
  const out={};
  for (const kind of ['webgl','webgl2']) {
    const gl=c.getContext(kind); if(!gl) { out[kind]=null; continue; }
    const dbg=gl.getExtension('WEBGL_debug_renderer_info');
    out[kind]={VERSION:gl.getParameter(gl.VERSION),VENDOR:gl.getParameter(gl.VENDOR),RENDERER:gl.getParameter(gl.RENDERER),SL:gl.getParameter(gl.SHADING_LANGUAGE_VERSION),UVM:gl.getParameter(0x9245),UVN:gl.getParameter(0x9246), extensions:gl.getSupportedExtensions().length};
  }
  return out;
}), null, 2));
await b.close();
