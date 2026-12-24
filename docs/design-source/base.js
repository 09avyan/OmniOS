for(const k in ART)if(ART[k].includes('M7 30h50'))ART[k]=ART[k].replace('fill="#1F5FD0"','fill="#C3CDCA"').replace(/(M7 30h50l[^>]*fill=")#17305C/,'$1#97A5A1').replace('#D3E0F3','#FFFFFF');
const I=(n,s=24,c='')=>`<svg class="i ${c}" width="${s}" height="${s}" viewBox="0 0 256 256" fill="currentColor">${ICONS[n]||''}</svg>`
const P=(f,s)=>ART[f]?`<span class="art" style="width:${s}px;height:${s}px">${ART[f].replace(/width="\d+"/,`width="${s}"`).replace(/height="\d+"/,`height="${s}"`)}</span>`:`<img src="packs/${f}.webp" style="width:${s}px;height:${s}px">`
const T=(f,s,k)=>`<span class="ph" style="width:${s}px;height:${s}px">${P(f,k||Math.round(s*.82))}</span>`
