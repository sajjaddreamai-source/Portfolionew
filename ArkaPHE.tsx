import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
export const compositionConfig = {
  id: 'ArkaPHE',
  durationInSeconds: 30,
  fps: 30,
  width: 1080,
  height: 1920,
};

const NARRATION_DATA_URI = '';
const SHOW_SUBTITLES = false;
const FONT = 'IRANSans, IRANSansWeb, Yekan Bakh, Vazirmatn, Tahoma, Arial, sans-serif';
const C = {bg:'#061421', white:'#F2F7FA', muted:'#9BB4C5', teal:'#35D7D0', hot:'#FF914D', warm:'#FFC475', steel:'#B8C9D3'};
const clamp = {extrapolateLeft:'clamp' as const, extrapolateRight:'clamp' as const};
const range = (x:number, a:number, b:number, c=0, d=1) => interpolate(x,[a,b],[c,d],clamp);
const smooth = (x:number,a:number,b:number) => {const t=range(x,a,b); return t*t*(3-2*t);};
type V3 = [number,number,number];
// Geometry helpers. Units are arbitrary illustration units, not shop drawings.
type Motion = (seconds:number,local:number)=>void;
type World = {scene:THREE.Scene; root:THREE.Group; motions:Motion[]; owned:THREE.Material[]};
const metal = (color:string, roughness=.36, metalness=.65) => new THREE.MeshStandardMaterial({color,roughness,metalness});
function box(parent:THREE.Object3D,p:V3,size:V3,material:THREE.Material) {
  const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material); m.position.set(...p); parent.add(m); return m;
}
function ball(parent:THREE.Object3D,p:V3,r:number,material:THREE.Material) {
  const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),material);m.position.set(...p);parent.add(m);return m;
}
function rod(parent:THREE.Object3D,a:V3,b:V3,r:number,material:THREE.Material) {
  const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),delta=q.clone().sub(p);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),12),material);
  m.position.copy(p.add(q).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());parent.add(m);return m;
}
function path(parent:THREE.Object3D,points:V3[],radius:number,material:THREE.Material) {
  const line=new THREE.CurvePath<THREE.Vector3>();
  for(let i=1;i<points.length;i++) line.add(new THREE.LineCurve3(new THREE.Vector3(...points[i-1]),new THREE.Vector3(...points[i])));
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(line,Math.max(20,points.length*8),radius,8,false),material));
  return line;
}
function flow(w:World,parent:THREE.Object3D,points:V3[],color:string,count=10,speed=.16,radius=.055) {
  const pipeMat=metal(color,.32,.28);w.owned.push(pipeMat);
  const curve=path(parent,points,radius,pipeMat);
  const dotMat=new THREE.MeshBasicMaterial({color:new THREE.Color(color).lerp(new THREE.Color('white'),.65)});w.owned.push(dotMat);
  const visibleCount=Math.max(3,Math.ceil(count*.5));
  const dots=Array.from({length:visibleCount},()=>ball(parent,[0,0,0],radius*1.12,dotMat));
  w.motions.push((t)=>dots.forEach((dot,i)=>dot.position.copy(curve.getPointAt(((t*speed+i/visibleCount)%1+1)%1))));
}
function plateShape() {
  const s=new THREE.Shape();const x=1.03,y=1.63,r=.14;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  for(const px of [-.69,.69])for(const py of [-1.19,1.19]){const h=new THREE.Path();h.absarc(px,py,.145,0,Math.PI*2,true);s.holes.push(h);}
  return new THREE.ExtrudeGeometry(s,{depth:.038,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.012,bevelThickness:.012,curveSegments:8});
}
function phe(w:World,exploded=false) {
  const g=new THREE.Group();
  const frame=metal('#0958B2',.32,.7), steel=metal(C.steel,.32,.8), dark=metal('#263E4B',.5,.45);
  w.owned.push(frame,steel,dark);
  const geo=plateShape();
  const grooves:number[]=[];
  for(let i=0;i<13;i++){const y=-.91+i*.145;grooves.push(-.81,y,0,0,y-.27,0,0,y-.27,0,.81,y,0);}
  const grooveGeo=new THREE.BufferGeometry();grooveGeo.setAttribute('position',new THREE.Float32BufferAttribute(grooves,3));
  const grooveMat=new THREE.LineBasicMaterial({color:'#557E92'});w.owned.push(grooveMat);
  const n=exploded?7:12;const spacing=exploded?.50:.075;
  const plateMaterial=exploded?new THREE.MeshStandardMaterial({color:C.steel,metalness:.45,roughness:.35,transparent:true,opacity:.24,depthWrite:false}):steel;
  if(exploded)w.owned.push(plateMaterial);
  const plates:THREE.Group[]=[];
  for(let i=0;i<n;i++){
    const p=new THREE.Group();p.position.z=-.95+i*spacing;
    p.add(new THREE.Mesh(geo,plateMaterial));
    const lines=new THREE.LineSegments(grooveGeo,grooveMat);lines.position.z=.065;p.add(lines);g.add(p);plates.push(p);
    if(exploded&&i<n-1){
      const col=i%2===0?C.hot:C.teal;
      const mat=new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:.38,roughness:.6,side:THREE.DoubleSide,depthWrite:false});w.owned.push(mat);
      const channel=new THREE.Mesh(new THREE.PlaneGeometry(1.52,2.0),mat);channel.position.set(0,0,p.position.z+.25);g.add(channel);
      const dir=i%2===0?-1:1;
      for(const x of [-.46,0,.46])flow(w,g,[[x,-dir*.89,p.position.z+.25],[x,dir*.89,p.position.z+.19]],col,3,.27,.034);
    }
  }
  const frontZ=-.95+(n-1)*spacing+.2;
  if(!exploded){box(g,[0,0,-1.13],[2.34,3.64,.23],frame);box(g,[0,0,frontZ],[2.34,3.64,.26],frame);}
  else {box(g,[0,0,-1.2],[2.28,3.57,.2],frame);}
  for(const x of [-1.18,1.18])for(const y of [-1.33,1.33]){
    rod(g,[x,y,-1.5],[x,y,frontZ+.18],.052,dark);
    if(!exploded){const nut=new THREE.Mesh(new THREE.CylinderGeometry(.106,.106,.12,6),steel);nut.rotation.x=Math.PI/2;nut.position.set(x,y,frontZ+.22);g.add(nut);}
  }
  if(!exploded){
    for(const x of [-.69,.69])for(const y of [-1.19,1.19]){
      const p:V3=[x,y,frontZ+.25];rod(g,p,[x,y,frontZ+.74],.17,steel);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.155,.045,8,24),steel);ring.position.set(x,y,frontZ+.76);g.add(ring);
      ball(g,[x,y,frontZ+.75],.115,new THREE.MeshBasicMaterial({color:x<0?(y>0?C.hot:"#CB5938"):(y>0?C.warm:C.teal)}));
    }
    box(g,[-.85,-1.99,-.5],[.25,.4,1.7],frame);box(g,[.85,-1.99,-.5],[.25,.4,1.7],frame);
    box(g,[0,.1,frontZ+.15],[1.25,.45,.025],dark);
    for(let i=0;i<5;i++)box(g,[-.44+i*.22,.1,frontZ+.18],[.105,.18,.015],steel);
  }
  return g;
}
function plinth(w:World,parent:THREE.Object3D,width=10,depth=6){const m=metal('#102D3C',.75,.2);w.owned.push(m);box(parent,[0,-2.48,0],[width,.18,depth],m);}
function boiler(w:World,parent:THREE.Object3D,p:V3,scale=.75){
  const g=new THREE.Group();g.position.set(...p);g.scale.setScalar(scale);parent.add(g);
  const shell=metal('#C3D0D7',.35,.5),dark=metal('#173C4B'),hot=metal(C.hot,.4,.2);w.owned.push(shell,dark,hot);
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(.67,.67,2.3,24),shell);g.add(drum);
  box(g,[0,-.15,.65],[.65,.75,.1],dark);box(g,[0,.02,.715],[.4,.09,.02],hot);
  rod(g,[.3,1.1,0],[.3,1.9,0],.14,dark);rod(g,[.3,1.9,0],[.9,1.9,0],.14,dark);
  for(const x of [-.4,.4])box(g,[x,-1.3,0],[.13,.5,.65],dark);
}
function building(w:World,parent:THREE.Object3D,p:V3,floors=5,scale=1){
  const g=new THREE.Group();g.position.set(...p);g.scale.setScalar(scale);parent.add(g);
  const wall=metal('#DFE8E8',.6,.18),slab=metal('#2F566A',.5,.4),glass=metal('#22657A',.22,.35);w.owned.push(wall,slab,glass);
  const slabs:THREE.Group[]=[];
  for(let i=0;i<floors;i++){
    const floor=new THREE.Group();floor.position.y=-1.9+i*.9;g.add(floor);slabs.push(floor);
    box(floor,[0,0,0],[2.65,.12,1.85],slab);box(floor,[0,.43,-.65],[2.46,.78,.12],wall);
    for(const x of [-1.18,1.18])box(floor,[x,.43,0],[.15,.78,1.65],wall);
    for(const x of [-.78,0,.78]){box(floor,[x,.43,.73],[.58,.61,.06],glass);box(floor,[x-.35,.43,.73],[.08,.78,.12],wall);}
  }
  box(g,[0,-2.03,0],[3.0,.14,2.2],slab);box(g,[0,-1.85+floors*.9,0],[2.9,.15,2.0],wall);
  return {g,slabs};
}
function appExchanger(w:World){
  const g=phe(w);g.position.set(-2.6,-.45,.15);g.scale.setScalar(.67);w.root.add(g);
  const adapter=metal(C.steel,.25,.8);w.owned.push(adapter);
  for(const x of [-.69,.69])for(const y of [-1.19,1.19])rod(g,[x,y,.83],[x,y,1.35],.13,adapter);
  return g;
}
function primaryLoop(w:World){
  boiler(w,w.root,[-4.55,-.78,-.55],.7);
  flow(w,w.root,[[-4.55,-.01,-.55],[-4.55,1.48,-.55],[-3.06,1.48,-.55],[-3.06,.347,1.05]],C.hot,12,.12);
  flow(w,w.root,[[-3.06,-1.247,1.05],[-3.06,-1.75,1.05],[-4.55,-1.75,.7],[-4.55,-1.45,-.55]],'#D7794E',10,.12);
}
// App-side port endpoints: x=-2.138; upper y=.347; lower y=-1.247; z=1.05.
function buildWorld(index:number):World {
  const scene=new THREE.Scene(),root=new THREE.Group();scene.add(root);
  const w:World={scene,root,motions:[],owned:[]};
  scene.add(new THREE.AmbientLight('#D7F0FF',1.6));
  const key=new THREE.DirectionalLight('#FFF3E1',3.7);key.position.set(4,7,8);scene.add(key);
  const rim=new THREE.DirectionalLight('#4ADBD5',2.5);rim.position.set(-6,3,-5);scene.add(rim);
  const fill=new THREE.DirectionalLight('#A7CFFF',1.5);fill.position.set(5,0,2);scene.add(fill);
  const chrome=metal('#D3E5ED',.26,.51), ivory=metal('#DFE6EF',.42,.15);
  if(index===0){
    building(w,root,[1.15,-.15,-.66],5,1.08);
    const m=phe(w);m.scale.setScalar(.84);m.position.set(-1.48,-.4,1.02);root.add(m);
    flow(w,root,[[-.9,.6,1.83],[.27,.6,1.83],[.27,2.1,1.83],[.27,2.1,.29]],C.warm,11,.22);
    flow(w,root,[[2.6,-1.98,1.8],[-.9,-1.98,1.8],[-.9,-1.4,1.8]],C.teal,10,.23);
    plinth(w,root,6.65,4.7);
    w.motions.push((t,l)=>{root.rotation.y=-.44+.36*smooth(l,0,3.4)});
  }
  if(index===1||index===4){
    appExchanger(w);primaryLoop(w);
    root.position.x=.33;
    plinth(w,root,10.3,4.6);
    const base=metal('#23516A');
    box(root,[2.55,-2.14,-.32],[2.65,.23,2.36],ivory);
    box(root,[2.55,-2,-.32],[2.31,.065,2.04],base);
    for(let i=0;i<4;i++)for(let j=0;j<6;j++)
      box(root,[1.54+i*.67,-1.65+j*.702,-1.47],[.654,.69,.085],metal((i+j)%2?'#23465F':'#274B61',.74,.06));
    const route:V3[]=[[-2.138,.347,1.05],[-2.138,.347,1.43],[.06,.347,1.43],[.06,.347,-.91],[3.32,.347,-.91],[3.32,1.86,-.91],[2.34,1.86,-.91],[2.34,1.69,-.91]];
    flow(w,root,route,C.warm,25,.182,.075);
    flow(w,root,[[4.47,-1.247,1.43],[-2.138,-1.247,1.43],[-2.138,-1.247,1.05]],C.teal,19,.175,.075);
    for(const x of [-.9,1,3.96])rod(root,[x-.052,-1.247,1.43],[x+.052,-1.247,1.43],.107,chrome);
    rod(root,[2.34,1.7,-.91],[2.34,1.56,-.91],.48,chrome);
    rod(root,[2.34,1.56,-.91],[2.34,1.52,-.91],.435,base);
    const drops=new THREE.MeshBasicMaterial({color:'#B2EEFF',transparent:true,opacity:.83});
    for(let i=0;i<69;i++){
      const x=Math.cos(i*2.4)*.39*Math.sqrt(i/69),z=Math.sin(i*2.4)*.39*Math.sqrt(i/69);
      const d=ball(root,[0,0,0],.021,drops);d.scale.y=3;
      w.motions.push(t=>{const f=(i*.373+t*.89)%1;
        d.position.set(2.34+x*(1+.46*f),1.46-3.34*f,-.91+z*(1+.46*f))});
    }
    w.motions.push((t,l)=>{root.rotation.y=(index===1?-.3:.08)+.19*smooth(l,0,4);});
  }
  if(index===2||index===3){
    const pack=phe(w,true);root.add(pack);pack.position.z=-.49;
    const pulse=metal('#FFBA45',.35,.04);
    pulse.emissive.set('#FF8B25');pulse.emissiveIntensity=1.5;
    for(let i=0;i<6;i++){
      const sign=i%2?-1:1, z=-.7+.5*i;
      const mat=new THREE.MeshBasicMaterial({color:sign>0?'#FFAC72':'#67FFFA'});
      for(let j=0;j<3;j++){
        const cone=new THREE.Mesh(new THREE.ConeGeometry(.094,.2,16),mat);
        pack.add(cone);cone.rotation.z=sign>0?Math.PI:0;
        w.motions.push(t=>cone.position.set(0,sign*(.87-1.74*((t*.39+j/3)%1)),z));
      }
      if(i===5)continue;
      // Thermal arrows point from a hot channel to each adjacent cold one.
      for(const y of [-.58,0,.58]){
        const arrow=new THREE.Group();pack.add(arrow);
        rod(arrow,[0,0,-.165],[0,0,.063],.024,pulse);
        const tip=new THREE.Mesh(new THREE.ConeGeometry(.078,.145,14),pulse);
        tip.rotation.x=Math.PI/2;tip.position.z=.121;arrow.add(tip);
        arrow.position.set(.66,y,z+.25);arrow.rotation.y=sign>0?0:Math.PI;
        w.motions.push((t,l)=>{arrow.visible=index===3;arrow.scale.setScalar(.88+.16*Math.sin(l*6-y*3))});
      }
    }
    w.motions.push((t,l)=>{
      root.rotation.y=index===2?-.32+.62*smooth(l,.1,6):.086+.12*Math.sin(l*.65);
      pack.scale.z=index===2?.37+.63*smooth(l,0,2.7):1;
      pack.position.z=-.49*pack.scale.z;
    });
  }
  if(index===5){
    const m=phe(w);root.add(m);m.position.x=-1.42;m.scale.setScalar(.92);
    const p=new THREE.Mesh(plateShape(),chrome);p.position.set(.77,0,.06);root.add(p);
    for(let i=0;i<15;i++){
      const y=-.87+i*.126;
      for(const side of [-1,1])rod(p,[side*.87,y,.06],[0,y-.34,.06],.043,chrome);
    }
    const gasket=new THREE.Group();root.add(gasket);gasket.position.set(2.38,0,1.04);
    const rubber=metal('#162734',.55,.09);
    path(gasket,[[-.94,-1.2,0],[-.94,1.22,0],[-.69,1.52,0],[.69,1.52,0],[.94,1.22,0],[.94,-1.22,0],[.69,-1.52,0],[-.69,-1.52,0],[-.94,-1.2,0]],.064,rubber);
    for(const x of [-.69,.69])for(const y of [-1.19,1.19]){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.221,.055,12,48),rubber);ring.position.set(x,y,0);gasket.add(ring)}
    w.motions.push((t,l)=>{p.rotation.y=-.25+.32*smooth(l,0,4);gasket.rotation.y=-.36+.19*smooth(l,0,4);root.rotation.y=-.26+.26*smooth(l,0,4);});
  }
  return w;
}

