// node tests/cdp/run.mjs --browser PATH --lib cookie-replication --jobs 1
import { createServer } from 'node:http';
export const cases = [];
const t = (name, fn) => cases.push({ name, fn });

t('cookies retain peer script and HTTP writes while another tab is blocked', async ({ page, context, eq }) => {
  let entered, release;
  const waiting = new Promise(resolve => { entered = resolve; });
  const responses = [];
  const site = createServer((req, res) => {
    const url = new URL(req.url, 'http://site.test');
    if (url.pathname === '/gate') { release = () => { if (!res.writableEnded) res.end('go'); }; entered(); return; }
    if (url.pathname === '/set') {
      responses.push([res, url.searchParams.get('name')]);
      if (responses.length === 2) for (const [reply, name] of responses) {
        reply.setHeader('set-cookie', `${name}=1; Path=/; HttpOnly`);
        reply.end('stored');
      }
      return;
    }
    res.setHeader('content-type', 'text/html');
    res.end('<title>cookies</title>');
  });
  await new Promise(resolve => site.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${site.address().port}`;
  const names = async () => (await context.cookies()).map(c => c.name).sort();
  try {
    const peer = await context.newPage();
    await page.goto(origin); await peer.goto(origin);
    const slow = page.evaluate(() => {
      const request = new XMLHttpRequest();
      request.open('GET', '/gate', false); request.send();
      document.cookie = 'slow=1; Path=/';
    });
    await waiting;
    await peer.evaluate(() => { document.cookie = 'quick=1; Path=/'; });
    release(); await slow;
    eq(await names(), ['quick', 'slow']);
    const fresh = await context.newPage();
    await fresh.goto(origin);
    for (const p of [page, peer, fresh]) await p.waitForFunction(() => document.cookie.includes('quick=1') && document.cookie.includes('slow=1'));
    await Promise.all([page.evaluate(() => fetch('/set?name=first')), peer.evaluate(() => fetch('/set?name=second'))]);
    eq(await names(), ['first', 'quick', 'second', 'slow']);
    await peer.evaluate(() => { document.cookie = 'quick=; Max-Age=0; Path=/'; });
    eq(await names(), ['first', 'second', 'slow']);
    for (const p of [page, fresh]) await p.waitForFunction(() => !document.cookie.includes('quick='));
    await context.clearCookies();
    eq(await names(), []);
    for (const p of [page, peer, fresh]) await p.waitForFunction(() => document.cookie === '');
  } finally {
    release?.();
    site.closeAllConnections();
    await new Promise(resolve => site.close(resolve));
  }
});
