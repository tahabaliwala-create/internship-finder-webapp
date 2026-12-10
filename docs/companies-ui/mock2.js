window.MOCK2=(k)=>{const L=listed().slice(0,40),mo=c=>`<span class="mk-mo" style="--fc:${FIELD[fieldOf(c)].c}">${esc(mono(c.name))}</span>`;
const setTray=(n,cv,em,d)=>{const t=document.querySelector('.mk-tray');t.querySelector('b').textContent=n+" selected";const s=t.querySelector('.mk-n');if(s)s.innerHTML=`${cv} CVs to approve · ${em} emails · about ${d} day${d>1?"s":""} of sending <u class="mk-undo">Undo</u>`;};
if(k==="list"){MOCK("list");
 const rows=[...document.querySelectorAll('.mk-row')];rows.forEach((r,i)=>{const c=r.querySelector('.mk-ck');if(i<9){c.classList.add('on');c.textContent='✓';}else{c.classList.remove('on');c.textContent='';}if(i>=3&&i<=8)r.classList.add('rng');});
 const h=document.querySelector('.mk-lh .mk-ck');h.classList.add('part');h.textContent='–';
 document.querySelector('.mk-list').insertAdjacentHTML('afterbegin',`<div class="mk-gm">All <b>11</b> shown are selected. <u>Select all 214 that match these filters</u> · <u>Only the 38 strong fits</u></div>`);
 rows[3].insertAdjacentHTML('beforeend','<span class="mk-tip2">Shift-click: selected 6 in a row</span>');
 document.querySelector('.mk-tool .mk-ln').outerHTML=`<div class="mk-menu"><button class="mk-btn">Select ▾</button><div class="mk-pop"><p class="mk-ph">Quick select</p>
 ${[["Top 10, mixed","3 CVs · 1 day"],["Top 25, mixed","5 CVs · 3 days"],["Top 50, mixed","6 CVs · 5 days"],["All strong fits (38)","4 CVs · 4 days"],["All shown (11)","2 CVs · 2 days"],["Only SMEs and startups shown","1 CV"],["Every software & apps (159)","2 CVs · 16 days"]].map(([a,b],i)=>`<div class="mk-mi${i==1?" hov":""}"><span>${a}</span><em>${b}</em></div>`).join("")}
 <div class="mk-sep"></div><div class="mk-mi"><span>Fill my week: 50, ten a day</span><em>plans the sends</em></div><div class="mk-mi"><span>Unselect everything shown</span></div><p class="mk-ph" style="margin-top:8px">Keys: Ctrl/⌘+A all shown · Shift-click a range · Esc clears</p></div></div>`;
 setTray(9,2,9,1);}
if(k==="pick"){MOCK("swipe");const c=L.slice(0,20);
 document.querySelector('.mk-sw').innerHTML=`<p class="mk-prog"><b>20</b> of 20 done</p><div class="mk-bar"><i style="width:100%"></i></div>
 <div class="mk-bc" style="text-align:left"><h2 style="font:400 34px var(--serif);margin:0">Round done. Here's what you chose.</h2>
 <div class="mk-sum"><div><b>8</b><span>Selected</span></div><div><b>5</b><span>Maybe later</span></div><div><b>7</b><span>Not for me</span></div></div>
 <p class="mk-ph">Maybe later</p><div class="mk-chipsel">${c.slice(8,13).map(x=>`<span>${mo(x)}${esc(x.name)}</span>`).join("")}</div>
 <div class="mk-acts" style="margin-top:22px;flex-wrap:wrap"><button class="mk-btn">Select the 5 maybes too</button><button class="mk-gh">Next 20</button><button class="mk-gh">Auto-select the next 20 strong fits</button></div>
 <p class="mk-kb">Your 8 selections and 7 "not for me" taught the ranking, so the next round should fit you better.</p></div>
 <div class="mk-auto"><b>Faster mode:</b> one tap to select and move on (no confirm), Hold ✓ to select the next 5 like this one. <u>Turn on</u></div>`;
 setTray(11,2,11,2);}
if(k==="area"){MOCK("shelves");document.querySelectorAll('.mk-sh').forEach((h,i)=>{h.querySelector('.mk-ln').insertAdjacentHTML('beforebegin',`<button class="mk-gh sm">${i==1?"✓ Top 5 selected":"+ Select top 5"}</button><button class="mk-gh sm">+ All ${i==0?31:i==1?153:124}</button>`);});
 document.querySelectorAll('.mk-shelf')[1].querySelectorAll('.mk-mini').forEach((m,i)=>{if(i<5){m.classList.add('on');const c=m.querySelector('.mk-ck');c.classList.add('on');c.textContent='✓';}});
 document.querySelector('.mk').insertAdjacentHTML('beforeend',`<div class="mk-drawer"><div class="mk-dh2"><h3>8 selected</h3><span class="mk-sp"></span><u>Clear all</u></div><p class="mk-kb" style="margin:0 0 12px">Grouped by the CV each one needs. Remove a whole group in one tap.</p>
 ${(()=>{const P=topMix(8).pick,G={};P.forEach(x=>(G[cvKey(x)]=G[cvKey(x)]||[]).push(x));window._G=G;window._P=P;return Object.values(G);})().map((arr)=>{const t=cvLabel(arr[0]),n=arr.length,i=0;return `<div class="mk-grp"><div class="mk-gh2"><b>${t}</b><span>${n}</span><span class="mk-sp"></span><u>Remove group</u></div><div class="mk-chipsel">${arr.map(x=>`<span>${mo(x)}${esc(x.name)} <i>×</i></span>`).join("")}</div></div>`;}).join("")}
 <div class="mk-cost"><p><b>Before you send</b></p><p>○ ${Object.keys(_G).length} CVs to approve, once each</p><p>○ ${_P.filter(x=>!viaForm(x)).length} contact emails to paste (${_P.filter(viaForm).length} apply by form)</p><p>○ 1 day of sending at 10 a day</p></div><button class="mk-btn" style="width:100%;margin-top:14px">Make CVs & emails →</button></div>`);
 document.querySelector('.mk-tray').remove();}
if(k==="mob"){MOCK("list");const rows=[...document.querySelectorAll('.mk-row')];rows.forEach((r,i)=>{const c=r.querySelector('.mk-ck');if(i>=1&&i<=4){c.classList.add('on');c.textContent='✓';r.classList.add('rng');}else{c.classList.remove('on');c.textContent='';}});
 document.querySelector('.mk-top').outerHTML=`<div class="mk-selhead"><span>✕</span><b>4 selected</b><span class="mk-sp"></span><u>All 214</u><u>Top 25</u></div>`;
 document.querySelector('.mk-vs')?.remove();
 rows[4].insertAdjacentHTML('beforeend','<span class="mk-finger"></span>');rows[4].insertAdjacentHTML('beforeend','<span class="mk-trail"></span>');
 document.querySelector('.mk-list').insertAdjacentHTML('beforebegin','<p class="mk-hint">Selection mode: press and hold any row, then drag down the boxes to select many at once.</p>');
 setTray(4,1,4,1);}
};
