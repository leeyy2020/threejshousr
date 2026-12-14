import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Fine contact at furniture joints and cut walls on desktop. Touch devices use
// the floor occlusion atlases and render straight to the antialiased canvas.
export function ambientPass(renderer,scene,orbit,walk) {
  const target=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:2});
  const composer=new EffectComposer(renderer,target);
  const beauty=new RenderPass(scene,orbit);
  const depthCameras=[orbit.clone(),walk.clone()];
  const ao=new GTAOPass(scene,depthCameras[0],32,32,undefined,
    {radius:.64,thickness:.40,distanceExponent:1.2,distanceFallOff:1,scale:1.45,samples:12},
    {radius:4,samples:8,rings:2});
  ao.blendIntensity=.80;
  composer.addPass(beauty);composer.addPass(ao);composer.addPass(new OutputPass());
  scene.traverse(obj=>{
    if(obj.isMesh && (obj.material.transparent || obj.material.alphaTest>0 || obj.isReflector))obj.layers.set(1);
  });
  orbit.layers.enable(1);walk.layers.enable(1);
  return {
    resize(w,h) {
      composer.setPixelRatio(1);composer.setSize(w,h);
      const k=Math.min(.65,850/Math.max(w,h));ao.setSize(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));
    },
    render(camera) {
      const perspective=camera.isPerspectiveCamera?1:0;
      const depth=depthCameras[perspective];
      camera.updateMatrixWorld();depth.copy(camera,false);depth.layers.set(0);
      beauty.camera=camera;ao.camera=depth;
      if(ao.gtaoMaterial.defines.PERSPECTIVE_CAMERA!==perspective){
        ao.gtaoMaterial.defines.PERSPECTIVE_CAMERA=perspective;ao.gtaoMaterial.needsUpdate=true;
      }
      composer.render();
    },
  };
}
