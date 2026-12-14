import * as THREE from 'three';
import { WIDTH, DEPTH } from './structure.js';

// All floor surfaces share the building coordinates for a small static AO atlas.
// Baking it once avoids an extra full-scene render pass on each walking frame.
export function shadeFloor(level, walkMap) {
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d'), sx=c.width/WIDTH,sz=c.height/DEPTH;
  ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
  const occluders=walkMap.blocks.filter(b=>b.bottom<level.base+.38 && b.top>level.base+.10
    && b.x1>=0 && b.x0<=WIDTH && b.z1>=0 && b.z0<=DEPTH);
  for(const [blur,alpha,pad] of [[11,.24,.081],[3,.18,.024]]) {
    ctx.save();ctx.filter='blur('+blur+'px)';ctx.fillStyle='rgba(0,0,0,'+alpha+')';ctx.beginPath();
    for(const b of occluders)ctx.rect((b.x0-pad)*sx,(b.z0-pad)*sz,(b.x1-b.x0+pad*2)*sx,(b.z1-b.z0+pad*2)*sz);
    ctx.fill();ctx.restore();
  }
  const atlas=new THREE.CanvasTexture(c);atlas.channel=1;
  const materials=new Map();
  for(const part of level.core.children) {
    if(!part.isMesh || !['PlaneGeometry','ShapeGeometry'].includes(part.geometry.type))continue;
    if(!materials.has(part.material)){
      const mat=part.material.clone();mat.aoMap=atlas;mat.aoMapIntensity=1.15;materials.set(part.material,mat);
    }
    part.material=materials.get(part.material);
    const a=part.geometry.getAttribute('position'),uv=[];
    for(let i=0;i<a.count;i++)uv.push((a.getX(i)+part.position.x)/WIDTH,1-(a.getZ(i)+part.position.z)/DEPTH);
    part.geometry.setAttribute('uv1',new THREE.Float32BufferAttribute(uv,2));
  }
}

export function daylightEnvironment() {
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,256);
  for(const [t,col] of [[0,'#dce8f2'],[.33,'#fff7e7'],[.53,'#c0c5b8'],[.71,'#a49d8c'],[1,'#b3a185']])sky.addColorStop(t,col);
  c.fillStyle=sky;c.fillRect(0,0,512,256);
  for(const [x,w] of [[22,86],[231,57],[341,111]]){
    c.fillStyle='#fcfbef';c.fillRect(x,56,w,63);
    c.fillStyle='#999e96';c.fillRect(x+w*.55,56,1.8,63);
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.mapping=THREE.EquirectangularReflectionMapping;
  return tex;
}
