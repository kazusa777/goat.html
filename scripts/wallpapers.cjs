const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const build=process.argv[2]==='--build';
const site=build?path.resolve(process.argv[3]):path.resolve(__dirname,'../site');
const target=path.join(site,'wallpapers');
const source=build?target:path.resolve(__dirname,'../../鎖定');
const manifest=path.join(site,'wallpapers.js');
const prefix='window.goatWallpapers=';
const files=dir=>fs.readdirSync(dir,{withFileTypes:true})
  .filter(f=>f.isFile()&&/\.(jpe?g|png|webp|gif)$/i.test(f.name)).map(f=>f.name).sort();
const hash=data=>createHash('sha256').update(data).digest('hex');
let previous;
function sync(){
  const names=files(source);
  const state=JSON.stringify(names.map(name=>{
    const stat=fs.statSync(path.join(source,name));
    return [name,stat.size,stat.mtimeMs];
  }));
  if(state===previous)return;
  fs.mkdirSync(target,{recursive:true});
  const old=fs.existsSync(manifest)?fs.readFileSync(manifest,'utf8'):'';
  const managed=old.startsWith(prefix)?new Map(JSON.parse(old.slice(prefix.length))):new Map();
  const entries=names.map(name=>{
    const data=fs.readFileSync(path.join(source,name));
    const digest=hash(data);
    const dest=path.join(target,name);
    if(!build&&(!fs.existsSync(dest)||hash(fs.readFileSync(dest))!==digest)){
      fs.writeFileSync(dest,data,{flag:'w'});
    }
    return [name,digest];
  });
  if(!build){
    const keep=new Set(names.map(n=>n.toLowerCase()));
    for(const name of files(target)){
      const file=path.join(target,name);
      if(!keep.has(name.toLowerCase())&&managed.get(name)===hash(fs.readFileSync(file)))fs.unlinkSync(file);
    }
  }
  const js=prefix+JSON.stringify(entries)+'\n';
  if(js!==old)fs.writeFileSync(manifest,js);
  previous=state;
  console.log('Wallpapers:',entries.length);
}
sync();
if(!build&&process.argv.includes('--watch')){
  setInterval(()=>{try{sync()}catch(err){console.error(err.message)}},2000);
}
