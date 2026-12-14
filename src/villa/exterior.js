import * as THREE from 'three';
import { seededRandom } from '../surfaces.js';
import { box, group, mesh, rod, boundsBox, floorPanel, disc, plant, ellipsoid, turned, faucet, arcPipe } from './props.js';
import { WIDTH, DEPTH } from './structure.js';
import { elevation } from './navigation.js';

function leafCluster(p,m,x,y,z,w,h,d,rand) {
  const geo=new THREE.IcosahedronGeometry(1,1), pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i);
    const scale=1+.105*Math.sin(7*a+3*c)*Math.cos(5*b-2*c);
    pos.setXYZ(i,a*scale,b*scale,c*scale);
  }
  const green=Math.floor(rand()*m.crown.length);
  const o=mesh(p,geo,m.crown[green],x,y,z);
  o.scale.set(w*.26,h*.26,d*.26);o.rotation.y=rand()*6.28;
  const turn=rand()*3.14;
  for(let i=0;i<3;i++){
    const sheet=mesh(p,new THREE.PlaneGeometry(w*1.06,h*1.06),m.crown[green%2],x,y,z);
    sheet.rotation.set((rand()-.5)*.45,turn+i*Math.PI/3,0,'YXZ');
  }
  const cap=mesh(p,new THREE.PlaneGeometry(w,d),m.crown[green%2],x,y+h*.06,z);
  cap.rotation.set(-1.25,turn,0,'YXZ');
}
function tree(p,m,x,y,z,h,seed,small=false) {
  const g=group(p,'庭院树',x,y,z),rand=seededRandom(seed);
  rod(g,m.bark,[0,0,0],[h*.026,h*.57,0],h*(small ? .026 : .031),h*.013,9);
  const count=small?7:11;
  for(let i=0;i<count;i++){
    const a=i*2.40+rand()*.35, t=i/(count-1),spread=(.06+.18*Math.sin(Math.PI*t))*h;
    const cx=Math.cos(a)*spread,cz=Math.sin(a)*spread,cy=h*(.44+.48*t);
    rod(g,m.bark,[h*.015,h*(.27+.36*t),0],[cx,cy,cz],h*.015,h*.005,7);
    const r=h*(small ? .25 : .32)*(.77+.39*rand());
    leafCluster(g,m,cx,cy,cz,r,r*(small ? .53 : .75),r,rand);
    for(let j=0;j<4;j++){
      const b=rand()*6.28,rr=r*(.14+.22*rand());
      leafCluster(g,m,cx+Math.cos(b)*rr,cy+r*(rand()-.45)*.34,cz+Math.sin(b)*rr,r*.55,r*.40,r*.54,rand);
    }
  }
}
function foldingChair(p,m,x,z,yaw) {
  const g=group(p,'折叠椅',x,-.105,z);g.rotation.y=yaw;
  for(const s of [-1,1]){
    rod(g,m.frame,[s*.27,.03,.30],[s*.24,.57,-.22],.014,.016,8);
    rod(g,m.frame,[s*.27,.03,-.30],[s*.24,.52,.23],.014,.016,8);
    rod(g,m.frame,[s*.235,.33,-.15],[s*.235,.80,-.36],.014,.015,8);
    rod(g,m.walnut,[s*.27,.54,-.24],[s*.27,.55,.18],.023,.023,8);
  }
  box(g,m.duvet,.49,.045,.48,0,.386,.02,.018).rotation.x=-.075;
  box(g,m.duvet,.48,.37,.045,0,.609,-.247,.018).rotation.x=-.25;
  rod(g,m.frame,[-.25,.79,-.34],[.25,.79,-.34],.012,.012,8);
}
function umbrella(p,m) {
  const cx=2.68,cz=-2.11,h=2.37,r=1.25;
  const top=group(p,'偏心遮阳伞',cx,0,cz);
  const meshWedge=(a,b,mat)=>{
    const pt=(d,y,angle)=>[Math.cos(angle)*d,y,Math.sin(angle)*d];
    const center=[0,h,0],i=pt(r*.49,h-.075,a),j=pt(r*.49,h-.075,b);
    const k=pt(r,h-.28,a),l=pt(r,h-.28,b),edge=pt(r*.942,h-.336,(a+b)/2);
    const vertices=[...center,...j,...i, ...i,...j,...k, ...k,...j,...l, ...k,...l,...edge];
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(24).fill(0),2));geo.computeVertexNormals();mesh(top,geo,mat);
    rod(top,m.brass,[0,h-.10,0],pt(r*.98,h-.295,a),.009,.007,7);
  };
  for(let i=0;i<8;i++)meshWedge(i*Math.PI/4,(i+1)*Math.PI/4,i%2?m.canopy:m.canopyAlt);
  disc(top,m.canopy,0,h+.033,0,.25,.085,.044,8);
  box(p,m.coal,.47,.068,.53,.81,-.067,-2.28,.025);
  rod(p,m.frame,[.81,-.04,-2.28],[.81,2.32,-2.28],.032,.027,10);
  arcPipe(p,m.frame,[[.81,2.07,-2.28],[1.12,2.42,-2.23],[2.19,2.56,-2.12],[cx,2.48,cz],[cx,2.39,cz]],.030);
}

