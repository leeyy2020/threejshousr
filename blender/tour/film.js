import * as T from 'three';
import {loadHouse} from '../walk/model.js';
import route from './route.json';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(86,9/16,.046,70);
const canvas=document.createElement('canvas');
const gl=new T.WebGLRenderer({canvas,powerPreference:'high-performance',preserveDrawingBuffer:true});
scene.background=new T.Color('#bfd6e5');
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
let update,rt,left,right;
const fx=new T.ShaderMaterial({
  uniforms:{pic:{value:null},before:{value:null},after:{value:null},depthTex:{value:null},unit:{value:new T.Vector2()},focal:{value:1.}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
  varying vec2 v;
  uniform vec2 unit;
  uniform sampler2D pic,depthTex,before,after;
  uniform float focal;
  float depth(vec2 q){return .046/(1.-texture2D(depthTex,q).x*(1.-.046/70.));}
  vec3 world(vec2 q){return vec3((q-.5)*vec2(.5625,1.)/focal,-1.)*depth(q);}
  float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
    vec3 c=.4*texture2D(pic,v).rgb+.3*(texture2D(before,v).rgb+texture2D(after,v).rgb);
    vec3 pos=world(v);
    float z=-pos.z;
    vec3 norm=normalize(cross(dFdx(pos),dFdy(pos)));
    float ao=0.;
    float seed=noise(floor(gl_FragCoord.xy*.5));
    float radius=min(.103,.52*focal/max(z,.1));
    vec2 disk=vec2(cos(seed*6.283),sin(seed*6.283));
    for(int i=0;i<20;i++){
      float u=(float(i)+.35)/20.;
      vec2 q=v+disk*vec2(1.77778,1.)*radius*(.027+.973*u*u);
      vec3 diff=world(q)-pos;
      float dist=length(diff);
      ao+=max(0.,dot(norm,diff)/(dist+.0001)-.124)*(1.-smoothstep(.09,.54,dist))*smoothstep(.001,.009,dist);
      disk=mat2(-.73737,.67549,-.67549,-.73737)*disk;
    }
    vec2 o=unit*3.;
    vec3 glow=vec3(0.);
    for(int i=0;i<8;i++){
      vec3 sampleCol=texture2D(pic,v+o).rgb;
      glow+=max(sampleCol-.777,vec3(0.));
      o=mat2(.86,.86,-.86,.86)*o;
    }
    c*=1.-clamp(ao*.048,0.,.28);
    c+=glow*.039;
    float grey=dot(c,vec3(.22,.69,.09));
    c=mix(vec3(grey),c,.946);
    c=(c-.47)*1.042+.481;
    c+=vec3(.010,.003,-.003)*sin(clamp(c,0.,1.)*3.1416);
    c*=1.-.109*dot(v-.5,v-.5);
    c+=(noise(gl_FragCoord.xy)-.5)*.009;
    gl_FragColor=vec4(c,1.);
  }`
});
post.add(new T.Mesh(new T.PlaneGeometry(2,2),fx));
window.startFilm=async width=>{
 const height=width*16/9;
 gl.setSize(width,height);
 rt=new T.WebGLRenderTarget(width,height,{samples:4,depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType)});
 left=new T.WebGLRenderTarget(width,height,{samples:2});
 right=left.clone();
 fx.uniforms.before.value=left.texture;fx.uniforms.after.value=right.texture;
 rt.texture.colorSpace=T.NoColorSpace;
 fx.uniforms.pic.value=rt.texture;fx.uniforms.depthTex.value=rt.depthTexture;
 fx.uniforms.unit.value.set(1/width,1/height);
 update=await loadHouse(window.houseData,scene,true);
 const shaders=new Set();
 scene.traverse(o=>{if(o.material?.uniforms?.light)shaders.add(o.material)});
 for(const m of shaders){
   m.fragmentShader=m.fragmentShader.replace('float alpha=style.x;',`
     float fill=0.;
     if(p.y>-.15 && p.y<2.93 && p.x<2.25 && p.z>8.27)
       fill=.51+.24*max(0.,dot(N,normalize(vec3(.94,2.46,9.05)-p)));
     if(p.y< -3.07 && p.z<3.15 && p.x<6.99)
       fill=.33+.2*max(0.,dot(N,normalize(vec3(4.,-3.42,1.4)-p)));
     if(p.y>3.08 && p.y<6.15 && p.z<3.49 && p.x>4.53 && p.x<6.13)
       fill=.26+.24*max(0.,dot(N,normalize(vec3(5.27,5.87,1.4)-p)));
     if(p.x>6.99 && p.z<2.80 && p.y<2.9 && p.y> -3.)fill=.16;
     if(fill>0.)col=mix(col,base*(.83+.12*lit+.09*N.y),fill);
     if(style.y>.99 && base.r>.75)col*=.80+.17*N.y;
     float alpha=style.x;`);
 }
 // The gate is closed during the tour. Mirrors are only needed in their own rooms.
 const ctx=gl.getContext();return ctx.getParameter(ctx.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
};
window.frameFilm=(i)=>{
 const pose=route.frames[i],cut=route.cuts.find(c=>i>=c.start&&i<c.end);
 const a=route.frames[Math.max(i-1,cut.start)],b=route.frames[Math.min(i+1,cut.end-1)];
 const [x,h,z,,, ,fov]=pose;
 update({x,y:h-1.45,z},0);
 camera.fov=fov;camera.updateProjectionMatrix();
 fx.uniforms.focal.value=.5/Math.tan(fov*Math.PI/360);
 for(const [target,t] of [[left,-.097],[right,.097],[rt,0]]){
   const [X,Y,Z,tx,ty,tz]=pose.map((v,j)=>v+t*(b[j]-a[j]));
   camera.position.set(X,Y,Z);camera.lookAt(tx,ty,tz);
   gl.setRenderTarget(target);gl.render(scene,camera);
 }
 gl.setRenderTarget(null);gl.render(post,ortho);
 return canvas.toDataURL('image/jpeg',.975).split(',')[1];
};
