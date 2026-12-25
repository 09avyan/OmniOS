// Shared by the three drawings: icons, pictures, status bar, QR, moving between screens. ?v=<name> opens one screen.
const I=(n,s=24)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${IC[n]}</svg>`
const L=n=>/^(hands|sacks|dal|munim)$/.test(n)?`img/${n}.webp`:n[0]=='@'?`../../../../app/public/packs/${n.slice(1)}.webp`:`../../paybiz/img/${n}.webp`
const im=(n,c='')=>`<img class="${c}" src="${window.A?A[n]:L(n)}" data-n="${n}" alt="">`
const sb=()=>`<div class="sb"><b>11:42</b><svg width="62" height="16" viewBox="0 0 62 16" fill="currentColor"><path d="M0 14h3v-4H0zM5 14h3V7H5zM10 14h3V4h-3zM15 14h3V1h-3z"/><path d="M31 3.2c2.5 0 4.800 1 6.500 2.600l1.500-1.700A11.600 11.600 0 0 0 31 1c-3.100 0-5.900 1.200-8 3.100l1.500 1.700A9.400 9.400 0 0 1 31 3.200zm0 4.600c1.300 0 2.500.5 3.400 1.300l1.500-1.700a7.300 7.300 0 0 0-9.800 0l1.500 1.700c.9-.8 2.100-1.300 3.400-1.300zm0 4.200-1.900 1.500L31 15.600l1.900-2.100z"/><path fill-rule="evenodd" d="M45 2h13a2 2 0 0 1 2 2v1.500h1.500v5H60V12a2 2 0 0 1-2 2H45a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 1.800v8.400h13V3.800zm1.300 1.200h8.200v6h-8.200z"/></svg></div>`
const qr=()=>{const q=qrcode(0,'M');q.addData('upi://pay?pa=test@upi&pn=Gupta%20Kirana&am=424');q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;return`<svg class="qr" viewBox="-1 -1 ${n+2} ${n+2}" shape-rendering="crispEdges"><path d="${d}" fill="#000"/></svg>`}
const NAMES=()=>Object.keys(V)
const go=v=>{document.body.className=v;document.body.innerHTML=V[v]();scrollTo(0,0);typeof after=='function'&&after(v)}
addEventListener('click',e=>{const t=e.target.closest('[data-g]');if(t&&V[t.dataset.g])go(t.dataset.g)})
addEventListener('DOMContentLoaded',()=>go(new URLSearchParams(location.search).get('v')||'home'))
const BILL=[['l-rice','Chawal','5 kilo','300'],['l-chana','Chana dal','1 kilo','90'],['parle-g','Parle-G','2 packet','20'],['maggi','Maggi','1 packet','14']]
const DUE=[['Pooja Vyas','4 mahine se','3,947'],['Vijay Sharma','3 mahine se','3,739'],['Kamla Bai','3 mahine se','3,384'],['Sunita Chouhan','2 mahine se','3,270']],NEW=[['Ramesh Patel','1 mahine se','2,180'],['Anil Jain','1 mahine se','1,940']]
const ORD=[['Meena Joshi','4 cheezein, 15 minute pehle','370',['oil','sugar','tata-tea']],['Suresh Rao','3 cheezein, 40 minute pehle','290',['maggi','salt','soap']]]
const SAB=[['Paisa',['Aaj ka hisaab','Galla ginti','Mahine ka hisaab','Supplier']],['Maal',['Maal aaya','Parchi ki photo','Ginti','Kharab maal']],['Grahak',['Order','Maal wapas','Purane bill','Settings']]]
const R=n=>`<u>₹</u>${n}`
const LOW=[['salt','Tata Namak','Khatam'],['red-label','Red Label chai','Khatam'],['surf','Surf Excel','Khatam'],['oil','Fortune tel','2 bache'],['butter','Butter','1 bacha'],['maggi','Maggi','4 bache']]
// Shared by the pressable samples: the day's figures, one spoken bill, how it is paid, undo.
const still=new URLSearchParams(location.search).has('v'),fm=n=>n.toLocaleString('en-IN'),$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)]
const ST={sale:8460,bills:23,cash:3910,upi:3140,udh:1410,due:23577,q:[5,1,2,1]},U=[60,90,10,14],un=['kilo','kilo','packet','packet'],kul=()=>ST.q.reduce((a,n,i)=>a+n*U[i],0)
const SAID='Sharma ji, 5 kilo chawal, 1 kilo chana dal, do Parle-G, ek Maggi'.split(' ')
let tm,old;const say1=(el,done)=>{clearInterval(tm);if(still){el.innerHTML=SAID.slice(0,-2).join(' ')+' <i>ek Maggi…</i>';return}let i=0;el.innerHTML='<i>Boliye, sun raha hoon…</i>';tm=setInterval(()=>{if(!el.isConnected)return clearInterval(tm);i++;if(i>SAID.length+2){clearInterval(tm);return done()}el.innerHTML=SAID.slice(0,i).map((w,k)=>k==i-1&&i<=SAID.length?`<i>${w}</i>`:w).join(' ')},240)}
const paid=k=>{old={...ST,q:[...ST.q]};const t=kul();ST.sale+=t;ST.bills++;ST[k]+=t;if(k=='udh')ST.due+=t;ST.q=[5,1,2,1];return t}
const undo=()=>{Object.assign(ST,old)}
const count=(el,a,b,f=fm)=>{if(still||a==b)return el.textContent=f(b);const s=performance.now(),z=t=>{const k=Math.min(1,(t-s)/650);el.textContent=f(Math.round(a+(b-a)*(1-(1-k)**3)));if(k<1&&el.isConnected)requestAnimationFrame(z)};requestAnimationFrame(z)}
const LOW9=[['salt','Namak',0],['red-label','Red Label',0],['surf','Surf',0],['oil','Tel',2],['butter','Butter',1],['maggi','Maggi',4],['soap','Dettol',3],['frooti','Frooti',5],['milk-bikis','Milk Bikis',2]]
