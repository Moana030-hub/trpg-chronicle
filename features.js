/* 2026-12 重做功能：團錄排版、NPC、物資帳本、玩家獎項、DM 口述資料、探索地圖。資料都來自 data.js，只顯示已審閱內容。 */
(function(){
 const D=window.CHRONICLE_DATA;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const list=k=>Array.isArray(D[k])?D[k]:[];
 const sessionIndex=id=>D.sessions.findIndex(s=>s.id===id);
 const sessionLabel=id=>{const i=sessionIndex(id);return i<0?esc(id):`第 ${i+1} 場 · ${esc(D.sessions[i].title)}`};
 const sessionShort=id=>{const i=sessionIndex(id);return i<0?esc(id):`第 ${i+1} 場`};
 const chapterLink=id=>`<a class="chapter-chip" href="#chronicles/${esc(id)}">${sessionShort(id)}</a>`;
 const member=name=>D.members.find(m=>m.name===name);
 // 手繪線條小圖示（d20、錢袋、藥水……），全部用 currentColor，可隨區塊換色
 const ICONS={
  d20:'<path d="M24 3 43 14v20L24 45 5 34V14Z"/><path d="M24 3 14 20h20Zm-10 17L5 14m9 6-9 14m9-14 10 25m10-25 10-6m-10 6 9 14M24 45l10-25"/><text x="24" y="30" text-anchor="middle" font-size="9" fill="currentColor" stroke="none" font-family="Georgia">20</text>',
  pouch:'<path d="M17 12h14l-3 6c8 3 13 11 12 18-1 6-6 8-16 8S9 42 8 36c-1-7 4-15 12-18Z"/><path d="M16 12c2 3 14 3 16 0M20 18h8"/><circle cx="24" cy="31" r="3"/>',
  potion:'<path d="M20 4h8v4h-2v8c8 3 12 9 12 16a14 14 0 0 1-28 0c0-7 4-13 12-16V8h-2Z"/><path d="M11 31c5-3 9 3 13 0s9-3 13 0"/>',
  sword:'<path d="m38 4 6 6-24 24-6-6Zm-24 24-6 6 2 4 4 2 6-6M9 33l6 6M4 44l5-5"/>',
  quill:'<path d="M40 4C26 8 16 20 12 36l4 2C22 26 30 16 40 4Z"/><path d="M14 37 10 44M20 26l6 2M24 20l6 2"/><path d="M28 40h14v4H28z"/>',
  scroll:'<path d="M12 8h26a4 4 0 0 1 0 8H36v22a6 6 0 0 1-6 6H10a4 4 0 0 1 0-8h2Z"/><path d="M12 36v2a4 4 0 0 1-4 4M18 16h12M18 22h12M18 28h8"/>',
  key:'<circle cx="14" cy="24" r="8"/><circle cx="14" cy="24" r="3"/><path d="M22 24h22m-6 0v6m-6-6v5"/>',
  compass:'<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="14" stroke-dasharray="2 3"/><path d="m24 8 4 16-4 16-4-16Z"/><path d="M8 24h4m24 0h4"/>',
  skull:'<path d="M10 22a14 14 0 0 1 28 0v6l-4 3v7H14v-7l-4-3Z"/><circle cx="18" cy="24" r="4"/><circle cx="30" cy="24" r="4"/><path d="m24 29-2 4h4ZM19 38v-4m5 4v-4m5 4v-4"/>',
  candle:'<path d="M18 20h12v22H18zM14 42h20"/><path d="M24 6c4 4 4 8 0 10-4-2-4-6 0-10Z"/>',
  gem:'<path d="M14 8h20l8 10-18 24L6 18Z"/><path d="M6 18h36M18 8l-4 10 10 24 10-24-4-10"/>',
  hands:'<path d="M6 30c6-6 12-8 18-6l8 3c2 1 2 4 0 5H22m-16 4 8 4h14l14-10c2-2 0-5-3-4l-9 5"/><circle cx="34" cy="12" r="5"/>',
  book:'<path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2 5-4 12-4 18-2V10c-6-2-13-2-18 2Zm0 0v28"/>'
 };
 const icon=(name,cls='icon')=>ICONS[name]?`<svg class="${cls}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`:'';
 const awardIcon={天選之骰:'d20',本場爛骰王:'d20',尾刀王:'sword',人肉沙包:'skull',命懸一線:'candle',收寶大王:'pouch',開鎖職人:'key',總務之骰:'pouch',輸出擔當:'sword',本場金句:'quill',異想天開獎:'gem'};
 const ledgerIcon={取得:'pouch',轉交:'hands',使用:'potion',消耗:'potion',賣出:'gem',遺失:'candle',分配:'hands'};
 const loreIcon={物品:'potion',怪物:'skull',規則提醒:'scroll',種族:'book',角色:'quill',世界:'compass'};
 const sectionIcon={chronicles:'quill',people:'candle',maps:'compass',inventory:'pouch',hall:'d20',handbook:'scroll'};
 // 背景裝飾圖層：頁面邊緣淡淡的骰子、羅盤、羽毛筆
 if(!document.querySelector('.deco-layer')&&document.body){const layer=document.createElement('div');layer.className='deco-layer';layer.setAttribute('aria-hidden','true');layer.innerHTML=[['d20','8%','14%',-12],['compass','90%','22%',8],['quill','6%','58%',10],['potion','92%','64%',-8],['key','12%','88%',20],['gem','88%','92%',-15]].map(([n,x,y,r])=>`<span style="left:${x};top:${y};transform:translate(-50%,-50%) rotate(${r}deg)">${icon(n,'deco-icon')}</span>`).join('');document.body.prepend(layer)}
 const pudding=(text,pose='memories')=>text?`<aside class="pudding-annotation" aria-label="奧瑞莉絲批註"><img src="assets/characters/${pose.startsWith('aurelis-')?pose:'pudding-'+pose+'-v2'}.png" alt="" width="128" height="128" loading="lazy"><div class="pudding-note-slip"><span>奧瑞莉絲的頁邊批註</span><p>${esc(text)}</p><span class="pudding-signature">奧瑞莉絲留爪</span></div></aside>`:'';

 // 團錄內文：空行分段；短行（沒有句號）當小標，粗斜體；*斜體*、__底線__、**粗體**。
 function inline(text){return esc(text).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/__(.+?)__/g,'<u>$1</u>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/\r?\n/g,'<br>')}
 const isHeading=p=>{const t=p.trim();return /^#{1,3}\s/.test(t)||(t.length<=18&&!/[。！？，、：；「」…!?,]/.test(t)&&!/\n/.test(t))};
 function story(text){return String(text||'尚待補充').split(/\r?\n\s*\r?\n/).map(p=>isHeading(p)?`<h3 class="story-heading"><strong><em>${inline(p.trim().replace(/^#{1,3}\s*/,''))}</em></strong></h3>`:`<p>${inline(p)}</p>`).join('')}

 // 人物誌：NPC
 function npcs(){const rows=list('npcs');if(!rows.length)return '<div class="empty">NPC 的書頁，留待旅途中相識。</div>';
  return `<div class="npc-grid">${rows.map(n=>`<article class="card npc-card" id="npc-${esc(n.id)}">${n.image?`<img class="npc-portrait" src="${esc(n.image)}" alt="${esc(n.name)}" loading="lazy">`:''}<span class="label">${esc(n.status||'狀態待確認')}</span><h3>${esc(n.name)}</h3>${n.identity?`<p class="npc-identity">${inline(n.identity)}</p>`:''}${n.relation?`<p><strong>和我們的關係：</strong>${inline(n.relation)}</p>`:''}${n.notes?`<p class="muted">${inline(n.notes)}</p>`:''}<p class="chips"><span class="chips-label">相遇章節</span>${(n.sessions||[]).map(chapterLink).join('')||'<span class="muted">待確認</span>'}</p></article>`).join('')}</div>`}

 // 物資庫：現況＋逐筆帳本
 const actionTag={取得:'gain',轉交:'move',使用:'use',賣出:'sell',遺失:'lose',消耗:'use',分配:'move'};
 function inventory(){const inv=list('inventory'),led=list('ledger');
  const now=inv.length?`<div class="item-grid">${inv.map(x=>`<article class="item-card"><div class="item-head"><h3>${esc(x.name)}</h3><span class="item-qty">× ${esc(x.quantity)}</span></div><p class="item-holder">${icon('hands')}${esc(x.holder)}</p>${x.notes?`<p class="item-note">${inline(x.notes)}</p>`:''}</article>`).join('')}</div>`:'<div class="empty">尚無物資紀錄。</div>';
  const bySession=D.sessions.map(s=>[s,led.filter(e=>e.session===s.id)]).filter(([,e])=>e.length);
  const ledger=bySession.length?bySession.map(([s,entries])=>`<section class="ledger-session"><h3>${sessionLabel(s.id)}</h3><ol class="ledger">${entries.map(e=>`<li><span class="ledger-action" data-kind="${actionTag[e.action]||'other'}">${icon(ledgerIcon[e.action]||'pouch')}${esc(e.action)}</span><span class="ledger-item">${esc(e.item)}${e.quantity!==undefined&&e.quantity!==''?` × ${esc(e.quantity)}`:''}</span><span class="ledger-flow">${e.from?esc(e.from)+' → ':''}${esc(e.to||'')}</span>${e.note?`<span class="ledger-note">${inline(e.note)}</span>`:''}</li>`).join('')}</ol></section>`).join(''):'<div class="empty">帳本還是空白的。跑到一個段落再一起登記也可以。</div>';
  return `<h2 class="section-title">${icon('pouch')}現在誰拿著什麼</h2>${now}<h2 class="section-title">${icon('quill')}逐筆帳本</h2><p class="muted">每一次取得、轉交、使用，都記在這裡。</p>${ledger}`}

 // 名人堂：依獎項換守書靈的姿勢，沒對應到的就輪流用
 const poses=['aurelis-write','memories','aurelis-smug','companions','aurelis-sleep','reading','aurelis-startled','handbook','welcome','inventory','maps'];
 const awardPose={天選之骰:'aurelis-nat20',本場爛骰王:'aurelis-facepalm',爛骰王:'aurelis-facepalm',尾刀王:'aurelis-sword',人肉沙包:'aurelis-startled',命懸一線:'aurelis-peek',收寶大王:'inventory',開鎖職人:'aurelis-smug',總務之骰:'inventory',輸出擔當:'aurelis-sword',本場金句:'aurelis-write',異想天開獎:'memories'};
 const chibiMoods=['cheer','gloom','fight','scared'];
 const chibiMood={天選之骰:'cheer',本場爛骰王:'gloom',爛骰王:'gloom',尾刀王:'fight',人肉沙包:'scared',命懸一線:'scared',輸出擔當:'fight'};
 // 獎項可用 mood 指定情境姿勢（cheer 歡呼／gloom 沮喪／fight 戰鬥／scared 驚嚇），沒寫就依獎項名稱
 const chibi=(m,a)=>m&&m.role!=='DM'?`<img class="award-chibi" src="assets/characters/chibi-${esc(m.id)}-${chibiMoods.includes(a.mood)?a.mood:chibiMood[a.award]||'cheer'}.png" alt="" width="120" height="120" loading="lazy" onerror="this.remove()">`:'';
 const poseFor=(award,i)=>awardPose[award]||poses[i%poses.length];
 // 名人堂：玩家獎項＋累計
 function hall(){const aw=list('awards');if(!aw.length)return '<div class="empty">還沒有頒出任何獎項。</div>';
  const people=D.members.map(m=>m.name).concat('全員');
  const count={};aw.forEach(a=>String(a.player).split(/[、,]/).map(p=>p.trim()).filter(Boolean).forEach(p=>{count[p]=count[p]||{};count[p][a.award]=(count[p][a.award]||0)+1}));
  const awardNames=[...new Set(aw.map(a=>a.award))];
  const board=`<details class="hall-board" open><summary>累計排行</summary><ol class="board">${people.filter(p=>count[p]).sort((a,b)=>Object.values(count[b]).reduce((x,y)=>x+y,0)-Object.values(count[a]).reduce((x,y)=>x+y,0)).map(p=>{const m=member(p);return `<li class="board-row"${m?` data-person="${esc(m.id)}"`:''}><span class="board-name">${esc(p)}</span><span class="board-total">${Object.values(count[p]).reduce((a,b)=>a+b,0)}</span><span class="board-chips">${Object.entries(count[p]).map(([n,c])=>`<span class="board-chip">${icon(awardIcon[n]||'d20')}${esc(n)}${c>1?` ×${c}`:''}</span>`).join('')}</span></li>`}).join('')}</ol></details>`;
  const ordered=[...D.sessions].reverse().map(s=>[s,aw.filter(a=>a.session===s.id)]).concat([[{id:'',title:'場外'},aw.filter(a=>!a.session||sessionIndex(a.session)<0)]]).filter(([,a])=>a.length);
  return board+ordered.map(([s,items])=>`<section class="award-session"><h2 class="section-title">${icon('d20')}${s.id?sessionLabel(s.id):'冒險開始之前'}</h2><div class="award-grid">${items.map((a,i)=>{const m=member(a.player);return `<article class="card award-card"${m?` data-person="${esc(m.id)}"`:''}>${chibi(m,a)}<span class="award-badge">${icon(awardIcon[a.award]||'d20')}${esc(a.award)}</span><h3>${esc(a.player)}</h3><p>${inline(a.text)}</p>${pudding(a.note,poseFor(a.award,i))}</article>`}).join('')}</div></section>`).join('')}

 // DM：名場面與口述資料
 function dmMoments(){const r=list("dmMoments");return r.length?r.map((x,i)=>`<article class="dm-entry"><p class="chips">${x.session?chapterLink(x.session):''}</p><h3>${esc(x.title)}</h3><p>${inline(x.text)}</p>${pudding(x.note,poses[(i+2)%poses.length])}</article>`).join(''):'<p>尚待收錄。</p>'}
 function dmLore(){const r=list('dmLore');if(!r.length)return '<p>尚待收錄。</p>';const cats=[...new Set(r.map(x=>x.category||'其他'))];
  return cats.map(c=>`<h3 class="lore-cat">${icon(loreIcon[c]||'book')}${esc(c)}</h3>${r.filter(x=>(x.category||'其他')===c).map(x=>`<details class="lore-entry"><summary>${esc(x.title)} ${x.session?`<small>${sessionShort(x.session)}</small>`:''}</summary><p>${inline(x.text)}</p>${x.value?`<p><strong>價值：</strong>${esc(x.value)}</p>`:''}${x.effect?`<p><strong>功效：</strong>${inline(x.effect)}</p>`:''}</details>`).join('')}`).join('')}

 // 探索地圖：已解鎖地點打亮，其餘覆蓋墨水；點地點看對應章節
 function maps(){const locs=list('locations'),map=D.map||{},pins=(map.pins||[]).map(p=>({...p,loc:locs.find(l=>l.name===p.location)})).filter(p=>p.loc);
  const art=map.image?`<image href="${esc(map.image)}" x="0" y="0" width="1000" height="700" preserveAspectRatio="xMidYMid slice"/>`:`<rect width="1000" height="700" fill="url(#parchment)"/><path d="M0 520 C200 470 330 560 520 500 S860 430 1000 470" stroke="#a98c5c" stroke-width="3" fill="none" stroke-dasharray="10 8" opacity=".5"/>`;
  const svg=`<svg class="atlas" viewBox="0 0 1000 700" role="group" aria-label="探索地圖"><defs><radialGradient id="parchment" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f6e7c6"/><stop offset=".7" stop-color="#e9d3a4"/><stop offset="1" stop-color="#c9a86e"/></radialGradient><filter id="inkblur"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="60"/><feGaussianBlur stdDeviation="6"/></filter><mask id="fog"><rect width="1000" height="700" fill="white"/><g filter="url(#inkblur)">${pins.map(p=>`<circle cx="${p.x*10}" cy="${p.y*7}" r="${p.r||90}" fill="black"/>`).join('')}</g></mask></defs>${art}<rect class="atlas-ink" width="1000" height="700" mask="url(#fog)"/>${pins.map((p,i)=>`<g class="atlas-pin" tabindex="0" role="button" data-pin="${i}" aria-label="${esc(p.location)}"><circle cx="${p.x*10}" cy="${p.y*7}" r="13"/><text x="${p.x*10}" y="${p.y*7-22}" text-anchor="middle">${esc(p.label||p.location)}</text></g>`).join('')}</svg>`;
  const table=locs.length?`<div class="table-wrap"><table><thead><tr><th scope="col">地點</th><th scope="col">已知紀錄</th><th scope="col">章節</th></tr></thead><tbody>${locs.map(x=>`<tr><td>${esc(x.name)}</td><td>${inline(x.notes)}</td><td>${(x.sessions||[]).map(chapterLink).join(' ')}</td></tr>`).join('')}</tbody></table></div>`:'';
  return `<div class="atlas-wrap">${svg}<div class="atlas-card" id="atlas-card" role="status" aria-live="polite"><p class="muted">點地圖上的地點，看看我們在那裡發生過什麼。被墨水蓋住的地方，還沒有人去過。</p></div></div><h2 class="section-title">${icon('compass')}地點清單</h2>${table}`}
 function pinCard(i){const map=D.map||{},p=(map.pins||[]).filter(p=>list('locations').some(l=>l.name===p.location))[i];if(!p)return;const l=list('locations').find(l=>l.name===p.location);
  document.querySelector('#atlas-card').innerHTML=`<span class="label">已探索</span><h3>${esc(l.name)}</h3><p>${inline(l.notes)}</p><p class="chips">${(l.sessions||[]).map(chapterLink).join('')}</p>`}
 document.addEventListener('click',e=>{const pin=e.target.closest?.('[data-pin]');if(pin)pinCard(Number(pin.dataset.pin))});
 document.addEventListener('keydown',e=>{const pin=e.target.closest?.('[data-pin]');if(pin&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pinCard(Number(pin.dataset.pin))}});

 function searchRecords(){return [...list('npcs').map(n=>({title:'NPC · '+n.name,text:[n.identity,n.relation,n.status].join(' '),to:'people'})),...list('locations').map(l=>({title:'地點 · '+l.name,text:l.notes,to:'maps'})),...list('inventory').map(x=>({title:'物資 · '+x.name,text:x.holder+' '+x.notes,to:'inventory'})),...list('awards').map(a=>({title:a.award+' · '+a.player,text:a.text,to:'hall'})),...list('dmLore').map(x=>({title:'DM 口述 · '+x.title,text:x.text,to:'dm/albert'}))]}
 window.Features={icon,sectionIcon,story,npcs,inventory,hall,maps,dmMoments,dmLore,searchRecords,sessionIndex};
})();
