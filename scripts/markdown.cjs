const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname,'../site'));
const marker = '<!doctype html><!-- goat markdown reader -->';
const files = [];
function scan(dir) {
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    const full = path.join(dir,item.name);
    if(item.isDirectory()) scan(full);
    else if(item.isFile()) files.push(path.relative(root,full).split(path.sep).join('/'));
  }
}
scan(root);
const pages = files.filter(f=>/\.html?$/i.test(f) && !/\.md\.reader\.html$/i.test(f) && f!=='500.html');
const docs = files.filter(f=>/\.md$/i.test(f));
const esc = text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
for(const file of docs){
  const dest = path.join(root,file+'.reader.html');
  if(fs.existsSync(dest)&&!fs.readFileSync(dest,'utf8').startsWith(marker))
    throw Error('Reserved reader path: '+dest);
  const prefix = '../'.repeat(file.split('/').length-1)||'./';
  const title = esc(path.basename(file));
  const source = esc(fs.readFileSync(path.join(root,file),'utf8'));
  const output = `${marker}
<html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="icon" href="${prefix}markdown.svg">
<link rel="stylesheet" href="${prefix}reader.css"><style data-studio></style>
</head><body>
<nav><a href="${prefix}home.html">← 回到桌面</a><span>${title}</span><a download href="${encodeURIComponent(path.basename(file))}">下載原檔</a></nav>
<main></main><template id="source">${source}</template>
<script src="${prefix}editor/marked.min.js"></script>
<script src="${prefix}reader.js"></script>
<script src="${prefix}site-nav.js" data-goat-site-nav defer></script>
</body></html>`;
  fs.writeFileSync(dest,output);
  pages.push(file+'.reader.html');
}
for(const file of files.filter(f=>/\.md\.reader\.html$/i.test(f)&&!pages.includes(f))){
  const full=path.join(root,file);
  if(fs.readFileSync(full,'utf8').startsWith(marker))fs.unlinkSync(full);
}
fs.writeFileSync(path.join(root,'local-pages.js'),'window.goatLocalPages='+JSON.stringify(pages)+';\n');
console.log('Markdown readers:',docs.length);
