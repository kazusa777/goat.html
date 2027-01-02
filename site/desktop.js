(()=>{
 const $=s=>document.querySelector(s), win=$('main'), menu=$('#startMenu'), task=$('#task'), title=$('main header'), search=$('#search');
 function show(visible=true){
   win.hidden=!visible;
   task.hidden=false;
   task.classList.toggle('active',visible);
 }
 function maximize(){
   win.classList.toggle('full');
   title.querySelector('[data-action=max]').title=win.classList.contains('full')?'還原':'最大化';
 }
 const actions={
   all(){show();search.value='';$('.filters button')?.click()},
   find(){show();search.focus();search.select()},
   settings(){$('#settings').showModal()},
   view(){ $('#viewMode').textContent=win.classList.toggle('tiles')?'☷':'▦' },
   about(){$('#about').showModal()},
   dismiss(){$('dialog[open]').close()},
   min(){show(false)},max:maximize,close(){show(false);task.hidden=true}
 };
 for(const b of document.querySelectorAll('#shortcuts > *'))menu.append(b.cloneNode(true));
 const desk=$('#shortcuts');
 const key=el=>el.dataset.action||el.getAttribute('href');
 const storageKey=()=> 'goat.desktop.order.'+(desk.clientWidth<700?'compact':'wide');
 const cellWidth=108,cellHeight=96;
 let items=[],rows=1,cols=1,drag=null;
 function arrange(list){
   list.forEach((el,i)=>{
     el.style.left=Math.floor(i/rows)*cellWidth+'px';
     el.style.top=i%rows*cellHeight+'px';
   });
 }
 function layout(){
   if(drag)return;
   let order=[];
   try{
     order=JSON.parse(localStorage.getItem(storageKey()))||[];
     if(!order.length){
       const old=JSON.parse(localStorage.getItem(storageKey().replace('.order.','.v1.')))||{};
       order=Object.keys(old).sort((a,b)=>Math.round(old[a][0]/cellWidth)-Math.round(old[b][0]/cellWidth)||old[a][1]-old[b][1]);
     }
   }catch{}
   const rank=new Map(order.map((id,i)=>[id,i]));
   items=[...desk.children].sort((a,b)=>(rank.get(key(a))??Infinity)-(rank.get(key(b))??Infinity));
   cols=Math.max(1,Math.floor((desk.clientWidth-16)/cellWidth));
   rows=Math.max(1,Math.floor(desk.clientHeight/cellHeight),Math.ceil(items.length/cols));
   let cells={};
   try{cells=JSON.parse(localStorage.getItem(storageKey()+'.cells'))||{}}catch{}
   const grid=new Array(rows*cols),pending=[];
   for(const el of items){
     const [c,r]=cells[key(el)]||[-1,-1];
     const index=c*rows+r;
     if(c>=0&&c<cols&&r>=0&&r<rows&&!grid[index])grid[index]=el;
     else pending.push(el);
   }
   const diamonds=['1','2','3'].map(v=>items.find(el=>el.title==='賽爾號台服鑽石轉換工具 '+v+'.0'));
   const third=diamonds[2];
   const migrate=diamonds.every(Boolean)&&!cells[key(third)]&&
     (Object.keys(cells).length||order.length);
   for(const el of pending){
     if(migrate&&el===third)continue;
     grid[grid.findIndex(cell=>!cell)]=el;
   }
   if(migrate){
     const second=grid.indexOf(diamonds[1]);
     let gap=grid.findIndex((cell,i)=>i>second&&!cell);
     if(gap<0){
       gap=second-1;
       while(grid[gap])gap--;
     }
     grid.splice(gap,1);
     grid.splice(grid.indexOf(diamonds[1])+1,0,third);
     const updated={};
     grid.forEach((item,i)=>{updated[key(item)]=[Math.floor(i/rows),i%rows]});
     try{localStorage.setItem(storageKey()+'.cells',JSON.stringify(updated))}catch{}
   }
   items=grid;
   arrange(items);
 }
 window.addEventListener('resize',layout);
 desk.ondragstart=e=>e.preventDefault();
 desk.addEventListener('pointerdown',e=>{
   const el=e.target.closest('button,a');
   if(!el||e.button!==0||drag)return;
   drag={el,id:e.pointerId,x:e.clientX,y:e.clientY};
   el.setPointerCapture(e.pointerId);
 });
 desk.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const {el,x,y}=drag;
   if(!drag.preview&&Math.hypot(e.clientX-x,e.clientY-y)<6)return;
   const box=desk.getBoundingClientRect();
   if(e.clientY<box.top+24)desk.scrollTop-=16;
   if(e.clientY>box.bottom-24)desk.scrollTop+=16;
   const col=Math.max(0,Math.floor((e.clientX-box.left+desk.scrollLeft)/cellWidth));
   const row=Math.max(0,Math.min(rows-1,Math.floor((e.clientY-box.top+desk.scrollTop)/cellHeight)));
   const index=Math.min(cols-1,col)*rows+row;
   if(index===drag.index)return;
   drag.index=index;
   drag.preview=items.slice();
   const source=items.indexOf(el);
   if(items[index])drag.preview[source]=items[index];
   else delete drag.preview[source];
   drag.preview[index]=el;
   el.classList.add('moving');
   arrange(drag.preview);
 });
 function finish(e){
   if(!drag||drag.id!==e.pointerId)return;
   const {el,preview}=drag;
   drag=null;
   el.classList.remove('moving');
   if(!preview)return;
   if(e.type==='pointerup'){
     const cancel=event=>{event.preventDefault();event.stopImmediatePropagation()};
     desk.addEventListener('click',cancel,{capture:true,once:true});
     setTimeout(()=>desk.removeEventListener('click',cancel,true),0);
     items=preview;
     const cells={};
     items.forEach((item,i)=>{cells[key(item)]=[Math.floor(i/rows),i%rows]});
     try{localStorage.setItem(storageKey()+'.cells',JSON.stringify(cells))}catch{}
   }
   arrange(items);
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])desk.addEventListener(type,finish);
 const icons=new Map();
 $('#shortcuts').addEventListener('desktop-ready',()=>{
   for(const link of document.querySelectorAll('#shortcuts a')){
     const name=link.title;
     const icon=document.createElement('i');
     icon.className=[[/\.md$/i,'markdown'],[/圖片集/,'photo'],[/山羊|綿羊/,'tree'],[/Windows/,'apps'],[/流程圖/,'notes'],[/股票|科技股/,'chart'],[/影片/,'film'],[/鑽石/,'gem'],[/HTML/,'code'],[/Markdown/,'doc'],[/圖鑑/,'lens']].find(([re])=>re.test(name))?.[1]||
       ({'遊戲':'game','工具':'gear','山羊圖鑑':'info','Windows':'pc','流程圖':'folder'})[link.dataset.group]||'doc';
     icons.set(link.href,icon.className);
     const label=document.createElement('span');
     label.textContent=name.replace(/^erobook (V[0-9.]+ .+\.md)$/i,'$1').replace('賽爾號台服鑽石轉換工具','鑽石轉換').replace('常用 Windows 批次檔 (.bat) 腳本介紹','Windows 批次檔').replace('常用 Windows 軟體介紹','Windows 軟體').replace('專案架構與完整流程圖','架構流程圖 ').replace('3-6個月台美科技股整合報告','台美科技股報告 ');
     link.append(icon,label);
     menu.append(link.cloneNode(true));
   }
   layout();
 });
 document.addEventListener('click',e=>{
   menu.hidden=e.target.closest('#start')?!menu.hidden:true;
   const action=e.target.closest('[data-action]')?.dataset.action;
   if(action)actions[action]();
 });
 let versions=new Map(window.goatWallpapers||[]),photos=[...versions.keys()];
 const gallery=$('#gallery'), interval=$('#interval'), shuffle=$('#shuffle');
 const original='waves.svg';
 let fixed=null,current=null,timer;
 try{
   current=localStorage.getItem('goat.wall.last');
   fixed=localStorage.getItem('goat.wall.fixed');
   interval.value=localStorage.getItem('goat.wall.minutes')||'5';
 }catch{}
 if(!interval.value)interval.value='5';
 if(!photos.includes(fixed)&&fixed!==original)fixed=null;
 const source=file=>file===original?'./waves.svg':'./wallpapers/'+encodeURIComponent(file)+'?v='+versions.get(file);
 function displayWall(keep=false){
   const choices=photos.filter(file=>file!==current);
   current=fixed||(keep&&photos.includes(current)&&current)||choices[Math.floor(Math.random()*choices.length)]||photos[0]||original;
   try{localStorage.setItem('goat.wall.last',current)}catch{}
   document.body.style.setProperty('--wallpaper','url("'+source(current)+'")');
   document.body.classList.toggle('photo',current!==original);
   for(const button of gallery.children)button.setAttribute('aria-pressed',button.value===current);
   shuffle.setAttribute('aria-pressed',!fixed);
   $('#wallStatus').textContent=(fixed?'固定':'輪播')+' · '+(current===original?'原始桌布':current)+' ｜ 點選縮圖可固定背景';
 }
 function schedule(){
   clearInterval(timer);
   if(!fixed)timer=setInterval(displayWall,Number(interval.value)*60000);
 }
 function chooseWall(file){
   fixed=file;
   try{
     if(file)localStorage.setItem('goat.wall.fixed',file);
     else localStorage.removeItem('goat.wall.fixed');
     localStorage.setItem('goat.wall.minutes',interval.value);
   }catch{}
   displayWall();
   schedule();
 }
 function renderGallery(){
 gallery.replaceChildren();
 for(const file of [...photos,original]){
   const button=document.createElement('button'),image=new Image();
   button.value=file;
   image.alt=button.title=file===original?'原始桌布':file;
   image.loading='lazy';
   image.src=source(file);
   button.append(image);
   button.onclick=()=>chooseWall(file);
   gallery.append(button);
 }
 }
 renderGallery();
 if(location.protocol==='file:'){
   let loading=false;
   setInterval(()=>{
     if(loading||document.hidden)return;
     loading=true;
     const script=document.createElement('script');
     script.src='./wallpapers.js?t='+Date.now();
     script.onload=script.onerror=()=>{
       script.remove();
       loading=false;
       const next=window.goatWallpapers;
       if(!next||JSON.stringify(next)===JSON.stringify([...versions]))return;
       versions=new Map(next);
       photos=[...versions.keys()];
       renderGallery();
       if(fixed&&fixed!==original&&!versions.has(fixed))chooseWall(null);
       else displayWall(true);
     };
     document.head.append(script);
   },4000);
 }
 shuffle.onclick=()=>chooseWall(null);
 interval.onchange=()=>chooseWall(null);
 displayWall();
 schedule();
 function size(value){
   if(!['28','34','40'].includes(value))value='40';
   desk.style.setProperty('--icon-size',value+'px');
   document.querySelectorAll('#desktopSizes button').forEach(b=>b.setAttribute('aria-pressed',b.value===value));
 }
 let initialSize;
 try{initialSize=localStorage.getItem('goat.desktop.size')}catch{}
 size(initialSize);
 $('#desktopSizes').onclick=e=>{
   if(!e.target.matches('button'))return;
   size(e.target.value);
   try{localStorage.setItem('goat.desktop.size',e.target.value)}catch{}
 };
 for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const {left,right,top,bottom}=dialog.getBoundingClientRect();
   if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)dialog.close();
 });
 task.onclick=()=>show(win.hidden);
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape')menu.hidden=true;
   if(e.ctrlKey&&e.key==='f'&&!$('dialog[open]')){e.preventDefault();actions.find()}
 });
 title.ondblclick=e=>{if(!e.target.closest('button'))maximize()};
 title.onpointerdown=e=>{
   if(e.target.closest('button')||win.classList.contains('full')||innerWidth<=850)return;
   const x=e.clientX-win.offsetLeft,y=e.clientY-win.offsetTop;
   title.setPointerCapture(e.pointerId);
   title.onpointermove=p=>{
     win.style.left=Math.max(0,Math.min(innerWidth-win.offsetWidth,p.clientX-x))+'px';
     win.style.top=Math.max(0,Math.min(innerHeight-win.offsetHeight-$('#taskbar').offsetHeight,p.clientY-y))+'px';
   };
 };
 title.onlostpointercapture=()=>title.onpointermove=null;
 window.addEventListener('resize',()=>{win.style.left=win.style.top=''});
 $('#pages').addEventListener('directory-render',e=>{
   $('#locationText').textContent='/ '+e.detail;
   $('article').scrollTop=0;
   for(const b of document.querySelectorAll('.filters button:not(:has(i))'))b.insertAdjacentHTML('afterbegin','<i class="folder"></i>');
   for(const t of document.querySelectorAll('.page-title')){
     const icon=({'遊戲':'game','工具':'gear','山羊圖鑑':'info','Windows':'pc'})[t.previousElementSibling.textContent]||'doc';
     const i=document.createElement('i');
     i.className=icons.get(t.parentElement.href)||icon;
     t.parentElement.title=t.textContent;
     t.prepend(i);
   }
 });
 const pad=n=>String(n).padStart(2,'0');
 function tick(){
   const now=new Date(), h=now.getHours();
   const clock=(h<12?'上午 ':'下午 ')+(h%12||12)+':'+pad(now.getMinutes())+':'+pad(now.getSeconds());
   $('time').textContent=clock+'\n'+now.getFullYear()+'/'+(now.getMonth()+1)+'/'+now.getDate();
 }
 tick();setInterval(tick,1000);
})();
