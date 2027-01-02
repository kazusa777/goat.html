(()=>{
 const source=document.querySelector('#source').content.textContent;
 const fragment=document.createElement('template');
 fragment.innerHTML=marked.parse(source,{gfm:true});
 const allowed=new Set('a p br hr h1 h2 h3 h4 h5 h6 ul ol li input pre code blockquote table thead tbody tr th td img strong em del s b i kbd details summary sup sub div span'.split(' '));
 const current=decodeURIComponent(location.pathname.split('/').pop());
 const prefix=current.match(/^erobook V[\d.]+ /)?.[0];
 function resolve(raw,image){
   if(!raw)return;
   if(raw.startsWith('#'))return raw;
   if(prefix && /^(README|使用指南)\.html$/i.test(decodeURI(raw)))raw=prefix+raw;
   const url=new URL(raw,location.href);
   if(!['http:','https:',...(image?[]:['mailto:'])].includes(url.protocol)
     && !(location.protocol==='file:'&&url.protocol==='file:'&&!url.host&&!/^(?:[a-z]+:|[\\/])/i.test(raw)))return;
   if(!image&&!/^(?:[a-z]+:|\/\/)/i.test(raw)&&/\.md$/i.test(url.pathname))url.pathname+='.reader.html';
   return url.href;
 }
 const ids=new Set();
 for(const node of fragment.content.querySelectorAll('*')){
   const tag=node.localName;
   if(!allowed.has(tag)||node.namespaceURI!=='http://www.w3.org/1999/xhtml'){node.remove();continue}
   const attrs=Object.fromEntries([...node.attributes].map(a=>[a.name,a.value]));
   for(const attr of [...node.attributes])node.removeAttribute(attr.name);
   if(tag==='input'){node.type='checkbox';node.disabled=true;node.checked='checked' in attrs}
   if(tag==='a'||tag==='img'){
     const prop=tag==='a'?'href':'src';
     try{const url=resolve(attrs[prop],tag==='img');if(url)node[prop]=url}catch{}
     if(tag==='img'){node.alt=attrs.alt||'';node.loading='lazy'}
     if(attrs.title)node.title=attrs.title;
   }
   if(/^h[1-6]$/.test(tag)){
     const base=node.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s+/g,'-');
     let id=base,n=1;
     while(ids.has(id))id=base+'-'+n++;
     ids.add(id);node.id=id;
   }
 }
 document.querySelector('main').append(fragment.content);
})();
