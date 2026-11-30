const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await c.newPage();
for(const f of fs.readdirSync(__dirname).filter(f=>/^\d\d.*\.html$/.test(f))){await p.goto('file://'+__dirname+'/'+f);await p.evaluate(()=>document.fonts.ready);
const o=await p.evaluate(()=>{const m=document.querySelector('.sc');return m.scrollHeight-m.clientHeight});
await p.screenshot({path:__dirname+'/shots/'+f.replace('.html','.png')});console.log(f,'overflow',o)}
await b.close()})()
