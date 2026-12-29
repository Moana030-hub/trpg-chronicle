/* Local navigation companion. No accounts, network calls, or generated chat. */
(() => {
  const moods = {
    welcome: {label:'揮手迎接',title:'奧瑞莉絲陪你翻開下一頁',text:'嗨，冒險者！想去哪裡看看呢？'},
    reading: {label:'認真閱讀',title:'一起翻閱冒險的書頁',text:'從冒險速覽到完整故事，慢慢讀就好，我陪著你。'},
    maps: {label:'研究路線',title:'下一站，想去哪裡？',text:'一起看看已知的地點與探索紀錄吧。還沒走過的地方，就留給未來的旅程。'},
    inventory: {label:'清點物資',title:'把行囊整理妥當',text:'每一次獲得、分配與使用，都值得記清楚。準備好了再出發！'},
    companions: {label:'好奇聆聽',title:'認識我們的同行者',text:'每位夥伴都有自己的故事。想先認識哪一位呢？'},
    memories: {label:'開心慶祝',title:'這些回憶，值得收藏！',text:'冒險裡的驚喜與同桌的笑聲，都是旅程的一部分。'},
    handbook: {label:'思考查閱',title:'有問題，就翻翻手冊',text:'一起查閱規則與團務共識；不確定的判定，仍以 DM 的裁定為準。'}
  };
  const routes = {gates:'welcome',lobby:'welcome',chronicles:'reading',maps:'maps',inventory:'inventory',people:'companions',hall:'memories',handbook:'handbook'};
  const stateForRoute = () => {
    const route = location.hash.slice(1) || 'gates';
    return (/^(person|character|dm)\//.test(route)) ? 'companions' : routes[route] || 'welcome';
  };
  const asset = id => `assets/characters/pudding-${id}-v2.png`;
  const dust = '<i></i>'.repeat(8);
  let currentId = stateForRoute();
  const root = document.createElement('aside');
  root.className = 'pudding-guide';
  root.setAttribute('aria-label', '金翼守書靈奧瑞莉絲');
  root.innerHTML = `<section id="pudding-panel" class="pudding-panel" aria-labelledby="pudding-title" hidden>
    <button type="button" class="pudding-close" aria-label="關閉奧瑞莉絲的指引">✕</button>
    <p class="eyebrow">YOUR LITTLE STORYKEEPER</p>
    <h2 id="pudding-title">奧瑞莉絲帶你翻開下一頁</h2>
    <p id="pudding-message">嗨，冒險者！想去哪裡看看呢？</p>
    <p id="pudding-mood" class="pudding-mood"></p>
    <div class="pudding-links">
      <a href="#lobby">冒險大廳 <span aria-hidden="true">→</span></a>
      <a href="#chronicles">冒險編年史 <span aria-hidden="true">→</span></a>
      <a href="#people">人物誌 <span aria-hidden="true">→</span></a>
      <a href="#maps">探索地圖 <span aria-hidden="true">→</span></a>
      <a href="#inventory">冒險物資庫 <span aria-hidden="true">→</span></a>
      <a href="#hall">玩家名人堂 <span aria-hidden="true">→</span></a>
      <a href="#handbook">公會手冊 <span aria-hidden="true">→</span></a>
      <a href="#gates">命運之門 <span aria-hidden="true">→</span></a>
    </div>
    <p class="pudding-note">每段故事，都值得好好收藏。</p>
  </section>
  <button type="button" id="pudding-toggle" class="pudding-toggle" aria-expanded="false" aria-controls="pudding-panel" aria-label="開啟奧瑞莉絲的指引">
    <span class="pudding-art">
      <span class="pudding-glow" aria-hidden="true"></span>
      <img src="${asset(currentId)}" alt="" width="128" height="128" decoding="async">
      <span class="pudding-dust" aria-hidden="true">${dust}</span>
      <span class="pudding-burst" aria-hidden="true">${dust}</span>
    </span>
    <span class="pudding-caption">奧瑞莉絲引路 <span aria-hidden="true">✧</span></span>
  </button>`;
  document.body.append(root);
  const toggle = root.querySelector('#pudding-toggle');
  const panel = root.querySelector('#pudding-panel');
  const close = root.querySelector('.pudding-close');
  const sprite = root.querySelector('img');
  const title = root.querySelector('#pudding-title');
  const message = root.querySelector('#pudding-message');
  const mood = root.querySelector('#pudding-mood');
  const glow = root.querySelector('.pudding-glow');
  const sparks = root.querySelectorAll('.pudding-burst i');
  const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const compactLayout = window.matchMedia?.('(max-width:759px), (max-height:600px)');
  const activeEffects = new Set();
  const motionAllowed = () => !motionPreference?.matches && !document.hidden;
  function animate(element, frames, options) {
    if (!motionAllowed() || !element.animate) return;
    const effect = element.animate(frames, options);
    if (effect) {
      activeEffects.add(effect);
      effect.finished?.then(() => activeEffects.delete(effect), () => activeEffects.delete(effect));
    }
  }
  function cancelEffects() {
    activeEffects.forEach(effect => effect.cancel());
    activeEffects.clear();
  }
  function syncMotion() {
    root.setAttribute('data-paused', String(!motionAllowed()));
    if (!motionAllowed()) cancelEffects();
  }
  function sparkle() {
    if (!motionAllowed()) return;
    // Reuse eight decorative nodes; rapid clicks never accumulate particles.
    cancelEffects();
    const compact = compactLayout?.matches;
    const count = compact ? 4 : 8;
    sparks.forEach((spark, i) => {
      if (i >= count) return;
      const drift = (i % 2 ? 1 : -1) * (compact ? 5 : 10);
      animate(spark, [
        {opacity:0,transform:'translate(0, 0) scale(.4)'},
        {opacity:.85,transform:`translate(${drift*.3}px, 2px) scale(1.1)`,offset:.2},
        {opacity:0,transform:`translate(${drift}px, ${compact ? 17 : 30}px) scale(.3)`}
      ], {duration:850,delay:(i%4)*65,easing:'ease-out'});
    });
    animate(glow, [{opacity:0,transform:'scale(.9)'},{opacity:.45,offset:.35},{opacity:0,transform:'scale(1.05)'}], {duration:650,easing:'ease-out'});
  }
  motionPreference?.addEventListener?.('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
  function labelToggle() {
    toggle.setAttribute('aria-label', `${panel.hidden ? '開啟' : '關閉'}奧瑞莉絲的指引（${moods[currentId].label}）`);
  }
  function updateContext() {
    const next = stateForRoute();
    if (next !== currentId) {
      currentId = next;
      sprite.setAttribute('src', asset(currentId));
    }
    root.setAttribute('data-pose', currentId);
    title.textContent = moods[currentId].title;
    message.textContent = moods[currentId].text;
    mood.textContent = `奧瑞莉絲正在：${moods[currentId].label}`;
    labelToggle();
  }
  // Download only the current pose, animate only after it actually arrives.
  sprite.addEventListener('load', () => {
    cancelEffects();
    animate(sprite, [
      {opacity:.6,transform:'translateY(1px)'},
      {opacity:1,transform:'translateY(-5px)',offset:.45},
      {opacity:1,transform:'translateY(0)'}
    ], {duration:420,easing:'ease-out'});
  });
  sprite.addEventListener('error', () => {
    const fallback = 'assets/characters/pudding-guide-v1.png';
    if (sprite.getAttribute('src') !== fallback) sprite.setAttribute('src', fallback);
  });
  function setOpen(open, returnFocus = false) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    labelToggle();
    if (open) close.focus({preventScroll:true});
    else if (returnFocus) toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click', () => {setOpen(panel.hidden);sparkle()});
  close.addEventListener('click', () => setOpen(false, true));
  root.addEventListener('click', e => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {
      e.preventDefault();
      setOpen(false, true);
    }
  });
  document.addEventListener('click', e => {
    if (!panel.hidden && !root.contains(e.target)) setOpen(false);
  });
  // Do not leave focus in a hidden panel when tabbing back to the main page.
  root.addEventListener('focusout', e => {
    if (e.relatedTarget && !root.contains(e.relatedTarget)) setOpen(false);
  });
  window.addEventListener('hashchange', () => {setOpen(false);updateContext()});
  updateContext();
})();
