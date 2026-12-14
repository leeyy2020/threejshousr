import * as THREE from 'three';
import { boundsBox, box, group, mesh, rod, floorPanel } from './props.js';
import { elevation } from './navigation.js';

export const WIDTH=10.6, DEPTH=11.1;
const UPPER_STAIR = [7.12,10.60,0,2.70];
const LIGHTWELL = [4.05,6.43,3.67,5.40];
const thickness=.16;

export function level(root,key,nav) {
  const base=elevation[key], node=group(root,key,0,base,0);
  const result={key,base,node,nav, core:group(node,'楼板及墙脚'), high:group(node,'内墙上部'), stuff:group(node,'室内陈设'), faces:{}, specials:group(node,'独立构件')};
  for(const face of ['rear','front','west','east']) result.faces[face]=group(node,face);
  result.block=(x0,x1,z0,z1,bottom,top)=>nav.block(x0,x1,z0,z1,base+bottom,base+top);
  return result;
}

function cutRects(rect,holes) {
  let pieces=[rect];
  for(const [a,b,c,d] of holes){
    const next=[];
    for(const [x0,x1,z0,z1] of pieces){
      const l=Math.max(a,x0),r=Math.min(b,x1),t=Math.max(c,z0),u=Math.min(d,z1);
      if(l>=r||t>=u){next.push([x0,x1,z0,z1]);continue;}
      if(x0<l)next.push([x0,l,z0,z1]);
      if(r<x1)next.push([r,x1,z0,z1]);
      if(z0<t)next.push([l,r,z0,t]);
      if(u<z1)next.push([l,r,u,z1]);
    }
    pieces=next;
  }
  return pieces;
}

function slab(L,m,r,material) {
  const [x0,x1,z0,z1]=r;
  boundsBox(L.core,m.cut,x0,x1,-.214,-.025,z0,z1);
  boundsBox(L.core,m.plaster,x0,x1,-.22,-.214,z0,z1);
  boundsBox(L.core,m.plaster,x0,x1,-.033,-.002,z0,z1);
  floorPanel(L.core,material,x0,x1,z0,z1,0,material===m.plank?2.05:1.7);
  L.nav.floor(x0,x1,z0,z1,L.base);
}

function axisBox(parent,mat,axis,at,a,b,lo,hi,thick=thickness) {
  if(b-a<.0001||hi-lo<.0001)return;
  return axis==='x'
    ? boundsBox(parent,mat,a,b,lo,hi,at-thick/2,at+thick/2)
    : boundsBox(parent,mat,at-thick/2,at+thick/2,lo,hi,a,b);
}
function axisBlock(L,axis,at,a,b,lo,hi,t=thickness) {
  if(axis==='x')L.block(a,b,at-t/2,at+t/2,lo,hi);
  else L.block(at-t/2,at+t/2,a,b,lo,hi);
}
function glazed(p,m,axis,at,a,b,lo,hi,ribbed=false) {
  const bar=(s,e,y,h,mat=m.frame,t=.081)=>axisBox(p,mat,axis,at,s,e,y,h,t);
  bar(a,b,lo,lo+.047);bar(a,b,hi-.047,hi);
  bar(a,a+.047,lo,hi);bar(b-.047,b,lo,hi);
  bar(a+.037,b-.037,lo+.038,hi-.038,ribbed?m.frosted:m.glass,.012);
  if(ribbed){
    for(let x=a+.07;x<b-.045;x+=.048)bar(x,x+.007,lo+.05,hi-.05,m.glassEdge,.021);
  }else if(b-a>1.6){
    bar((a+b)/2-.019,(a+b)/2+.019,lo,hi);
  }
}

