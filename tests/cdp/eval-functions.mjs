// node tests/cdp/eval-functions.mjs BIN
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: process.argv[2] });
try {
  const page = await browser.newPage();
  const cdp = await page.context().newCDPSession(page);

  // Warm the injected script before measuring repeated calls (#449).
  await page.setContent('<button>Go</button>');
  const button = page.getByRole('button');
  const used = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    return (await cdp.send('Runtime.getHeapUsage')).usedSize;
  };
  assert.equal(await button.isVisible(), true);
  const before = await used();
  for (let i = 0; i < 2000; i++) assert.equal(await button.isVisible(), true);
  const growth = (await used()) - before;
  // Compiling a fresh unit per call retained about 27 MB in this loop.
  assert.ok(growth < 8 * 1024 * 1024, `2000 locator calls retained ${growth} bytes`);

  assert.equal(await page.evaluate(() => {
    globalThis.functions = [];
    for (let i = 0; i < 3; i++) {
      const make = (0, eval)('(function make(x){return ()=>++x})');
      functions.push(make(i));
    }
    return functions[0]() === 1 && functions[1]() === 2 && functions[2]() === 3;
  }), true);
  await cdp.send('HeapProfiler.collectGarbage');
  assert.equal(await page.evaluate(() => functions[0]() === 2 && functions[1]() === 3), true);
  assert.equal(await page.evaluate(() => {
    const fs = [];
    for (let i = 0; i < 2; i++) fs.push((0, eval)('(function f(){return (x=>x)`a`})'));
    return fs[0]() === fs[0]() && fs[0]() !== fs[1]();
  }), true);

  const named = '(()=>42)\n//# sourceURL=eval-functions.js';
  const scripts = [];
  cdp.on('Debugger.scriptParsed', script => {
    if (script.url === 'eval-functions.js') scripts.push(script);
  });
  await cdp.send('Debugger.enable');
  await page.evaluate(source => {
    for (let i = 0; i < 2; i++) {
      if ((0, eval)(source)() !== 42) throw Error('Incorrect completion');
    }
  }, named);
  // Playwright uses another session. Drain earlier debugger events on ours.
  await cdp.send('Runtime.getHeapUsage');
  assert.equal(scripts.length, 2);
  assert.notEqual(scripts[0].scriptId, scripts[1].scriptId);
  for (const { scriptId } of scripts) {
    assert.equal((await cdp.send('Debugger.getScriptSource', { scriptId })).scriptSource, named);
  }
  await cdp.send('Debugger.disable');
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.startPreciseCoverage', { callCount: false, detailed: false });
  const profiled = '(()=>42)\n//# sourceURL=eval-functions-profile.js';
  await page.evaluate(source => {
    for (let i = 0; i < 2; i++) (0, eval)(source)();
  }, profiled);
  const { result } = await cdp.send('Profiler.takePreciseCoverage');
  const units = result.filter(script => script.url === 'eval-functions-profile.js');
  assert.ok(units.length >= 1);
  for (const script of units) assert.ok(script.functions.some(fn => fn.ranges.some(range => range.count > 0)));
  await cdp.send('Profiler.stopPreciseCoverage');
  console.log('Fresh eval closures, template identity, debugger sources and coverage passed');
} finally {
  await browser.close();
}
