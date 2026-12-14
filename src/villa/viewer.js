import * as THREE from 'three';
import { floorLocator } from './map.js';
import { ambientPass } from './postprocess.js';
import { daylightEnvironment } from './lighting.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createVilla, scopes } from './model.js';
import { elevation, eyeHeight, locate, viewpoints } from './navigation.js';

const $=id=>document.getElementById(id);
const canvas=$('villa'),stage=$('stage'),status=$('status');
const refPage='../villa-concept/方案A/原片层级校准稿/index.html';
const coarse=matchMedia('(pointer: coarse)');
const clamp=THREE.MathUtils.clamp;

function start() {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.09;
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#eeefe7');
  if(renderer.extensions.has('EXT_color_buffer_float')){
    scene.environment=daylightEnvironment();scene.environmentIntensity=.32;
  }
  const hemi=new THREE.HemisphereLight('#fffaf0','#bfc4bf',1.33);
  scene.add(hemi);
  const sun=new THREE.DirectionalLight('#fff0d5',2.15);
  sun.position.set(-6.8,18.5,-8.9);sun.target.position.set(5,-.5,3.27);
  Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:48});
  sun.shadow.camera.updateProjectionMatrix();
  const shadowSize=coarse.matches?1024:2048;
  sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.bias=-.00018;sun.shadow.normalBias=.021;
  sun.shadow.intensity=.77;sun.castShadow=true;scene.add(sun,sun.target);
  const fill=new THREE.DirectionalLight('#e6edf4',.57);fill.position.set(12,7,13);scene.add(fill);
  for(const [x,y,z,color,power,distance] of [
    [4.8,-1.2,5.4,'#fff2d6',20,12],[8.96,-3.72,4.18,'#ffd59c',7,6],
    [2.50,2.07,2.57,'#ffe5af',5,5],[1.72,5.57,1.06,'#ffe6c7',6,6],
  ]){const light=new THREE.PointLight(color,power,distance);light.position.set(x,y,z);scene.add(light);}

  const villa=createVilla({liveMirror:renderer.extensions.has('EXT_color_buffer_float')});scene.add(villa.root);
  const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({opacity:.18,depthWrite:false}));
  backdrop.rotation.x=-Math.PI/2;backdrop.receiveShadow=true;scene.add(backdrop);
  const orbitCamera=new THREE.OrthographicCamera(-10,10,10,-10,.08,110);
  const walkCamera=new THREE.PerspectiveCamera(63,1,.055,82);
  walkCamera.rotation.order='YXZ';
  const post=!coarse.matches && renderer.extensions.has('EXT_color_buffer_float') ? ambientPass(renderer,scene,orbitCamera,walkCamera) : null;
  const controls=new OrbitControls(orbitCamera,canvas);
  controls.enableDamping=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.dampingFactor=.13;controls.enablePan=false;controls.rotateSpeed=.72;
  controls.minPolarAngle=.001;controls.maxPolarAngle=Math.PI*.495;
  controls.minZoom=.55;controls.maxZoom=3.65;
  const drawMap=floorLocator($('floor-map'),villa.nav);
  const direction=new THREE.Vector3(),offset=new THREE.Vector3(),feet=new THREE.Vector3();
  const keys=new Set(),stick={x:0,y:0},moveKeys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight']);
  let frame=0,last=0,lost=false,scope='ground',walking=false,yaw=0,pitch=0,lookPointer=null,joyPointer=null;
  let lastX=0,lastY=0,lockedStatus='';
  let slowFrames=0,lightWalk=false;
  const layerButtons=new Map();
  const labels={section:'全屋剖视',lower:'地下',mezz:'夹层',ground:'一层',upper:'二层',exterior:'外观'};
  for(const [key,title] of Object.entries(labels)){
    const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>setScope(key));
    $('layer-buttons').append(b);layerButtons.set(key,b);
  }
  function option(select,value,text){select.add(new Option(text,value));}
  for(const key of ['section','ground','mezz','lower','upper','exterior'])option($('scope'),key,scopes[key].title);
  option($('destination'),'','选择位置');$('destination').options[0].disabled=true;
  for(const [id,v] of Object.entries(viewpoints))option($('destination'),id,v.title);
  $('scope').value=scope;
  function invalidate(){
    if(!frame&&!lost&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function clearControlsMomentum() {
    const damping=controls.enableDamping;
    controls.enableDamping=false;controls.update();controls.enableDamping=damping;
  }
  function setScope(value,plan=false){
    scope=value;
    const s=scopes[scope];
    $('scope').value=value;
    for(const [id,button] of layerButtons)button.setAttribute('aria-pressed',String(id===value));
    clearControlsMomentum();
    controls.target.set(...s.target);offset.set(...s.offset);
    if(plan)offset.set(0,offset.length(),.055);
    orbitCamera.position.copy(controls.target).add(offset);orbitCamera.zoom=1;
    controls.update();updateFrustum();setReference(s.ref);
    backdrop.position.set(5,value==='section'||value==='mezz'||value==='lower'?elevation.lower-.245:
      value==='upper'?elevation.upper-.245:-.34,4);
    renderer.shadowMap.needsUpdate=true;invalidate();
  }
  function setReference(anchor){$('reference').href=refPage+'#'+anchor;}
  function updateFrustum(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const ratio=w/h,span=Math.max(scopes[scope].span,scopes[scope].span*1.05/ratio);
    orbitCamera.left=-span*ratio/2;orbitCamera.right=span*ratio/2;orbitCamera.top=span/2;orbitCamera.bottom=-span/2;
    orbitCamera.updateProjectionMatrix();walkCamera.aspect=ratio;walkCamera.updateProjectionMatrix();
  }
  function resize(){
    if(!stage.clientWidth||!stage.clientHeight)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    const light=walking && (coarse.matches||lightWalk);
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,light?1.35:1.85,Math.sqrt((light?1050000:2200000)/(w*h))));
    renderer.setSize(w,h,false);updateFrustum();post?.resize(canvas.width,canvas.height);invalidate();
  }
  function travel(id){
    const v=viewpoints[id];feet.set(v.x,v.y??elevation[v.level],v.z);
    const dx=v.look[0]-v.x,dz=v.look[2]-v.z;
    yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(v.look[1]-feet.y-eyeHeight,Math.hypot(dx,dz));
    walkCamera.position.set(feet.x,feet.y+eyeHeight,feet.z);
    walkCamera.rotation.set(pitch,yaw,0,'YXZ');
    $('destination').value=id;setReference(v.art);
    lockedStatus=locate(feet);$('place').textContent=lockedStatus;invalidate();
  }
  function stopInput(){
    keys.clear();stick.x=stick.y=0;lookPointer=joyPointer=null;
    $('stick').style.transform='';
  }
  function enterWalk(id=scopes[scope].start){
    stopInput();walking=true;controls.enabled=false;
    $('layer-buttons').hidden=true;$('scope-field').hidden=true;$('place-field').hidden=false;$('place').hidden=false;
    $('orbit-tools').hidden=true;$('joystick').hidden=false;$('map-panel').hidden=false;
    $('orbit-mode').setAttribute('aria-pressed','false');$('walk-mode').setAttribute('aria-pressed','true');
    $('walk-mode').textContent='自由漫游';
    $('help').textContent=coarse.matches?'左摇杆移动 · 拖动画面转头':'WASD / 方向键移动 · 拖动或 Q/E 转头 · Esc 返回';
    scene.background.set('#dfe6e4');scene.fog=new THREE.Fog('#dfe6e4',22,60);backdrop.visible=false;
    travel(id);resize();canvas.focus({preventScroll:true});renderer.shadowMap.needsUpdate=true;invalidate();
  }
  function endWalk(){
    if(!walking)return;
    const level=feet.y>2.83?'upper':feet.y< -3.60?'lower':feet.y<-.30?'mezz':'ground';
    walking=false;stopInput();controls.enabled=true;
    $('layer-buttons').hidden=false;$('scope-field').hidden=false;$('place-field').hidden=true;$('place').hidden=true;
    $('orbit-tools').hidden=false;$('joystick').hidden=true;$('map-panel').hidden=true;
    $('orbit-mode').setAttribute('aria-pressed','true');$('walk-mode').setAttribute('aria-pressed','false');$('walk-mode').textContent='进入漫游';
    $('help').textContent=coarse.matches?'单指旋转 · 双指缩放':'拖动旋转 · 滚轮缩放';
    scene.fog=null;scene.background.set('#eeefe7');backdrop.visible=true;
    setScope(level);resize();canvas.focus({preventScroll:true});
  }
  function zoom(factor){
    orbitCamera.zoom=clamp(orbitCamera.zoom*factor,controls.minZoom,controls.maxZoom);
    orbitCamera.updateProjectionMatrix();controls.update();invalidate();
  }
  function tickWalk(dt) {
    let strafe=stick.x,forward=-stick.y;
    if(keys.has('KeyW')||keys.has('ArrowUp'))forward++;
    if(keys.has('KeyS')||keys.has('ArrowDown'))forward--;
    if(keys.has('KeyD')||keys.has('ArrowRight'))strafe++;
    if(keys.has('KeyA')||keys.has('ArrowLeft'))strafe--;
    const turn=Number(keys.has('KeyQ'))-Number(keys.has('KeyE'));
    yaw+=turn*dt*1.55;
    const norm=Math.max(1,Math.hypot(forward,strafe)),s=Math.sin(yaw),c=Math.cos(yaw);
    const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?3.6:2.35;
    const oldX=feet.x,oldZ=feet.z;
    villa.nav.move(feet,(strafe*c-forward*s)*speed*dt/norm,(-forward*c-strafe*s)*speed*dt/norm);
    const head=feet.y+eyeHeight;
    walkCamera.position.x=feet.x;walkCamera.position.z=feet.z;
    walkCamera.position.y=THREE.MathUtils.lerp(walkCamera.position.y,head,1-Math.exp(-dt*20));
    walkCamera.rotation.set(pitch,yaw,0,'YXZ');
    const name=locate(feet);
    if(oldX!==feet.x||oldZ!==feet.z)$('destination').value='';
    if(name!==lockedStatus){
      $('place').textContent=name;lockedStatus=name;
      const nearest=Object.values(viewpoints).find(v=>locate({x:v.x,y:v.y??elevation[v.level],z:v.z})===name);
      setReference(nearest?.art??(feet.y<-.25?'p-mezz':feet.y>2.9?'p-upper':'p-ground'));
    }
    if($('map-panel').open)drawMap(feet,yaw);
    if(Math.hypot(strafe,forward)>.001||turn||Math.abs(walkCamera.position.y-head)>.002)invalidate();
  }
  function draw(now){
    frame=0;if(lost||document.hidden)return;
    const elapsed=(now-last)/1000||1/60;last=now;
    const dt=Math.min(.080,elapsed);
    if(walking && post && !lightWalk && (keys.size||Math.hypot(stick.x,stick.y)>.01)){
      // Ignore pauses and background-tab throttling when estimating GPU throughput.
      if(elapsed<.24)slowFrames=elapsed>.045?slowFrames+1:Math.max(0,slowFrames-1);
      if(slowFrames>15){lightWalk=true;resize();}
    }
    if(villa.updateGate(feet,dt,walking)){renderer.shadowMap.needsUpdate=true;invalidate();}
    if(walking)tickWalk(dt);
    else controls.update(dt);
    direction.copy(orbitCamera.position).sub(controls.target).normalize();
    if(villa.setVisibility(scope,walking,direction,feet))renderer.shadowMap.needsUpdate=true;
    const active=walking?walkCamera:orbitCamera;
    if(post && !coarse.matches && !(walking&&lightWalk))post.render(active);else renderer.render(scene,active);
    if(!walking){
      $('plan').setAttribute('aria-pressed',String(controls.getPolarAngle()<.025));
      $('zoom-in').disabled=orbitCamera.zoom>=controls.maxZoom-.001;
      $('zoom-out').disabled=orbitCamera.zoom<=controls.minZoom+.001;
    }
    if(!status.hidden)status.hidden=true;
  }
  controls.addEventListener('change',invalidate);
  $('scope').onchange=()=>setScope($('scope').value);
  $('destination').onchange=()=>{travel($('destination').value);canvas.focus({preventScroll:true});};
  $('orbit-mode').onclick=endWalk;$('walk-mode').onclick=()=>{if(!walking)enterWalk();else canvas.focus({preventScroll:true});};
  $('zoom-in').onclick=()=>zoom(1.22);$('zoom-out').onclick=()=>zoom(1/1.22);
  $('reset').onclick=()=>setScope(scope);
  $('plan').onclick=()=>setScope(scope,controls.getPolarAngle()>=.025);

  canvas.addEventListener('pointerdown',e=>{
    canvas.focus({preventScroll:true});
    if(!walking||lookPointer!==null||e.button!==0)return;
    lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!walking||e.pointerId!==lookPointer)return;
    yaw-=(e.clientX-lastX)*.0037;pitch=clamp(pitch-(e.clientY-lastY)*.0033,-1.43,1.43);
    lastX=e.clientX;lastY=e.clientY;invalidate();
  });
  const releaseLook=e=>{if(e.pointerId===lookPointer)lookPointer=null;};
  canvas.addEventListener('pointerup',releaseLook);canvas.addEventListener('lostpointercapture',releaseLook);canvas.addEventListener('pointercancel',releaseLook);
  const pad=$('joystick');
  function moveStick(e){
    const r=pad.getBoundingClientRect(),run=r.width*.33;
    const x=(e.clientX-r.left-r.width/2)/run,y=(e.clientY-r.top-r.height/2)/run,len=Math.max(1,Math.hypot(x,y));
    stick.x=x/len;stick.y=y/len;$('stick').style.transform='translate('+stick.x*run+'px,'+stick.y*run+'px)';invalidate();
  }
  pad.addEventListener('pointerdown',e=>{if(!walking||joyPointer!==null)return;joyPointer=e.pointerId;pad.setPointerCapture(e.pointerId);moveStick(e);});
  pad.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)moveStick(e);});
  function releaseJoy(e){if(e.pointerId===joyPointer){joyPointer=null;stick.x=stick.y=0;$('stick').style.transform='';invalidate();}}
  pad.addEventListener('pointerup',releaseJoy);pad.addEventListener('pointercancel',releaseJoy);pad.addEventListener('lostpointercapture',releaseJoy);
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(walking&&e.code==='Escape'){e.preventDefault();endWalk();return;}
    if(e.target.closest?.('select,input,textarea,button,a,summary'))return;
    if(walking&&moveKeys.has(e.code)){e.preventDefault();keys.add(e.code);invalidate();}
    else if(!walking&&e.target===canvas){
      if(e.code==='Home')setScope(scope);
      else if(e.key==='+'||e.key==='=')zoom(1.2);
      else if(e.key==='-')zoom(1/1.2);
      else if(e.key.startsWith('Arrow')){
        e.preventDefault();
        const d=controls.enableDamping;controls.enableDamping=false;
        if(e.key==='ArrowLeft'||e.key==='ArrowRight')controls.rotateLeft(e.key==='ArrowLeft'?.15:-.15);
        else controls.rotateUp(e.key==='ArrowUp'?.10:-.10);
        controls.update();controls.enableDamping=d;invalidate();
      }
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',stopInput);
  document.addEventListener('visibilitychange',()=>{stopInput();if(document.hidden){cancelAnimationFrame(frame);frame=0;}else invalidate();});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancelAnimationFrame(frame);frame=0;stopInput();status.hidden=false;status.textContent='图形上下文暂时中断，正在恢复…';});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;renderer.shadowMap.needsUpdate=true;resize();});
  $('map-panel').addEventListener('toggle',invalidate);
  const planAnchors={'p-ground':'ground','p-lower':'lower','p-mezz':'mezz','p-upper':'upper'};
  function openAnchor(){
    const id=location.hash.slice(1);
    const match=Object.entries(viewpoints).find(([key,v])=>key===id||v.art===id);
    if(match){enterWalk(match[0]);return;}
    if(walking)endWalk();
    setScope(planAnchors[id]??'section');
  }
  window.addEventListener('hashchange',openAnchor);
  new ResizeObserver(resize).observe(stage);openAnchor();resize();
  if(coarse.matches&&!walking)$('help').textContent='单指旋转 · 双指缩放';
}
try{start();}catch(error){console.error(error);status.hidden=false;status.textContent='三维场景未能载入。请用支持 WebGL 2 的浏览器打开并启用图形加速。';document.querySelectorAll('button,select').forEach(b=>b.disabled=true);}
