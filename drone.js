// The spectator's camera, as everyone else sees it: a floating skull whose eyes are two brass telescopes.
import * as THREE from 'three';
import {P,CY,TO,SP,merge,skull} from './art.js';
const BR=0xa87a34,DK=0x2a2622,ST=0x6b6660;
export function buildDrone(M){const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const fixed=[skull(.2,0,0,0,0,0,0,'mid')];
  // iron band round the crown with a lamp on top, and two small lift fans at the temples
  fixed.push(P(TO(.172,.011,6,28),DK,0,.075,-.02,Math.PI/2));for(let i=0;i<10;i++){const a=i*.6283;fixed.push(P(SP(.011,6,5),BR,Math.sin(a)*.176,.075,-.02+Math.cos(a)*.176));}
  fixed.push(P(CY(.03,.042,.05,10),DK,0,.215,-.02),P(CY(.006,.006,.16,5),ST,.045,.27,-.07,0,0,-.15));
  const fans=[];for(const s of[-1,1]){fixed.push(P(CY(.014,.014,.1,8),ST,s*.2,.05,-.03,0,0,Math.PI/2),P(TO(.075,.011,6,20),BR,s*.3,.05,-.03,Math.PI/2),P(CY(.018,.018,.03,8),DK,s*.3,.05,-.03));const f=new THREE.Mesh(merge([0,1,2].map(i=>P(new THREE.BoxGeometry(.125,.004,.022),0x8c857a,0,0,0,.35,i*1.047))),M.tank);f.position.set(s*.3,.05,-.03);body.add(f);fans.push(f);}
  const b=new THREE.Mesh(merge(fixed),M.gear);b.castShadow=true;body.add(b);
  // each eye is three nested tubes. They slide out as the viewer zooms in
  const eyes=[],lm=new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.35,1.15)}),lg=new THREE.CircleGeometry(.0235,18);
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.066,.018,.125);e.rotation.y=s*.03;const tube=(r,l,c)=>{const q=[P(CY(r,r,l,16),c,0,0,l/2,Math.PI/2),P(TO(r,.0045,6,18),DK,0,0,l),P(TO(r,.0035,6,18),DK,0,0,l*.45)];const m=new THREE.Mesh(merge(q),M.tank);m.castShadow=true;return m;};
    const a=tube(.05,.065,BR),c=tube(.041,.1,ST),d=tube(.033,.105,BR),n=new THREE.Mesh(lg,lm);n.position.z=.106;const rim=new THREE.Mesh(P(TO(.035,.008,8,20),BR),M.tank);rim.position.z=.104;d.add(n,rim);e.add(a);a.add(c);c.add(d);body.add(e);eyes.push({e,c,d});}
  const top=new THREE.Mesh(SP(.021,10,8),lm);top.position.set(0,.247,-.02);body.add(top);
  const cv=document.createElement('canvas');cv.width=256;cv.height=48;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false}));tag.scale.set(.8,.15,1);tag.position.y=.42;g.add(tag);let nm=null,ex=0;const look=new THREE.Object3D();
  return{g,body,eyes,name(n){if(n===nm)return;nm=n;const c=cv.getContext('2d');c.clearRect(0,0,256,48);c.font='600 30px Rajdhani,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.8)';c.strokeText(n,128,24,250);c.fillStyle='#7ff0dc';c.fillText(n,128,24,250);tx.needsUpdate=true;},
    // k is how far the eyes are extended, 0 to 1
    step(dt,t,at,k){ex+=(k-ex)*Math.min(1,dt*5);for(let i=0;i<2;i++){const q=eyes[i],w=ex+.05*Math.sin(t*1.3+i*2.1);q.c.position.z=-.014+.075*Math.max(0,w);q.d.position.z=.002+.085*Math.max(0,w);q.d.rotation.z=(i?-1:1)*ex*2.4;}look.position.copy(g.position);look.lookAt(at);g.quaternion.slerp(look.quaternion,Math.min(1,dt*9));body.position.y=Math.sin(t*1.9)*.03;body.rotation.z=Math.sin(t*1.1)*.05;for(const f of fans)f.rotation.y+=dt*38;},
    dispose(){g.removeFromParent();tx.dispose();tag.material.dispose();}};}
