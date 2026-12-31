// Bloodoath — textures, models and world. Everything here is generated in code.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C={iron:0x24262b,ironD:0x121317,bone:0xcfc6b4,boneD:0x8f8878,steel:0x9aa3ad,ember:0xff2c14,emberHot:0xff9a5c,teal:0x9fe8a8,tealHot:0xe6ffd8,blood:0x6e100c,bloodD:0x34090a,shell:0x77787a,shellD:0x3b3a3c,joint:0x141214,fog:0x1f1110};

/* ---------- tileable noise + texture baking ---------- */
const H=new Float32Array(65536); {let s=7; for(let i=0;i<65536;i++){s=(s*16807)%2147483647;H[i]=s/2147483647;}}
const hash=(x,y,k)=>H[(x*374+y*7919+k*1013)&65535];
function vn(x,y,p,k){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),m=n=>((n%p)+p)%p,x0=m(xi),x1=m(xi+1),y0=m(yi),y1=m(yi+1);
  const a=hash(x0,y0,k),b=hash(x1,y0,k),c=hash(x0,y1,k),d=hash(x1,y1,k);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(u,v,p,o,k=0){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(u*p,v*p,p,k+i);t+=a;a*=.5;p*=2;}return s/t;}
const canvasTex=(c,srgb,rep)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;}return t;};
function bake(N,height,color,emis,strength=3){
  const h=new Float32Array(N*N); for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]=height(x/N,y/N);
  const mk=f=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,r=f(x,y,h[y*N+x]);d[i]=r[0];d[i+1]=r[1];d[i+2]=r[2];d[i+3]=255;}g.putImageData(im,0,0);return c;};
  const at=(x,y)=>h[((y+N)%N)*N+(x+N)%N];
  return{map:canvasTex(mk((x,y,v)=>color(x/N,y/N,v)),true,true),
    normalMap:canvasTex(mk((x,y)=>{const dx=(at(x-1,y)-at(x+1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(dx,dy,1);return[(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255];}),false,true),
    emissiveMap:emis?canvasTex(mk((x,y,v)=>emis(x/N,y/N,v)),true,true):null};
}
const mix=(a,b,t)=>a+(b-a)*t, sat=v=>v<0?0:v>1?1:v;

export function makeMaterials(low){
  const N=low?256:512;
  const crack=(u,v)=>sat(1-Math.abs(fbm(u,v,5,4,3)-.5)*26);
  const ground=bake(N,(u,v)=>fbm(u,v,6,5)*.9-crack(u,v)*.35,(u,v,h)=>{const g=fbm(u,v,14,3,9),k=.45+h*.75,c=1-crack(u,v)*.75;const w=sat((fbm(u,v,4,3,33)-.52)*7);return[mix(mix(66,96,g),92,w)*k*c,mix(mix(60,84,g),16,w)*k*c,mix(mix(58,80,g),13,w)*k*c];},(u,v)=>{const c=Math.pow(crack(u,v),3)*sat((fbm(u,v,3,2,21)-.54)*6);return[230*c,30*c,8*c];},7);
  const brick=(u,v)=>{const r=Math.floor(v*8),o=r%2*.125,bx=((u+o)*4)%1,by=(v*8)%1;return{e:Math.min(sat(Math.min(bx,1-bx)*22),sat(Math.min(by,1-by)*11)),id:hash(Math.floor(((u+o)*4)%4),r,5)};};
  const wall=bake(N,(u,v)=>brick(u,v).e*.55+fbm(u,v,10,4,2)*.4,(u,v,h)=>{const b=brick(u,v),k=(.35+b.id*.3+h*.5)*mix(.45,1,b.e),s=fbm(u,v*.4,8,3,14);const st=sat((fbm(u*2%1,v*.5,8,3,24)-.55)*5)*.8;return[mix(mix(92,116,s),84,st)*k,mix(mix(86,106,s),24,st)*k,mix(mix(82,100,s),20,st)*k];},null,5);
  const plate=bake(256,(u,v)=>fbm(u,v,24,3,4)*.35+fbm(u*1,v,5,3,8)*.3,(u,v,h)=>{const k=.72+h*.55;return[255*k,255*k,255*k].map(x=>Math.min(255,x));},null,2);
  const L=o=>new THREE.MeshLambertMaterial(o), S=o=>new THREE.MeshStandardMaterial(o), B=(c,k=1,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),...o});
  const add={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false};
  return{
    ground:L({map:ground.map,normalMap:ground.normalMap,emissiveMap:ground.emissiveMap,emissive:0xffffff,emissiveIntensity:1.1,vertexColors:true}),
    wall:L({map:wall.map,normalMap:wall.normalMap}),
    rock:L({map:ground.map,normalMap:ground.normalMap,color:0xc8ccd4}),
    pale:S({map:plate.map,normalMap:plate.normalMap,color:0x8d8272,roughness:.6,metalness:.2}),
    metal:S({map:plate.map,color:0x3a4046,roughness:.45,metalness:.8}),
    gear:S({vertexColors:true,map:plate.map,normalMap:plate.normalMap,normalScale:new THREE.Vector2(.5,.5),roughness:.42,metalness:.65}),
    foe:S({vertexColors:true,map:plate.map,normalMap:plate.normalMap,normalScale:new THREE.Vector2(.7,.7),roughness:.36,metalness:.55}),
    teal:B(C.teal,1.8), ember:B(C.ember,1.9), hot:B(C.emberHot,2),
    beamT:B(C.teal,.5,{...add,side:THREE.DoubleSide}), beamE:B(C.ember,.6,{...add,side:THREE.DoubleSide}), add,
  };
}

