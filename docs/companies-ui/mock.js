window.MOCK=(mode)=>{
const L=listed().slice(0,40), one=s=>{s=String(s||"");const i=s.search(/\.\s/);return i>0?s.slice(0,i+1):s;};
const short=s=>{s=one(s);return s.length>110?s.slice(0,107).replace(/\s\S*$/,"")+"…":s;};
const fit=(i)=>["Strong fit","Strong fit","Good fit","Good fit","Good fit","Worth a look"][i%6];
const sel=new Set([L[0].id,L[2].id,L[5].id]);
const col=c=>FIELD[fieldOf(c)].c;
const mo=c=>`<span class="mk-mo" style="--fc:${col(c)}">${esc(mono(c.name))}</span>`;
const ck=c=>`<span class="mk-ck${sel.has(c.id)?" on":""}">${sel.has(c.id)?"✓":""}</span>`;
const views=[["list","☰ List"],["grid","▦ Cards"],["swipe","◧ Quick pick"],["shelves","≡ By area"]];
const vs=`<div class="mk-vs">${views.map(([k,l])=>`<button class="${k===mode?"on":""}">${l}</button>`).join("")}</div>`;
const chips=`<div class="mk-chips"><button class="mk-chip on">For you <b>792</b></button>${FK.map(k=>`<button class="mk-chip">${FIELD[k].l} <b>${COS.filter(c=>fieldOf(c)===k).length}</b></button>`).join("")}<button class="mk-chip">Government <b>79</b></button></div>`;
const bar=`<div class="mk-top"><div class="mk-h"><h1>792 places for you</h1><p>Software & apps, AI & data, design · every one from a public list</p></div>${vs}</div>
<div class="mk-tool"><input class="mk-q" placeholder="⌕  Search 3,255 organisations"><button class="mk-dd">Kind: Any ▾</button><button class="mk-dd">Area: Any ▾</button><button class="mk-dd">Sort: Best fit ▾</button><span class="mk-sp"></span><button class="mk-ln">Select top 10</button></div>${chips}`;
const tray=`<div class="mk-tray"><div class="mk-stack">${[...sel].map(id=>mo(co(id))).join("")}</div><b>3 selected</b><span class="mk-n">Will need 1 CV (Startup CV, software &amp; apps) · 3 emails</span><span class="mk-sp"></span><button class="mk-ln">Review</button><button class="mk-btn">Make CVs &amp; emails →</button></div>`;
let body="";
if(mode==="list"){const c0=L[0];
 body=`<div class="mk-split"><div class="mk-list"><div class="mk-lh"><span class="mk-ck"></span><span>Organisation</span><span>Fit</span></div>${L.slice(0,11).map((c,i)=>`<div class="mk-row${i===0?" cur":""}">${ck(c)}${mo(c)}<div class="mk-rt"><b>${esc(c.name)}</b><span>${TYPE[c.type]} · ${esc(indL(c.ind))}</span></div><span class="mk-fit f${i%6<2?2:i%6<5?1:0}">${fit(i)}</span></div>`).join("")}<p class="mk-more">Showing 11 of 792 · scroll for more</p></div>
 <div class="mk-det"><div class="mk-dh">${mo(c0)}<div><h2>${esc(c0.name)}</h2><p class="mk-meta">${TYPE[c0.type]} · ${esc(indL(c0.ind))} · Strong fit</p></div></div>
 <p class="mk-about">${esc(about(c0))}</p><div class="mk-why"><b>Why it fits you</b>${esc(whyLine(c0)||"Matches your interest in software & apps.")}</div>
 <dl class="mk-dl"><dt>Website</dt><dd><u>${esc((inf(c0)[1]||"").replace(/^https?:\/\/(www\.)?/,"").replace(/\/$/,""))}</u></dd><dt>Contact</dt><dd><input class="mk-q" placeholder="Paste a contact email"></dd><dt>Source</dt><dd><u>${esc((SOURCES[c0.src]||{}).t||"")}</u></dd></dl>
 <div class="mk-acts"><button class="mk-btn">✓ Selected</button><button class="mk-gh">Make my CV now</button><button class="mk-ln">Not for me</button></div>
 <p class="mk-kb">Tip: ↑ ↓ to move · Space to select · X to hide</p></div></div>`;}
if(mode==="grid"){body=`<div class="mk-grid">${L.slice(0,9).map((c,i)=>`<div class="mk-card${sel.has(c.id)?" on":""}"><div class="mk-ch">${mo(c)}<span class="mk-fit f${i%6<2?2:i%6<5?1:0}">${fit(i)}</span>${ck(c)}</div><h3>${esc(c.name)}</h3><p class="mk-meta">${TYPE[c.type]} · ${esc(indL(c.ind))}</p><p class="mk-cd">${esc(short(about(c)))}</p><div class="mk-cf"><button class="mk-ln">Details</button><button class="mk-ln">Hide</button></div></div>`).join("")}</div>`;}
if(mode==="swipe"){const c=L[3];body=`<div class="mk-sw"><p class="mk-prog"><b>4</b> of 20 in your quick pick · 3 selected so far</p><div class="mk-bar"><i style="width:20%"></i></div>
 <div class="mk-big"><div class="mk-under u2"></div><div class="mk-under u1"></div><div class="mk-bc"><div class="mk-dh">${mo(c)}<div><h2>${esc(c.name)}</h2><p class="mk-meta">${TYPE[c.type]} · ${esc(indL(c.ind))}</p></div><span class="mk-fit f2">Strong fit</span></div><p class="mk-about">${esc(about(c))}</p><div class="mk-why"><b>Why it fits you</b>${esc(whyLine(c)||"Matches your interest in software & apps.")}</div><p class="mk-meta">Website · <u>${esc((inf(c)[1]||"").replace(/^https?:\/\/(www\.)?/,"").replace(/\/$/,""))}</u></p></div></div>
 <div class="mk-swb"><button class="mk-r no">✕<span>Not for me</span></button><button class="mk-r sk">↷<span>Maybe later</span></button><button class="mk-r yes">✓<span>Select</span></button></div><p class="mk-kb">Keys: ← not for me · ↓ later · → select. Your choices teach the ranking.</p></div>`;}
if(mode==="shelves"){const g={};L.concat(listed().slice(40,300)).forEach(c=>(g[c.ind]=g[c.ind]||[]).push(c));
 const sh=(t,s,arr)=>`<div class="mk-shelf"><div class="mk-sh"><h3>${t}</h3><span>${s}</span><span class="mk-sp"></span><button class="mk-ln">See all ${arr.length>8?arr.length:""} →</button></div><div class="mk-row2">${(arr===L.slice(9)?arr:arr).slice(0,6).map((c,i)=>`<div class="mk-mini${sel.has(c.id)?" on":""}"><div class="mk-ch">${mo(c)}${ck(c)}</div><b>${esc(c.name)}</b><span>${TYPE[c.type]}</span><p>${esc(short(about(c)).slice(0,70))}…</p></div>`).join("")}</div></div>`;
 body=sh("Because of your project “Built a bus-arrival app”","Closest to what you wrote in your profile",L.slice(9))+Object.keys(g).slice(0,3).map((k,j)=>sh(IND[k],`${COS.filter(c=>c.ind===k).length} organisations`,j?g[k]:g[k].slice(6))).join("");}
document.querySelector("#app").innerHTML=`<div class="mk v-${mode}">${bar}${body}${tray}</div>`;};