export function buildGarden(root,nav,m) {
  const y=group(root,'30 平后院');
  const block=(a,b,c,d,lo,hi)=>nav.block(a,b,c,d,lo,hi);
  function ground(a,b,c,d,top,mat) {
    boundsBox(y,m.cut,a,b,top-.16,top-.004,c,d);
    floorPanel(y,mat,a,b,c,d,top,1.85);nav.floor(a,b,c,d,top);
  }
  ground(.10,8.56,-3.79,0,-.105,m.terrace);
  function deck(a,b,c,d) {
    boundsBox(y,m.walnut,a,b,-.11,-.023,c,d);
    const count=Math.ceil((d-c)/.131);
    for(let i=0;i<count;i++){
      const s=c+(d-c)*i/count,e=c+(d-c)*(i+1)/count;
      boundsBox(y,m.deck,a,b,-.027,0,s+.004,e-.004);
    }
    nav.floor(a,b,c,d,0);
  }
  deck(.12,8.52,-.66,0);deck(6.17,8.52,-3.77,-.66);
  const wall=(a,b,c,d,h)=>{
    boundsBox(y,m.exterior,a,b,-.12,h,c,d);boundsBox(y,m.white,a-.018,b+.018,h,h+.045,c-.018,d+.018);
    block(a,b,c,d,-.16,h+.045);
  };
  wall(.06,6.27,-3.87,-3.74,1.40);wall(7.68,8.59,-3.87,-3.74,1.40);
  wall(.07,.21,-3.80,.04,1.46);wall(8.46,8.59,-3.82,.04,1.45);
  // Slide into the wall pocket. The moving collider uses the very same offset.
  const gate=group(root,'后院自动移门',6.28,0,-3.705);
  box(gate,m.coal,1.40,1.48,.044,.70,.716,0);
  for(let i=0;i<32;i++)box(gate,m.frame,.024,1.46,.070,.028+i*.0434,.716,.004);
  box(gate,m.metal,.028,.135,.042,1.27,.835,.052);
  const leafBlock=nav.block(6.28,7.68,-3.751,-3.657,-.14,1.47);
  leafBlock.moving=true;
  let opened=0,demand=false;
  function updateGate(position,dt,walking) {
    const dist=Math.hypot(position.x-6.99,position.z+3.75);
    demand=walking && Math.abs(position.y)<.35 && dist<(demand?2.25:1.83);
    const desired=demand?1:0;
    const previous=opened;
    opened=walking ? opened+Math.sign(desired-opened)*Math.min(Math.abs(desired-opened),dt*2.95) : 0;
    if(opened===previous)return false;
    gate.position.x=6.28-1.49*opened;
    leafBlock.x0=gate.position.x;leafBlock.x1=gate.position.x+1.40;
    return true;
  }
  for(let i=0;i<4;i++)boundsBox(y,m.deck,8.46,8.56,1.53+i*.121,1.63+i*.121,-3.68,-.38);
  for(const z of [-3.65,-2.03,-.43])box(y,m.frame,.064,.56,.065,8.48,1.72,z);
  const planter=(a,b,c,d,h)=>{
    boundsBox(y,m.white,a,b,-.10,h,c,d,.018);
    boundsBox(y,m.earth,a+.055,b-.055,h,h+.011,c+.055,d-.055);block(a,b,c,d,-.12,h+.01);
  };
  planter(7.90,8.44,-3.66,-1.54,.36);
  for(const [z,h,seed] of [[-3.37,.94,17],[-2.89,.53,19],[-2.42,.75,29],[-1.98,.60,51],[-1.72,.48,35]])plant(y,m,8.17,.373,z,h,seed,false);
  planter(5.14,5.99,-3.66,-3.01,.40);tree(y,m,5.57,.402,-3.34,1.52,56,true);
  planter(.23,.79,-3.61,-.69,.28);
  for(let i=0;i<5;i++)plant(y,m,.49,.29,-3.37+i*.56,.79+(i%3)*.24,62+i,false);
  plant(y,m,.59,.29,-.87,1.43,123,false);
  for(let i=0;i<13;i++){
    const z=-3.40+(i%7)*.20,x=.55+.15*Math.cos(i*2.4),h=.65+.13*Math.sin(i*1.6);
    rod(y,m.stem,[x-.03,.36,z],[x,h,z],.005,.004,6);
    for(let n=0;n<4;n++)ellipsoid(y,m.porcelainFlower,x+.041*Math.cos(n*1.57),h+.012*(n%2),z+.041*Math.sin(n*1.57),.067,.052,.067);
  }
  const cabinet=group(y,'花池端的洗手台',8.088,0,-1.01);
  box(cabinet,m.quartz,.72,.75,1.03,0,.388,0,.012);
  box(cabinet,m.coal,.026,.656,.94,-.37,.379,0);
  for(let i=0;i<14;i++)box(cabinet,m.frame,.031,.015,.91,-.393,.094+i*.043,0);
  box(cabinet,m.frame,.036,.65,.017,-.402,.385,.002);
  box(cabinet,m.quartz,.75,.055,1.07,0,.783,0,.013);
  box(cabinet,m.porcelain,.39,.125,.42,0,.867,.05,.03);
  faucet(cabinet,m,.15,.82,.038,-Math.PI/2,m.black);
  turned(cabinet,m.leaves[0],[[0,0],[.071,0],[.089,.16],[.072,.19],[0,.19]],-.05,.814,-.30,18);
  rod(cabinet,m.leaves[0],[-.07,.85,-.32],[-.18,.99,-.43],.032,.014,9);
  block(7.70,8.47,-1.56,-.45,0,1.02);

  const tx=2.90,tz=-2.12;
  turned(y,m.coal,[[0,0],[.24,0],[.22,.045],[.14,.08],[.115,.46],[.18,.49],[0,.49]],tx,-.10,tz,34);
  disc(y,m.frame,tx,.419,tz,.365,.049,undefined,40);
  for(let i=0;i<23;i++){
    const a=2*Math.PI*i/23;rod(y,m.black,[tx+.166*Math.cos(a),-.035,tz+.166*Math.sin(a)],[tx+.122*Math.cos(a),.373,tz+.122*Math.sin(a)],.008,.007,6);
  }
  plant(y,m,tx,.448,tz,.29,11);block(tx-.37,tx+.37,tz-.37,tz+.37,-.11,.51);
  foldingChair(y,m,2.04,-1.88,1.89);foldingChair(y,m,3.65,-2.32,-1.18);
  block(1.75,2.34,-2.18,-1.57,-.12,.72);block(3.35,3.95,-2.60,-2.02,-.12,.72);
  umbrella(y,m);block(.75,.88,-2.35,-2.21,-.12,2.30);
  box(y,m.frame,.83,.048,.042,2.73,1.19,-3.724);
  box(y,m.frame,.032,.21,.075,8.423,1.28,-.71);
  box(y,m.whiteLight,.014,.16,.052,8.402,1.28,-.71);
  return {yard:y,gate,updateGate};
}

