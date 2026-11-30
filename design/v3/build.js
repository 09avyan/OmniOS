// Generates the v3 static screens. Run: node build.js
const fs=require('fs');
const P={mic:"M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M19 11a7 7 0 0 1-14 0 M12 18v3",
home:"M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",receipt:"M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z M9 8h6 M9 12h6",
book:"M4 5a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2z M4 20a2 2 0 0 0 2 1h12v-3 M9 8h5",box:"M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10",
chart:"M4 20V11 M10 20V5 M16 20v-6 M21 20H3",cash:"M2 6h20v12H2z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
upi:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M18 18h3v3h-3z",
send:"M21 3L10 14 M21 3l-7 18-4-7-7-4z",check:"M5 12l5 5 9-10",x:"M6 6l12 12 M18 6L6 18",chevR:"M9 6l6 6-6 6",chevL:"M15 6l-6 6 6 6",
search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4",sliders:"M4 6h9 M17 6h3 M4 12h3 M11 12h9 M4 18h11 M19 18h1 M15 4v4 M9 10v4 M17 16v4",
bag:"M5 8h14l-1 12H6z M9 8a3 3 0 0 1 6 0",plus:"M12 5v14 M5 12h14",minus:"M5 12h14",undo:"M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3",
lock:"M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4",store:"M3 9l2-5h14l2 5 M4 9v11h16V9 M3 9h18 M9 20v-6h6v6",
truck:"M2 6h12v10H2z M14 10h4l3 3v3h-7 M6 19a1 1 0 1 0 .1 0 M17 19a1 1 0 1 0 .1 0",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
moon:"M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z",key:"M14 10a4 4 0 1 0-3 3.9L13 16h2v2h2v2h3v-3l-6-7z",help:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7 M12 17h.01",
out:"M10 4H5v16h5 M15 8l4 4-4 4 M19 12H9",user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0",printer:"M7 9V3h10v6 M7 17H4v-8h16v8h-3 M7 14h10v7H7z",
pulse:"M3 12h4l2-6 4 12 2-6h6",bell:"M6 17V11a6 6 0 0 1 12 0v6l1 2H5z M10 21h4",phone:"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2"};
const I=(n,s)=>`<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''} aria-hidden="true"><path d="${P[n]}"/></svg>`;
const logo=s=>`<svg class="logo" width="${s}" height="${s}" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="24" fill="${'var(--ac)'}"/><circle cx="48" cy="48" r="24" fill="none" stroke="var(--on-ac)" stroke-width="7"/><g fill="var(--vt)"><rect x="38" y="40" width="5" height="16" rx="2.5"/><rect x="46" y="34" width="5" height="28" rx="2.5"/><rect x="54" y="42" width="5" height="12" rx="2.5"/></g></svg>`;
const sb=`<div class="sb"><span>9:41</span><i></i></div>`;
const dock=a=>{const t=(k,ic,w)=>`<a class="tab${a===k?' on':''}">${I(ic)}${w}</a>`;
return `<nav class="dock">${t('g','home','Ghar')}${t('b','receipt','Bills')}<a class="mic"><b>${I('mic')}</b>Bolo</a>${t('u','book','Udhaar')}${t('m','box','Maal')}</nav>`};
const top=(title,act,back)=>`<header class="top${back?' bk':''}">${back?`<a class="ib">${I('chevL')}</a>`:''}<h1>${title}</h1>${act||''}</header>`;
const page=(file,title,body,{dark,dockTab,foot,full,act,back,hd}={})=>{
 const html=`<!doctype html><html lang="hi-Latn"${dark?' data-theme="dark"':''}><head><meta charset="utf-8"><meta name="viewport" content="width=390"><title>${title} · Dukaan v3</title><link rel="stylesheet" href="base.css"></head><body>
${sb}${full?'':hd||top(title,act,back)}<main class="sc${foot?' f':''}${full?' x':''}">${body}</main>${foot?`<footer class="foot">${foot}</footer>`:dockTab?dock(dockTab):''}</body></html>`;
 fs.writeFileSync(file,html)};
