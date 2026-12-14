import { elevation } from './navigation.js';

const ns='http://www.w3.org/2000/svg';
function shape(name,attributes) {
  const elem=document.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attributes))elem.setAttribute(key,String(value));
  return elem;
}
const rect=(a,b,c,d,fill)=>shape('rect',{x:a,y:c,width:b-a,height:d-c,fill});

// Use the actual walking surfaces and solids. The locator stays aligned with
// the staircase and furniture when their geometry is edited.
export function floorLocator(svg,nav) {
  const drawing=shape('g',{}),marker=shape('g',{id:'walker-mark'});
  marker.append(shape('circle',{r:.32,fill:'#fffdf4'}));
  marker.append(shape('path',{d:'M0 -.53L.24 .25 0 .15 -.24 .25Z',fill:'#a14f2e'}));
  const doorLayer=shape('g',{});
  const moving=nav.blocks.filter(b=>b.moving).map(block=>{
    const symbol=rect(block.x0,block.x1,block.z0,block.z1,'#506355');
    doorLayer.append(symbol);return {block,symbol};
  });
  svg.append(drawing,doorLayer,marker);
  let previous='';
  return (p,yaw)=>{
    const key=p.y< -4.1?'lower':p.y< -1.35?'mezz':p.y<1.64?'ground':'upper';
    if(key!==previous){
      const y=elevation[key];
      svg.setAttribute('viewBox',key==='ground'?'-1.6 -5.8 14.3 19.1':'-.45 -.42 11.55 11.98');
      drawing.replaceChildren();
      for(const s of nav.surfaces) {
        const dy=(s.x1-s.x0)*s.slopeX+(s.z1-s.z0)*s.slopeZ;
        if(Math.min(Math.abs(s.y-y),Math.abs(s.y+dy-y))>.20)continue;
        if(s.outline)drawing.append(shape('polygon',{points:s.outline.map(([x,z])=>x+','+z).join(' '),fill:'#e5e9de'}));
        else drawing.append(rect(s.x0,s.x1,s.z0,s.z1,dy?'#ccaa7d':'#e5e9de'));
        if(dy){
          for(let i=1;i<7;i++){
            const x=s.x0+(s.x1-s.x0)*i/7,z=s.z0+(s.z1-s.z0)*i/7;
            drawing.append(shape('line',s.slopeX?{x1:x,x2:x,y1:s.z0,y2:s.z1,stroke:'#9d8059','stroke-width':.027}:
              {x1:s.x0,x2:s.x1,y1:z,y2:z,stroke:'#9d8059','stroke-width':.027}));
          }
        }
      }
      for(const b of nav.blocks){
        if(b.moving||b.bottom>y+.72||b.top<y+.15)continue;
        const wall=Math.min(b.x1-b.x0,b.z1-b.z0)<.21 && b.top>y+1.5;
        drawing.append(rect(b.x0,b.x1,b.z0,b.z1,wall?'#506355':'#b8c2b2'));
      }
      doorLayer.setAttribute('display',key==='ground'?'inline':'none');
      previous=key;
    }
    if(key==='ground')for(const {block,symbol} of moving)symbol.setAttribute('x',block.x0.toFixed(3));
    marker.setAttribute('transform','translate('+p.x.toFixed(3)+' '+p.z.toFixed(3)+') rotate('+(-yaw*180/Math.PI).toFixed(2)+')');
  };
}
