import { chromium } from 'playwright-core';
for (const exe of process.argv.slice(2)) {
  const b = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage(); await p.goto('https://example.com/', { waitUntil:'domcontentloaded' });
  const r = await p.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl'); if (!gl) return null;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const params = {};
    const ids = {MAX_TEXTURE_SIZE:0x0d33, MAX_CANVAS_WIDTH:0x0d3a, MAX_RENDERBUFFER_SIZE:0x84e8, MAX_CUBE_MAP_TEXTURE_SIZE:0x851c, MAX_VERTEX_ATTRIBS:0x8869, MAX_VERTEX_UNIFORM_VECTORS:0x8dfb, MAX_FRAGMENT_UNIFORM_VECTORS:0x8dfd, MAX_VARYING_VECTORS:0x8dfc, MAX_COMBINED_TEXTURE_IMAGE_UNITS:0x8b4d, MAX_TEXTURE_IMAGE_UNITS:0x8872, MAX_VERTEX_TEXTURE_IMAGE_UNITS:0x8b4c, ALIASED_LINE_WIDTH_RANGE:0x846e, ALIASED_POINT_SIZE_RANGE:0x846d, MAX_SAMPLES:0x8d57, MAX_COLOR_ATTACHMENTS:0x8cdf, MAX_TEXTURE_MAX_ANISOTROPY_EXT:0x84ff, MAX_ARRAY_TEXTURE_LAYERS:0x88ff, MAX_3D_TEXTURE_SIZE:0x8073, MAX_DRAW_BUFFERS:0x8824, MAX_FRAGMENT_UNIFORM_COMPONENTS:0x8b49, MAX_VERTEX_UNIFORM_COMPONENTS:0x8b4a, MAX_FRAGMENT_UNIFORM_BLOCKS:0x8a2d, MAX_VERTEX_UNIFORM_BLOCKS:0x8a2b, MAX_UNIFORM_BUFFER_BINDINGS:0x8a2f, MAX_UNIFORM_BLOCK_SIZE:0x8a30, MAX_VERTEX_OUTPUT_COMPONENTS:0x9122, MAX_FRAGMENT_INPUT_COMPONENTS:0x9125, MAX_SERVER_WAIT_TIMEOUT:0x9111};
    for (const [k,v] of Object.entries(ids)) { try { const x = gl.getParameter(v); params[k] = Array.isArray(x) ? x : (typeof x==='object'&&x?Array.from(x):x); } catch(e) { params[k] = 'ERR'; } }
    return { vendor: gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL), renderer: gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL), exts: gl.getSupportedExtensions().sort(), params };
  });
  console.log('\n=== '+exe+' ==='); console.log(JSON.stringify(r, null, 2));
  await b.close();
}
