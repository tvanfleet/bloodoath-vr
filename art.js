// Bloodoath — textures, models and world. Everything here is generated in code.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import SK from './skull.js';
export const C={iron:0x6b6f73,ironD:0x35383b,leather:0x31251c,steelD:0x969b9f,bone:0xd8ccb4,boneD:0x8f8878,steel:0x9aa3ad,ember:0xff6a1e,emberHot:0xffc07a,teal:0x9fe8a8,tealHot:0xe6ffd8,blood:0x5a5552,bloodD:0x2b2625,shell:0x6f7376,shellD:0x3d4043,joint:0x141214,fog:0x23282c};

/* ---------- tileable noise + texture baking ---------- */
const H=new Float32Array(65536); {let s=7; for(let i=0;i<65536;i++){s=(s*16807)%2147483647;H[i]=s/2147483647;}}
const hash=(x,y,k)=>H[(x*374+y*7919+k*1013)&65535];
function vn(x,y,p,k){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),m=n=>((n%p)+p)%p,x0=m(xi),x1=m(xi+1),y0=m(yi),y1=m(yi+1);
  const a=hash(x0,y0,k),b=hash(x1,y0,k),c=hash(x0,y1,k),d=hash(x1,y1,k);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(u,v,p,o,k=0){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(u*p,v*p,p,k+i);t+=a;a*=.5;p*=2;}return s/t;}
const canvasTex=(c,srgb,rep)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;}return t;};
function bake(N,height,color,emis,strength=3,rough=null){
  const h=new Float32Array(N*N); for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]=height(x/N,y/N);
  const mk=f=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,r=f(x,y,h[y*N+x]);d[i]=r[0];d[i+1]=r[1];d[i+2]=r[2];d[i+3]=255;}g.putImageData(im,0,0);return c;};
  const at=(x,y)=>h[((y+N)%N)*N+(x+N)%N];
  return{map:canvasTex(mk((x,y,v)=>color(x/N,y/N,v)),true,true),
    normalMap:canvasTex(mk((x,y)=>{const dx=(at(x-1,y)-at(x+1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(dx,dy,1);return[(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255];}),false,true),
    roughnessMap:rough?canvasTex(mk((x,y,v)=>{const r=rough(x/N,y/N,v)*255;return[r,r,r];}),false,true):null,emissiveMap:emis?canvasTex(mk((x,y,v)=>emis(x/N,y/N,v)),true,true):null};
}
const mix=(a,b,t)=>a+(b-a)*t, sat=v=>v<0?0:v>1?1:v;

// Wear, rust, scratches and wet blood added in the shader, in object space, plus bright worn edges from surface curvature.
let GN=null;function gritTex(){if(GN)return GN;const n=256,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,i=(y*n+x)*4;d[i]=fbm(u,v,5,5,100)*255;d[i+1]=fbm(u,v,40,3,110)*255;
    const w=fbm(u,v,7,2,125)*.16;let b=0;for(let k=0;k<26;k++){const cx=hash(k,1,130),cy=hash(k,2,130),r=.008+Math.pow(hash(k,3,130),3)*.085;let dx=Math.abs(u-cx),dy=Math.abs(v-cy);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);b=Math.max(b,sat((r-(Math.hypot(dx,dy*.72)+w-.08))*70));}d[i+2]=b*255;d[i+3]=Math.pow(1-Math.abs(fbm(u,v*.12%1,26,2,140)*2-1),14)*255;}
  GN=new THREE.DataTexture(d,n,n);GN.wrapS=GN.wrapT=THREE.RepeatWrapping;GN.generateMipmaps=true;GN.minFilter=THREE.LinearMipmapLinearFilter;GN.magFilter=THREE.LinearFilter;GN.anisotropy=4;GN.needsUpdate=true;return GN;}
