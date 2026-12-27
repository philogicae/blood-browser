import { chromium } from 'playwright-core';
const chromeExe = process.env.CHROME_EXE || '/usr/bin/google-chrome';
const bloodExe = process.env.BLOOD_EXE || 'blood-browser';
for (const exe of [chromeExe, bloodExe]) {
  const b=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox']});
  const c=await b.newBrowserCDPSession();
  const v=await c.send('Browser.getVersion');
  console.log(exe, JSON.stringify(v));
  await b.close();
}
