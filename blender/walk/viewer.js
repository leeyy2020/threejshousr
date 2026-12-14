import * as T from 'three';
import { WalkMap,locate } from '../../src/villa/navigation.js';
import { floorLocator } from '../../src/villa/map.js';
import { loadHouse } from './model.js';

const $=id=>document.getElementById(id);
const canvas=$('stage'),data=window.houseData,shots=data.shots;
const nav=Object.assign(new WalkMap(),data.nav);
const map=floorLocator($('floor-map'),nav);
const coarse=matchMedia('(pointer:coarse)').matches;
const feet=new T.Vector3(),direction=new T.Vector3();
const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1,.032,110);
scene.background=new T.Color('#bfd8e7');
let renderer,animateGate,index=0,photo=false,ready=false,frame=0,then=0;
let yaw=0,pitch=0,eye=1.5,drag=null,pad=null,target=null,zoom=1;
const stick=new T.Vector2(),keys=new Set();
const levels=[-5.62,0,0,0,-.105,-5.62,-2.84,3.12,3.12,3.12,3.12,0,0,0,0,-2.84];
const startOverride={6:[4.48,3.63],13:[8.46,7.41],14:[1.345,1.53]};
const num=i=>String(i+1).padStart(2,'0');
$('photo').onclick=()=>document.body.classList.toggle('clean');
const floorName=i=>({'-5.62':'地下','-2.84':'夹层','3.12':'二层','-0.105':'后院',0:'一层'})[levels[i]];
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE','ShiftLeft','ShiftRight'];
shots.forEach((v,i)=>$('pick').add(new Option(v.name,i)));
function startPoint(i){
  const shot=shots[i], y=levels[i];
  const [x,z]=startOverride[i]??[shot.pos[0],shot.pos[2]];
  for(let r=0;r<1.8;r+=.045){
    for(let a=0;a<2*Math.PI;a+=.26){
      const px=x+r*Math.cos(a),pz=z+r*Math.sin(a);
      const floor=nav.support(px,pz,y);
      if(Number.isFinite(floor)&&Math.abs(floor-y)<.19&&nav.clear(px,pz,floor))return new T.Vector3(px,floor,pz);
      if(!r)break;
    }
  }
  throw Error('No walkable point for '+shot.name);
}
const starts=shots.map((_,i)=>startPoint(i));
function invalidate(){
  if(!frame&&ready&&!photo&&!document.hidden)frame=requestAnimationFrame(draw);
}
function resize(){
  if(!renderer)return;
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(2150000/(w*h))));
  renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.fov=T.MathUtils.clamp((w<h?shots[index].fov:73)/zoom,42,104);
  camera.updateProjectionMatrix();invalidate();
}
function stop(){
  keys.clear();target=drag=pad=null;stick.set(0,0);$('stick').style.transform='';
}
function labels(){
  $('pick').value=index;$('number').textContent=num(index);
  $('room').textContent=photo?floorName(index)+' · '+shots[index].name:locate(feet);
  $('image').src='../previews/'+num(index)+'.jpg';
  $('image').alt=shots[index].name+' · Cycles 渲染';
  $('compare').href='../index.html#'+(index+1);
}
function jump(i){
  stop();index=(i+shots.length)%shots.length;
  const v=shots[index];
  feet.copy(starts[index]);eye=T.MathUtils.clamp(v.pos[1]-feet.y,1.29,1.72);
  yaw=Math.atan2(-v.dir[0],-v.dir[2]);pitch=Math.asin(v.dir[1]);if(index===0&&innerWidth>innerHeight)pitch-=.031;zoom=1;
  camera.position.copy(feet);camera.position.y+=eye;
  labels();resize();invalidate();
  if(!photo)canvas.focus({preventScroll:true});
}
function mode(still){
  if(still&&!photo&&feet.distanceTo(starts[index])>1.5){
    let best=Infinity;
    starts.forEach((p,i)=>{
      const dist=feet.distanceToSquared(p)+3*(1-camera.getWorldDirection(direction).dot(new T.Vector3(...shots[i].dir)));
      if(dist<best){index=i;best=dist}
    });
  }
  stop();photo=still;
  document.body.classList.remove('clean');document.body.classList.toggle('still',photo);
  $('photo').hidden=$('compare').hidden=!photo;
  $('walk').setAttribute('aria-pressed',!photo);
  $('still').setAttribute('aria-pressed',photo);
  $('map').hidden=$('joystick').hidden=photo;
  $('loading').hidden=ready||photo;
  labels();
  if(!photo){canvas.focus({preventScroll:true});invalidate()}
}
function draw(t){
  frame=0;if(photo)return;
  const dt=Math.min(.066,(t-then)/1000);then=t;
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  let f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-stick.y;
  let r=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stick.x;
  const turn=Number(keys.has('KeyQ'))-Number(keys.has('KeyE'));
  yaw+=turn*dt*1.6;
  const moving=Math.hypot(r,f);
  const step=dt*(down('ShiftLeft','ShiftRight')?3.65:2.14);
  let dx=(r*Math.cos(yaw)-f*Math.sin(yaw))*step/Math.max(1,moving);
  let dz=(-f*Math.cos(yaw)-r*Math.sin(yaw))*step/Math.max(1,moving);
  if(moving||turn)target=null;
  if(target){
    const d=Math.hypot(target.x-feet.x,target.z-feet.z);
    if(d<.035)target=null;
    else{dx=(target.x-feet.x)*Math.min(1,step/d);dz=(target.z-feet.z)*Math.min(1,step/d)}
  }
  const oldX=feet.x,oldZ=feet.z;
  nav.move(feet,dx,dz);
  if(target&&Math.hypot(feet.x-oldX,feet.z-oldZ)<.0001)target=null;
  if(moving||target){eye=1.53;$('hint').hidden=true;}
  const y=feet.y+eye;
  camera.position.set(feet.x,T.MathUtils.lerp(camera.position.y,y,1-Math.exp(-dt*17)),feet.z);
  camera.rotation.set(pitch,yaw,0,'YXZ');
  const locationName=locate(feet);
  if($('room').textContent!==locationName)$('room').textContent=locationName;
  if(animateGate(feet,dt)||target||moving||turn||Math.abs(camera.position.y-y)>.002)invalidate();
  if($('map').open)map(feet,yaw);
  renderer.render(scene,camera);
}
function goTo(e){
  direction.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(camera).sub(camera.position).normalize();
  if(direction.y>-.065)return;
  target=camera.position.clone().addScaledVector(direction,Math.min(6,-eye/direction.y));invalidate();
}
canvas.onpointerdown=e=>{
  if(e.button||drag||!ready)return;
  canvas.focus();canvas.setPointerCapture(e.pointerId);target=null;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};
};
canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.dist+=Math.hypot(dx,dy);if(drag.dist>10)$('hint').hidden=true;drag.x=e.clientX;drag.y=e.clientY;
  yaw-=dx*.0038;pitch=T.MathUtils.clamp(pitch-dy*.0035,-1.48,1.48);invalidate();
};
canvas.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return;
  if(drag.dist<5)goTo(e);
  drag=null;
};
canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0018),.81,1.78);resize()};
const joy=$('joystick');
function padMove(e){
  if(e.pointerId!==pad)return;
  const b=joy.getBoundingClientRect();
  stick.set(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2).divideScalar(b.width*.32).clampLength(0,1);
  $('stick').style.transform='translate('+stick.x*32+'px,'+stick.y*32+'px)';invalidate();
}
joy.onpointerdown=e=>{if(pad!==null)return;pad=e.pointerId;joy.setPointerCapture(pad);canvas.focus();padMove(e)};
joy.onpointermove=padMove;
joy.onlostpointercapture=()=>{pad=null;stick.set(0,0);$('stick').style.transform=''};
$('prev').onclick=()=>jump(index-1);$('next').onclick=()=>jump(index+1);
$('pick').onchange=e=>jump(+e.target.value);
$('walk').onclick=()=>mode(false);$('still').onclick=()=>mode(true);
$('map').ontoggle=invalidate;
addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.target===$('pick'))return;
  if(e.code==='KeyH'){document.body.classList.toggle('clean');return}
  if(e.key==='Escape'){mode(false);$('map').open=false;return}
  if(e.key==='Home'){jump(index);return}
  if(photo){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight')jump(index+(e.code==='ArrowRight'?1:-1));
    return;
  }
  if(movement.includes(e.code)){e.preventDefault();keys.add(e.code);invalidate()}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',stop);
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{stop();if(!document.hidden)invalidate()});
$('hint').textContent=coarse?'左侧摇杆移动 · 拖动画面转头':'WASD 或方向键移动　·　拖动转头　·　点击地面前往';
jump(T.MathUtils.clamp((parseInt(location.hash.slice(1))||1)-1,0,shots.length-1));
async function init(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  resize();animateGate=await loadHouse(data,scene,renderer.extensions.has('EXT_color_buffer_float'));ready=true;
  $('loading').hidden=true;invalidate();
  setTimeout(()=>{$('hint').hidden=true},7000);
}
init().catch(error=>{
  console.error(error);
  $('loading').textContent='无法启动实时漫游，请启用 WebGL 2 或切换到渲染图。';
  mode(true);
});
