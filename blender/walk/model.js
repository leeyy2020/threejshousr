import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

function roomMirrors(scene){
  const shader={...Reflector.ReflectorShader,fragmentShader:
    Reflector.ReflectorShader.fragmentShader.replace('#include <colorspace_fragment>','')};
  function mirror(geometry,x,y,z,angle){
    const mesh=new Reflector(geometry,{textureWidth:640,textureHeight:640,color:0xb0b6b5,clipBias:.002,multisample:0,shader});
    mesh.position.set(x,y,z);mesh.rotation.y=angle;scene.add(mesh);return mesh;
  }
  const gym=mirror(new T.PlaneGeometry(3.39,2.19),10.477,1.29,9,-Math.PI/2);
  const vanity=mirror(new T.PlaneGeometry(1.33,.91),.116,4.66,2.28,Math.PI/2);
  const shape=new T.Shape();
  shape.moveTo(-.245,0);shape.lineTo(.245,0);shape.lineTo(.245,1.49);
  shape.absarc(0,1.49,.245,0,Math.PI,false);shape.closePath();
  const arch=mirror(new T.ShapeGeometry(shape),1.227,3.185,3.77,0);
  arch.rotation.x=-.025;
  return p=>{
    gym.visible=Math.abs(p.y)<.1&&p.z>6.4&&p.x>5.9;
    vanity.visible=p.y>3&&p.z<3.66&&p.x<4.5;
    arch.visible=p.y>3&&p.z>=3.66&&p.z<7.2&&p.x<4.62;
  };
}


const vertexShader=`
attribute vec3 tint;
attribute vec3 finish;
varying vec3 p,n,base,style;
varying vec2 atlas;
void main(){
  p=(modelMatrix*vec4(position,1.)).xyz;
  n=normal; base=tint;style=finish;atlas=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const fragmentShader=`
uniform sampler2D light;
varying vec3 p,n,base,style;
varying vec2 atlas;
float hash(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
void main(){
  vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
  vec3 V=normalize(cameraPosition-p);
  float lit=max(0.,dot(N,normalize(vec3(-.55,1.,-.82))));
  float fres=pow(1.-abs(clamp(dot(V,N),-1.,1.)),3.);
  float ambient=.84+.13*N.y+.14*lit;
  vec3 col=base*ambient;
  if(atlas.x>0.){
    vec3 c=texture2D(light,atlas).rgb;
    col=mix(c,base*ambient,.075);
    if(style.z<-.5){
      if(style.z> -1.5) col=mix(col,base*ambient,.72);
      else {
        bool wood=style.z< -2.5;
        vec2 size=wood?vec2(1.6,.165):vec2(.9);
        vec2 tile=p.xz/size;
        if(wood)tile.x+=floor(tile.y)*.41;
        vec2 d=abs(fract(tile+.5)-.5)*size;
        vec2 aa=max(fwidth(p.xz),vec2(.0001));
        vec2 seam=(1.-smoothstep(vec2(0.),aa+.001,d))*min(vec2(1.),.002/aa);
        col*=1.-max(seam.x,seam.y)*.23;
        if(wood)col+=.012*sin(p.z*360.+sin(p.x*6.+p.z*17.)*1.9);
      }
    }
  }
  if(style.z>.01)col=base*style.z;
  if(style.y>0.){
    vec3 R=reflect(-V,N);
    float window=smoothstep(.91,1.,dot(R,normalize(vec3(.18,.34,-.8))));
    col+=style.y*(vec3(.16,.18,.20)*fres+window*.19+max(0.,R.y)*.034);
  }
  if(style.x<.9){
    col=mix(col,vec3(.83,.92,.94),.39*fres);
  }
  float alpha=style.x;
  if(alpha<.2)alpha+=.23*fres;
  col+=.011*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(col,alpha);
}`;

export async function loadHouse(data,scene,reflect){
  const updateMirrors=reflect?roomMirrors(scene):()=>{};
  const bytes=Uint8Array.from(atob(data.mesh),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const [bin,texture]=await Promise.all([new Response(stream).arrayBuffer(),new T.TextureLoader().loadAsync(data.light)]);
  data.mesh=data.light=null;
  texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
  const mat=new T.ShaderMaterial({uniforms:{light:{value:texture}},vertexShader,fragmentShader,side:T.DoubleSide});
  const glass=mat.clone();glass.uniforms.light.value=texture;
  glass.transparent=true;glass.depthWrite=false;glass.forceSinglePass=true;
  const lut=data.palette.map(([k,rgb])=>{
    const alpha={railGlass:.083,glass:.051,frosted:.49,sheer:.63,veil:.41}[k]??1;
    const spec={railGlass:.55,glass:.52,metal:1,mirror:1,brass:.75,tile:.48,plank:.27,quartz:.61,porcelain:.62,frame:.28,black:.35,screen:.86,windowDark:1}[k]??0;
    const glow={duvet:-1,tile:-2,bathTile:-2,terrace:-2,plank:-3,ember:1.16,lightline:1.14,whiteLight:1.19,shade:1.06,lens:1.16}[k]??0;
    const c=new T.Color(...rgb).convertLinearToSRGB();
    if(k==='mirror')c.setRGB(.64,.69,.70);
    if(k==='glassEdge')c.setRGB(.31,.42,.42);
    return [...c.toArray(),alpha,spec,glow];
  });
  let off=0,gate,street;
  const view=new DataView(bin);
  for(const [key,count,total] of data.groups){
    const geo=new T.BufferGeometry();
    const pos=new Float32Array(3*count),norm=new Int8Array(3*count),tint=new Uint8Array(3*count),style=new Float32Array(3*count),uv=new Uint16Array(2*count);
    for(let i=0;i<count;i++,off+=14){
      const l=lut[view.getUint8(off+9)];
      for(let j=0;j<3;j++){
        pos[i*3+j]=view.getUint16(off+j*2,true)/820-(j===1?8:30);
        norm[i*3+j]=view.getInt8(off+6+j);
        tint[i*3+j]=Math.round(l[j]*255);
        style[i*3+j]=l[j+3];
      }
      uv[i*2]=view.getUint16(off+10,true);uv[i*2+1]=view.getUint16(off+12,true);
    }
    for(const [name,arr,n,normalized] of [['position',pos,3,false],['normal',norm,3,true],['uv',uv,2,true],['tint',tint,3,true],['finish',style,3,false]])
      geo.setAttribute(name,new T.BufferAttribute(arr,n,normalized));
    geo.setIndex(new T.BufferAttribute(new Uint32Array(bin.slice(off,off+4*total)),1));
    off+=4*total;
    const mesh=new T.Mesh(geo,key==='glass'?glass:mat);
    if(key==='gate')gate=mesh;
    if(key==='street')street=mesh;
    scene.add(mesh);
  }
  const block=data.nav.blocks.find(b=>b.moving);
  let open=0,demand=false;
  return (feet,dt)=>{
    updateMirrors(feet);street.visible=feet.y>-.6;
    demand=Math.abs(feet.y)<.36&&Math.hypot(feet.x-6.99,feet.z+3.75)<(demand?2.28:1.86);
    const next=open+Math.sign(+demand-open)*Math.min(dt*3,Math.abs(+demand-open));
    const changed=next!==open;open=next;
    gate.position.x=-open*1.49;
    block.x0=6.28+gate.position.x;block.x1=block.x0+1.40;
    return changed;
  };
}
