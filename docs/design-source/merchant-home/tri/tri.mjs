// node tri.mjs <outdir> <a|b|c> [names]: draws at 390 and 320, reports small text, small buttons, cut text, weak contrast, missing pictures, dead presses.
import {createRequire} from 'module'
const {chromium}=createRequire('/')('playwright');const [,,out,f,only]=process.argv,b=await chromium.launch(),U=new URL(f+'.html',import.meta.url).href,c=await b.newContext({deviceScaleFactor:2,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message))
await p.goto(U);const N=only?only.split(','):await p.evaluate(()=>NAMES())
await Promise.all([[390,844],[320,640]].map(async([w,h])=>{const p=await c.newPage();await p.setViewportSize({width:w,height:h});for(const v of N){await p.goto(U+'?v='+v);await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready)
 const r=await p.evaluate(()=>{const B=[],L=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
  for(const i of document.images)if(!i.naturalWidth)B.push('missing '+i.dataset.n);for(const x of document.querySelectorAll('[data-g]'))if(!V[x.dataset.g])B.push('dead '+x.dataset.g)
  for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||e.closest('svg,script'))continue;const T=e.textContent.trim().slice(0,30)
   if(e.tagName=='BUTTON'&&(r.height<47.5||r.width<44))B.push(`small ${r.width|0}x${r.height|0} ${T}`)
   if([...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())){if(parseFloat(s.fontSize)<16)B.push('text '+T);if(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2&&s.display!='inline')B.push('cut '+T)
    let g=e;while(g&&getComputedStyle(g).backgroundColor=='rgba(0, 0, 0, 0)')g=g.parentElement;const x=L(s.color),y=L(getComputedStyle(g||document.body).backgroundColor),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(k<4.5)B.push(`contrast ${k.toFixed(1)} ${T}`)
    const R=document.createRange();R.selectNodeContents(e);const q=R.getClientRects()[0];if(q){const x=q.left+Math.min(q.width,60)/2,y=q.top+q.height/2,o=document.elementFromPoint(x,y);let c=e,clip=0;while(c=c.parentElement){const z=c.getBoundingClientRect(),v=getComputedStyle(c);if(v.overflowY!='visible'&&(y>z.bottom||y<z.top))clip=1}if(o&&!clip&&!e.contains(o)&&!o.contains(e))B.push('covered '+T)}}}
  return[...new Set(B)]});if(r.length)console.log(f,v,w,r.slice(0,7).join(' | '));await p.screenshot({path:`${out}/${f}-${v}-${w}.png`})}}))
await b.close()