// Wall openings determine both the visible frame and the collision geometry.
function wall(L,m,axis,at,a,b,h,openings=[],face=null) {
  const upper=face?L.faces[face]:L.high,cut=face ? .22 : 1.01,mat=face?m.exterior:m.plaster;
  function panel(s,e,lo,hi) {
    if(e-s<.001||hi-lo<.001)return;
    const partialStorey=face && L.key==='mezz';
    axisBox(partialStorey?upper:L.core,mat,axis,at,s,e,lo,Math.min(cut,hi));
    axisBox(upper,mat,axis,at,s,e,Math.max(lo,cut),hi);
    if(lo===0 && !partialStorey)axisBox(L.core,m.line,axis,at,s,e,.015,.085,thickness+.018);
    axisBlock(L,axis,at,s,e,lo,hi);
  }
  let cursor=a;
  for(const o of openings){
    panel(cursor,o.a,0,h); panel(o.a,o.b,0,o.sill);panel(o.a,o.b,o.head,h);
    if(o.kind==='window'){
      glazed(upper,m,axis,at,o.a,o.b,o.sill,o.head,o.ribbed);
      axisBlock(L,axis,at,o.a,o.b,o.sill,o.head,.035);
      axisBox(upper,m.quartz,axis,at,o.a-.035,o.b+.035,o.sill-.055,o.sill,.25);
    }else{
      const trim=o.kind==='slider'?m.frame:m.walnut;
      axisBox(upper,trim,axis,at,o.a,o.a+.046,0,o.head,.18);
      axisBox(upper,trim,axis,at,o.b-.046,o.b,0,o.head,.18);
      axisBox(upper,trim,axis,at,o.a,o.b,o.head-.05,o.head,.18);
      if(o.kind==='slider'){
        const end=o.a+(o.b-o.a)*.39;
        const l=o.right?o.b-(end-o.a):o.a;
        const r=o.right?o.b:end;
        glazed(upper,m,axis,at+.035,l,r,.018,o.head-.048,o.ribbed);
        axisBlock(L,axis,at+.035,l,r,0,o.head,.055);
        axisBox(L.core,m.metal,axis,at,o.a,o.b,.002,.014,.094);
      }
    }
    cursor=o.b;
  }
  panel(cursor,b,0,h);
}
const win=(a,b,sill=.88,head=2.38,ribbed=false)=>({a,b,sill,head,kind:'window',ribbed});
const door=(a,b,head=2.27)=>({a,b,sill:0,head,kind:'door'});
const slide=(a,b,ribbed=false,right=false,head=2.48)=>({a,b,sill:0,head,kind:'slider',ribbed,right});

function rim(L,m,h,rear=[],front=[],east=[],west=[]) {
  wall(L,m,'x',0,-.08,WIDTH+.08,h,rear,'rear');
  wall(L,m,'x',DEPTH,-.08,WIDTH+.08,h,front,'front');
  wall(L,m,'z',0,.08,DEPTH-.08,h,west,'west');
  wall(L,m,'z',WIDTH,.08,DEPTH-.08,h,east,'east');
}

function glassWell(L,m) {
  const [x0,x1,z0,z1]=LIGHTWELL;
  boundsBox(L.core,m.glass,x0,x1,-.035,-.005,z0,z1);
  for(const x of [x0,(x0+x1)/2,x1])box(L.core,m.white,.052,.10,z1-z0,x,-.057,(z0+z1)/2);
  for(const z of [z0,(z0+z1)/2,z1])box(L.core,m.white,x1-x0,.10,.052,(x0+x1)/2,-.057,z);
  L.nav.floor(x0,x1,z0,z1,0);
}