const av=n=>`<span class="av">${n[0]}</span>`;
const row=(n,s,a,sa,cls='')=>`<div class="row">${av(n)}<div class="t"><b>${n}</b><span>${s}</span></div><div class="a ${cls}">${a}${sa?`<small>${sa}</small>`:''}</div></div>`;
const chips=(arr,on)=>`<div class="chips">${arr.map((c,i)=>`<a class="chip${i===on?' on':''}">${c}</a>`).join('')}</div>`;
const qty=n=>`<div class="qty"><button>${I('minus')}</button><b>${n}</b><button>${I('plus')}</button></div>`;
const bills=[['Sharma ji','4 items · 10:42','₹400','Udhaar','ud'],['Gupta ji','2 items · 10:15','₹180','Cash',''],['Walk-in','1 item · 09:58','₹56','UPI',''],['Verma ji','6 items · 09:30','₹742','Cash','']];
const brow=b=>`<a class="row">${av(b[0])}<div class="t"><b>${b[0]}</b><span>${b[1]}</span></div><div class="a ${b[4]}">${b[2]}<small class="${b[4]}">${b[3]}</small></div></a>`;

// 01 Home
const home=d=>page(`01-home${d?'-dark':''}.html`,'Ghar',`
<a class="card pad" style="display:block"><div class="lh"><span class="lab">Aaj ki bikri</span><span class="lnk" style="min-height:32px">Hisaab ${I('chevR',20)}</span></div>
<div class="big" style="margin:0 0 12px">₹14,218</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);padding-top:12px">
<div><span class="lab">Cash</span><div class="fig">₹6,930</div></div><div style="padding-left:12px;border-left:1px solid var(--line)"><span class="lab">UPI</span><div class="fig">₹5,872</div></div><div style="padding-left:12px;border-left:1px solid var(--line)"><span class="lab">Udhaar</span><div class="fig ud">₹1,416</div></div></div></a>
<a class="row card" style="background:var(--udsoft);box-shadow:none;min-height:64px;color:var(--ud)">${I('book')}<div class="t"><b>Baaki udhaar</b><span style="color:var(--ud)">14 log</span></div><b class="fig">₹38,560</b>${I('chevR')}</a>
<div class="tiles"><a class="tile ink" style="height:84px">${I('receipt',28)}Bill</a><a class="tile" style="height:84px">${I('box',28)}Maal aaya</a><a class="tile vo" style="height:84px">${I('mic',28)}Poochho</a></div>
<div><div class="lh" style="min-height:28px"><b>Taaza bills</b><a class="lnk">Sab dekho</a></div><div class="card" style="margin-top:4px">${bills.slice(0,3).map(x=>brow(x).replace('class="row"','class="row" style="min-height:64px;padding:8px 16px"')).join('')}</div></div>`,
 {dark:d,dockTab:'g',hd:top(`<span style="display:flex;align-items:center;gap:12px">${logo(40)}Sharma Store</span>`,`<a class="ib">${I('sliders')}</a>`)});
home(0);home(1);

// 02 Listening
page('02-listening.html','Sun raha hoon',`
<div style="display:flex;justify-content:flex-end;padding:0 4px"><a class="ib w">${I('x')}Band</a></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:24px">
<span class="lab vt" style="color:var(--vt)">Sun raha hoon…</span>
<p class="say">Sharma ji, 2 kilo cheeni, 1 Maggi, 2 doodh, <em>atta 5 kilo…</em></p></div>
<div class="wave">${[16,28,44,60,36,52,24,64,40,20,48,30,14].map(h=>`<i style="height:${h}px"></i>`).join('')}</div>
<div style="display:grid;place-items:center;height:132px"><div style="width:132px;height:132px;border-radius:50%;background:var(--vsoft);display:grid;place-items:center"><div style="width:96px;height:96px;border-radius:50%;background:var(--vf);color:#fff;display:grid;place-items:center">${I('mic',44)}</div></div></div>
<p class="lab" style="text-align:center">Bill, maal aaya, udhaar ya sawaal. Bolte jao.</p>`,
 {full:1,foot:`<a class="btn p">${I('check')}Ho gaya</a>`});

// 03 Bill check
const check=d=>page(`03-bill-check${d?'-dark':''}.html`,'Bill check',`
<div class="hero"><div class="lh" style="min-height:40px"><span class="lab">Sharma ji · 4 items</span><a class="pill">${I('user',20)}Badlo</a></div>
<div class="big">₹160</div><span class="sub">Atta ka daam baaki hai</span></div>
<div class="card">
<div class="item"><b>Cheeni</b><span class="a">₹92</span><span class="pr">₹46 / kg</span>${qty('2 kg')}</div>
<div class="item"><b>Maggi</b><span class="a">₹14</span><span class="pr">₹14</span>${qty(1)}</div>
<div class="item"><b>Amul doodh</b><span class="a">₹54</span><span class="pr">₹27</span>${qty(2)}</div>
<div class="item q"><b>Atta 5 kilo</b><span class="a">?</span><div class="ask"><b>Yahi wali?</b><div class="btns"><a class="btn o sm" style="flex-direction:column;gap:0;min-height:64px;font-size:18px"><span>Aashirvaad</span><span class="mute" style="font-weight:600">₹265</span></a><a class="btn o sm" style="flex-direction:column;gap:0;min-height:64px;font-size:18px"><span>Pillsbury</span><span class="mute" style="font-weight:600">₹240</span></a></div></div></div>
</div>`,{dark:d,back:1,foot:`<a class="btn off">${I('lock')}Pehle atta chuno</a>`});
check(0);check(1);

