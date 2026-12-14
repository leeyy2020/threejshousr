import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { box, mesh, group, rod, turned, cushion, boundsBox, disc, ellipsoid, arcPipe, chair, books, drawerFront, faucet, contact, bouquet, plant, framedArt } from './props.js';

function bulb(p,m,x,y,z) {
  disc(p,m.frame,x,y,z,.052,.014,undefined,16);
  disc(p,m.whiteLight,x,y-.009,z,.036,.012,undefined,16);
}

function venetian(p,m,x,lo,hi,z,w) {
  box(p,m.walnut,w+.045,.061,.09,x,hi+.028,z);
  for(let y=lo;y<hi;y+=.077)box(p,m.linen,w,.018,.07,x,y,z).rotation.x=-.30;
  for(const dx of [-w*.31,w*.31])rod(p,m.line,[x+dx,lo,z],[x+dx,hi,z],.0035,.0035,5);
}

function drapes(p,m,x,lo,hi,z,w,full=false) {
  const width=full?w:w*.25;
  const centers=full?[x]:[x-w/2+width/2,x+w/2-width/2];
  for(const center of centers) {
    const geo=new THREE.PlaneGeometry(width,hi-lo,Math.ceil(width*21),2);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setZ(i,.034*Math.cos(pos.getX(i)*38)+.008*Math.sin(pos.getY(i)*2));
    geo.computeVertexNormals();
    const o=mesh(p,geo,m.sheer,center,(lo+hi)/2,z);o.castShadow=false;
  }
}

function kitchen(L,m) {
  const p=L.stuff;
  const bank=group(p,'无拉手橱柜与黑色电器',.44,0,2.91);
  // The cabinets look into the room from the left wall.
  box(bank,m.lacquer,.69,2.70,1.60,0,1.35,1.44,.014);
  for(const z of [.86,1.62,2.20])box(bank,m.line,.008,2.57,.012,.349,1.35,z);
  box(bank,m.black,.040,1.11,.77,.362,1.28,1.44,.012);
  for(const y of [.96,1.55]) {
    box(bank,m.screen,.027,.39,.65,.394,y,1.44,.012);
    box(bank,m.metal,.035,.022,.55,.416,y+.156,1.44);
    disc(bank,m.coal,.401,y+.24,1.64,.020,.009,undefined,12).rotation.z=Math.PI/2;
  }
  boundsBox(p,m.lacquer,.095,.76,0,.87,.14,3.49);
  boundsBox(p,m.quartz,.085,.805,.86,.91,.14,3.49);
  for(let z=.43;z<3.5;z+=.64)box(p,m.line,.011,.73,.012,.766,.45,z);
  boundsBox(p,m.white,.105,.535,1.63,2.73,.14,2.94);
  for(const z of [.80,1.49,2.22])box(p,m.line,.011,1.04,.012,.54,2.17,z);
  box(p,m.lacquer,.24,.30,1.02,.64,1.61,2.36,.025).rotation.z=-.12;
  box(p,m.black,.49,.025,.91,.48,.934,2.42,.022);
  for(const z of [2.16,2.65]){
    const ring=mesh(p,new THREE.TorusGeometry(.128,.014,6,24),m.coal,.48,.956,z);ring.rotation.x=Math.PI/2;
  }
  // Open spice niche between appliance and hob.
  for(const y of [1.19,1.48,1.78,2.06])box(p,m.oak,.35,.032,.51,.33,y,3.20);
  for(let i=0;i<6;i++)disc(p,i%2?m.porcelain:m.pot,.39,1.25+Math.floor(i/3)*.29,3.03+(i%3)*.12,.037,.10,undefined,12);
  L.block(.08,.81,.12,5.17,0,2.72);
  // One physical assembly: the timber top dies into the side of the white sink island.
  boundsBox(p,m.lacquer,1.43,3.79,0,.87,.19,1.27,.012);
  boundsBox(p,m.quartz,1.395,3.82,.865,.92,.15,1.31,.014);
  box(p,m.line,1.97,.012,.012,2.62,.72,1.285);
  box(p,m.metal,.56,.014,.35,2.34,.927,.69,.02);
  box(p,m.quartz,.48,.014,.27,2.34,.936,.69,.018);
  faucet(p,m,2.33,.93,.44,0,m.white);
  boundsBox(p,m.honey,1.765,3.19,.719,.786,1.21,3.96,.025);
  boundsBox(p,m.honey,1.88,3.07,.01,.73,3.67,3.76);
  for(const z of [1.96,3.24]) {
    chair(p,m,1.46,z,Math.PI/2);chair(p,m,3.50,z,-Math.PI/2);
    L.block(1.23,1.69,z-.22,z+.22,0,.81);L.block(3.25,3.75,z-.22,z+.22,0,.81);
  }
  L.block(1.39,3.82,.14,1.31,0,.93);L.block(1.76,3.20,1.21,3.96,0,.79);
  bouquet(p,m,2.48,.789,2.49,.8);
  box(p,m.brass,.061,.053,1.93,2.48,2.18,2.63,.013);
  box(p,m.whiteLight,.050,.019,1.89,2.48,2.147,2.63,.006);
  for(const z of [1.87,3.38])rod(p,m.frame,[2.48,2.21,z],[2.48,2.89,z],.004,.004,6);
  // Coffee niche on the inner return.
  boundsBox(p,m.lacquer,.10,.68,0,.86,5.65,6.88);
  boundsBox(p,m.oak,.10,.70,.86,.90,5.64,6.89);
  boundsBox(p,m.walnut,.105,.15,.90,1.68,5.65,6.88);
  boundsBox(p,m.lacquer,.10,.58,1.69,2.72,5.65,6.88);
  box(p,m.ember,.018,.018,1.13,.509,1.666,6.27);
  box(p,m.black,.27,.30,.24,.4,1.05,6.32,.034);
  for(const z of [5.94,6.09])turned(p,m.porcelain,[[0,0],[.04,0],[.053,.075],[.045,.079],[.038,.029],[0,.025]],.48,.901,z,18);
  L.block(.08,.71,5.63,6.89,0,2.72);
  plant(p,m,4.18,.01,.42,.82,12);
  // A planter just beyond the lightwell is visible through its glazing from below.
  boundsBox(p,m.coal,4.55,5.28,0,.30,5.45,5.80,.025);
  boundsBox(p,m.earth,4.59,5.24,.298,.311,5.49,5.77);
  plant(p,m,4.77,.31,5.58,1.02,82,false);plant(p,m,5.10,.31,5.56,.68,17,false);
  L.block(4.55,5.28,5.45,5.80,0,.32);
}