export function buildStructure(levels,m) {
  const {lower:B,mezz:M,ground:G,upper:U}=levels;
  slab(B,m,[0,WIDTH,0,DEPTH],m.tile);
  rim(B,m,M.base-B.base);
  wall(B,m,'x',3.17,.08,6.98,M.base-B.base-.22,[door(4.96,6.20,2.15)]);
  wall(B,m,'z',6.98,.08,3.17,M.base-B.base-.22);

  // The study occupies only the rear band. Its rounded fascia faces the living void.
  const shape=new THREE.Shape();
  shape.moveTo(.015,-.02);shape.lineTo(7.16,-.02);shape.lineTo(7.16,-2.66);
  shape.lineTo(8.48,-2.66);shape.lineTo(8.48,-3.78);shape.lineTo(7.08,-3.78);
  shape.quadraticCurveTo(6.78,-4.25,6.22,-4.25);shape.lineTo(4.85,-4.25);
  shape.quadraticCurveTo(4.30,-4.25,4.00,-3.78);shape.lineTo(.015,-3.78);shape.closePath();
  const slabGeo=new THREE.ExtrudeGeometry(shape,{depth:.30,bevelEnabled:false,curveSegments:14});
  slabGeo.rotateX(-Math.PI/2);mesh(M.core,slabGeo,m.plaster,0,-.30,0);
  const finish=new THREE.ShapeGeometry(shape,14);finish.rotateX(-Math.PI/2);
  const pos=finish.attributes.position,uv=finish.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/2.05,pos.getZ(i)/2.05);
  mesh(M.core,finish,m.plank,0,.004,0);
  M.nav.platform(shape.getPoints(14).map(v=>[v.x,-v.y]),M.base);
  rim(M,m,-M.base);
  // The stair core behind the curved mezzanine landing screens the upper
  // switchbacks from the living room, while leaving the landing open at its side.
  wall(M,m,'x',2.70,7.13,10.51,-M.base);

  // Continuous fall protection including the front edge of the little stair bridge.
  rail(M,m,.10,3.78,4.00,3.78,0,0);
  const curves=[
    new THREE.QuadraticBezierCurve(new THREE.Vector2(4.00,3.78),new THREE.Vector2(4.30,4.25),new THREE.Vector2(4.85,4.25)),
    new THREE.QuadraticBezierCurve(new THREE.Vector2(6.22,4.25),new THREE.Vector2(6.78,4.25),new THREE.Vector2(7.08,3.78))
  ];
  for(const curve of curves){
    const arc=curve.getPoints(6);
    for(let i=1;i<arc.length;i++)guard(M.stuff,m,M.block,arc[i-1].toArray(),arc[i].toArray(),0,0,.92,false);
  }
  rail(M,m,4.85,4.25,6.22,4.25,0,0);
  rail(M,m,8.42,2.69,8.42,3.76,0,0);

  for(const r of cutRects([0,WIDTH,0,DEPTH],[UPPER_STAIR,LIGHTWELL]))slab(G,m,r,m.tile);
  glassWell(G,m);
  rim(G,m,U.base,[win(1.03,3.81,.99,2.41),slide(4.42,6.84),win(9.44,10.25,1.28,2.39,true)],
    [door(3.04,4.26,2.38),win(7.16,9.77,.89,2.37)],[win(3.44,5.28,1.12,2.39)]);
  // Deep black jamb immediately between the patio slider and the first treads.
  boundsBox(G.stuff,m.frame,6.84,7.08,0,2.76,-.045,.58);G.block(6.84,7.08,-.045,.58,0,2.76);
  wall(G,m,'x',6.94,5.98,10.54,2.91,[door(8.13,9.38)]);
  wall(G,m,'z',5.98,6.94,11.02,2.91);
  wall(G,m,'x',8.31,.08,2.22,2.91);wall(G,m,'z',2.22,8.31,11.02,2.91,[door(9.12,10.15)]);
  rail(G,m,7.17,2.73,10.49,2.73,0,0);
  boundsBox(G.faces.front,m.walnut,3.08,3.14,0,2.31,10.11,11.04);G.block(3.08,3.14,10.11,11.04,0,2.31);

  const upperRects=cutRects([0,WIDTH,0,DEPTH],[UPPER_STAIR,[0,4.56,0,3.57],[4.56,6.94,0,3.43]]);
  for(const r of upperRects)slab(U,m,r,m.plank);
  slab(U,m,[0,4.56,0,3.57],m.bathTile);slab(U,m,[4.56,6.94,0,3.43],m.tile);
  rim(U,m,3.00,[win(.46,3.12,.54,2.57),win(5.03,6.41,1.32,2.36,true),win(8.62,10.10,1.10,2.44)],
    [win(.64,3.93,.58,2.52),win(6.21,8.68,.85,2.39)],[win(4.10,5.96,.92,2.41)]);
  wall(U,m,'z',4.56,.08,11.02,3.0,[door(4.03,5.31)]);
  wall(U,m,'x',3.57,.08,4.56,3.0,[slide(1.58,3.27,true,true,2.31)]);
  wall(U,m,'x',6.7,.08,4.56,3.0,[door(1.42,3.31,2.47)]);
  // Recess the utility wall at the stair head to give the returning flight
  // a continuous landing into the hall (the traced plan has no measured landing).
  wall(U,m,'x',3.43,4.56,6.04,3.0,[door(4.73,5.80)]);
  wall(U,m,'z',6.94,.08,1.19,3.0);
  wall(U,m,'x',1.19,6.04,6.94,3.0);
  wall(U,m,'z',6.04,1.19,3.43,3.0);
  wall(U,m,'x',7.02,5.65,10.52,3.0,[door(6.13,7.32)]);
  wall(U,m,'z',5.65,7.02,11.02,3.0);
  rail(U,m,7.16,2.73,10.49,2.73,0,0);
  // Guard only the void lip at upper level; the returning flight meets the landing on its inner (z>1.5) half.
  rail(U,m,7.10,.09,7.10,1.39,0,0);
}

