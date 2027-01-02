(() => {
  'use strict';
  const names = {
    'home.html': '首頁',
    '影片比對1.0.html': '影片比對 1.0',
    '賽爾號台服鑽石轉換工具1.0.html': '賽爾號台服鑽石轉換工具 1.0',
    '賽爾號台服鑽石轉換工具2.0.html': '賽爾號台服鑽石轉換工具 2.0',
    '賽爾號台服鑽石轉換工具3.0.html': '賽爾號台服鑽石轉換工具 3.0',
    'html/index.html': '山羊介紹',
    'html/link_to_page1.html': '台灣山羊',
    'html/link_to_page2.html': '巴貝多綿羊',
    'html/link_to_page3.html': '波爾山羊',
    'html/link_to_page4.html': '阿爾拜因山羊',
    'html/link_to_page5.html': '努比亞山羊',
    'html/link_to_page6.html': '圖片集'
  };

  // Also support opening the source files directly before the site build.
  const fallback = [
  "3-6個月台美科技股整合報告2026-12-22.html",
  "seer7 專案架構與完整流程圖2.html",
  "seer7 專案架構與完整流程圖3.html",
  "HTML編輯器.html", "Markdown編輯器.html",
  "erobook V4.0完整流程圖.html",
  "erobook V5.0完整流程圖.html",
  "erobook V6.0完整流程圖.html",
  "home.html",
  "html/index.html",
  "html/link_to_page1.html",
  "html/link_to_page2.html",
  "html/link_to_page3.html",
  "html/link_to_page4.html",
  "html/link_to_page5.html",
  "html/link_to_page6.html",
  "seer7 專案完整流程圖.html",
  "常用 Windows 批次檔 (.bat) 腳本介紹.html",
  "常用 Windows 軟體介紹.html",
  "影片比對1.0.html",
  "股票.html",
  "西洋棋/西洋棋.html",
  "賽爾號台服鑽石轉換工具1.0.html",
  "賽爾號台服鑽石轉換工具2.0.html",
  "賽爾號台服鑽石轉換工具3.0.html"
];
  const root = new URL('./', document.currentScript.src);
  const html = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const home = document.body.classList.contains('directory');
  const current = home ? 'home.html' : decodeURIComponent(location.pathname.slice(root.pathname.length));
  const key = 'goat.preferences.v2';
  let prefs = {theme:'light', side:'right', y:1, recent:[], pinned:false};
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(key))); } catch {}
  // The previous version saved "auto" even when no theme was selected.
  if (prefs.theme === 'auto' && !prefs.themeSelected) prefs.theme = 'light';
  function save() {
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {}
  }

  const host = document.createElement('goat-navigation');
  document.body.append(host);
  const ui = host.attachShadow({mode:'open'});
  ui.innerHTML = `
    <style>
      :host{position:fixed;z-index:2147483646;display:block;width:48px;height:48px;font:14px/1.5 "Segoe UI","Microsoft JhengHei",sans-serif;color-scheme:light;--fg:#22324b;--bg:white;--edge:#d6dde7;--hi:#2858a5;--wash:#eef3fa;color:var(--fg)}
      :host([dark]){color-scheme:dark;--fg:#eff5ff;--bg:#192335;--edge:#40506a;--hi:#9ac2ff;--wash:#29364d}
      :host([lilac]){--fg:#59336c;--bg:#fff9fe;--edge:#e5cbe9;--hi:#8b3284;--wash:#f6e6fa}
      /* A filter on the host would anchor the fixed panel to the button. */
      :host([counter-invert]) :is(#open,nav){filter:invert(1) hue-rotate(180deg)}
      *{box-sizing:border-box}
      button,a,input,select{font:inherit;color:inherit;border:1px solid var(--edge);background:var(--bg);padding:9px;border-radius:9px;cursor:pointer;text-decoration:none}
      button:hover,a:hover,[aria-current],[aria-pressed=true]{color:var(--hi);background:var(--wash)}
      #open{display:grid;place-items:center;border:0;border-radius:16px;background:var(--fg);color:var(--bg);width:48px;height:48px;touch-action:none;box-shadow:0 4px 16px #091c3740}
      nav{position:fixed;width:min(350px,calc(100vw - 24px));max-height:calc(100dvh - 88px);overflow:auto;background:var(--bg);padding:16px;border:1px solid var(--edge);border-radius:18px;box-shadow:0 14px 60px #07173333;overscroll-behavior:contain}
      @media(prefers-reduced-motion:no-preference){nav{animation:show .16s ease-out}@keyframes show{from{opacity:0;transform:translateY(5px)}}}
      header,footer{display:flex;gap:6px;align-items:center;justify-content:space-between}
      header b{font-size:17px}
      input{width:100%;cursor:text;margin:12px 0 4px}
      section{max-height:36dvh;overflow:auto;overscroll-behavior:contain}
      section a{display:block;border:none;overflow-wrap:anywhere}
      h3{font-size:12px;letter-spacing:.08em;color:var(--hi);margin:14px 8px 3px}
      footer{border-top:1px solid var(--edge);padding-top:12px;margin-top:10px;flex-wrap:wrap}
      .theme{display:flex;align-items:center;gap:6px;position:relative}
      #theme,#themes button{display:flex;align-items:center;gap:8px;padding:8px 10px}
      #theme svg:last-child{margin-left:auto;opacity:.65}
      #themes{position:absolute;bottom:calc(100% + 6px);left:0;width:152px;overflow:auto;background:var(--bg);border:1px solid var(--edge);border-radius:12px;padding:4px 0;box-shadow:0 8px 22px #07173324}
      #themes button{width:100%;border:0;border-radius:0;text-align:left}
      #themes button:is([aria-selected=true],:focus-visible){background:var(--wash);color:var(--hi);font-weight:600;outline-offset:-2px}
      #themes [aria-selected=true] svg{color:#0ea5e9}
    </style>
    <button id="open" aria-label="開啟網站導覽" title="網站導覽 · 拖曳可移動" aria-expanded="false">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M14 17.5h7m-3.5-3.5v7"/></svg>
    </button>
    <nav hidden aria-label="網站導覽">
      <header><b>切換頁面</b><a id="home">⌂ 首頁</a><button id="top">↑ 頁首</button><button id="close" aria-label="關閉">✕</button></header>
      <input type="search" placeholder="搜尋網頁…" aria-label="搜尋導覽">
      <section></section>
      <footer><div class="theme">主題
        <button id="theme" aria-haspopup="listbox" aria-expanded="false" aria-controls="themes"></button>
        <div id="themes" hidden role="listbox" aria-label="主題"></div>
      </div><button id="pin"></button></footer>
    </nav>`;
  const get = selector => ui.querySelector(selector);
  const panel = get('nav'), open = get('#open'), search = get('input'), pin = get('#pin');
  get('#home').href = new URL('home.html',root);
  // Older standalone pages have their own palettes. Preserve media colours.
  const legacy = !document.querySelector('link[href="./studio.css"],style[data-studio]');
  const background = [document.body,html].map(el=>getComputedStyle(el).backgroundColor)
    .find(value=>!value.endsWith(', 0)'));
  const nativeDark = background && Number(background.match(/\d+/)?.[0]) < 120;
  if (legacy) {
    const style = document.createElement('style');
    style.textContent = 'html.goat-invert,html.goat-invert :is(img,video,canvas){filter:invert(1) hue-rotate(180deg)} html.goat-invert{background-color:white}';
    style.textContent += `
      html[data-theme=lilac] body {background-color:#faeffb!important;color:#42294f}
      html[data-theme=lilac] :is(h1,h2,h3,a){color:#813678}
      html[data-theme=lilac].goat-invert body {background-color:#130918!important;color:#efdcf8}
      html[data-theme=lilac].goat-invert :is(h1,h2,h3,a){color:#edb7f4}
    `;
    document.head.append(style);
  }
  const themeButton = get('#theme'), choices = get('#themes');
  const modes = [
    ['auto','跟隨系統','M3 4h18v13H3z M12 17v4 M8 21h8'],
    ['light','淺色','M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1 1 M18 18l1 1 M5 19l1-1 M18 6l1-1'],
    ['dark','深色','M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z'],
    ['lilac','粉紫色','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z'],
    ['original','原始','M3 4h18v16H3z M3 9h18 M7 6.5h1']
  ];
  const icon = path => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  function showThemes(show) {
    choices.hidden = !show;
    themeButton.setAttribute('aria-expanded',show);
    if (show) {
      choices.style.maxHeight = Math.max(60,themeButton.getBoundingClientRect().top-panel.getBoundingClientRect().top-12)+'px';
      choices.querySelector('[aria-selected=true]').focus();
    }
  }
  themeButton.onclick = () => showThemes(choices.hidden);
  panel.addEventListener('pointerdown',e=>{
    if (!e.target.closest('.theme')) showThemes(false);
  });
  panel.addEventListener('focusin',e=>{
    if (!e.target.closest('.theme')) showThemes(false);
  });
  get('.theme').onkeydown = e=>{
    if (e.key==='Escape' && !choices.hidden) {
      e.stopPropagation();
      showThemes(false);
      themeButton.focus();
    } else if (['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault();
      if (choices.hidden) return showThemes(true);
      const index = [...choices.children].indexOf(ui.activeElement);
      choices.children[(index+(e.key==='ArrowDown'?1:-1)+modes.length)%modes.length].focus();
    }
  };
  const desktopThemes=home && document.querySelector('#desktopThemes');
  function selectTheme(value){
    prefs.theme=value;
    prefs.themeSelected=true;
    theme();
    save();
  }
  for (const [value,label] of modes) {
    if(desktopThemes){
      const button=document.createElement('button');
      button.value=value;
      button.textContent=label;
      button.onclick=()=>selectTheme(value);
      desktopThemes.append(button);
    }
    const option = document.createElement('button');
    option.setAttribute('role','option');
    option.tabIndex = -1;
    option.onclick = () => {
      showThemes(false);
      selectTheme(value);
      themeButton.focus({preventScroll:true});
    };
    choices.append(option);
  }
  const originalTheme = html.getAttribute('data-theme');
  function theme() {
    const original = prefs.theme==='original';
    const dark = prefs.theme==='dark' || (prefs.theme==='auto' && system.matches);
    const lilac = prefs.theme==='lilac';
    if (original) {
      if (originalTheme===null) html.removeAttribute('data-theme');
      else html.setAttribute('data-theme',originalTheme);
    } else {
      html.dataset.theme = lilac?'lilac':dark?'dark':'light';
    }
    host.toggleAttribute('lilac',lilac);
    host.toggleAttribute('dark',dark);
    const invert = !original && legacy && dark!==Boolean(nativeDark);
    html.classList.toggle('goat-invert',invert);
    host.toggleAttribute('counter-invert',invert);
    modes.forEach(([value,label,path],i)=>{
      const active = value===prefs.theme;
      if(desktopThemes)desktopThemes.children[i].setAttribute('aria-pressed',active);
      const option = choices.children[i];
      option.setAttribute('aria-selected',active);
      option.innerHTML = icon(active?'M4 12l5 5L20 6':path)+label;
      if (active) themeButton.innerHTML = icon(path)+label+icon('M6 9l6 6 6-6');
    });
  }
  system.addEventListener('change',theme);
  theme();

  function position() {
    const x = prefs.side==='left'?12:innerWidth-60;
    const y = 12+prefs.y*Math.max(0,innerHeight-72-(home?document.querySelector('#taskbar')?.offsetHeight||0:0));
    host.style.left=x+'px';
    host.style.top=y+'px';
    pin.textContent=prefs.pinned?'解除固定':'固定位置';
    pin.setAttribute('aria-pressed',prefs.pinned);
    if (panel.hidden) return;
    panel.style.left=Math.max(12,x+48-panel.offsetWidth)+'px';
    const above=y>innerHeight/2;
    panel.style.maxHeight=Math.max(100,above?y-22:innerHeight-y-70)+'px';
    panel.style.top=(above?y-10-panel.offsetHeight:y+58)+'px';
  }
  function toggle(show) {
    showThemes(false);
    panel.hidden=!show;
    open.setAttribute('aria-expanded',show);
    open.setAttribute('aria-label',show?'收合網站導覽':'開啟網站導覽');
    position();
    if(show) get('#close').focus({preventScroll:true});
    else open.focus({preventScroll:true});
  }

  let drag, moved=false;
  open.onpointerdown=e=>{
    moved=false;
    if(prefs.pinned || !panel.hidden || e.button!==0) return;
    drag={x:e.clientX,y:e.clientY};
    open.setPointerCapture(e.pointerId);
  };
  open.onpointermove=e=>{
    if(!drag || (!moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)) return;
    moved=true;
    host.style.left=(e.clientX-24)+'px';
    host.style.top=(e.clientY-24)+'px';
  };
  open.onpointerup=e=>{
    if(drag && moved){
      prefs.side=e.clientX<innerWidth/2?'left':'right';
      prefs.y=Math.max(0,Math.min(1,(e.clientY-36)/Math.max(1,innerHeight-72-(home?document.querySelector('#taskbar')?.offsetHeight||0:0))));
      save();
    }
    drag=null;
    position();
  };
  open.onpointercancel=()=>{drag=null;position()};
  open.onclick=e=>{if(!moved || !e.detail) toggle(panel.hidden)};
  pin.onclick=()=>{prefs.pinned=!prefs.pinned;position();save()};
  get('#close').onclick=()=>toggle(false);
  get('#top').onclick=()=>{toggle(false);scrollTo(0,0)};
  document.addEventListener('pointerdown',e=>{if(!panel.hidden && !e.composedPath().includes(host)) toggle(false)});
  host.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape') toggle(false);
  });
  window.addEventListener('resize',position);
  new ResizeObserver(position).observe(panel);
  position();
  function category(path) {
    if(/\.md\.reader\.html$/i.test(path)&&!path.includes('/'))return 'Markdown';
    if(path.startsWith('西洋棋/')) return '遊戲';
    if(path.startsWith('html/')) return '山羊圖鑑';
    if(path.includes('/')) return path.split('/')[0];
    if(path.includes('流程圖')) return '流程圖';
    if(/^(賽爾號|影片|股票|HTML編輯器|Markdown編輯器)/.test(path)) return '工具';
    if(path.startsWith('erobook')) return '流程圖';
    if(path.startsWith('常用')) return 'Windows';
    return '其他';
  }
  // Browsers block fetching local JSON when opening HTML directly.
  const offlineLinks = [
    {name:'賽爾號圖鑑', url:'https://kazusa777.github.io/seer7/', category:'工具', newTab:false}
  ];
  function setDestination(anchor,page) {
    anchor.href=page.url;
    if(page.newTab){
      anchor.target='_blank';
      anchor.rel='noopener noreferrer';
    }
  }
  function start(paths,external) {
    const pages=paths.map(path=>({
      path, group:category(path), name:names[path] || path.split('/').pop().replace(/(?:\.reader)?\.html?$/i,''),
      url:new URL(path.split('/').map(encodeURIComponent).join('/'),root)
    })).sort((a,b)=>a.path.localeCompare(b.path,'zh-Hant'));
    for(const item of external){
      if(typeof item?.name!=='string' || !item.name.trim() || typeof item.url!=='string') continue;
      let url;
      try { url=new URL(item.url); } catch { continue; }
      if(!['https:','http:'].includes(url.protocol)) continue;
      const group=typeof item.category==='string' && item.category.trim() || '其他';
      pages.push({name:item.name.trim(),group,url,path:url.href,newTab:item.newTab===true});
    }
    const groups=[...new Set(pages.map(page=>page.group))];
    const normalize=s=>s.normalize('NFKC').toLowerCase().trim();
    const matches=(page,input)=>{
      const text=normalize([page.name,page.path.replace(/\.html?$/i,''),page.group].join(' '));
      if(normalize(input.value).includes('.htm')) return normalize(page.path).includes(normalize(input.value));
      return normalize(input.value).split(/\s+/).every(word=>text.includes(word));
    };
    const recent=prefs.recent.map(path=>pages.find(page=>page.path===path)).filter(page=>page && page.path!==current);
    prefs.recent=[current,...recent.map(page=>page.path)].slice(0,4);
    save();
    function links(){
      const list=get('section');
      list.replaceChildren();
      function add(title,items){
        if(!items.length) return;
        const heading=document.createElement('h3');
        heading.textContent=title;
        list.append(heading);
        for(const page of items){
          const a=document.createElement('a');
          setDestination(a,page);
          a.textContent=page.name;
          if(page.path===current) a.setAttribute('aria-current','page');
          list.append(a);
        }
      }
      if(!search.value) add('最近瀏覽',recent.slice(0,3));
      for(const group of groups) add(group,pages.filter(page=>page.group===group && matches(page,search)));
      if(!list.childElementCount) list.textContent='找不到符合的網頁';
      list.scrollTop=0;
    }
    search.oninput=links;
    links();
    if(!home) return;
    const directory=pages.filter(page=>page.path!=='home.html');
    const shortcuts=document.querySelector('#shortcuts');
    if(shortcuts){
      for(const page of directory){
        const link=document.createElement('a');
        setDestination(link,page);
        link.title=page.name;
        link.dataset.group=page.group;
        shortcuts.append(link);
      }
      shortcuts.dispatchEvent(new Event('desktop-ready'));
    }
    const order=document.querySelector('#page-order');
    const collator=new Intl.Collator('zh-Hant',{numeric:true,sensitivity:'base'});
    const byName=(a,b)=>collator.compare(a.name,b.name);
    const sorters=new Map([
      ['name',byName],
      ['reverse',(a,b)=>byName(b,a)],
      ['group',(a,b)=>collator.compare(a.group,b.group)||byName(a,b)],
      ['path',(a,b)=>collator.compare(a.path,b.path)]
    ]);
    if(order){
      if(sorters.has(prefs.order)) order.value=prefs.order;
      order.onchange=()=>{prefs.order=order.value;save();render()};
    }
    const input=document.querySelector('#search'),list=document.querySelector('#pages');
    const results=document.querySelector('#suggestions');
    let active=-1;
    function closeResults(){
      active=-1;
      if(results) results.hidden=true;
      input.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');
    }
    function suggest(shown){
      closeResults();
      if(!results || !input.value.trim() || document.activeElement!==input) return;
      results.replaceChildren();
      for(const page of shown){
        const link=document.createElement('a'),group=document.createElement('small');
        link.id='match-'+results.childElementCount;
        link.tabIndex=-1;
        link.setAttribute('role','option');
        setDestination(link,page);
        group.textContent=page.group;
        link.append(page.name,group);
        results.append(link);
      }
      if(!shown.length) results.textContent='找不到符合的網頁';
      results.hidden=false;
      results.scrollTop=0;
      input.setAttribute('aria-expanded','true');
    }
    input.onkeydown=e=>{
      if(e.isComposing || !results || results.hidden) return;
      if(e.key==='Escape'){ e.preventDefault(); closeResults(); return; }
      const items=results.children;
      if(!items.length) return;
      if(e.key==='Enter'){
        e.preventDefault();
        items[Math.max(0,active)].click();
      }else if(['ArrowDown','ArrowUp'].includes(e.key)){
        e.preventDefault();
        items[active]?.removeAttribute('aria-selected');
        active=e.key==='ArrowDown'?(active+1)%items.length:(active<=0?items.length-1:active-1);
        items[active].setAttribute('aria-selected','true');
        input.setAttribute('aria-activedescendant',items[active].id);
        items[active].scrollIntoView({block:'nearest'});
      }
    };
    results?.addEventListener('mousedown',e=>e.preventDefault());
    results?.addEventListener('click',closeResults);
    input.onblur=closeResults;
    input.onfocus=render;
    input.onclick=()=>{if(results?.hidden) render()};
    let filter='全部';
    for(const group of ['全部',...new Set(directory.map(page=>page.group))]){
      const button=document.createElement('button');
      button.textContent=group;
      button.onclick=()=>{filter=group;render()};
      document.querySelector('.filters').append(button);
    }
    function render(){
      document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===filter));
      const shown=directory.filter(page=>(filter==='全部'||page.group===filter) && matches(page,input));
      const compare=sorters.get(order?.value);
      if(compare) shown.sort(compare);
      suggest(shown);
      document.querySelector('#status').textContent=shown.length+' 個網頁';
      list.replaceChildren();
      for(const page of shown){
        const card=document.createElement('a');
        card.className='page-card';
        setDestination(card,page);
        card.innerHTML='<footer></footer><span class="page-title"></span><span class="page-path"></span>';
        card.children[0].textContent=page.group;
        card.children[1].textContent=page.name;
        card.children[2].textContent=page.path.replace(/(\.md)\.reader\.html$/i,'$1').replace(/^https?:\/\//,'');
        list.append(card);
      }
      list.dispatchEvent(new CustomEvent('directory-render',{detail:filter}));
      if(!shown.length) list.textContent='找不到符合的網頁，請更換分類或搜尋詞。';
    }
    input.oninput=render;
    render();
  }
  async function loadList(file,backup){
    if(location.protocol==='file:'){
      if(file!=='pages.json')return backup;
      return new Promise(resolve=>{
        const script=document.createElement('script');
        script.src=new URL('local-pages.js',root);
        script.onload=()=>resolve(window.goatLocalPages||backup);
        script.onerror=()=>resolve(backup);
        document.head.append(script);
      });
    }
    try {
      const response=await fetch(new URL(file,root),{cache:'no-cache'});
      if(response.ok){
        const data=await response.json();
        if(Array.isArray(data)) return data;
      }
    } catch {}
    return backup;
  }
  Promise.all([loadList('pages.json',fallback),loadList('links.json',offlineLinks)])
    .then(([paths,external])=>start(paths,external));
})();