/* ---------- geometry helpers ---------- */
const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler();
export function P(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  let g=geo.index?geo.toNonIndexed():geo.clone(); m4.compose(new THREE.Vector3(x,y,z),q.setFromEuler(eu.set(rx,ry,rz)),new THREE.Vector3(1,1,1)); g.applyMatrix4(m4);
  const n=g.attributes.position.count,a=new Float32Array(n*3),c=new THREE.Color(color); for(let i=0;i<n;i++)c.toArray(a,i*3); g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g;}
export const RB=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2.1,h/2.1,d/2.1));
export const CY=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s);
export const SP=(r,a=12,b=9)=>new THREE.SphereGeometry(r,a,b);
const TO=(r,t,a=6,b=20,arc=Math.PI*2)=>new THREE.TorusGeometry(r,t,a,b,arc);
export const merge=l=>mergeGeometries(l);
// a human skull, facing +Z, radius ~s
export function skull(s,x=0,y=0,z=0,rx=0,ry=0,rz=0,lo=false,c=C.bone){const g=SP(1,lo?8:12,lo?6:9);g.scale(.8,.86,1);const j=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s));
  const D=0x0a0606,B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ev=lo?SP(1,6,4):SP(1,8,6);ev.scale(.25,.23,.2);const l=[P(g,c,0,.12,-.12),P(B(1.18,.2,.4),c,0,.08,.62),P(B(.78,.52,.56),c,0,-.42,.5),P(B(.24,.16,.62),c,.48,-.24,.36,0,-.22),P(B(.24,.16,.62),c,-.48,-.24,.36,0,.22),P(B(.72,.2,.5),c,0,-.98,.42,.12),P(B(.12,.62,.3),c,.33,-.72,.2,.1),P(B(.12,.62,.3),c,-.33,-.72,.2,.1),P(B(.6,.5,.5),D,0,-.7,.32),
    P(ev,D,.31,-.08,.78),P(ev,D,-.31,-.08,.78),P(new THREE.ConeGeometry(.12,.26,3),D,0,-.3,.8),P(B(.6,.09,.1),D,0,-.79,.72)];
  if(!lo)for(let i=-3;i<4;i++)l.push(P(B(.07,.15,.06),0xb8ab90,i*.095,-.71,.76),P(B(.07,.12,.06),0xb8ab90,i*.095,-.86,.7));const o=merge(l);o.applyMatrix4(j);return o;}
