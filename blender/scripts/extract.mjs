// Run at the project root. Compile an in-memory variant before the WebGL draw-call batching step.
import { build } from 'esbuild';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const out='blender/.work';
fs.mkdirSync(out,{recursive:true});
await build({entryPoints:['src/villa/model.js'],bundle:true,platform:'node',format:'esm',external:['three','three/*'],outfile:out+'/model.mjs',
 plugins:[{name:'editable',setup(b){
 b.onLoad({filter:/src\/villa\/model\.js$/},({path})=>({contents:fs.readFileSync(path,'utf8')
 .replace('buildStructure(levels,m);','globalThis.palette=m; buildStructure(levels,m);')
 .replace('batchParts(parent);','').replace('shadeFloor(L,nav);','')}));
 b.onLoad({filter:/model-parts\.js$/},({path})=>({contents:fs.readFileSync(path,'utf8')
 .replace('return mesh(parent, geometry, material, x, y, z);','const ob=mesh(parent,geometry,material,x,y,z);ob.userData.box=[w,h,d,radius];return ob;')}));
 }}]});
const ctx=new Proxy({},{get:(o,k)=>String(k).includes('Gradient')?()=>({addColorStop(){}}):()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {createVilla}=await import(pathToFileURL(out+'/model.mjs'));
const {root}=createVilla({liveMirror:false});root.updateMatrixWorld(true);
const names=new Map(),palette={},objects=[],crowns=[];
for(const [key,m] of Object.entries(globalThis.palette)){
 for(const [i,t] of [m].flat().entries()){
 const k=Array.isArray(m)?key+i:key; names.set(t,k);palette[k]=t.color.getHexString();
 }}
function walk(node,path){
 if(!node.isMesh){for(const c of node.children)walk(c,node===root?[]:path.concat(node.name));return}
 const k=names.get(node.material),g=node.geometry;
 if(!k)throw new Error('unmapped material');
 if(k==='shadow'||path.includes('庭院剖面地基'))return;
 const matrix=node.matrixWorld.toArray();
 if(k.startsWith('crown')){if(g.type!=='PlaneGeometry')crowns.push({path,matrix});return;}
 const data={path,k,matrix,box:node.userData.box,kind:g.type};
 if(!data.box){
 const {position}=g.attributes,lookup=new Map(),ix=[],v=[],f=[];
 for(let j=0;j<position.count;j++){
 const p=[position.getX(j),position.getY(j),position.getZ(j)].map(x=>Math.round(x*1e6)*1e-6);
 if(!lookup.has(p.join())){lookup.set(p.join(),v.length);v.push(p)}
 ix.push(lookup.get(p.join()));
 }
 const ids=g.index?Array.from(g.index.array,i=>ix[i]):ix;
 for(let i=0;i<ids.length;i+=3){const tri=ids.slice(i,i+3);if(new Set(tri).size===3)f.push(tri)}
 Object.assign(data,{v,f});
 }
 objects.push(data);
}
walk(root,[]);
fs.writeFileSync(out+'/model.json',JSON.stringify({palette,objects,crowns},(_,x)=>typeof x==='number'?+x.toFixed(6):x));
console.log(objects.length,'meshes',crowns.length,'canopies');
