import { build } from 'esbuild';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import {pathToFileURL} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=process.cwd()+'/blender/',work=root+'.work/',route=JSON.parse(fs.readFileSync(root+'tour/route.json'));
const mode=process.argv[2]||'check',width=Number(process.env.WIDTH||(mode==='check'?216:1080));
await build({entryPoints:[root+'tour/film.js'],outfile:work+'film.js',bundle:true});
fs.writeFileSync(work+'film.html','<!doctype html><meta charset="utf-8"><script src="../walk/data.js"></script><script src="film.js"></script>');
const browser=await chromium.launch({args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist','--disable-background-timer-throttling']});
const dir=work+mode+'/';fs.mkdirSync(dir,{recursive:true});
try{
 const p=await browser.newPage();let errors=[];
 p.on('pageerror',e=>{console.error(e);errors.push(e)});p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}});
 await p.goto(pathToFileURL(work+'film.html').href);
 console.log(await p.evaluate(w=>window.startFilm(w),width));
 const frames=mode==='check'?route.cuts.flatMap(({start,end})=>[start,Math.round((start+end)/2),end-1]):Array.from({length:mode==='bench'?40:2880},(_,i)=>i);
 const t=Date.now();
 for(const [n,i] of frames.entries()){
   const name=dir+String(n).padStart(4,'0')+'.jpg';
   if(process.env.RESUME&&fs.existsSync(name))continue;
   const jpg=await p.evaluate(i=>window.frameFilm(i),i);
   if(errors.length)throw new Error('Render failed');
   fs.writeFileSync(name,Buffer.from(jpg,'base64'));
   if(n%120===0||n+1===frames.length)console.log(n+1,((Date.now()-t)/1000).toFixed(2)+'s');
 }
}finally{await browser.close()}