export function boxUV(w,h,d,s=.22){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const[a,b]=f[i>>2];u.setXY(i,u.getX(i)*a*s,u.getY(i)*b*s);}return g;}

/* ---------- player weapons ---------- */
export function buildCannon(M){
  const root=new THREE.Group(),model=new THREE.Group();root.add(model);
  const g=[P(RB(.075,.09,.3,.015),C.iron,0,.075,-.07),P(CY(.034,.04,.26,8),C.steel,0,.082,-.33,Math.PI/2),P(CY(.05,.05,.05,8),C.ironD,0,.082,-.45,Math.PI/2),
    P(RB(.05,.15,.065,.015),C.ironD,0,-.02,.01,.28),P(CY(.062,.062,.12,10),C.boneD,0,.06,-.13,0,0,Math.PI/2),P(RB(.03,.03,.2,.01),C.iron,0,.135,-.08),
    P(RB(.088,.03,.16,.01),C.blood,0,.03,-.14),P(RB(.02,.03,.03,.005),C.steel,0,.15,-.17),
    // gauntlet
    P(RB(.115,.1,.13,.03),C.ironD,0,-.035,.055),P(RB(.13,.05,.11,.02),C.blood,0,.02,.075),P(CY(.062,.085,.24,8),C.blood,0,-.03,.23,Math.PI/2),skull(.034,0,.068,.115,-.5),skull(.045,-.078,.06,-.13,0,-1.2),P(TO(.078,.012),C.iron,0,-.03,.16),P(TO(.088,.014),C.iron,0,-.03,.33)];
  for(let i=0;i<4;i++)g.push(P(CY(.045,.045,.012,8),C.ironD,0,.082,-.24-i*.04,Math.PI/2));
  model.add(new THREE.Mesh(merge(g),M.gear));
  model.add(new THREE.Mesh(merge([P(RB(.09,.012,.1,.004),0xffffff,0,.085,-.13),P(RB(.018,.018,.16),0xffffff,.05,-.005,.22),P(RB(.018,.018,.16),0xffffff,-.05,-.005,.22),P(TO(.036,.006,5,12),0xffffff,0,.082,-.477)]),M.ember));
  const c=document.createElement('canvas');c.width=128;c.height=64;const tex=canvasTex(c,true);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.075,.0375),new THREE.MeshBasicMaterial({map:tex,fog:false}));scr.position.set(0,.142,.065);scr.rotation.x=-.5;model.add(scr);
  const muzzle=new THREE.Object3D();muzzle.position.set(0,.082,-.5);model.add(muzzle);
  root.userData={model,muzzle,kick:0,shown:'',draw(t){if(t===this.shown)return;this.shown=t;const x=c.getContext('2d');x.fillStyle='#140804';x.fillRect(0,0,128,64);x.fillStyle='#ff9a3c';x.font='700 50px Rajdhani,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,36);tex.needsUpdate=true;}};return root;
}
// Twin-saw polearm. Haft runs along -Z, discs spin about X.
export function buildSaw(M){
  const root=new THREE.Group(),model=new THREE.Group();root.add(model);
  const g=[P(CY(.022,.026,1.05,8),C.ironD,0,0,-.25,Math.PI/2),skull(.045,0,0,.3),P(RB(.11,.1,.24,.025),C.iron,0,0,-.62),P(RB(.13,.05,.18,.015),C.blood,0,.05,-.6),skull(.068,0,.135,-.55,-.25),
    P(RB(.018,.09,.34,.008),C.iron,.052,0,-.8),P(RB(.018,.09,.34,.008),C.iron,-.052,0,-.8),P(CY(.05,.05,.13,10),C.steel,0,0,-.92,0,0,Math.PI/2),
    P(TO(.29,.02,6,14,1.9),C.iron,0,0,-.92,0,Math.PI/2,1.1),
    P(RB(.12,.1,.13,.03),C.ironD,0,0,.01),P(RB(.13,.05,.11,.02),C.blood,0,.055,.02),P(CY(.062,.085,.22,8),C.blood,0,-.06,.13,1.1)];
  for(let i=0;i<5;i++)g.push(P(TO(.027,.006,5,10),C.boneD,0,0,-.12-i*.07));
  for(const x of[-.04,.04])g.push(P(CY(.014,.018,.16,6),C.steel,x,.11,-.58,-.5));
  model.add(new THREE.Mesh(merge(g),M.gear));
  model.add(new THREE.Mesh(merge([P(RB(.115,.022,.18,.005),0xffffff,0,-.015,-.62),P(CY(.026,.026,.14,8),0xffffff,0,0,-.92,0,0,Math.PI/2)]),M.ember));
  const s=new THREE.Shape(),T=22;for(let i=0;i<T;i++){const a=i/T*6.2832,b=(i+.75)/T*6.2832;const f=i?'lineTo':'moveTo';s[f](Math.cos(a)*.215,Math.sin(a)*.215);s.lineTo(Math.cos(b)*.262,Math.sin(b)*.262);}s.closePath();
  for(let i=0;i<3;i++){const a=i*2.094,h=new THREE.Path();h.absarc(Math.cos(a)*.125,Math.sin(a)*.125,.04,0,6.283,true);s.holes.push(h);}
  const dg=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false});dg.translate(0,0,-.006);dg.rotateY(Math.PI/2);const discs=[];
  const dm=new THREE.MeshStandardMaterial({color:0xe4e9ee,metalness:.55,roughness:.35,emissive:C.ember,emissiveIntensity:0});
  for(const x of[-.022,.022]){const d=new THREE.Mesh(dg,dm);d.position.set(x,0,-.92);model.add(d);discs.push(d);}
  const halo=new THREE.Mesh(new THREE.RingGeometry(.2,.285,40),new THREE.MeshBasicMaterial({...M.add,color:C.ember,opacity:0,side:THREE.DoubleSide}));halo.rotation.y=Math.PI/2;halo.position.z=-.92;model.add(halo);
  const tro=new THREE.InstancedMesh(skull(.036),M.gear,9),d3=new THREE.Object3D();for(let i=0;i<9;i++){d3.position.set((i%3-1)*.034,-.052-(i%2)*.012,-.14-i*.043);d3.rotation.set(-.3+(i%2)*.3,(i%3-1)*.7,(i%3-1)*.4);d3.updateMatrix();tro.setMatrixAt(i,d3.matrix);}tro.count=0;tro.frustumCulled=false;model.add(tro);
  const o=z=>{const e=new THREE.Object3D();e.position.set(0,0,z);model.add(e);return e;};
  root.userData={model,tro,discs,dm,halo,tip:o(-.95),outer:o(-1.18),inner:o(-.7),spin:0,heat:0};return root;
}

