const fs=require('fs');
const a=fs.readFileSync('E:/AI/Building_PHE_3D2.tsx','utf8').split(/\r?\n/);
const part=(i,j)=>a.slice(i-1,j).join('\n')+'\n';
let s=part(1,3)+part(16,31).replace('BuildingPHE3D','ArkaPHE').replace('Seconds: 28','Seconds: 30').replace('true','false')+
part(56,169).replace('#176375','#0958B2').replace('x<0?C.hot:C.teal','x<0?(y>0?C.hot:"#CB5938"):(y>0?C.warm:C.teal)').replace('p.position.z+.17','p.position.z+.25').replace('p.position.z+.19','p.position.z+.25').replace('opacity:.38','opacity:.24').replace('opacity:.19','opacity:.38')+
part(170,176)+fs.readFileSync('ats-scenes.txt','utf8')+'\n'+part(248,288).replace(/    const positions:[\s\S]*?e.camera.lookAt\(.*?;/,`
    const poses:V3[]=[[6,4.2,12],[3.3,3.8,17],[6.8,2.1,7.6],[8.95,1.58,2.45],[3.1,3,16.9],[5.3,2.9,11.3]];
    const [x,y,z]=poses[index];
    e.camera.position.set(x+.38*Math.sin(local*.68),y,z-.31*smooth(local,0,4));
    e.camera.lookAt(0,index===0?.34:0,0);`)+fs.readFileSync('ats-ui.txt','utf8');
fs.writeFileSync('ArkaPHE.tsx',s);