function entryAndGym(L,m,liveMirror) {
  const p=L.stuff;
  // Freestanding foyer screen with a shallow dark display niche in its left bay.
  boundsBox(p,m.lacquer,3.42,5.21,0,2.67,7.93,8.51,.012);
  box(p,m.line,.012,2.51,.014,4.31,1.32,8.519);
  box(p,m.line,1.73,.018,.017,4.32,.85,8.519);
  boundsBox(p,m.coal,2.78,3.42,.02,.89,7.96,8.52);
  boundsBox(p,m.white,2.78,3.42,.89,2.66,7.94,8.02);
  boundsBox(p,m.lacquer,2.78,3.42,1.81,2.67,7.94,8.51);
  bouquet(p,m,3.09,.89,8.25,.60);
  L.block(2.78,5.22,7.94,8.52,0,2.68);

  const gx=7.80,gz=9.28;
  contact(p,m,gx,gz,.99,2.04);
  box(p,m.coal,.85,.14,1.76,gx,.13,gz,.043);
  box(p,m.screen,.65,.048,1.56,gx,.216,gz,.036);
  for(const d of [-.39,.39]){
    box(p,m.metal,.047,.031,1.59,gx+d,.225,gz);
    rod(p,m.frame,[gx+d,.18,gz+.66],[gx+d,1.11,gz+.39],.029,.036,10);
    rod(p,m.black,[gx+d,1.02,gz+.41],[gx+d,1.01,gz+.06],.028,.031,9);
  }
  box(p,m.coal,.79,.20,.24,gx,1.12,gz+.41,.033).rotation.x=.38;
  box(p,m.glassEdge,.38,.10,.019,gx,1.17,gz+.294,.012).rotation.x=.38;
  L.block(gx-.465,gx+.465,gz-.90,gz+.83,0,1.19);
  const tx=6.39,tz=9.14;
  box(p,m.coal,.65,.10,1.02,tx,.065,tz,.025);
  for(const z of [-.35,.35])rod(p,m.frame,[tx-.14,.11,tz+z],[tx-.14,2.0,tz+z],.032,.032,10);
  box(p,m.frame,.68,.075,.88,tx,2.00,tz);
  for(let i=0;i<8;i++)box(p,m.black,.34,.047,.25,tx,.17+i*.059,tz-.16,.008);
  box(p,m.coal,.32,.08,.44,tx+.12,.51,tz+.22,.035);
  box(p,m.coal,.13,.53,.29,tx-.04,.79,tz+.18,.035);
  L.block(5.99,6.84,8.53,9.82,0,2.03);
  venetian(L.faces.front,m,8.46,1.41,2.36,10.995,2.52);
  // A cheap panel at a distance and one live reflection when viewed inside the gym.
  box(L.faces.east,m.mirror,.021,2.19,3.39,10.492,1.29,9.00);
  if(liveMirror){
    const reflector=new Reflector(new THREE.PlaneGeometry(3.39,2.19),{color:0xc2c8c0,textureWidth:512,textureHeight:384,multisample:0,clipBias:.003});
    reflector.rotation.y=-Math.PI/2;reflector.position.set(10.468,1.29,9.0);reflector.visible=false;L.specials.add(reflector);
    L.mirror=reflector;
  }

  // Compact guest WC, a concept addition.
  box(p,m.oak,.60,.4,.42,.47,.64,8.65,.018);
  box(p,m.porcelain,.63,.075,.44,.47,.89,8.65,.022);
  ellipsoid(p,m.porcelain,.47,.96,8.65,.39,.13,.28);faucet(p,m,.48,.91,8.52);
  box(p,m.mirror,.54,.66,.025,.47,1.53,8.415,.032);
  toilet(p,m,.82,10.45,Math.PI);
  L.block(.1,.82,8.40,8.94,.38,1.01);L.block(.50,1.16,10.05,10.90,0,.87);
}

