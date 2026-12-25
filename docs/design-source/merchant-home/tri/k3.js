// Flow shared by the three new samples: speak, see the bill, press how it is paid. No layers: every step replaces the last.
let T='',MS='',was=0
const bar=()=>MS?`<div class="ms"><span class="g">${MS}</span><button data-u>Wapas lo</button></div>`:''
const home=()=>{go('home');const n=$('#n');if(n&&was)count(n,was,ST.sale);was=0}
const after=v=>{clearInterval(tm);if(v=='bolo')say1($('.hear'),()=>go('bill'));if(window.X)X(v)}
addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset
 if('u'in d){was=ST.sale;undo();MS='';return home()}
 if(d.g=='bolo'){MS='';ST.q=[5,1,2,1]}if(d.g=='paisa')T=''
 if(d.p=='upi'){T=fm(kul());return go('paisa')}
 if(d.p){const k=d.p=='ok'?'upi':d.p;if(k=='upi'&&!T)return go('home');was=ST.sale;const x=paid(k);T='';MS=`₹${fm(x)} ${k=='udh'?'Sharma ji ke khate mein':k=='upi'?'UPI se aaya':'cash aaya'}`;return home()}
 if(d.q){const[i,x]=d.q.split(',').map(Number);ST.q[i]=Math.max(0,ST.q[i]+x);return go('bill')}
 if('k'in d)t.outerHTML=`<span class="did">${I('check',22)}${d.k}</span>`})
const back=(t='Wapas',g='home')=>`<button data-g="${g}" class="bk">${I('back',24)}${t}</button>`
const pays=()=>`<div class="how"><button data-p="cash">${I('cashF',28)}Cash</button><button data-p="upi">${I('qr',28)}UPI</button><button data-p="udh">${I('khataF',28)}Udhaar</button></div>`
const SABB=()=>`<div class="sg">${[['Paisa',['Aaj ka hisaab','Galla ginti','Mahine ka hisaab','Supplier']],['Maal',['Maal aaya','Parchi ki photo','Ginti','Kharab maal']],['Grahak',['Purane bill','Maal wapas','Parchiyaan','Settings']]].map(s=>`<section><h2>${s[0]}</h2><div>${s[1].map(t=>`<button>${t}</button>`).join('')}</div></section>`).join('')}</div>`
