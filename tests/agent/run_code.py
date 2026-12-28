#!/usr/bin/env python3
"""Run Playwright-style run-code functions against a loopback fixture."""
import json
import os
import subprocess
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

bin = str(Path(sys.argv[1]).resolve())


class Fixture(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        if self.path == "/next":
            self.wfile.write(b"<title>Next</title><h1 id=title>Next</h1>")
            return
        self.wfile.write(
            b"""<!doctype html><title>Shop</title>
<h1 id=title>Mint</h1>
<input id=q placeholder="Search">
<button id=go onclick="document.getElementById('title').textContent=document.getElementById('q').value">Change</button>
<span data-testid="price">4.50</span>
<a id=next href="/next">Next</a>
<ul><li class="item">one</li><li class="item">two</li><li class="item">three</li></ul>
<p id=note>Hello note</p>
<button id=geo onclick="navigator.geolocation.getCurrentPosition(p=>{document.getElementById('note').textContent=p.coords.latitude+','+p.coords.longitude},e=>{document.getElementById('note').textContent='denied'})">Geo</button>
<script>window.readyFlag = true;</script>"""
        )


with tempfile.TemporaryDirectory() as d, ThreadingHTTPServer(("127.0.0.1", 0), Fixture) as server:
    threading.Thread(target=server.serve_forever).start()
    try:
        base = "http://127.0.0.1:" + str(server.server_port)

        def run(code, *args, ok=True, filename=False):
            p = Path(d) / "code.js"
            p.write_text(code)
            argv = [bin, "run-code", "--filename=" + str(p) if filename else code,
                    "--allow-private-networks", "--download-dir", d, *args]
            r = subprocess.run(argv, capture_output=True, text=True, cwd=d,
                               env={"HOME": d}, timeout=25)
            assert (r.returncode == 0) == ok, (r.returncode, r.stdout[:300], r.stderr[:500])
            return r

        # Locators, actions, evaluate with an argument, async wait and page readers.
        r = run(
            """async page => {
              await page.goto('__URL__');
              await page.locator('#q').fill('Mint tea');
              await page.getByRole('button', { name: 'Change' }).click();
              const title = await page.locator('#title').textContent();
              const bytext = await page.getByText('Hello note').count();
              const testid = await page.getByTestId('price').innerText();
              const items = await page.locator('.item').allTextContents();
              await page.locator('.item').nth(1).click();
              const first = await page.locator('.item').first().textContent();
              const last = await page.locator('.item').last().textContent();
              const total = await page.locator('.item').count();
              const arg = await page.evaluate((x) => window.readyFlag && x * 2, 21);
              await page.waitForFunction(() => document.querySelector('#title').textContent === 'Mint tea');
              await page.waitForSelector('#note', { state: 'visible' });
              await page.waitForTimeout(20);
              return { title, bytext, testid, items, first, last, total, arg,
                       url: await page.url(), pageTitle: await page.title(),
                       size: await page.viewportSize(),
                       html: (await page.content()).includes('<h1') };
            }""".replace("__URL__", base)
        )
        got = json.loads(r.stdout)
        assert got["title"] == "Mint tea", got
        assert got["bytext"] == 1 and got["testid"] == "4.50", got
        assert got["items"] == ["one", "two", "three"], got
        assert got["first"] == "one" and got["last"] == "three" and got["total"] == 3, got
        assert got["arg"] == 42 and got["html"] is True, got
        assert got["url"].startswith(base) and got["pageTitle"] == "Shop", got
        assert got["size"]["width"] > 0 and got["size"]["height"] > 0, got

        # File mode, async function, waitForURL, emulateMedia and evaluate returning undefined.
        r = run(
            """async page => {
              await page.goto('__URL__');
              await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
              const media = await page.evaluate(() => [matchMedia('(prefers-color-scheme: dark)').matches, matchMedia('(prefers-reduced-motion: reduce)').matches]);
              await page.evaluate(() => localStorage.setItem('k', 'v'));
              await page.locator('#q').fill('go');
              await page.locator('#next').click();
              await page.waitForURL('**/next');
              await page.waitForLoadState('load');
              return { media, status: await page.evaluate(() => document.readyState), title: await page.title() };
            }""".replace("__URL__", base),
            filename=True,
        )
        got = json.loads(r.stdout)
        assert got["media"] == [True, True], got
        assert got["status"] == "complete" and got["title"] == "Next", got

        # Context permissions, geolocation, cookies and storage state file.
        state_file = Path(d) / "state.json"
        r = run(
            """async page => {
              await page.context().grantPermissions(['geolocation']);
              await page.context().setGeolocation({ latitude: 51.5, longitude: -0.12 });
              await page.goto('__URL__');
              await page.evaluate(() => localStorage.setItem('theme', 'dark'));
              await page.context().addCookies([{ name: 'sid', value: 'abc', domain: '127.0.0.1', path: '/' }]);
              await page.locator('#geo').click();
              await page.waitForFunction(() => document.querySelector('#note').textContent.indexOf('51.5') === 0);
              const note = await page.locator('#note').textContent();
              const cookies = await page.context().cookies();
              await page.context().storageState({ path: 'state.json' });
              await page.context().clearPermissions();
              return { note, names: cookies.map(c => c.name) };
            }""".replace("__URL__", base)
        )
        got = json.loads(r.stdout)
        assert got["note"].startswith("51.5,-0.12"), got
        assert "sid" in got["names"], got
        state = json.loads(state_file.read_text())
        assert any(c["name"] == "sid" and c["value"] == "abc" for c in state["cookies"]), state
        assert any(o["origin"].startswith(base) for o in state["origins"]), state

        # Errors are catchable and bad code fails non-zero.
        r = run(
            """async page => {
              await page.goto('__URL__');
              try { await page.locator('#missing').click({ timeout: 200 }); return 'missing'; }
              catch (e) { return 'caught'; }
            }""".replace("__URL__", base)
        )
        assert r.stdout.strip() == "caught", (r.returncode, r.stdout, r.stderr)
        run("async page => { await page.locator('#missing').click({ timeout: 100 }); }", ok=False)
        run("async page => { return 1 +; }", ok=False)
        print("run-code locators, context, emulation, storage and errors passed")
    finally:
        server.shutdown()