function toilet(p,m,x,z,angle=0) {
  const g=group(p,'坐便器',x,0,z);g.rotation.y=angle;
  ellipsoid(g,m.porcelain,0,.19,.03,.34,.39,.48);
  ellipsoid(g,m.porcelain,0,.37,.08,.42,.22,.59);
  ellipsoid(g,m.white,0,.477,.08,.40,.046,.57);
  box(g,m.porcelain,.38,.43,.15,0,.53,-.21,.033);
  box(g,m.metal,.10,.008,.045,0,.75,-.21,.005);
}
function storage(L,m) {
  const p=L.stuff;
  for(const x of [.26,2.99])for(const z of [.27,.76])rod(p,m.frame,[x,.04,z],[x,2.09,z],.020,.020,7);
  for(const y of [.14,.75,1.39,2.04])box(p,m.oak,2.83,.054,.57,1.62,y,.52);
  for(let i=0;i<7;i++){
    const x=.57+(i%3)*.81,y=i<3?.42:i<6?1.01:1.65;
    box(p,i%2?m.sage:m.stoneFabric,.63,.39,.45,x,y,.53,.024);
    box(p,m.paper,.14,.058,.012,x,y+.015,.761,.009);
  }
  L.block(.16,3.04,.19,.85,0,2.12);
}
export function furnishLower(L,m) {
  const p=L.stuff;storage(L,m);
  const sx=3.43,sz=4.67;
  contact(p,m,sx,sz,4.12,1.59);
  box(p,m.darkOak,3.54,.122,.83,sx,.062,sz,.029);
  box(p,m.walnut,3.64,.13,.86,sx,.155,sz,.046);
  box(p,m.ivory,3.83,.225,.99,sx,.296,sz,.083);
  for(const d of [-1.23,0,1.23]){
    cushion(p,m.ivory,1.24,.225,.87,sx+d,.465,sz+.075,.38);
    cushion(p,m.ivory,1.24,.555,.25,sx+d,.69,sz-.345,.41).rotation.x=-.10;
  }
  for(const x of [sx-1.84,sx+1.84])cushion(p,m.ivory,.263,.44,.93,x,.52,sz,.41);
  cushion(p,m.stripe,.51,.42,.15,sx-1.34,.658,sz-.15,.52).rotation.set(-.22,.01,-.24);
  cushion(p,m.duvet,.50,.43,.15,sx+.33,.65,sz-.14,.47).rotation.z=.16;
  L.block(sx-1.97,sx+1.97,sz-.50,sz+.52,0,.98);
  boundsBox(p,m.rug,1.34,6.84,.003,.023,5.18,9.54,.013);
  for(let i=0;i<9;i++){
    const a=Math.PI*2*i/9;
    const o=ellipsoid(p,m.linen,4.23+Math.cos(a)*.236,.123,6.58+Math.sin(a)*.236,.316,.178,.26);
    o.rotation.y=-a;
  }
  ellipsoid(p,m.yellow,4.23,.153,6.58,.26,.15,.26);
  L.block(3.88,4.58,6.20,6.96,0,.20);
  box(p,m.coal,.44,.48,.55,1.17,.24,4.72,.018);
  plant(p,m,1.17,.49,4.72,.60,6);L.block(.94,1.40,4.44,5.0,0,.92);
  // Console and the six square frames in two rows below the partial study floor.
  boundsBox(p,m.darkOak,.61,3.98,.12,.844,3.26,3.67,.025);
  for(let row=0;row<2;row++)for(let col=0;col<3;col++)framedArt(p,m,1.21+col*.67,1.27+row*.58,3.278,.47,.46,row*3+col,m.white,m.landscapes);
  lamp(p,m,3.45,.85,3.45,.78);L.block(.60,3.99,3.23,3.7,0,.88);
  for(const x of [1.41,2.26,3.09])box(p,m.walnut,.009,.61,.009,x,.49,3.682);
  for(const y of [.28,1.10,1.90]){
    box(p,m.oak,1.87,.055,.40,5.47,y,.36);
    for(let i=0;i<3;i++)box(p,i%2?m.stoneFabric:m.sage,.44,.29,.32,4.91+i*.55,y+.18,.385,.025);
  }
  L.block(4.52,6.42,.13,.60,0,2.18);
  const front=L.faces.front;
  boundsBox(front,m.wetStone,1.75,6.88,.13,.34,10.56,11.00);
  box(front,m.coal,4.46,2.18,.061,4.32,1.89,10.994);
  box(front,m.screen,4.38,2.10,.015,4.32,1.89,10.956);
  box(front,m.frame,1.53,.093,.145,4.34,.391,10.74,.016);
  for(const x of [2.14,6.40])box(front,m.coal,.13,.45,.14,x,.576,10.78,.014);
  L.block(1.72,6.9,10.52,11.02,0,.73);
  disc(p,m.coal,3.2,2.44,3.69,.031,.27,undefined,10);
  box(p,m.coal,.28,.17,.24,3.2,2.29,3.69,.035);

  const piano=group(p,'电钢琴',9.39,0,4.81);
  box(piano,m.coal,1.55,.17,.48,0,.81,0,.025);
  box(piano,m.black,1.53,.18,.16,0,.96,-.16,.014);
  for(const x of [-.64,.64])box(piano,m.coal,.09,.76,.33,x,.39,0);
  // Repeated white keys and shorter black keys on their octave pattern.
  for(let i=0;i<36;i++){
    const x=-.683+i*.039;
    box(piano,m.porcelain,.0375,.035,.205,x,.915,.12);
    if(![2,6].includes(i%7)&&i<35)box(piano,m.black,.024,.051,.119,x+.018,.942,.073);
  }
  box(piano,m.frame,.62,.30,.033,0,1.12,-.17,.019).rotation.x=-.19;
  box(piano,m.coal,.74,.10,.32,0,.43,.76,.027);
  for(const x of [-.27,.27])box(piano,m.frame,.041,.37,.24,x,.205,.76);
  L.block(8.56,10.21,4.46,5.11,0,1.27);L.block(8.97,9.82,5.38,5.77,0,.48);
  const lampShape=[[.14,0],[.20,.04],[.175,.12]];
  for(let i=0;i<5;i++)lampShape.push([.205,.18+i*.25],[.135,.31+i*.25]);
  lampShape.push([.15,1.40],[.08,1.50]);
  turned(p,m.shade,lampShape,8.68,.01,3.95,36);
  L.block(8.49,8.86,3.76,4.12,0,1.5);
  box(L.faces.east,m.ember,.014,2.58,.035,10.505,1.43,4.06);
  const guitar=group(p,'木吉他',9.94,.035,6.13);guitar.rotation.z=-.14;
  ellipsoid(guitar,m.walnut,0,.28,0,.36,.49,.14);
  ellipsoid(guitar,m.honey,0,.34,.026,.32,.47,.14);
  rod(guitar,m.darkOak,[0,.47,.02],[0,1.04,.025],.034,.028,7);
  disc(guitar,m.coal,0,.41,.102,.062,.012,undefined,18).rotation.x=Math.PI/2;
  box(guitar,m.walnut,.078,.13,.049,0,1.07,.024,.011);
}

