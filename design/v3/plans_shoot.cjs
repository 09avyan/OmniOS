const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
for(const n of ['16-plans-home','16-plans']){await p.goto('file:///home/user/Mesa-OmniOS/design/v3/'+n+'.html');await p.waitForTimeout(500);await p.screenshot({path:'/home/user/Mesa-OmniOS/design/v3/shots/'+n+'.png'});}
await b.close();})();