// 04 Pay
page('04-pay.html','Payment',`
<div class="card pad"><div class="lab" style="margin-bottom:8px">Sharma ji · Bill #1043</div>
<div class="sum"><span>Subtotal</span><span>₹425</span></div><div class="sum"><span>Chhoot</span><span>−₹25</span></div>
<div class="sum tot" style="align-items:flex-end"><span class="t2" style="color:var(--ink)">Total</span><span class="big" style="margin:0">₹400</span></div></div>
<div class="lab">Paisa kaise mila?</div>
<div class="tiles"><a class="tile" style="height:136px">${I('cash',32)}Cash</a><a class="tile" style="height:136px">${I('upi',32)}UPI</a><a class="tile" style="height:136px">${I('book',32)}Udhaar</a></div>
<p class="mute" style="font:500 18px/26px var(--font)">Kuch chuna nahi hai. Aap chuno, tab save hoga.</p>`,
 {back:1,foot:`<a class="btn off">${I('lock')}Pehle tareeka chuno</a>`});

// 05 Saved
page('05-saved.html','Bill ban gaya',`
<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center"><div class="tick">${I('check')}</div>
<div class="h">Bill ban gaya</div><div class="fig">₹400</div><span class="pill ud">Udhaar</span></div>
<div class="card pad" style="background:var(--udsoft);box-shadow:none"><div class="lab" style="color:var(--ud)">Sharma ji ke khate mein</div><div class="fig" style="color:var(--ud)">Ab baaki ₹2,597</div></div>
<div class="btns"><a class="btn wa">${I('send')}WhatsApp bhejo</a></div>
<div class="btns"><a class="btn p">${I('plus')}Naya bill</a><a class="btn o">${I('undo')}Bill wapas lo</a></div>`,
 {hd:top('Bill #1043',''),dockTab:'b'});

// 06 Bills
page('06-bills.html','Bills',`
<div class="hero"><span class="lab">Aaj ke bills</span><div class="big">12</div><span class="sub">₹14,218 bike · ₹1,416 udhaar</span></div>
${chips(['Aaj','Kal','7 din','Mahina','Saal','Tareekh'],0)}
<div class="card">${bills.map(brow).join('')}</div>
<a class="btn o sm" style="flex:none">Baaki 8 bills dekho</a>`,
 {dockTab:'b',act:`<a class="ib w">${I('bag')}Online <span class="pill" style="background:var(--ac);color:var(--on-ac);height:28px;padding:0 10px">3</span></a>`});

// 07 Bill detail
page('07-bill-detail.html','Bill #1043',`
<div class="hero"><div style="display:flex;gap:8px;align-items:center"><span class="lab">Sharma ji · 30 Nov, 10:42</span></div><div class="big">₹373</div><div style="display:flex;gap:8px;align-items:center"><span class="pill ud">Udhaar</span><span class="sub">Bill ₹400 · Wapas −₹27</span></div></div>
<div class="card"><div class="row" style="min-height:64px"><div class="t"><b>Cheeni 2 kg</b></div><div class="a">₹92</div></div>
<div class="row" style="min-height:64px"><div class="t"><b>Maggi × 1</b></div><div class="a">₹14</div></div>
<div class="row" style="min-height:64px"><div class="t"><b>Amul doodh × 2</b></div><div class="a">₹54</div></div>
<div class="row" style="min-height:64px"><div class="t"><b>Aashirvaad atta 5 kg</b></div><div class="a">₹265</div></div>
<div class="row" style="min-height:64px"><div class="t"><span>Chhoot</span></div><div class="a mute">−₹25</div></div></div>
<div class="card" style="background:var(--s2);box-shadow:none"><div class="row" style="min-height:72px">${I('undo')}<div class="t"><b>Wapas: Amul doodh × 1</b><span>11:05 · khata mein kam</span></div><div class="a">−₹27</div></div></div>
<div class="btns"><a class="btn wa sm">${I('send')}WhatsApp</a><a class="btn o sm">${I('undo')}Wapas lo</a></div>`,
 {back:1,dockTab:'b'});