/* ---------- enemies (face +Z) ---------- */
const W=0xffffff;
export function buildFoes(){
  const F={};
  const leg=(s=1)=>merge([P(CY(.075*s,.06*s,.42,8),C.joint,0,-.2,0),P(SP(.075*s,8,6),C.shellD,0,-.42,.01),P(RB(.13*s,.4,.15*s,.04),C.shell,0,-.62,.0),P(RB(.14*s,.08,.27*s,.03),C.joint,0,-.86,.05)]);
  const head=(y)=>[P(CY(.05,.07,.12,8),C.joint,0,y-.17,0),skull(.135,0,y,.03),P(RB(.05,.3,.24,.02),C.shellD,.135,y-.02,-.05,0,.2),P(RB(.05,.3,.24,.02),C.shellD,-.135,y-.02,-.05,0,-.2),P(RB(.28,.06,.26,.02),C.shellD,0,y+.14,-.05,-.15),P(RB(.26,.3,.06,.02),C.shellD,0,y-.02,-.16)],eyes=y=>[P(SP(.021,6,5),W,.042,y-.01,.145),P(SP(.021,6,5),W,-.042,y-.01,.145)];
  F.rifle={torso:merge([P(CY(.24,.16,.44,8),C.joint,0,1.38,0),P(RB(.17,.25,.12,.03),C.shell,.1,1.46,.18,0,.3),P(RB(.17,.25,.12,.03),C.shell,-.1,1.46,.18,0,-.3),P(RB(.26,.04,.1,.01),C.shellD,0,1.27,.17),P(RB(.22,.04,.1,.01),C.shellD,0,1.2,.15),P(TO(.15,.025,5,14),C.shellD,0,1.61,0,Math.PI/2),P(CY(.13,.15,.2,8),C.joint,0,1.09,0),P(RB(.32,.15,.24,.05),C.shellD,0,.96,0),P(RB(.3,.36,.14,.04),C.joint,0,1.4,-.22),P(SP(.13,8,6),C.shell,-.33,1.54,0),P(SP(.13,8,6),C.shell,.33,1.54,0),...head(1.8)]),
    glow:merge([...eyes(1.8),P(CY(.05,.05,.03,10),W,0,1.42,.235,Math.PI/2),P(RB(.04,.22,.02),W,.09,1.42,-.295),P(RB(.04,.22,.02),W,-.09,1.42,-.295)]),
    armR:merge([P(CY(.05,.05,.3,7),C.joint,0,-.14,0),P(RB(.1,.1,.32,.03),C.shell,0,-.26,.16),P(RB(.08,.13,.5,.02),C.joint,0,-.22,.45),P(CY(.028,.028,.42,8),C.steel,0,-.2,.86,Math.PI/2),P(CY(.05,.05,.06,8),C.shellD,0,-.2,1.05,Math.PI/2)]),
    armL:merge([P(CY(.05,.05,.3,7),C.joint,0,-.14,0),P(RB(.1,.1,.4,.03),C.shell,-.08,-.26,.2,0,-.5)]),leg:leg(),pv:{arm:[.34,1.52],leg:[.13,.92]},muz:[-.34,1.32,1.1]};
  F.sentry=F.rifle;
  F.bulwark={torso:merge([P(CY(.36,.24,.5,8),C.shell,0,1.42,0),P(RB(.52,.3,.18,.06),C.shell,0,1.52,.2),P(CY(.18,.2,.2,8),C.joint,0,1.08,0),P(RB(.44,.18,.32,.05),C.shellD,0,.95,0),P(RB(.44,.44,.22,.05),C.joint,0,1.45,-.28),P(RB(.34,.24,.38,.07),C.shell,-.47,1.64,0,0,0,.25),P(RB(.34,.24,.38,.07),C.shell,.47,1.64,0,0,0,-.25),...head(1.86)]),
    glow:merge([...eyes(1.86),P(CY(.07,.07,.03,10),W,0,1.46,.3,Math.PI/2),P(RB(.3,.04,.02),W,0,1.5,-.4)]),
    armR:merge([P(CY(.08,.07,.32,7),C.joint,0,-.16,0),P(RB(.18,.18,.6,.04),C.shellD,0,-.3,.3),P(CY(.07,.07,.4,8),C.joint,0,-.28,.75,Math.PI/2),P(CY(.09,.09,.08,8),C.steel,0,-.28,.95,Math.PI/2)]),
    armL:merge([P(CY(.08,.07,.32,7),C.joint,0,-.16,0),P(RB(.14,.14,.45,.04),C.shell,.05,-.28,.22)]),
    shield:merge([P(RB(1.0,1.5,.07,.03),C.shell,.12,-.45,.52),P(RB(.8,.12,.1,.03),C.shellD,.12,.1,.54),P(RB(.8,.12,.1,.03),C.shellD,.12,-1.0,.54),skull(.2,.12,-.4,.6),skull(.09,-.2,-.42,.6),skull(.09,.44,-.42,.6)]),leg:leg(1.35),pv:{arm:[.48,1.6],leg:[.18,.92]},muz:[-.48,1.3,1]};
  const pl=merge([P(CY(.06,.045,.36,7),C.joint,0,-.14,.05,-.5),P(RB(.09,.4,.1,.03),C.shell,0,-.42,.06,.3),P(new THREE.ConeGeometry(.05,.18,6),C.steel,0,-.66,.05,Math.PI-.4)]);
  F.stalker={torso:merge([P(RB(.4,.32,.62,.1),C.shell,0,.82,.16),P(RB(.28,.26,.5,.08),C.joint,0,.78,-.35),skull(.17,0,.94,.66,.2),P(new THREE.ConeGeometry(.05,.4,5),C.shellD,0,1.08,.1,-.9),P(new THREE.ConeGeometry(.05,.34,5),C.shellD,0,1.04,-.15,-.9),P(CY(.03,.01,.6,6),C.joint,0,.86,-.85,-1.2)]),
    glow:merge([P(SP(.028,6,5),W,.053,.91,.81),P(SP(.028,6,5),W,-.053,.91,.81),P(RB(.03,.03,.5),W,.21,.86,.14),P(RB(.03,.03,.5),W,-.21,.86,.14)]),armR:pl,armL:pl,leg:pl,pv:{arm:[.2,.8,.35],leg:[.18,.8,-.45]},muz:[0,.9,.9]};
  // The Castellan (authored at ~2 m, scaled up in game)
  F.boss={torso:merge([P(CY(.38,.19,.6,10),C.joint,0,1.45,0),P(RB(.3,.34,.2,.05),C.shell,.18,1.6,.2,0,.35),P(RB(.3,.34,.2,.05),C.shell,-.18,1.6,.2,0,-.35),P(RB(.42,.05,.16,.02),C.shellD,0,1.36,.2),P(RB(.36,.05,.16,.02),C.shellD,0,1.27,.17),P(TO(.24,.04,6,16),C.shellD,0,1.79,0,Math.PI/2),P(CY(.14,.24,.22,8),C.joint,0,1.08,0),P(CY(.22,.46,.5,10),C.shellD,0,.82,0),P(RB(.4,.5,.24,.05),C.joint,0,1.5,-.3),
      P(RB(.42,.3,.46,.09),C.shell,-.58,1.74,0,0,0,.3),P(RB(.42,.3,.46,.09),C.shell,.58,1.74,0,0,0,-.3),P(RB(.46,.07,.5,.02),C.shellD,-.63,1.6,0,0,0,.3),P(RB(.46,.07,.5,.02),C.shellD,.63,1.6,0,0,0,-.3),P(new THREE.ConeGeometry(.08,.5,6),C.steel,-.6,2.05,0,0,0,.35),P(new THREE.ConeGeometry(.08,.5,6),C.steel,.6,2.05,0,0,0,-.35),...head(2.0),P(TO(.42,.025,6,28),C.steel,0,2.05,-.22),...[-2,-1,0,1,2].map(k=>skull(.085,Math.sin(k*.62)*.44,2.05+Math.cos(k*.62)*.44,-.18,0,0,-k*.62)),skull(.1,.2,1.02,.27),skull(.1,-.2,1.02,.27),skull(.12,0,.96,.33)]),
    glow:merge([...eyes(2),P(TO(.37,.014,5,28),W,0,2.05,-.22),P(SP(.11,12,8),W,0,1.52,.26),P(RB(.03,.3,.02),W,.2,.8,.38),P(RB(.03,.3,.02),W,-.2,.8,.38)]),
    armR:merge([P(CY(.09,.08,.45,8),C.joint,0,-.2,0),P(RB(.2,.42,.22,.05),C.shell,0,-.55,.05),P(CY(.035,.035,1.7,8),C.steel,0,-.75,.35,Math.PI/2),P(RB(.4,.44,.5,.06),C.shellD,0,-.75,1.1),P(RB(.46,.1,.56,.03),C.steel,0,-.75,1.1)]),
    armL:merge([P(CY(.09,.08,.45,8),C.joint,0,-.2,0),P(RB(.24,.26,.7,.05),C.shell,0,-.5,.25),P(CY(.05,.05,.3,7),C.joint,.07,-.5,.7,Math.PI/2),P(CY(.05,.05,.3,7),C.joint,-.07,-.5,.7,Math.PI/2)]),leg:leg(1.5),pv:{arm:[.58,1.68],leg:[.2,.92]},muz:[.58,1.2,1]};
  return F;
}

