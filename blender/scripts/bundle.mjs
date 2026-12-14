import { build } from 'esbuild';
import fs from 'node:fs';
import { createVilla } from '../../src/villa/model.js';
// Reuse the source's navigation solids at build time. Do not regenerate the WebGL house in the browser.
const ctx=new Proxy({},{get:(o,k)=>String(k).includes('Gradient')?()=>({addColorStop(){}}):()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {nav}=createVilla({liveMirror:false});
delete globalThis.document;
const base='blender/.work/'+(process.env.EXPORT_DIR||'.')+'/';
const manifest=JSON.parse(fs.readFileSync(base+'manifest.json'));
function relocate(x0,x1,z0,z1,bottom,dx,dz) {
  const box=nav.blocks.find(b=>Math.abs(b.x0-x0)<.001 && Math.abs(b.x1-x1)<.001 && Math.abs(b.z0-z0)<.001 && Math.abs(b.z1-z1)<.001 && Math.abs(b.bottom-bottom)<.001);
  if(!box)throw Error('missing collider '+x0);
  box.x0+=dx;box.x1+=dx;box.z0+=dz;box.z1+=dz;
}
relocate(.69,4.68,1.97,2.78,-2.84,.22,.54);
relocate(8.56,10.21,4.46,5.11,-5.62,-.24,-.68);
relocate(8.97,9.82,5.38,5.77,-5.62,-.24,-.68);
relocate(3.88,4.58,6.2,6.96,-5.62,-1.1,-.09);
nav.block(1.485,1.955,5.975,6.465,-5.62,-5.09);
nav.block(5.476,5.808,4.435,4.865,-5.62,-5.14);
nav.block(1.056,1.976,4.555,5.785,3.12,3.56);
nav.block(4.08,4.36,3.455,3.669,-2.84,-.216);
nav.block(8.55,10.5,2.66,2.90,-5.62,-.22);
manifest.nav=nav;
manifest.mesh=fs.readFileSync(base+'model.gz','base64');
manifest.light='data:image/png;base64,'+fs.readFileSync(base+'filtered.png','base64');
fs.writeFileSync('blender/walk/data.js','window.houseData='+JSON.stringify(manifest)+';');
await build({entryPoints:['blender/walk/viewer.js'],bundle:true,minify:true,target:'es2020',legalComments:'eof',outfile:'blender/walk/app.js'});
