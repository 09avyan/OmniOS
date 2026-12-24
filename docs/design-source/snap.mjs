import { createRequire } from 'module'; const { chromium } = createRequire('/')('playwright')
const [url,out,w='390',h='844',s='2',sel]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+s});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out,fullPage:h==='0'||process.env.FULL==='1'});await b.close()