function disposeWorld(w:World){
  const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(w.owned);
  w.scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)geometries.add(m.geometry);if(m.material){(Array.isArray(m.material)?m.material:[m.material]).forEach(v=>materials.add(v));}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}

// A synchronous, frame-driven WebGL render avoids a browser-time animation loop.
const View3D:React.FC<{frame:number;index:number;local:number}>=({frame,index,local})=>{
  const host=useRef<HTMLDivElement>(null);
  const engine=useRef<{renderer:THREE.WebGLRenderer;camera:THREE.PerspectiveCamera;world:World;index:number}|null>(null);
  const {fps}=useVideoConfig();
  const [handle]=useState(()=>delayRender('Preparing the procedural 3D scene'));
  const released=useRef(false);
  useLayoutEffect(()=>{
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(1);renderer.setSize(1080,1110);renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
    const camera=new THREE.PerspectiveCamera(35,1080/1110,.1,100);
    engine.current={renderer,camera,world:buildWorld(index),index};
    host.current?.appendChild(renderer.domElement);
    return()=>{const e=engine.current;if(e){disposeWorld(e.world);e.renderer.dispose();e.renderer.domElement.remove();}engine.current=null;};
  },[]);
  useLayoutEffect(()=>{
    const e=engine.current;if(!e)return;
    if(e.index!==index){disposeWorld(e.world);e.world=buildWorld(index);e.index=index;}
    const t=frame/fps;

    const poses:V3[]=[[6,4.2,14.4],[3.3,3.8,20.8],[6.8,2.1,7.6],[8.95,1.58,2.45],[3.1,3,21.4],[5.3,2.9,12.6]];
    const [x,y,z]=poses[index];
    e.camera.position.set(x+.38*Math.sin(local*.68),y,z-.31*smooth(local,0,4));
    e.camera.lookAt(0,index===0?.34:0,0);
    e.world.motions.forEach(fn=>fn(t,local));
    const enter=.94+.06*smooth(local,0,.8);e.world.root.scale.multiplyScalar(enter);
    e.renderer.render(e.world.scene,e.camera);
    e.world.root.scale.divideScalar(enter);
    e.renderer.getContext().finish();
    if(!released.current){continueRender(handle);released.current=true;}
  },[frame,index,local,fps,handle]);
  return <div ref={host} style={{position:'absolute',top:365,left:0,width:1080,height:1110}}/>;
};