// A sloped glass panel uses the same endpoints as its collision strip.
function guard(p,m,nav,a,b,footA,footB,height=.92,clips=true) {
  const [x,z]=a,[xx,zz]=b,dx=xx-x,dz=zz-z,len=Math.hypot(dx,dz);
  const nx=-dz/len*.012,nz=dx/len*.012;
  const g=new THREE.BufferGeometry();
  const pts=[x+nx,footA+.09,z+nz, xx+nx,footB+.09,zz+nz, xx+nx,footB+height,zz+nz,
    x+nx,footA+.09,z+nz, xx+nx,footB+height,zz+nz, x+nx,footA+height,z+nz];
  g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();
  mesh(p,g,m.railGlass);
  rod(p,m.glassEdge,[x,footA+height,z],[xx,footB+height,zz],.013,.013,7);
  const parts=Math.max(1,Math.ceil(len/1.12));
  for(let i=0;clips&&i<=parts;i++){
    const t=i/parts;box(p,m.metal,.045,.15,.045,x+dx*t,footA+(footB-footA)*t+.076,z+dz*t);
  }
  // A per-segment height is important below a stair or mezzanine.
  const n=Math.max(1,Math.ceil(len/.32));
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n,f=footA+(footB-footA)*t,h=footA+(footB-footA)*u;
    nav(Math.min(x+dx*t,x+dx*u)-.016,Math.max(x+dx*t,x+dx*u)+.016,
      Math.min(z+dz*t,z+dz*u)-.016,Math.max(z+dz*t,z+dz*u)+.016,Math.min(f,h)+.04,Math.max(f,h)+height);
  }
}
function rail(L,m,x,z,xx,zz,y0,y1) {
  guard(L.stuff,m,L.block,[x,z],[xx,zz],y0,y1);
}

export function makeStairs(scene,nav,m) {
  function run(p,r,start,end,axis,forward,n) {
    const [x0,x1,z0,z1]=r,len=axis==='x'?x1-x0:z1-z0, rise=(end-start)/n,depth=len/n;
    const slope=(end-start)/len*(forward?1:-1);
    nav.ramp(x0,x1,z0,z1,forward?start:end,axis==='x'?slope:0,axis==='z'?slope:0);
    const slant=Math.hypot(len,end-start),under=(start+end)/2-.104;
    const beam=box(p,m.plaster,axis==='x'?slant:x1-x0,.17,axis==='z'?slant:z1-z0,(x0+x1)/2,under,(z0+z1)/2);
    if(axis==='x')beam.rotation.z=Math.atan(slope);
    else beam.rotation.x=-Math.atan(slope);
    for(let i=0;i<n;i++){
      const k=forward?i:n-i-1, top=start+rise*(i+1);
      const a=axis==='x'?x0+k*depth:x0,b=axis==='x'?a+depth:x1;
      const c=axis==='z'?z0+k*depth:z0,d=axis==='z'?c+depth:z1;
      boundsBox(p,m.plaster,a,b,top-rise-.115,top-.03,c,d);
      boundsBox(p,m.quartz,a,b,top-.032,top,c,d);
    }
  }
  const lower=group(scene,'客厅至书房梯段');
  const block=(...args)=>nav.block(...args);
  const b=elevation.lower,me=elevation.mezz;
  run(lower,[7.08,8.40,3.76,8.08],b,me,'z',false,16);
  // White inclined fascia and clear guard, as seen across the living room.
  for(const x of [7.095,8.38]){
    const dy=me-b,l=4.32,slab=box(lower,m.plaster,.085,.31,Math.hypot(dy,l),x,(me+b)/2-.075,5.92);
    slab.rotation.x=Math.atan2(dy,l);
    guard(lower,m,block,[x,8.07],[x,3.77],b,me,.94);
  }
  function returning(name,base,top) {
    const p=group(scene,name),half=(base+top)/2;
    run(p,[7.12,9.44,.23,1.39],base,half,'x',true,9);
    boundsBox(p,m.quartz,9.44,10.53,half-.17,half,.23,2.68);
    nav.floor(9.44,10.53,.23,2.68,half);
    run(p,[7.12,9.44,1.50,2.68],half,top,'x',false,9);
    guard(p,m,block,[7.15,1.44],[9.40,1.44],base+.03,half,.85);
    guard(p,m,block,[9.40,2.66],[7.15,2.66],half,top,.90);
    return p;
  }
  return {
    lower,
    mezz: returning('书房至一层折返梯',me,0),
    ground: returning('一层至二层折返梯',0,elevation.upper),
  };
}
