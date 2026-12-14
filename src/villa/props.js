import * as THREE from 'three';
import { mesh, box, group, cushion, rod, turned, leafGeometry } from '../model-parts.js';
import { linenTexture, oakGrain, printTexture, seededRandom, shadowTexture } from '../surfaces.js';

export { mesh, box, group, cushion, rod, turned };
const std = (color, options={}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...options });
const lit = color => new THREE.MeshBasicMaterial({ color, toneMapped: false });

function floorTexture(wood) {
  const random = seededRandom(wood ? 490 : 675);
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  if (wood) {
    const colors = ['#f2e0c2','#e9d8bd','#ecdbbf','#f2e2c9','#e4d2b5'];
    c.fillStyle = '#c6b497'; c.fillRect(0,0,size,size);
    for (let i=0; i<10; i++) {
      const z = i * size / 10;
      const offset = Math.floor(random()*240);
      for (let x=-offset; x<size; x+=256) {
        c.fillStyle = colors[Math.floor(random()*colors.length)];
        c.fillRect(x+.6,z+.5,255,size/10-.8);
        for (let j=0; j<11; j++) {
          const y = z + 1 + random()*48;
          c.strokeStyle = 'rgba(142,106,73,.12)'; c.lineWidth=.65; c.beginPath();
          c.moveTo(x,y); c.bezierCurveTo(x+62,y-2,x+137,y+4,x+252,y+.7); c.stroke();
        }
      }
    }
  } else {
    c.fillStyle='#c9c7bf'; c.fillRect(0,0,size,size);
    for (let x=0;x<2;x++) for(let z=0;z<2;z++) {
      const k=238+Math.floor(random()*5);
      c.fillStyle='rgb('+k+','+(k-2)+','+(k-6)+')'; c.fillRect(256*x+.6,256*z+.6,254.9,254.9);
    }
    for (let i=0;i<9000;i++) {
      c.fillStyle = i%2?'rgba(140,134,123,.048)':'rgba(255,255,249,.14)';
      c.fillRect(random()*size,random()*size,1.2,1.2);
    }
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4;
  return t;
}

function printLandscape(seed) {
  const rand=seededRandom(97+seed*31),c=document.createElement('canvas');c.width=120;c.height=102;
  const ctx=c.getContext('2d'), h=35+rand()*28;
  ctx.fillStyle=['#b2bec0','#c2cbc6','#d0bfa6'][seed%3];ctx.fillRect(0,0,120,102);
  for(const [layer,color] of ['#899a97','#858a75','#706c58','#a08b67'].entries()){
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,102);
    for(let i=0;i<=14;i++){const t=i/14;ctx.lineTo(t*120,h+layer*7+8*Math.sin(t*(3.2+seed*.5)+layer+seed*.6)+rand()*4);}
    ctx.lineTo(120,102);ctx.fill();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function zebraFabric() {
  const c=document.createElement('canvas');c.width=256;c.height=128;
  const ctx=c.getContext('2d');ctx.fillStyle='#ece6d8';ctx.fillRect(0,0,256,128);ctx.fillStyle='#312f2b';
  for(let i=-2;i<13;i++){
    const x=i*23;
    ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+28,45,x-22,72,x+15,128);
    ctx.lineTo(x+24,128);ctx.bezierCurveTo(x-3,85,x+39,34,x+7,0);ctx.fill();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

function foliageCard(seed) {
  const rand=seededRandom(seed),canvas=document.createElement('canvas');
  canvas.width=canvas.height=160;const c=canvas.getContext('2d');
  for(let i=0;i<2100;i++){
    const a=rand()*Math.PI*2, r=Math.sqrt(rand())*(.88+.085*Math.sin(5*a)+.052*Math.cos(9*a));
    const x=80+74*r*Math.cos(a),y=82+71*r*Math.sin(a);
    const sun=(1-r*.5)*.25+(1-y/160)*.48+rand()*.38;
    const red=Math.round(51+78*sun),green=Math.round(71+87*sun),blue=Math.round(42+47*sun);
    c.fillStyle='rgb('+red+','+green+','+blue+')';
    c.beginPath();c.ellipse(x,y,1.2+rand()*2.4,2.0+rand()*2.5,a+rand()*1.7,0,Math.PI*2);c.fill();
  }
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return std('#f4f5df',{map:t,alphaTest:.43,side:THREE.DoubleSide,roughness:1});
}

export function villaMaterials() {
  const grain=oakGrain(), fabric=linenTexture(), tile=floorTexture(false), boards=floorTexture(true);
  return {
    plaster:std('#e9e5da'), exterior:std('#d5d0bf'), cut:std('#8f8e81'),
    tile:std('#e0dcd1',{map:tile}), terrace:std('#e9e7df',{map:tile}), bathTile:std('#d7c8b6',{map:tile}),
    plank:std('#e5d0ab',{map:boards}), pavement:std('#b8beb1',{map:tile}), grass:std('#899677'),
    white:std('#eeeae2'), lacquer:std('#e9e7de',{roughness:.54}), quartz:std('#f3f1e9',{roughness:.40}),
    oak:std('#d7b788',{map:grain}), honey:std('#d69f60',{map:grain}), deck:std('#d29a68',{map:grain}),
    walnut:std('#755c42',{map:grain}), darkOak:std('#513e30',{map:grain}), line:std('#b6aea0'),
    coal:std('#303431'), frame:std('#373c38',{roughness:.5,metalness:.2}), black:std('#202523',{roughness:.44}),
    roof:std('#626760'), roofRib:std('#797d73'), metal:std('#a6aeaa',{metalness:.58,roughness:.36}),
    brass:std('#b99560',{metalness:.36,roughness:.43}), porcelain:std('#f6f4eb',{roughness:.29}),
    neighbor:std('#c0c3b3'),windowDark:std('#808d88'),soilCut:std('#b8ab94'),
    wetStone:std('#c6c5be'),bathStone:std('#cbbba7'),shade:std('#efe3c7',{side:THREE.DoubleSide,emissive:'#c3914c',emissiveIntensity:.18}),
    sheer:std('#faf7e9',{transparent:true,opacity:.68,side:THREE.DoubleSide,depthWrite:false}),
    glass:std('#acd5d3',{transparent:true,opacity:.17,side:THREE.DoubleSide,depthWrite:false,roughness:.2}),
    railGlass:std('#b1d9d6',{transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false,roughness:.18}),
    frosted:std('#c2cbc0',{transparent:true,opacity:.67,side:THREE.DoubleSide,depthWrite:false}),
    glassEdge:std('#94b5ae'), mirror:std('#bdc8be',{metalness:.20,roughness:.25}),
    ivory:std('#e6ddcc',{map:fabric}), stoneFabric:std('#b9b6aa',{map:fabric}), duvet:std('#ebe4d2',{map:fabric}),
    sage:std('#acb19b',{map:fabric}), stripe:std('#f6f0e4',{map:zebraFabric()}),
    rug:std('#d5c9b7',{map:fabric}), linen:std('#f4eee0',{map:fabric}),
    canopy:std('#c5ac83',{side:THREE.DoubleSide}), canopyAlt:std('#d2ba91',{side:THREE.DoubleSide}),
    pot:std('#baa58e'), earth:std('#625442'), stem:std('#697956'),
    leaves:['#526b4a','#688051','#819660','#9eac76'].map(c=>std(c,{side:THREE.DoubleSide})),
    crown:[foliageCard(51),foliageCard(87)],
    bark:std('#806b52'),
    bloom:std('#f0cc69'), porcelainFlower:std('#f5ecdb'), yellow:std('#e1b24c'), water:std('#a9c8c4',{roughness:.3}),
    ember:lit('#ffdfa6'), whiteLight:lit('#fff0d2'), screen:std('#272d2e',{roughness:.47}), paper:std('#e9e5d7'),
    spines:['#7c8973','#b29575','#774f40','#777c7c','#d2bf9e'].map(c=>std(c)),
    landscapes:Array.from({length:6},(_,i)=>std('#fff',{map:printLandscape(i)})),
    art:[std('#fff',{map:printTexture(true)}),std('#fff',{map:printTexture(false)})],
    shadow:new THREE.MeshBasicMaterial({map:shadowTexture(),transparent:true,opacity:.25,depthWrite:false,toneMapped:false})
  };
}

export function boundsBox(p,m,x0,x1,y0,y1,z0,z1,r=0) {
  return box(p,m,x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,r);
}

// Continuous world-aligned UVs keep floor tiles in register around stair openings.
export function floorPanel(p,m,x0,x1,z0,z1,y,repeat=1.65) {
  const g=new THREE.PlaneGeometry(x1-x0,z1-z0);
  g.rotateX(-Math.PI/2);
  const pos=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,(pos.getX(i)+(x0+x1)/2)/repeat,(pos.getZ(i)+(z0+z1)/2)/repeat);
  return mesh(p,g,m,(x0+x1)/2,y,(z0+z1)/2);
}

export function ellipsoid(p,m,x,y,z,w,h,d) {
  const o=mesh(p,new THREE.SphereGeometry(1,14,10),m,x,y,z);
  o.scale.set(w/2,h/2,d/2); return o;
}

export function disc(p,m,x,y,z,r,h,rTop=r,segments=28) {
  return mesh(p,new THREE.CylinderGeometry(rTop,r,h,segments),m,x,y,z);
}

export function arcPipe(p,m,points,r=.018) {
  const path=new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a)));
  return mesh(p,new THREE.TubeGeometry(path,Math.max(points.length*4,12),r,7,false),m);
}