export function grit(m,o){m.userData.g=o;m.onBeforeCompile=s=>{s.uniforms.gN={value:gritTex()};s.uniforms.gP={value:new THREE.Vector4(o.sc,o.edge,o.blood,o.rust)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP,oN;varying float oB;').replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;oN=normal;oB=step(1.5,uv.x);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 oP,oN;varying float oB;uniform sampler2D gN;uniform vec4 gP;vec4 tri(vec3 p,vec3 w){return texture2D(gN,p.zy)*w.x+texture2D(gN,p.xz)*w.y+texture2D(gN,p.xy)*w.z;}vec4 gA,gB;float gE,gR,gK,gM;`)
   .replace('#include <color_fragment>',`#include <color_fragment>
    {vec3 w=pow(abs(normalize(oN)),vec3(4.));w/=w.x+w.y+w.z;vec3 p=oP*gP.x;gA=tri(p,w);gB=tri(p*2.7+.37,w);gM=smoothstep(.008,.03,diffuseColor.b)*(1.-smoothstep(1.3,1.7,diffuseColor.r/max(diffuseColor.b,.001)));float mt=gM*(1.-oB)*smoothstep(.03,.06,max(diffuseColor.r,diffuseColor.b));
    float cv=length(fwidth(normalize(vNormal)))/max(length(fwidth(vViewPosition)),1e-5);gE=smoothstep(gP.y*.55,gP.y*1.5,cv)*smoothstep(.3,.55,gA.r*.7+gB.g*.4)*mt;
    gR=smoothstep(.5,.68,gA.r*.72+gB.g*.34)*gP.w*(1.-oB)*(1.-gE);gK=smoothstep(.4,.75,gA.b*.85+gB.b*.28)*gP.z*mix(1.,.5,oB);
    float sc=smoothstep(.72,.95,gB.a)*mt*.55;vec3 c=diffuseColor.rgb*mix(.5+gA.r*.95,1.,oB)*(.82+gB.g*.36);
    c=mix(c,vec3(.17,.075,.03)*(.5+gB.g),gR*.75);c=mix(c,vec3(.6,.6,.58),max(gE*.9,sc*.6));c=mix(c,vec3(.105,.004,.003),clamp(gK*1.7,0.,1.));diffuseColor.rgb=c;}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*(.7+gB.g*.6),.62,oB);roughnessFactor=mix(roughnessFactor,.92,gR);roughnessFactor=mix(roughnessFactor,.3,gE*.8);roughnessFactor=mix(roughnessFactor,.13,clamp(gK*1.6,0.,1.));')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-oB;metalnessFactor*=gM;metalnessFactor=mix(metalnessFactor,.1,max(gR*.9,clamp(gK*1.6,0.,1.)));')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float hh=(gA.r*.9+gB.g*.35+gK*.5)*(1.-oB)*.0022/gP.x;vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec3 r1=cross(Y,normal),r2=cross(normal,X);float dt=dot(X,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr);}');
};m.customProgramCacheKey=()=>'grit';return m;}
let LITE=false;
export function makeMaterials(low){LITE=low;
  const N=low?256:512;
  const crack=(u,v)=>sat(1-Math.abs(fbm(u,v,5,4,3)-.5)*26);
  const NG=low?512:1024,peb=(u,v,n,k)=>{const x=u*n,y=v*n,xi=Math.floor(x),yi=Math.floor(y);let b=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=((xi+i)%n+n)%n,c=((yi+j)%n+n)%n,r=hash(a,c,k+2);if(r<.35)continue;const dx=xi+i+hash(a,c,k)-x,dy=yi+j+hash(a,c,k+1)-y,an=r*40,cx=dx*Math.cos(an)+dy*Math.sin(an),cy=dy*Math.cos(an)-dx*Math.sin(an),d=Math.max(Math.abs(cx)*1.25,Math.abs(cy),Math.abs(cx+cy)*.8)/(.14+r*.34);if(d<b)b=d;}return b>=1?0:Math.min(1,(1-b)*2.2);};
  const pc=new Map(),rub=(u,v)=>{const key=Math.round(v*NG)*NG+Math.round(u*NG);let r=pc.get(key);if(r===undefined){r=Math.max(peb(u,v,44,60)*.6,peb(u,v,96,70)*.4)*sat((fbm(u,v,5,3,44)-.36)*4);pc.set(key,r);}return r;},wet=(u,v)=>sat((fbm(u,v,4,4,33)-.56)*9);
  const ground=bake(NG,(u,v)=>{const w=wet(u,v);return(fbm(u,v,8,6)*.5+rub(u,v)*.5-crack(u,v)*.2)*(1-w*.8)+w*.12;},(u,v,h)=>{const g=fbm(u,v,20,4,9),w=wet(u,v),r=rub(u,v),b=sat((fbm(u,v,6,3,90)-.55)*8)*w,k=(.34+h*1.15)*(1-w*.68)*(1-crack(u,v)*.5);return[mix(mix(86,122,g)+r*26,96,b)*k,mix(mix(80,114,g)+r*26,22,b)*k,mix(mix(74,106,g)+r*27,17,b)*k];},null,low?5:8,(u,v)=>mix(.97,.36,wet(u,v)));pc.clear();
  const brick=(u,v)=>{const r=Math.floor(v*8),o=r%2*.125,bx=((u+o)*4)%1,by=(v*8)%1;return{e:Math.min(sat(Math.min(bx,1-bx)*22),sat(Math.min(by,1-by)*11)),id:hash(Math.floor(((u+o)*4)%4),r,5)};};
  const wall=bake(N,(u,v)=>brick(u,v).e*.55+fbm(u,v,10,4,2)*.4,(u,v,h)=>{const b=brick(u,v),k=(.35+b.id*.3+h*.5)*mix(.45,1,b.e),s=fbm(u,v*.4,8,3,14);const st=sat((fbm(u*2%1,v*.5,8,3,24)-.55)*5)*.8;const so=sat((fbm(u,v,4,4,71)-.5)*4)*.5;return[mix(mix(104,128,s),58,st*.6)*k*(1-so),mix(mix(103,126,s),46,st*.6)*k*(1-so),mix(mix(102,124,s),40,st*.6)*k*(1-so)];},null,5);
  const plate=bake(256,(u,v)=>fbm(u,v,24,3,4)*.35+fbm(u*1,v,5,3,8)*.3,(u,v,h)=>{const k=.72+h*.55;return[255*k,255*k,255*k].map(x=>Math.min(255,x));},null,2);
  const L=o=>new THREE.MeshLambertMaterial(o), S=o=>new THREE.MeshStandardMaterial(o), B=(c,k=1,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),...o});
  const add={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false};
  return{
    ground:low?L({map:ground.map,normalMap:ground.normalMap,vertexColors:true}):S({map:ground.map,normalMap:ground.normalMap,roughnessMap:ground.roughnessMap,roughness:1,metalness:0,vertexColors:true,envMapIntensity:.28}),
    wall:L({map:wall.map,normalMap:wall.normalMap}),
    rock:L({map:wall.map,normalMap:ground.normalMap,color:0xb4b4b4}),
    pale:S({map:plate.map,normalMap:plate.normalMap,color:0x86847e,roughness:.6,metalness:.2}),
    metal:grit(S({color:0x4b4f52,roughness:.5,metalness:.8}),{sc:.55,edge:1e5,blood:.1,rust:1}),
    gear:grit(S({vertexColors:true,roughness:.46,metalness:.9}),{sc:2.1,edge:30,blood:.5,rust:.4}),
    foe:grit(S({vertexColors:true,roughness:.5,metalness:.8}),{sc:1.5,edge:11,blood:.55,rust:.8}),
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
// the sculpted skull, facing +Z. uv.x=2 marks bone for the wear shader.
const u8=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,SG={};
function rawSkull(l){if(SG[l])return SG[l];const d=SK[l],g=new THREE.BufferGeometry(),c8=new Uint8Array(u8(d.c)),c=new Float32Array(c8.length);for(let i=0;i<c.length;i++)c[i]=Math.pow(c8[i]/255,2.1)*.82;
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(u8(d.p)),v=>v/16000),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(u8(d.q)),v=>v/127),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(d.n*2).fill(2),2));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(u8(d.i)),1));return SG[l]=g;}
export function skull(s,x=0,y=0,z=0,rx=0,ry=0,rz=0,lod='mid'){if(lod===true)lod='lo';if(!SK[lod])lod='mid';if(LITE&&lod==='mid')lod='vr';if(LITE&&lod==='hi')lod='mid';const g=rawSkull(lod).toNonIndexed();g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s)));return g;}
export const skullGeo=l=>rawSkull(l);
export function boxUV(w,h,d,s=.22){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const[a,b]=f[i>>2];u.setXY(i,u.getX(i)*a*s,u.getY(i)*b*s);}return g;}

/* ---------- player weapons ---------- */
const bolt=(x,y,z,r=.008,rx=0,rz=0)=>P(CY(r,r*1.1,r*.9,6),C.steelD,x,y,z,rx,0,rz);
// armored fist closed around a bar on Z. sd=-1: the back of the hand is on -X.
function fist(sd,cuff=true){const g=[],q=(a,r,z,w,h,d,c,rr=.008)=>g.push(P(RB(w,h,d,rr),c,Math.cos(a)*r,Math.sin(a)*r,z,0,0,a+Math.PI/2)),fl=a=>sd<0?a:Math.PI-a;
  for(let i=0;i<4;i++){const z=-.056+i*.036,k=i===3?.9:1;q(fl(2.45),.053,z,.05,.03,.032*k,C.leather,.013);q(fl(1.45),.053,z,.05,.028,.031*k,C.leather,.013);q(fl(.45),.052,z,.046,.026,.03*k,C.leather,.012);q(fl(-.4),.049,z,.034,.024,.028*k,C.leather,.011);
    q(fl(2.5),.069,z,.042,.014,.03,C.iron);q(fl(1.45),.068,z,.04,.013,.029,C.iron);q(fl(.5),.066,z,.032,.012,.027,C.iron);g.push(P(SP(.017,8,6),C.steelD,Math.cos(fl(1.97))*.068,Math.sin(fl(1.97))*.068,z));}
  q(fl(-1.75),.05,-.03,.05,.03,.036,C.leather,.013);q(fl(-.95),.053,-.045,.044,.028,.034,C.leather,.012);q(fl(-1.6),.067,-.032,.04,.013,.034,C.iron);
  g.push(P(RB(.05,.085,.145,.02),C.leather,sd*.055,-.008,.002,0,0,sd*.1),P(RB(.018,.084,.13,.007),C.iron,sd*.084,-.006,0,0,0,sd*.1),P(RB(.016,.05,.09,.006),C.blood,sd*.095,-.004,.0,0,0,sd*.1));for(const z of[-.052,.052])for(const y of[-.035,.025])g.push(bolt(sd*.095,y,z,.006,0,Math.PI/2));
  if(cuff){const c=(t,a,b,h,col,s=12)=>g.push(P(CY(a,b,h,s),col,sd*(.052+t*.3),-.02-t*.6,.03+t*.78,2.22,0,sd*.25));c(.05,.046,.05,.09,C.leather);c(.13,.06,.066,.07,C.iron);c(.16,.07,.072,.018,C.steelD);c(.25,.064,.08,.15,C.blood);c(.35,.084,.088,.022,C.steelD);c(.43,.08,.095,.14,C.iron);}
  return g;}
export function buildCannon(M){
  const root=new THREE.Group(),model=new THREE.Group();root.add(model);
  const g=[P(RB(.072,.088,.27,.012),C.ironD,0,.075,-.07),P(RB(.08,.03,.22,.008),C.iron,0,.118,-.07),P(CY(.032,.036,.27,14),C.steelD,0,.082,-.33,Math.PI/2),P(CY(.047,.05,.075,12),C.iron,0,.082,-.45,Math.PI/2),P(CY(.052,.052,.016,12),C.steelD,0,.082,-.482,Math.PI/2),P(CY(.024,.024,.01,12),0x050505,0,.082,-.4915,Math.PI/2),
    P(RB(.046,.16,.062,.014),C.leather,0,-.02,.015,.28),P(CY(.064,.064,.115,16),C.steelD,0,.06,-.135,0,0,Math.PI/2),P(CY(.05,.05,.122,16),C.ironD,0,.06,-.135,0,0,Math.PI/2),P(CY(.018,.018,.13,8),C.steelD,0,.06,-.135,0,0,Math.PI/2),
    P(RB(.018,.022,.2,.005),C.steelD,0,.14,-.09),P(RB(.016,.03,.022,.004),C.steelD,0,.155,-.18),P(RB(.05,.035,.22,.01),C.iron,0,.035,-.3),P(RB(.014,.05,.07,.005),C.steelD,0,.0,-.055),
    P(CY(.01,.01,.22,7),C.ironD,.046,.045,-.25,Math.PI/2),P(CY(.01,.01,.22,7),C.ironD,-.046,.045,-.25,Math.PI/2)];
  for(let i=0;i<5;i++)g.push(P(CY(.041,.041,.009,14),C.ironD,0,.082,-.24-i*.032,Math.PI/2));for(const s of[-1,1])for(const[y,z]of[[.05,-.02],[.1,-.02],[.1,.05],[.05,.05]])g.push(bolt(s*.037,y,z,.007,0,Math.PI/2));
  for(let i=0;i<6;i++){const a=i*1.047;g.push(P(CY(.011,.011,.12,8),0x0a0a0a,0,.06+Math.sin(a)*.04,-.135+Math.cos(a)*.04,0,0,Math.PI/2));}
  const f=merge(fist(1,false));f.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI/2+.28));f.translate(0,-.035,.02);g.push(f,
    P(CY(.045,.052,.08,10),C.leather,.03,-.05,.11,Math.PI/2),P(CY(.062,.066,.06,12),C.iron,.033,-.055,.16,Math.PI/2),P(CY(.07,.07,.014,12),C.steelD,.034,-.057,.19,Math.PI/2),P(CY(.064,.08,.16,12),C.blood,.036,-.065,.26,Math.PI/2),P(CY(.084,.088,.02,12),C.steelD,.038,-.07,.345,Math.PI/2),P(RB(.05,.016,.13,.006),C.iron,.036,.012,.26,-.1),skull(.03,.036,.035,.21,-.5),skull(.04,-.074,.06,-.135,0,-1.3));
  model.add(new THREE.Mesh(merge(g),M.gear));
  model.add(new THREE.Mesh(merge([P(RB(.084,.008,.06,.003),0xffffff,0,.095,-.06),P(TO(.036,.004,5,14),0xffffff,0,.082,-.49)]),M.ember));
  const c=document.createElement('canvas');c.width=128;c.height=64;const tex=canvasTex(c,true);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.062,.031),new THREE.MeshBasicMaterial({map:tex,fog:false}));scr.position.set(0,.146,.05);scr.rotation.x=-.5;model.add(scr);
  const muzzle=new THREE.Object3D();muzzle.position.set(0,.082,-.5);model.add(muzzle);
  root.userData={model,muzzle,kick:0,shown:'',draw(t){if(t===this.shown)return;this.shown=t;const x=c.getContext('2d');x.fillStyle='#120a04';x.fillRect(0,0,128,64);x.fillStyle='#ffb35c';x.font='700 50px Rajdhani,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,36);tex.needsUpdate=true;}};return root;
}
// The Gralloch: a motor-driven reaping hook. A toothed roller chain runs all the way round a crescent guide bar.
export function buildSaw(M){
  const root=new THREE.Group(),model=new THREE.Group();root.add(model);
  const cu=.74,cv=-.17,R0=.33,a0=1.28,a1=-2.2,N=36,out=[],inn=[];for(let i=0;i<=N;i++){const k=i/N,a=a0+(a1-a0)*k,w=.085*Math.pow(1-k,.55)*(1-.25*k)+.012,r=R0-.03*k;out.push([cu+Math.cos(a)*(r+w),cv+Math.sin(a)*(r+w)]);inn.push([cu+Math.cos(a)*(r-w*.8),cv+Math.sin(a)*(r-w*.8)]);}
  const loop=[...out,...inn.reverse()],sh=(L)=>{const s=new THREE.Shape();L.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));s.closePath();return s;},ex=(s,d,b)=>{const q=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});q.translate(0,0,-d/2);q.rotateY(Math.PI/2);return q;};
  const mid=(k,e)=>{const i=k*N|0,o=out[Math.min(N,i)],n=inn[N-Math.min(N,i)];return[o[0]+(n[0]-o[0])*e,o[1]+(n[1]-o[1])*e];};
  const inset=e=>[...out.map((o,i)=>{const n=inn[N-i];return[o[0]+(n[0]-o[0])*e,o[1]+(n[1]-o[1])*e];}).slice(0,N-3),...out.map((o,i)=>{const n=inn[N-i];return[n[0]+(o[0]-n[0])*e,n[1]+(o[1]-n[1])*e];}).slice(0,N-3).reverse()];
  const g=[P(ex(sh(loop),.016,.002),C.steelD),P(ex(sh(inset(.2)),.03,.003),C.iron),P(CY(.02,.022,1.02,12),C.iron,0,0,-.2,Math.PI/2),
    P(RB(.088,.1,.26,.014),C.ironD,0,.005,-.56),P(RB(.096,.07,.2,.01),C.iron,0,.012,-.56),P(CY(.045,.045,.13,16),C.steelD,0,0,-.72,Math.PI/2),P(CY(.054,.054,.03,16),C.iron,0,0,-.68,Math.PI/2),P(CY(.05,.056,.04,16),C.iron,0,0,-.4,Math.PI/2),P(CY(.036,.036,.07,14),C.steelD,0,0,-.35,Math.PI/2),
    P(RB(.05,.14,.1,.012),C.iron,0,.06,-.8,-.25),P(new THREE.ConeGeometry(.03,.26,6),C.steelD,0,.2,-.86,-.5),P(RB(.05,.03,.17,.008),C.blood,0,.068,-.55),
    P(CY(.05,.04,.055,10),C.iron,0,0,.3,Math.PI/2),P(CY(.034,.05,.03,10),C.steelD,0,0,.34,Math.PI/2)];
  for(let i=0;i<6;i++)for(const s of[-1,1])g.push(P(RB(.012,.042,.013,.003),0x060606,s*.0455,.015,-.49-i*.028,.25));
  for(const s of[-1,1]){for(const[y,z]of[[.043,-.46],[-.018,-.46],[.043,-.66],[-.018,-.66]])g.push(bolt(s*.049,y,z,.008,0,Math.PI/2));for(const[k,e]of[[.12,.5],[.3,.5],[.48,.5],[.66,.5]]){const[u,v]=mid(k,e);g.push(P(CY(.014,.016,.012,6),C.steelD,s*.02,v,-u,0,0,Math.PI/2));}const[u,v]=mid(.04,.5);g.push(P(RB(.014,.1,.15,.006),C.iron,s*.027,v,-u,.3),P(CY(.024,.026,.016,8),C.steelD,s*.036,v,-u,0,0,Math.PI/2));}
  for(let i=0;i<17;i++)g.push(P(CY(.0275+(i%3)*.0012,.0275+((i+1)%3)*.0012,.026,10),i%4?C.leather:0x382b22,0,0,-.29+i*.0235+(i>8?.0:0),Math.PI/2+.22,0,.1));
  {const c=new THREE.CatmullRomCurve3([[.03,.05,-.44],[.055,.085,-.36],[.03,.08,-.28],[.022,.025,-.24]].map(p=>new THREE.Vector3(...p)));g.push(P(new THREE.TubeGeometry(c,18,.0085,7),C.ironD));for(let i=0;i<14;i++){const p=c.getPoint(i/13);g.push(P(new THREE.TorusGeometry(.009,.0025,4,8),C.steelD,p.x,p.y,p.z,.3));}}
  const h=merge(fist(-1));h.translate(0,0,.02);g.push(h,skull(.062,0,.135,-.52,-.3,0,0,'hi'));for(const s of[-1,1])g.push(P(new THREE.TorusGeometry(.07,.0035,5,16,3.3),C.steelD,0,.085,-.53+s*.012,0,0,-.08));
  const bm=new THREE.Mesh(merge(g),M.gear);model.add(bm);
  // chain: one link (plates, rollers, hooked tooth) instanced round the bar
  const L=[];let T=0;for(let i=0;i<loop.length;i++){const p=loop[i],n=loop[(i+1)%loop.length],l=Math.hypot(n[0]-p[0],n[1]-p[1]);if(l<1e-5)continue;L.push({p,n,s:T,l});T+=l;}
  const ts=new THREE.Shape();ts.moveTo(-.013,0);ts.lineTo(.013,0);ts.lineTo(.014,.018);ts.lineTo(.029,.041);ts.lineTo(.006,.033);ts.quadraticCurveTo(-.004,.02,-.013,.012);ts.closePath();const tg=new THREE.ExtrudeGeometry(ts,{depth:.007,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0025,bevelSegments:1});tg.translate(0,.009,-.0035);
  const lk=merge([...[-1,1].flatMap(s=>[P(RB(.034,.013,.0035,.0015),C.iron,0,.007,s*.0115),P(CY(.0045,.0045,.005,6),C.steel,-.011,.007,s*.0135,Math.PI/2),P(CY(.0045,.0045,.005,6),C.steel,.011,.007,s*.0135,Math.PI/2)]),P(tg,0xc4c8ca)]);lk.scale(1.65,1.65,1.5);
  const nl=Math.floor(T/.066),dm=grit(new THREE.MeshStandardMaterial({vertexColors:true,metalness:.95,roughness:.34,emissive:C.ember,emissiveIntensity:0}),{sc:3,edge:60,blood:.7,rust:.1}),ch=new THREE.InstancedMesh(lk,dm,nl);ch.frustumCulled=false;model.add(ch);
  const o3=new THREE.Object3D();let ph=0;const run=d=>{ph=(ph+d)%T;let q=0;for(let i=0;i<nl;i++){let s=(i/nl*T+ph)%T;if(i===0||s<L[q].s)q=0;while(q<L.length-1&&s>=L[q].s+L[q].l)q++;const e=L[q],k=(s-e.s)/e.l,u=e.p[0]+(e.n[0]-e.p[0])*k,v=e.p[1]+(e.n[1]-e.p[1])*k,a=Math.atan2(e.n[1]-e.p[1],e.n[0]-e.p[0]);o3.position.set(0,v,-u);o3.rotation.set(0,Math.PI/2,0);o3.rotateZ(a+Math.PI);o3.rotateY(Math.PI);o3.updateMatrix();o3.matrix.multiply(FL);ch.setMatrixAt(i,o3.matrix);}ch.instanceMatrix.needsUpdate=true;},FL=new THREE.Matrix4().makeScale(1,1,1);
  const halo=new THREE.Mesh(ex(sh(loop),.03,0),new THREE.MeshBasicMaterial({...M.add,color:C.ember,opacity:0}));model.add(halo);halo.scale.set(1,1.0,1.0);run(0);
  const tro=new THREE.InstancedMesh(skull(.034),M.gear,9),d3=new THREE.Object3D();for(let i=0;i<9;i++){d3.position.set((i%3-1)*.036,-.075-(i%2)*.022,-.36-i*.034);d3.rotation.set(-.3+(i%2)*.3,(i%3-1)*.7,(i%3-1)*.4);d3.updateMatrix();tro.setMatrixAt(i,d3.matrix);}tro.count=0;tro.frustumCulled=false;model.add(tro);
  const o=(y,z)=>{const e=new THREE.Object3D();e.position.set(0,y,z);model.add(e);return e;};
  root.userData={model,tro,run,dm,halo,tip:o(-.14,-1.02),outer:o(-.3,-1.12),inner:o(.08,-.9),spin:0,heat:0};return root;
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
    void main(){vec3 r=normalize(d);float h=max(r.y,0.);vec3 c=mix(vec3(.10,.115,.125),vec3(.028,.034,.041),pow(h,.5));
      vec3 pd=normalize(vec3(.42,.4,-.83));float mg=max(dot(r,pd),0.);vec2 uv=r.xz/(r.y+.13);float a=texture2D(n,uv*.05+t*.0016).r,b=texture2D(n,uv*.13-t*.003).r,e=texture2D(n,uv*.37+t*.005).r;float cl=smoothstep(.34,.74,a*.58+b*.34+e*.12);
      c+=vec3(.5,.55,.58)*smoothstep(.9965,.9978,mg)*(1.-cl*.75)+vec3(.13,.15,.165)*pow(mg,26.)*(1.-cl*.5);
      vec3 lit=mix(vec3(.030,.034,.038),vec3(.135,.148,.155),pow(1.-cl,1.2)*.8+b*.28);c=mix(c,lit+fl*vec3(.75,.85,.95)*a,smoothstep(.02,.2,r.y)*(.55+cl*.45));
      float f1=pow(max(0.,dot(normalize(r.xz+1e-5),vec2(-.45,-.893))),5.),f2=pow(max(0.,dot(normalize(r.xz+1e-5),vec2(.88,-.47))),9.);c+=vec3(1.,.36,.1)*(f1*.5+f2*.32)*exp(-h*8.)*(.6+b*.8);
      c=mix(hz,c,smoothstep(-.02,.16,r.y));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const m=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),mat);m.renderOrder=-10;m.frustumCulled=false;return m;
}
export {fbm,canvasTex};