function lamp(p,m,x,y,z,height=1) {
  const g=group(p,'台灯',x,y,z);g.scale.setScalar(height);
  disc(g,m.coal,0,.023,0,.12,.046);
  rod(g,m.brass,[0,.04,0],[0,.44,0],.018,.012,10);
  turned(g,m.shade,[[.23,0],[.228,.018],[.126,.225],[.118,.227]],0,.36,0,28);
}

export function furnishStudy(L,m) {
  const p=L.stuff;
  boundsBox(p,m.darkOak,.72,4.66,.73,.81,1.98,2.75,.024);
  for(const x of [.87,4.48])for(const z of [2.1,2.63])rod(p,m.frame,[x,.015,z],[x,.752,z],.023,.023,8);
  chair(p,m,2.64,1.53,0,m.coal);
  box(p,m.metal,.39,.012,.27,2.55,.824,2.34,.009);
  box(p,m.coal,.388,.25,.012,2.55,.95,2.461,.009).rotation.x=.14;
  box(p,m.screen,.371,.23,.007,2.55,.95,2.45).rotation.x=.14;
  lamp(p,m,1.11,.811,2.33,.65);
  books(p,m,3.79,.816,2.43,8,4);
  for(const y of [.18,.61,1.04,1.47])box(p,m.oak,3.86,.048,.32,2.48,y,.37);
  for(const x of [.55,2.48,4.41])box(p,m.oak,.045,1.61,.33,x,.84,.37);
  for(let i=0;i<3;i++){books(p,m,.69+i*.15,.633,.37,13,10+i);books(p,m,2.64+i*.29,1.063,.40,5,21+i);}
  plant(p,m,4.06,1.50,.37,.58,5);
  L.block(.69,4.68,1.97,2.78,0,.83);L.block(2.38,2.89,1.26,1.80,0,.83);L.block(.52,4.44,.18,.57,0,1.7);
}