/* ---------- sky ---------- */
export function buildSky(low){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=fbm(i/n,j/n,5,5,30)*255,k=(j*n+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255;}x.putImageData(im,0,0);
  const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0},fl:{value:0},n:{value:canvasTex(c,false,true)},hz:{value:new THREE.Color(C.fog)}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform float t,fl;uniform sampler2D n;uniform vec3 hz;
    void main(){vec3 r=normalize(d);float h=max(r.y,0.);vec3 c=mix(vec3(.13,.035,.024),vec3(.016,.006,.007),pow(h,.45));
      float st=step(.9985,fract(sin(dot(floor(r*190.),vec3(12.9,78.2,37.7)))*43758.5));c+=st*vec3(.4,.22,.18)*smoothstep(.1,.4,h);
      // broken moon and its ring
      vec3 pd=normalize(vec3(.42,.36,-.83));vec3 px=normalize(cross(pd,vec3(.25,1.,.1))),py=cross(px,pd);vec2 p=vec2(dot(r,px),dot(r,py))/.17;float f=step(0.,dot(r,pd));float q=dot(p,p);
      float disc=(1.-smoothstep(.97,1.,q))*f;vec3 nn=vec3(p,sqrt(max(0.,1.-q)));float li=max(dot(nn,normalize(vec3(-.75,.45,.25))),0.);float cr=texture2D(n,p*.32+.4).r;
      vec3 mo=vec3(.72,.16,.1)*(.3+cr*1.1)*li+vec3(1.,.32,.06)*smoothstep(.52,.6,cr)*.35*(1.-li);c=mix(c,mo,disc);
      float e=length(vec2(p.x,p.y*4.2));float ring=smoothstep(1.35,1.4,e)*(1.-smoothstep(2.1,2.2,e))*f;ring*=.35+.65*fract(e*6.);if(!(p.y>0.&&q<1.))c+=ring*vec3(.26,.1,.07);
      c+=vec3(.16,.03,.015)*exp(-max(0.,sqrt(q)-1.)*2.2)*f;
      vec2 uv=r.xz/(r.y+.16);float a=texture2D(n,uv*.07+t*.0022).r,b=texture2D(n,uv*.17-t*.0035).r;float cl=smoothstep(.44,.78,a*.65+b*.42)*smoothstep(.0,.16,r.y);
      c=mix(c,mix(vec3(.022,.011,.011),vec3(.135,.05,.038),b)+fl*vec3(.95,.5,.4)*a,cl*.9);
      c+=vec3(1.,.12,.03)*.5*exp(-h*9.)*pow(max(0.,dot(normalize(r.xz+1e-5),vec2(-.5,-.866))),3.);
      c=mix(hz,c,smoothstep(-.01,.13,r.y));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const m=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),mat);m.renderOrder=-10;m.frustumCulled=false;return m;
}
export {fbm,canvasTex};