export function contact(p,m,x,z,w,d,y=.008) {
  const o=mesh(p,new THREE.PlaneGeometry(w,d),m.shadow,x,y,z);
  o.rotation.x=-Math.PI/2;o.castShadow=false;o.receiveShadow=false;o.renderOrder=1;
}

export function plant(p,m,x,y,z,height=1,seed=1,withPot=true) {
  const g=group(p,'绿植',x,y,z);
  g.scale.setScalar(height);
  const base=withPot ? .30 : .03,rand=seededRandom(seed);
  if(withPot){
    turned(g,m.pot,[[0,0],[.13,0],[.16,.025],[.19,.29],[.19,.32],[.168,.32],[.161,.28]],0,0,0,22);
    disc(g,m.earth,0,.294,0,.17,.015);
  }
  const geo=leafGeometry();
  for(let i=0;i<13;i++){
    const a=i*2.39996+rand()*.30, h=.32+rand()*.46, spread=.06+rand()*.22;
    const dx=Math.sin(a)*spread,dz=Math.cos(a)*spread;
    rod(g,m.stem,[0,base-.016,0],[dx,base+h*.62,dz],.009,.004,6);
    const leaf=mesh(g,geo,m.leaves[i%4],dx,base+h*.59,dz);
    leaf.rotation.order='YXZ';leaf.rotation.set(.58+rand()*.83,a,0);leaf.scale.set(.42+rand()*.30,h*.77,.51);
  }
  return g;
}