function wardrobe(p,m,x,z,w,h,depth) {
  box(p,m.lacquer,w,h,depth,x,h/2,z,.018);
  const doors=Math.max(1,Math.round(w/.56));
  for(let i=1;i<doors;i++)box(p,m.line,.010,h-.045,.009,x-w/2+i*w/doors,h/2,z+depth/2+.004);
  for(let i=0;i<doors;i++)box(p,m.line,.012,.17,.016,x-w/2+(i+.8)*w/doors,1.08,z+depth/2+.012);
}

function bed(p,m,x,z,length,width,duvet) {
  // Headboard at +X; from the dressing doorway looking in, it reads on the left.
  box(p,m.walnut,length-.14,.12,width-.18,x,.11,z,.035);
  box(p,m.ivory,length,.23,width,x,.26,z,.065);
  box(p,m.linen,length*.97,.19,width*.99,x-.016,.455,z,.071);
  box(p,m.ivory,.115,.89,width+.11,x+length/2-.035,.53,z,.045);
  box(p,duvet,length*.70,.134,width+.045,x-length*.14,.599,z,.065);
  box(p,m.duvet,.19,.142,width+.045,x+.32,.61,z,.045);
  for(const sign of [-1,1]){
    const o=cushion(p,m.linen,.46,.15,width*.407,x+length*.305,.624,z+sign*width*.241,.56);
    o.rotation.z=-.075;
  }
}