// 08 Wapas
page('08-wapas.html','Wapas lo',`
<div class="hero"><span class="lab">Bill #1043 · kya wapas aaya?</span><div class="big">₹14</div><span class="sub">Wapas ki raqam</span></div>
<div class="card">
<div class="item"><b>Cheeni</b><span class="a"></span><span class="pr">2 kg liya</span>${qty('0')}</div>
<div class="item"><b>Maggi</b><span class="a"></span><span class="pr">1 liya</span>${qty('1')}</div>
<div class="item"><b>Amul doodh</b><span class="a"></span><span class="pr">1 baaki</span>${qty('0')}</div></div>
<div class="lab">Paisa kaise lautana hai?</div>
<div class="tiles"><a class="tile" style="height:88px">${I('cash',28)}Cash</a><a class="tile" style="height:88px">${I('upi',28)}UPI</a><a class="tile" style="height:88px">${I('book',28)}Khata</a></div>`,
 {back:1,foot:`<a class="btn off">${I('lock')}Pehle tareeka chuno</a>`});

// 09 Udhaar
page('09-udhaar.html','Udhaar',`
<div class="hero"><span class="lab">Baaki udhaar · 14 log</span><div class="big ud">₹38,560</div></div>
<a class="btn wa sm" style="flex:none">${I('send')}Sabko WhatsApp yaad dilao</a>
${chips(['Sab','30+ din','Naye'],0)}
<div class="card">${[['Gupta ji','62 din purana','₹8,400'],['Pooja Kirana','35 din purana','₹5,320'],['Sharma ji','Aaj liya','₹2,597'],['Verma ji','12 din purana','₹1,150'],['Rekha ji','5 din purana','₹640']].map(r=>`<a class="row">${av(r[0])}<div class="t"><b>${r[0]}</b><span>${r[1]}</span></div><div class="a ud">${r[2]}</div></a>`).join('')}</div>`,
 {dockTab:'u',act:`<a class="ib w">${I('search')}Dhoondo</a>`});

// 10 Khata
page('10-khata.html','Sharma ji',`
<div class="hero"><span class="lab">Baaki udhaar</span><div class="big ud">₹2,597</div><span class="sub">Phone 98270 12345</span></div>
<div class="btns"><a class="btn p">${I('plus')}Paisa mila</a><a class="btn wa">${I('send')}Yaad dilao</a></div>
<div class="card">${[['Udhaar · Bill #1043','30 Nov','+₹400','ud'],['Wapas · doodh','30 Nov','−₹27',''],['Jama · Cash','28 Nov','−₹1,000',''],['Udhaar · Bill #1011','25 Nov','+₹612','ud'],['Jama · UPI','20 Nov','−₹800','']].map(r=>`<div class="row"><div class="t"><b>${r[0]}</b><span>${r[1]}</span></div><div class="a ${r[3]}">${r[2]}</div></div>`).join('')}</div>`,
 {back:1,dockTab:'u'});

// 11 Maal
page('11-maal.html','Maal',`
<div class="hero"><span class="lab">212 saaman godown mein</span><div class="big" style="font-size:32px;line-height:40px;letter-spacing:-.025em">6 kam hain</div></div>
<div class="search">${I('search')}Cheeni, atta, Maggi…</div>
${chips(['Sab','Kam hai','Khatam'],0)}
<div class="card">${[['Cheeni','Kam hai · 5 din chalegi','18 kg',1],['Aashirvaad atta 5 kg','','24',0],['Maggi','','48',0],['Amul doodh','Kam hai','4',1],['Tata namak','Kam hai','2',1]].map(r=>`<a class="row"><div class="t"><b>${r[0]}</b>${r[1]?`<span class="ud">${r[1]}</span>`:''}</div><div class="a ${r[3]?'ud':''}">${r[2]}</div></a>`).join('')}</div>`,
 {dockTab:'m',act:`<a class="ib w">${I('plus')}Maal aaya</a>`});

