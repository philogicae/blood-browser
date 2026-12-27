import http from 'node:http';
import { chromium } from 'playwright-core';
const bloodExe = process.env.BLOOD_EXE || 'blood-browser';
const chromeExe = process.env.CHROME_EXE || '/usr/bin/google-chrome';
const seen = [];
const server = http.createServer((req,res)=>{
  seen.push({url:req.url, headers:req.rawHeaders});
  res.writeHead(200, {'content-type':'text/html'});
  res.end('<html><body>ok<script>fetch("/api").then(r=>r.text())</script></body></html>');
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port = server.address().port;
for (const [name, exe] of [['chrome',chromeExe],['blood',bloodExe]]) {
  seen.length=0;
  const b = await chromium.launch({ executablePath: exe, headless: true, args:['--no-sandbox'] });
  const ctx = await b.newContext({ locale:'en-US', timezoneId:'Europe/Bucharest', viewport:{width:1365,height:768} });
  const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:${port}/page`, { waitUntil:'networkidle' }).catch(()=>{});
  await b.close();
  console.log('\n=== '+name+' ===');
  for (const r of seen) console.log(r.url, JSON.stringify(r.headers));
}
server.close();