function roofBuilding(p,m,w,d,eave,rise) {
  boundsBox(p,m.plaster,-.065,w+.065,eave-.13,eave,0,d);
  const middle=d/2,run=middle+.27,angle=Math.atan2(rise,run);
  for(const side of [-1,1]){
    const roof=box(p,m.roof,w+.52,.124,Math.hypot(run,rise),(w/2),eave+rise/2,middle+side*run/2);
    roof.rotation.x=side*angle;
    for(let i=1;i<=19;i++){
      const t=i/19;box(p,m.roofRib,w+.55,.034,.048,w/2,eave+rise*(1-t)+.071,middle+side*run*t,.009);
    }
    for(const x of [-.08,w+.08])rod(p,m.roof,[x,eave+.065,middle+side*run],[x,eave+rise+.06,middle],.041,.041,8);
  }
  rod(p,m.roofRib,[-.27,eave+rise+.067,middle],[w+.27,eave+rise+.067,middle],.08,.08,10);
  const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(d,0);shape.lineTo(d/2,rise);shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth:.072,bevelEnabled:false});g.rotateY(-Math.PI/2);
  for(const x of [0,w])mesh(p,g,m.exterior,x+.036,eave,0);
}

export function buildOutside(root,nav,m,levels) {
  const land=group(root,'宅旁步道');
  const neighborhood=group(root,'街坊背景');
  const roof=group(root,'灰瓦屋面');roofBuilding(roof,m,WIDTH,DEPTH,elevation.upper+3.02,.99);
  const shellBand=(level)=>{
    for(const [face,z] of [['rear',-.105],['front',11.205]]){
      box(level.faces[face],m.line,10.81,.12,.125,5.30,2.80,z);
      box(level.faces[face],m.white,10.83,.032,.135,5.3,2.875,z);
    }
    for(const [face,x] of [['west',-.102],['east',10.70]])box(level.faces[face],m.line,.126,.12,11.22,x,2.80,5.55);
  };
  shellBand(levels.ground);shellBand(levels.upper);
  const utility=levels.ground.faces.east;
  box(utility,m.white,.19,.72,.40,10.78,1.68,1.41,.024);
  for(let i=0;i<6;i++)box(utility,m.line,.014,.012,.22,10.884,1.43+i*.035,1.41);
  arcPipe(utility,m.metal,[[10.77,2.02,1.41],[10.77,2.18,1.41],[10.65,2.24,1.41]],.042);
  for(const z of [1.31,1.53])arcPipe(utility,m.line,[[10.75,1.33,z],[10.75,1.14,z],[10.67,1.06,z]],.017);
  const canopy=levels.ground.faces.rear;
  box(canopy,m.frame,7.56,.073,.072,4.09,2.79,-.90);
  for(let i=0;i<=7;i++)box(canopy,m.frame,.037,.056,.90,.35+i*1.07,2.79,-.46);
  box(canopy,m.glass,7.52,.017,.87,4.10,2.82,-.47);
  for(const [x,z] of [[10.71,.24],[10.71,10.71]]){
    for(const l of [levels.ground,levels.upper])rod(l.faces.east,m.line,[x,.03,z],[x,3,z],.042,.042,12);
  }

  function path(x0,x1,z0,z1,walk=true) {
    boundsBox(land,m.cut,x0,x1,-.27,-.146,z0,z1);
    floorPanel(land,m.pavement,x0,x1,z0,z1,-.144,1.08);
    if(walk)nav.floor(x0,x1,z0,z1,-.144);
  }
  path(-1.20,12.30,-5.45,-3.79);
  path(8.52,12.30,-3.79,0);
  path(10.58,12.30,0,11.10);
  path(-.05,12.30,11.10,12.85);
  // Raise the entrance apron before the outer retaining wall, at the same
  // walked height as the foyer threshold.
  boundsBox(land,m.quartz,2.91,4.40,-.14,-.003,11.03,11.70);
  nav.floor(2.91,4.40,11.03,11.70,0);
  path(-1.20,.16,-3.79,0);
  // The exterior ground stops at the site. A continuous ground plane through
  // the house would cover the indoor lightwell and both basement stair openings.
  for(const [x0,x1,z0,z1] of [[-29,-1.20,-28,34],[12.30,37,-28,34],[-1.20,12.30,-28,-5.45],[-1.20,12.30,12.85,34],[-1.20,-.10,0,11.10]]){
    boundsBox(neighborhood,m.grass,x0,x1,-.43,-.28,z0,z1);
  }
  function neighbor(x,z,w,d,shade) {
    const g=group(neighborhood,'邻宅',x,-.18,z);
    boundsBox(g,shade,0,w,0,5.9,0,d);
    roofBuilding(g,m,w,d,5.95,.75);
    for(const h of [1.48,4.40])for(const side of [0,d]){
      const s=side===0?-1:1;
      for(const frac of [.25,.70]){
        const x=w*frac;box(g,m.frame,w*.255,1.45,.045,x,h,side+s*.035);
        box(g,m.windowDark,w*.234,1.29,.021,x,h,side+s*.063);
        box(g,m.line,.045,1.28,.019,x,h,side+s*.077);
        box(g,m.white,w*.275,.065,.14,x,h-.754,side+s*.048);
      }
    }
    box(g,m.line,w+.10,.105,d+.09,w/2,2.89,d/2);
  }
  neighbor(-7.38,-15.3,7.1,7.7,m.exterior);
  neighbor(.15,-14.66,7.4,7.16,m.neighbor);
  neighbor(8.45,-15.12,7.24,7.46,m.exterior);
  neighbor(16.25,1.46,6.9,8.22,m.neighbor);
  neighbor(-10.55,2.12,8.2,8.42,m.neighbor);
  for(const [x,z,h,s] of [[-.62,-5.80,5.82,31],[4.92,-6.6,4.75,17],[10.17,-6.02,6.36,63],[13.39,1.25,5.6,43],[13.42,8.8,5.9,33],[-2.31,7.84,5.24,11],[1.03,14.22,4.4,53]]){
    tree(neighborhood,m,x,-.23,z,h,s);
  }
  const stock=group(root,'庭院剖面地基');
  boundsBox(stock,m.soilCut,.10,8.55,elevation.lower-.21,-.165,-3.82,.02);
  // A pair of planted beds stays on the plot when the surrounding street is cut away.
  for(const [x,z,h,seed] of [[11.81,6.40,3.32,78],[.58,12.10,2.72,28]]){
    boundsBox(land,m.white,x-.37,x+.37,-.14,.15,z-.46,z+.46,.02);
    boundsBox(land,m.earth,x-.32,x+.32,.15,.164,z-.40,z+.40);
    tree(land,m,x,.16,z,h,seed);
    nav.block(x-.37,x+.37,z-.46,z+.46,-.15,.30);
  }
  return {land,neighborhood,roof,stock};
}