// Seconds, shot, optional voice-over script. No on-screen subtitles.
export const narration=[
  [0,'طرز کار مبدل حرارتی در تأسیسات ساختمان'],
  [3.4,'تا حالا فکر کردی آب گرم مصرفی ساختمون چطور بدون ترکیب شدن با آب موتورخونه گرم می‌شه؟'],
  [9.4,'داخل مبدل حرارتی صفحه‌ای، آب گرم موتورخونه و آب سرد مصرفی در کانال‌های مجزا و به‌صورت یکی در میون جریان پیدا می‌کنن.'],
  [16.9,'حرارت از طریق صفحات فلزی نازک منتقل می‌شه، بدون اینکه دو سیال با هم ترکیب بشن.'],
  [22.1,'در نتیجه، آب گرم مصرفی ساختمان تأمین می‌شه.'],
  [25.4,'آرکا تجهیز صدر، تولیدکننده و تأمین‌کننده قطعات مبدل حرارتی صفحه‌ای.']
] as const;
export const ArkaPHE:React.FC=()=>{
 const frame=useCurrentFrame(),t=frame/useVideoConfig().fps;
 const index=narration.filter(a=>t>=a[0]).length-1;
 const local=t-narration[index][0],end=narration[index+1]?.[0]??31;
 const opacity=(index?smooth(local,0,.24):1)*(1-smooth(t,end-.19,end));
 const label=['طرز کار مبدل حرارتی','دو مدار مجزا','کانال‌های یکی‌درمیان','انتقال حرارت','آب گرم مصرفی','آرکا تجهیز صدر'][index];
 return <AbsoluteFill style={{background:'radial-gradient(ellipse at 48% 43%,#164a71,#071c33 57%,#030f22)',color:C.white,fontFamily:FONT,textAlign:'center'}}>
   <div style={{opacity,position:'absolute',inset:0}}>
     <View3D frame={frame} local={local} index={index}/>
     <div dir="rtl" style={{position:'absolute',top:205,width:'100%',fontSize:index===5?93:76,fontWeight:800,lineHeight:1.55}}>
       {label}
       {index===0&&<div style={{color:C.hot,fontSize:67}}>در تأسیسات ساختمان</div>}
       <div style={{width:104,height:6,borderRadius:6,background:C.hot,margin:'26px auto'}}/>
     </div>
     <div dir="rtl" style={{position:'absolute',width:'100%',top:1420,fontSize:48,fontWeight:700,lineHeight:1.65}}>
      {index===2&&<><span style={{color:C.hot}}>↓ آب موتورخانه</span>　<span style={{color:C.teal}}>↑ آب مصرفی</span></>}
      {index===3&&<span style={{color:C.warm}}>پیکان زرد • جهت انتقال گرما</span>}
      {index===5&&<>تولیدکننده و تأمین‌کننده قطعات<br/><span style={{color:C.hot,fontSize:57}}>مبدل حرارتی صفحه‌ای</span></>}
      {SHOW_SUBTITLES&&<div style={{fontSize:35,margin:'0 80px'}}>{narration[index][1]}</div>}
     </div>
   </div>
   {NARRATION_DATA_URI&&<Audio src={NARRATION_DATA_URI}/>}
 </AbsoluteFill>
};
export default ArkaPHE;