// 12 Hisaab
page('12-hisaab.html','Hisaab',`
${chips(['Aaj','Kal','7 din','Mahina','Saal','Tareekh'],2)}
<div class="hero"><span class="lab">7 din ki bikri · 86 bills</span><div class="big">₹84,260</div></div>
<div class="card pad" style="display:grid;grid-template-columns:repeat(3,1fr)"><div><span class="lab">Cash</span><div class="fig">₹41k</div></div><div style="padding-left:12px;border-left:1px solid var(--line)"><span class="lab">UPI</span><div class="fig">₹33k</div></div><div style="padding-left:12px;border-left:1px solid var(--line)"><span class="lab">Udhaar</span><div class="fig ud">₹9.8k</div></div></div>
<div class="bars" style="height:96px">${[['Bu',60],['Gu',82],['Shu',70],['Sha',100],['Ra',55],['So',74],['Ma',92]].map((b,i)=>`<div><i${i==6?' class="on"':''} style="height:${b[1]}%"></i><span>${b[0]}</span></div>`).join('')}</div>
<div class="lh"><b>Sabse zyada bika</b></div>
<div class="card">${[['Cheeni','140 kg','₹6,440'],['Amul doodh','210 packet','₹5,670'],['Maggi','320 packet','₹4,480']].map(r=>`<div class="row" style="min-height:64px;padding:8px 16px"><div class="t"><b>${r[0]}</b><span>${r[1]}</span></div><div class="a">${r[2]}</div></div>`).join('')}</div>`,
 {back:1,dockTab:'g'});

// 13 Orders
const oc=(n,s,a,t,btn)=>`<div class="card pad" style="display:flex;flex-direction:column;gap:4px;padding:12px 16px"><div class="lh" style="min-height:28px"><b class="t2">${n}</b><b class="t2">${a}</b></div><span class="mute">${s}</span><span class="lab">${t}</span><a class="btn p sm" style="flex:none">${I('check')}${btn}</a></div>`;
page('13-orders.html','Online orders',`
<div class="chips"><a class="chip on">Naye <em>3</em></a><a class="chip">Taiyaar <em>1</em></a><a class="chip">Ho gaye <em>12</em></a></div>
${oc('Neha Joshi','Cheeni 2 kg, Maggi × 4, doodh × 2','₹298','Delivery · 5 min pehle','Maal taiyaar hai')}
${oc('Rakesh Patel','Atta 10 kg, tel 1 L','₹790','Pickup · 12 min pehle','Maal taiyaar hai')}
${oc('Anita Rao','Namak × 2, chai 500 g','₹148','Delivery · 20 min pehle','Maal taiyaar hai')}`,
 {back:1,dockTab:'b'});

// 14 Poochho
page('14-poochho.html','Poochho',`
<div style="align-self:flex-end;max-width:310px;padding:12px 16px;border-radius:18px 18px 4px 18px;background:var(--vsoft);color:var(--vt);display:flex;gap:8px;align-items:center;font:700 20px/28px var(--font)">${I('mic',22)}Cheeni kitni bachi?</div>
<div class="hero" style="gap:8px"><span class="lab">Cheeni abhi</span><div class="big">18 kg</div><span class="sub">Roz 3.5 kg bikti hai, kareeb 5 din chalegi. Is hafte 40 kg bika.</span></div>
<a class="row card" style="min-height:72px">${I('box')}<div class="t"><b>Cheeni mangwani hai?</b><span>Maal list mein daalo</span></div>${I('chevR')}</a>
<div class="lab">Aur poochho</div>
<div class="card"><a class="row" style="min-height:64px"><div class="t"><b style="color:var(--vt)">“Aaj kitna bika?”</b></div></a><a class="row" style="min-height:64px"><div class="t"><b style="color:var(--vt)">“Kiska udhaar sabse purana?”</b></div></a></div>`,
 {back:1,dockTab:'g'});

// 15 Settings
const sr=(ic,t,s)=>`<a class="row">${I(ic)}<div class="t"><b>${t}</b>${s?`<span>${s}</span>`:''}</div>${I('chevR')}</a>`;
page('15-settings.html','Settings',`
<a class="row card" style="min-height:80px">${logo(48)}<div class="t"><b>Sharma General Store</b><span>Dukaan code SH-0412</span></div></a>
<div><div class="lab" style="margin-bottom:8px">Bhasha</div><div class="seg"><a class="chip on">Hinglish</a><a class="chip">हिंदी</a><a class="chip">English</a></div></div>
<div><div class="lab" style="margin-bottom:8px">Rang</div><div class="seg"><a class="chip">Light</a><a class="chip">Dark</a><a class="chip on">Auto</a></div></div>
<div class="card">${sr('printer','Printer','Connect nahi hai')}${sr('key','PIN badlo','')}${sr('help','Madad','WhatsApp par poochho')}</div>
<a class="btn o sm" style="flex:none">${I('out')}Bahar niklo</a>`,
 {back:1,dockTab:'g'});
console.log('built');