export function bouquet(p,m,x,y,z,size=1) {
  const g=group(p,'花枝',x,y,z);g.scale.setScalar(size);
  turned(g,m.porcelain,[[0,0],[.08,0],[.102,.08],[.085,.19],[.043,.22],[.04,.26]],0,0,0,24);
  for(let i=0;i<9;i++) {
    const a=i*2.40,r=.07+.06*(i%3),h=.36+(i%4)*.048;
    const dx=Math.sin(a)*r,dz=Math.cos(a)*r;
    rod(g,m.stem,[0,.20,0],[dx,h,dz],.004,.003,5);
    for(let j=0;j<4;j++)ellipsoid(g,m.bloom,dx+.026*Math.cos(j*1.57),h+.008,dz+.026*Math.sin(j*1.57),.043,.028,.043);
  }
}

export function chair(p,m,x,z,angle=0,fabric=m.stoneFabric) {
  const g=group(p,'餐椅',x,0,z);g.rotation.y=angle;
  for(const sx of [-1,1])for(const sz of [-1,1])rod(g,m.walnut,[sx*.225,.01,sz*.218],[sx*.178,.43,sz*.177],.017,.022,8);
  box(g,m.oak,.46,.06,.44,0,.424,0,.022);
  cushion(g,fabric,.49,.09,.48,0,.47,0,.52);
  for(const sx of [-1,1])rod(g,m.walnut,[sx*.18,.415,-.17],[sx*.214,.73,-.205],.014,.014,8);
  cushion(g,fabric,.52,.28,.10,0,.707,-.205,.52).rotation.x=-.12;
  return g;
}

export function books(p,m,x,y,z,num,seed=1) {
  const rand=seededRandom(seed);
  let off=0;
  for(let i=0;i<num;i++){
    const thick=.032+rand()*.043,h=.22+rand()*.14;
    box(p,m.spines[i%m.spines.length],thick,h,.17+rand()*.035,x+off+thick/2,y+h/2,z,.004);
    off+=thick+.005;
  }
}

export function drawerFront(p,m,width,height,x,y,z,front=m.lacquer) {
  box(p,front,width,height,.034,x,y,z,.008);
  box(p,m.line,Math.min(width*.36,.20),.014,.022,x,y+height*.20,z+.029,.004);
}

export function faucet(p,m,x,y,z,angle=0,color=m.metal) {
  const g=group(p,'弯管龙头',x,y,z);g.rotation.y=angle;
  arcPipe(g,color,[[0,0,0],[0,.24,0],[0,.34,.045],[0,.32,.155],[0,.265,.176]],.015);
  disc(g,color,0,.018,0,.031,.035,undefined,14);
  rod(g,color,[.015,.06,0],[.078,.105,.003],.009,.008,8);
}

export function framedArt(p,m,x,y,z,w,h,variant=0,frame=m.walnut,prints=m.art) {
  box(p,frame,w+.04,h+.04,.044,x,y,z);
  box(p,m.paper,w,h,.02,x,y,z+.027);
  const o=mesh(p,new THREE.PlaneGeometry(w*.72,h*.68),prints[variant%prints.length],x,y,z+.041);
  o.castShadow=false;
}
