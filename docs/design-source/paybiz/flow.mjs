import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright')
const b=await chromium.launch();const er=[]
for(const [w,h] of [[390,844],[320,640]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>er.push(e.message));p.on('requestfailed',e=>er.push('miss '+e.url()))
await p.goto('http://localhost:5192/');const c=async t=>p.locator('[data-a]',{hasText:t}).last().click({timeout:3000}),has=async t=>{if(!(await p.innerText('.phone')).includes(t))er.push(w+' missing: '+t)}
await p.click('[data-a=speak]');await p.waitForTimeout(4400);await has('Chai patti kaunsi');await c('Wagh Bakri');await has('₹277');if(w==320)await p.screenshot({path:'f1.png'})
await c('Cash');await has('₹8,727');await c('₹500');await has('₹223');await c('Raddh');await has('₹8,450')
await p.click('[data-a="go:pick"] >> text=Chunein');await p.click('[data-a="add:maggi"] >> nth=0');await c('Bill dekhein');await has('₹14');await p.click('[data-a="edit:maggi"]');await p.click('[data-a="q:1"]');await has('₹28');await c('Ho gaya');await c('UPI');await c('UPI aa gaya');await has('Paisa aaya');await c('Raddh')
await p.click('[data-a="go:pick"] >> text=Chunein');await p.click('[data-a="add:maggi"] >> nth=0');await c('Bill dekhein');await c('Udhaar');await c('Gupta ji');await has('₹3,346')
for(const t of ['Khata','Maal','Hisaab','Aur','Bill']){await p.locator('.tabs button',{hasText:t}).click();const o=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(o)er.push(w+' sideways '+t)}
await p.close()}
console.log(er.length?er:'flow ok');await b.close()
