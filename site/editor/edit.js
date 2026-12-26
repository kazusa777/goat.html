(()=>{
const $=id=>document.getElementById(id),md=document.body.dataset.type==='Markdown';
const frame=document.querySelector('iframe'),input=$('file'),msg=t=>$('msg').textContent=t;
const editor=CodeMirror($('source'),{mode:md?'markdown':'htmlmixed',lineNumbers:true,lineWrapping:true,tabSize:2});
const converter=new TurndownService({headingStyle:'atx',codeBlockStyle:'fenced',bulletListMarker:'-'});
converter.use(turndownPluginGfm.gfm);
const exampleStyle='<style>body{font:16px/1.8 system-ui;color:#35423b;padding:5%;max-width:760px;margin:auto;overflow-wrap:anywhere}h1{font-size:1.65em;border-left:5px solid #708664;padding-left:14px;color:#53694a}blockquote,pre{padding:14px 20px;background:#f3f6f1;margin:1em 0;border-radius:8px}pre{overflow:auto}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px}</style>';
const markdownStyle=`<style>
body{margin:0;padding:24px;color:#1f2328;background:#fff;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft JhengHei",sans-serif;overflow-wrap:anywhere}
body>:first-child{margin-top:0}
h1,h2,h3,h4,h5,h6{margin:24px 0 16px;font-weight:600;line-height:1.25}
h1,h2{border-bottom:1px solid #d8dee4;padding-bottom:.3em}
h1{font-size:1.6em}h2{font-size:1.2em}h3{font-size:1em}
p,ul,ol,table,pre,blockquote{margin:0 0 16px}
ul,ol{padding-left:2em}li+li{margin-top:.25em}li>ul,li>ol{margin-bottom:0}
a{color:#0969da;text-decoration:none}a:hover{text-decoration:underline}
code{padding:.2em .4em;background:#afb8c133;border-radius:6px;font:85% Consolas,monospace}
pre{background:#f6f8fa;border-radius:6px;padding:16px;overflow:auto}
pre code{background:none;padding:0;line-height:1.5}
blockquote{border-left:4px solid #d0d7de;color:#59636e;padding:0 1em}
table{border-collapse:collapse;max-width:100%;display:block;overflow:auto}
th,td{border:1px solid #d0d7de;padding:6px 13px}
th{font-weight:600}tbody tr:nth-child(even){background:#f6f8fa}
img{max-width:100%}hr{border:0;border-top:3px solid #d0d7de}
@media(max-width:480px){body{padding:16px}th,td{padding:5px 8px}}
</style>`;
const guard='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src https: data: blob:; base-uri \'none\'; form-action \'none\'">';
let writing=false,timer,dirty=false,filename=md?'文件.md':'網頁.html',version=0;
function preview(){
 const text=editor.getValue(),id=++version;
 const scroll=frame.contentWindow?.scrollY||0;
 const html=md?markdownStyle+marked.parse(text,{gfm:true}):text;
 const body=text.match(/<body\b[^>]*>/i);
 const prefix=body?text.slice(0,body.index+body[0].length):'';
 const suffix=body?text.match(/<\/body\s*>[\s\S]*$/i)?.[0]||'':'';
 frame.onload=()=>{
  if(id!==version)return;
  const doc=frame.contentDocument;
  if(!doc?.body)return;
  doc.designMode='on';
  doc.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()});
  doc.addEventListener('dragover',drag);
  doc.addEventListener('drop',drop);
  doc.addEventListener('input',e=>{
   if(e.isComposing||id!==version)return;
   let result;
   if(md)result=converter.turndown(doc.body.innerHTML);
   else if(body)result=prefix+doc.body.innerHTML+suffix;
   else if(/<html\b|<head\b/i.test(text)){
    const root=doc.documentElement.cloneNode(true);
    root.querySelector('meta[http-equiv="Content-Security-Policy"]')?.remove();
    result=(doc.doctype?'<!doctype html>\n':'')+root.outerHTML;
   }else result=doc.head.innerHTML.replace(/<meta[^>]+Content-Security-Policy[^>]*>/i,'')+doc.body.innerHTML;
   writing=true;
   const pos=editor.getScrollInfo();
   editor.replaceRange(result,{line:0,ch:0},{line:editor.lineCount(),ch:0},'preview');
   editor.scrollTo(pos.left,pos.top);
   writing=false;
  });
  frame.contentWindow.scrollTo(0,scroll);
 };
 // Place the preview policy inside the original head so its attributes survive.
 const head=html.match(/^\s*(?:<!doctype html>\s*)?(?:<html\b[^>]*>\s*)?<head\b[^>]*>/i);
 frame.srcdoc=!md && head && !/<body\b/i.test(head[0])
   ? head[0]+guard+html.slice(head[0].length)
   : '<!doctype html>'+guard+html.replace(/^\s*<!doctype html>/i,'');
}
editor.on('change',()=>{
 dirty=true;
 $('count').textContent=editor.lineCount()+' 行';
 if(!writing){clearTimeout(timer);timer=setTimeout(preview,100)}
});
function load(text){
 editor.setValue(text);editor.clearHistory();dirty=false;
 clearTimeout(timer);preview();
}
function replaceOK(){return !dirty||confirm('尚有變更，確定取代目前內容？')}
input.accept=md?'.md,.markdown,.txt':'.html,.htm';
async function read(f){
 if(!f)return;
 if(!input.accept.split(',').some(ext=>f.name.toLowerCase().endsWith(ext)))return msg('請選擇 '+input.accept);
 if(!replaceOK())return;
 try{load(await f.text());filename=f.name;msg(filename)}catch{msg('讀取失敗')}
}
function drag(e){if(e.dataTransfer.types.includes('Files')){e.preventDefault();document.body.classList.add('drag')}}
function drop(e){e.preventDefault();document.body.classList.remove('drag');read(e.dataTransfer.files[0])}
window.ondragover=drag;window.ondrop=drop;
window.ondragleave=e=>{if(!e.relatedTarget)document.body.classList.remove('drag')};
$('openFile').onclick=()=>input.click();
input.onchange=()=>{read(input.files[0]);input.value=''};
$('save').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([editor.getValue()],{type:'text/plain;charset=utf-8'}));
 a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);dirty=false;msg('已送出下載 · '+filename)
};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(editor.getValue());msg('已複製')}catch{msg('請選取原始碼後按 Ctrl+C')}};
$('clearAll').onclick=()=>{if(replaceOK()){load('');editor.focus()}};
$('mobile').onclick=()=>{frame.style.maxWidth=$('mobile').classList.toggle('active')?'375px':''};
load(md?'# Markdown 編輯器\n\n拖入 **Markdown** 檔案，或直接在左右兩側編輯。\n\n## 開始撰寫\n\n- 編輯原始碼\n- 即時預覽\n\n> 完成後點選「下載 Markdown」。':'<!doctype html>\n<html lang="zh-Hant">\n<head>\n<meta charset="UTF-8">\n'+exampleStyle+'\n</head>\n<body>\n<h1>HTML 編輯器</h1>\n<p>拖入 HTML 檔案，或直接在左右兩側編輯。</p>\n<blockquote>完成後點選「下載 HTML」。</blockquote>\n</body>\n</html>');
})();
