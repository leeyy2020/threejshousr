import * as THREE from 'three';
import { batchParts } from '../model-parts.js';
import { elevation, WalkMap } from './navigation.js';
import { villaMaterials } from './props.js';
import { buildStructure, level, makeStairs } from './structure.js';
import { furnishGround, furnishLower, furnishStudy, furnishUpper } from './interiors.js';
import { shadeFloor } from './lighting.js';
import { buildGarden, buildOutside } from './exterior.js';

export const scopes = {
  ground:   {title:'一层与后院', target:[5.1,.81,3.52], span:18.4, offset:[10,20,-18.2], start:'dining', ref:'p-ground'},
  mezz:     {title:'书房夹层', target:[5.0,-3.08,5.16], span:15.4, offset:[8.2,13.7,22], start:'study', ref:'p-mezz'},
  lower:    {title:'地下客厅', target:[5.1,-4.66,5.30], span:15.0, offset:[6.8,15.6,20], start:'living', ref:'p-lower'},
  upper:    {title:'二层套房', target:[5.2,4.03,5.45], span:15.2, offset:[11,16.2,20], start:'dressing', ref:'p-upper'},
  section:  {title:'全屋剖视', target:[5.13,.02,3.40], span:19.9, offset:[24,11.2,11.4], start:'living', ref:'p-mezz'},
  exterior: {title:'整栋外观', target:[4.96,2.11,2.9], span:19.1, offset:[11,12,-21], start:'garden', ref:'patio'},
};

function bake(parent) {
  if(!parent.children.length)return;
  parent.traverse(obj=>{
    if(obj.isMesh && (obj.material.transparent || obj.material.isMeshBasicMaterial)){
      obj.castShadow=false;
      if(obj.material.transparent)obj.receiveShadow=false;
    }
  });
  batchParts(parent);
}

export function createVilla({liveMirror=true}={}) {
  const root=new THREE.Group();root.name='方案 A · 后院与地下客厅';
  const nav=new WalkMap(),m=villaMaterials(),levels={};
  for(const key of Object.keys(elevation))levels[key]=level(root,key,nav);
  buildStructure(levels,m);
  const stairs=makeStairs(root,nav,m);
  furnishGround(levels.ground,m,liveMirror);
  furnishLower(levels.lower,m);
  furnishStudy(levels.mezz,m);
  furnishUpper(levels.upper,m);
  const {yard,gate,updateGate}=buildGarden(root,nav,m);
  const {land,neighborhood,roof,stock}=buildOutside(root,nav,m,levels);
  for(const L of Object.values(levels)){
    shadeFloor(L,nav);
    for(const p of [L.core,L.high,L.stuff,...Object.values(L.faces)])bake(p);
  }
  for(const p of [yard,gate,land,neighborhood,roof,stock,...Object.values(stairs)])bake(p);

  // Orbit cutaways remove only the visual shells. WalkMap always represents the complete house.
  function setVisibility(scope,walk,dir,position) {
    let changed=false;
    function visible(obj,wanted) {
      if(obj.visible!==wanted){obj.visible=wanted;changed=true;}
    }
    const whole=scope==='section',outer=scope==='exterior',enclosed=walk||outer;
    const nearVertical=Math.hypot(dir.x,dir.z)<.035;
    const away={front:dir.z<.035,rear:dir.z>-.035,east:dir.x<.035,west:dir.x>-.035};
    for(const [key,L] of Object.entries(levels)){
      const below=key==='lower'||key==='mezz';
      visible(L.node,walk||whole||key===scope||(outer&&!below)||(scope==='mezz'&&key==='lower'));
      visible(L.high,enclosed || (scope==='mezz'&&key==='lower'));
      for(const face of Object.keys(L.faces))visible(L.faces[face],enclosed||(!nearVertical&&away[face]));
    }
    visible(stairs.lower,walk||whole||scope==='lower'||scope==='mezz');
    visible(stairs.mezz,walk||whole||scope==='mezz');
    visible(stairs.ground,walk||whole||scope==='ground'||scope==='upper'||outer);
    visible(yard,walk||whole||outer||scope==='ground');
    visible(gate,yard.visible);
    visible(roof,enclosed);visible(land,enclosed);visible(neighborhood,walk && position.y>-.40);visible(stock,whole);
    if(levels.ground.mirror)visible(levels.ground.mirror,walk && position.y>-.18 && position.y<.2 && position.z>6.20 && position.z<11.20 && position.x>5.72);
    return changed;
  }
  return {root,nav,setVisibility,updateGate};
}
