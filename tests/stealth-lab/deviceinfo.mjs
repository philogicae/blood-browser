import { chromium } from 'playwright-core';
const exe = process.argv[2] || '/usr/bin/google-chrome';
const b=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox']});
const p=await b.newPage();
await p.goto('https://deviceandbrowserinfo.com/are_you_a_bot',{waitUntil:'domcontentloaded',timeout:30000});
await p.waitForTimeout(9000);
const out=await p.evaluate(()=>{
  const t=document.body.innerText;
  return {len:t.length, tail:t.slice(-4000), results: [...document.querySelectorAll('*')].filter(e=>/true|false|bot|detected|pass|fail/i.test(e.textContent||'') && e.children.length===0).map(e=>e.textContent.trim()).filter(x=>x.length<120).slice(0,120)};
});
console.log(JSON.stringify(out,null,2));
await b.close();