export function furnishUpper(L,m) {
  const p=L.stuff;
  // Open sightline from bathroom through the wardrobe vestibule to the foot of the bed.
  const tub=turned(p,m.porcelain,[[0,.025],[.45,.025],[.54,.09],[.625,.35],[.665,.54],[.661,.58],[.634,.587],[.593,.51],[.494,.26],[.36,.17],[0,.17]],1.79,0,.79,64);
  tub.scale.set(1.58,1,.81);
  disc(p,m.metal,1.78,.176,.785,.040,.006,undefined,16);
  faucet(p,m,2.71,.50,.66,-Math.PI/2);
  rod(p,m.metal,[2.71,.02,.66],[2.71,.54,.66],.023,.023,9);
  L.block(.72,2.84,.22,1.35,0,.61);
  box(L.faces.rear,m.white,2.67,.054,.10,1.79,2.57,.109);
  for(let i=0;i<28;i++){
    const strip=box(L.faces.rear,m.linen,.097,1.98,.012,.505+i*.095,1.54,.123);
    strip.rotation.y=.33+.035*Math.sin(i*.75);
  }
  // Frameless walk-in screen beside the full-length tiled seat.
  boundsBox(p,m.railGlass,3.27,3.291,0,2.38,.19,2.19);
  box(p,m.glassEdge,.016,.012,2.00,3.283,2.38,1.19);
  boundsBox(p,m.bathStone,3.98,4.46,0,.45,.39,2.70);
  for(const z of [.40,2.68])box(p,m.line,.47,.01,.012,4.22,.452,z);
  rod(p,m.metal,[4.47,2.17,1.21],[3.93,2.17,1.21],.015,.015,10);
  box(p,m.metal,.28,.025,.30,3.92,2.155,1.21,.012);
  box(p,m.metal,.04,.14,.13,4.47,1.11,1.60,.018);
  rod(p,m.metal,[4.39,.97,1.64],[4.29,1.30,1.58],.023,.024,9);
  arcPipe(p,m.metal,[[4.41,1.06,1.63],[4.33,.65,1.85],[4.23,.65,1.66],[4.29,1.21,1.6]],.008);
  box(p,m.linen,.30,.11,.46,4.17,.514,2.12,.033);
  L.block(3.26,3.30,.18,2.20,0,2.38);L.block(3.97,4.49,.37,2.72,0,.47);
  boundsBox(p,m.darkOak,.12,.63,.41,.75,1.55,3.13,.016);
  boundsBox(p,m.quartz,.11,.76,.77,.86,1.51,3.16,.016);
  ellipsoid(p,m.porcelain,.43,.877,2.06,.43,.13,.46);faucet(p,m,.30,.86,1.92);
  box(p,m.mirror,.022,.91,1.33,.102,1.54,2.28);
  chair(p,m,.98,2.70,-Math.PI/2,m.coal);
  L.block(.09,.77,1.49,3.20,.37,.97);L.block(.75,1.20,2.46,2.91,0,.78);

  const dress=group(p,'衣帽区柜体',.42,0,5.32);dress.rotation.y=Math.PI/2;
  wardrobe(dress,m,0,0,2.30,2.70,.58);
  boundsBox(p,m.oak,3.71,4.43,.10,2.61,5.47,6.48);
  boundsBox(p,m.darkOak,3.70,3.715,.75,2.29,5.53,6.43);
  rod(p,m.brass,[3.56,2.06,5.56],[3.56,2.06,6.41],.012,.012,8);
  for(let k=0;k<5;k++){
    const z=5.65+k*.14;rod(p,m.walnut,[3.56,2.04,z],[3.37,1.90,z],.011,.011,7);
    box(p,k%2?m.stoneFabric:m.duvet,.27,.56,.073,3.48,1.63,z,.026);
  }
  box(p,m.ivory,.72,.39,1.14,1.26,.24,5.28,.105);
  const arch=new THREE.Shape();
  arch.moveTo(-.245,0);arch.lineTo(.245,0);arch.lineTo(.245,1.49);arch.absarc(0,1.49,.245,0,Math.PI,false);arch.closePath();
  const archPanel=mesh(p,new THREE.ShapeGeometry(arch,24),m.mirror,1.21,.065,3.682);
  archPanel.rotation.x=-.025;
  L.block(.11,.77,4.11,6.53,0,2.72);L.block(.88,1.66,4.69,5.86,0,.46);L.block(3.32,4.47,5.43,6.5,0,2.61);
  bed(p,m,3.28,9.07,2.21,1.81,m.duvet);
  boundsBox(p,m.coal,4.42,4.48,.28,.98,7.57,10.42);
  box(p,m.ember,.019,.024,2.87,4.405,.99,9.00);
  for(const z of [7.81,10.30]){
    box(p,m.coal,.47,.37,.43,4.12,.225,z,.022);
    box(p,m.walnut,.49,.025,.45,4.12,.426,z,.013);
  }
  rod(p,m.frame,[4.0,2.96,7.84],[4.0,1.40,7.84],.004,.004,6);
  disc(p,m.coal,4.0,1.27,7.84,.031,.26,undefined,14);
  plant(p,m,4.10,.453,10.30,.40,9);
  const wallPrint=group(p,'床头版画',4.44,1.81,9.04);wallPrint.rotation.y=-Math.PI/2;
  framedArt(wallPrint,m,0,0,0,.45,.62);
  drapes(L.faces.front,m,2.29,.22,2.70,10.96,3.35,true);
  box(p,m.ivory,.98,.32,.36,1.82,.246,10.62,.045);
  lamp(p,m,.72,0,10.24,1.72);
  L.block(2.13,4.43,8.14,10.00,0,1.01);L.block(3.85,4.4,7.57,8.06,0,.49);L.block(3.84,4.4,10.06,10.55,0,.49);
  L.block(1.30,2.35,10.42,10.83,0,.42);

  // Guest bedroom and compact laundry continue the materials of the suite.
  bed(p,m,9.42,9.00,2.08,1.48,m.sage);
  wardrobe(p,m,8.06,7.39,1.28,2.59,.49);
  boundsBox(p,m.oak,6.20,7.82,.73,.79,10.42,10.96,.015);
  for(const x of [6.28,7.73])box(p,m.oak,.055,.72,.42,x,.36,10.70);
  chair(p,m,6.97,10.04,0,m.ivory);lamp(p,m,7.56,.80,10.67,.61);
  drapes(L.faces.front,m,7.47,.57,2.57,10.98,2.47);
  L.block(8.36,10.47,8.22,9.77,0,.98);L.block(7.38,8.74,7.12,7.66,0,2.6);
  L.block(6.16,7.85,10.41,10.98,0,.80);L.block(6.71,7.22,9.80,10.29,0,.83);
  for(const x of [5.23,6.00]){
    box(p,m.lacquer,.71,.85,.62,x,.441,.47,.036);
    const drum=disc(p,m.coal,x,.416,.797,.228,.035,undefined,40);drum.rotation.x=Math.PI/2;
    mesh(p,new THREE.TorusGeometry(.222,.026,8,36),m.metal,x,.416,.828);
    disc(p,m.glassEdge,x,.416,.838,.154,.01,undefined,28).rotation.x=Math.PI/2;
    box(p,m.screen,.15,.046,.012,x+.12,.73,.794);
  }
  boundsBox(p,m.oak,4.80,6.44,.876,.934,.12,.82,.012);
  boundsBox(p,m.lacquer,4.67,5.04,0,2.48,1.54,2.52,.018);
  box(p,m.stoneFabric,.44,.37,.40,5.02,.188,1.15,.042);
  L.block(4.79,6.46,.11,.84,0,.96);L.block(4.66,5.05,1.53,2.53,0,2.5);L.block(4.78,5.26,.92,1.38,0,.39);
}

export function furnishGround(L,m,liveMirror) {
  kitchen(L,m);entryAndGym(L,m,liveMirror);
  // Thin ceiling features belong to the complete interior rather than a cutaway drawing.
  for(const [x,z] of [[1.4,4.9],[4.5,2.8],[5.9,6.9],[8.2,7.8],[1.1,9.8]])bulb(L.high,m,x,2.88,z);
  box(L.high,m.coal,.045,.032,3.47,6.68,2.86,2.88);
}
