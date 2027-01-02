// Bloodoath — textures, models and world. Everything here is generated in code.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import SK from './skull.js';
import SD from './soldier.js';
import SE from './cast.js';
import SB from "./brutes.js";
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
    float cz=(1.-gM)*(1.-oB)*step(diffuseColor.r,diffuseColor.g*1.04);c=mix(c,c*mix(vec3(.55,.6,.5),vec3(1.45,1.3,1.15),smoothstep(.3,.7,gA.r)),cz*.12);c=mix(c,vec3(.17,.075,.03)*(.5+gB.g),gR*mix(.38,.75,gM));c=mix(c,vec3(.6,.6,.58),max(gE*.9,sc*.6));c=mix(c,vec3(.105,.004,.003),clamp(gK*1.7,0.,1.));diffuseColor.rgb=c;}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*(.7+gB.g*.6),.62,oB);roughnessFactor=mix(max(roughnessFactor,.84),roughnessFactor,max(gM,oB));roughnessFactor=mix(roughnessFactor,.92,gR);roughnessFactor=mix(roughnessFactor,.3,gE*.8);roughnessFactor=mix(roughnessFactor,.13,clamp(gK*1.6,0.,1.));')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-oB;metalnessFactor*=gM;metalnessFactor=mix(metalnessFactor,.1,max(gR*.9,clamp(gK*1.6,0.,1.)));')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float hh=(gA.r*.9+gB.g*.35+gK*.5)*(1.-oB)*.0022/gP.x;vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec3 r1=cross(Y,normal),r2=cross(normal,X);float dt=dot(X,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr);}')
   // soft shoulder on reflections, so flat steel never flares to solid white. Glow is left alone
   .replace('#include <opaque_fragment>','{vec3 q=outgoingLight-totalEmissiveRadiance;float m=max(q.r,max(q.g,q.b));if(m>.16)q*=(.16+.26*(1.-exp(-(m-.16)/1.1)))/m;outgoingLight=q+totalEmissiveRadiance;}\n#include <opaque_fragment>');
};m.customProgramCacheKey=()=>'grit';return m;}
function solMaker(low,tag='sol'){const L=new THREE.TextureLoader(),T=(n,srgb)=>{const t=L.load(new URL(`./${tag}_${n}${low?'_s':''}.jpg`,import.meta.url).href);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;},map=T('a',1),nm=T('n'),orm=T('o');
  return (tint,u={value:0})=>{const m=new THREE.MeshStandardMaterial({map,normalMap:nm,normalMapType:THREE.ObjectSpaceNormalMap,roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:1,envMapIntensity:1.35});if(tag==='sol')m.color.setRGB(.5*tint,.505*tint,.42*tint);else m.color.setRGB(.74*tint,.72*tint,.68*tint);m.userData={};m.hurt=u;const gl=m.gl={value:tag==='brt'?1:0},sp=m.sp={value:0},sc=m.sc={value:new THREE.Color(1,.035,.015)},se=m.se={value:new THREE.Color(0,0,0)};
    m.onBeforeCompile=s=>{s.uniforms.gN={value:gritTex()};s.uniforms.uH=u;s.uniforms.uS=sp;s.uniforms.uG=gl;s.uniforms.uC=sc;s.uniforms.uE=se;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 oP;uniform sampler2D gN;uniform float uH,uS,uG;uniform vec3 uC,uE;float wB;').replace('#include <map_fragment>','#include <map_fragment>\nfloat gV=0.;if(uG>0.){float q=max(diffuseColor.r,diffuseColor.b);gV=smoothstep(.12,.42,diffuseColor.g-2.2*q);}{diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.74);float q=texture2D(gN,oP.xy*1.7).r*.5+texture2D(gN,oP.zy*1.7+.3).r*.5+(texture2D(gN,oP.xy*6.).g-.5)*.22;wB=smoothstep(.72-uH*.2,.78-uH*.2,q)*step(.01,uH);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.3,.03,.02)+vec3(.035,.001,.0),wB*.92);}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.22,wB*.8);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.035,1.,.02)*gV*uG*.95;\nif(uS>0.){float rm=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=uS*(uC*(.09+1.5*pow(rm,2.1))+uE*smoothstep(.7,.95,rm));}');};if(!low){const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float fd=smoothstep(7.,1.5,length(vViewPosition));if(fd>0.){vec3 q=oP*13.;float hh=(texture2D(gN,q.xy).g*.5+texture2D(gN,q.zy).g*.5+(texture2D(gN,q.xy*3.1).g-.5)*.5)*.0026*fd;vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec3 r1=cross(Y,normal),r2=cross(normal,X);float dt=dot(X,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gr);}}');};}m.customProgramCacheKey=()=>'sol'+low;return m;};}
let LITE=false;
// Photo-scanned surfaces (CC0, see CREDITS.md). On High they get roughness from their own shading and a broad dirt pattern so tiling never shows; headsets and phones use half-size copies and simpler lighting.
const TXC={},TLD=new THREE.TextureLoader();export function tex(n,low=LITE){const k=n+low;if(TXC[k])return TXC[k];const t=(s,c)=>{const q=TLD.load(new URL(`./tx_${n}_${s}${low?'_s':''}.jpg`,import.meta.url).href);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.anisotropy=low?4:8;if(c)q.colorSpace=THREE.SRGBColorSpace;return q;};return TXC[k]={map:t('a',1),normalMap:t('n')};}
export function sur(o,hook){const {rough=.95,wet=.35,...q}=o;if(LITE){delete q.envMapIntensity;delete q.metalness;}else if(q.metalness===undefined)delete q.metalness;const m=LITE?new THREE.MeshLambertMaterial(q):new THREE.MeshStandardMaterial({roughness:rough,metalness:0,envMapIntensity:.55,...q});m.onBeforeCompile=s=>{if(!LITE){s.uniforms.gN={value:gritTex()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 sW;').replace('#include <begin_vertex>','#include <begin_vertex>\nsW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 sW;uniform sampler2D gN;float sD;').replace('#include <map_fragment>','#include <map_fragment>\n{vec4 a=texture2D(gN,sW.xz*.045+sW.y*.031),b=texture2D(gN,vec2(sW.x+sW.z,sW.y)*.11);sD=a.r*.6+b.r*.4;diffuseColor.rgb*=.72+sD*.56;}').replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor*=mix(1.,${wet.toFixed(2)},smoothstep(.5,.72,sD)*.7)*(.78+.5*dot(diffuseColor.rgb,vec3(.6)));`);}hook?.(s);};m.userData.sur='sur'+LITE;m.customProgramCacheKey=()=>'sur'+LITE+wet+(hook?hook.key||hook.toString().length:'');return m;}
// mud with standing water: dark, flat and mirror-smooth where it has pooled
function wetGround(m,low){m.onBeforeCompile=s=>{s.uniforms.gN={value:gritTex()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 sW;').replace('#include <begin_vertex>','#include <begin_vertex>\nsW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 sW;uniform sampler2D gN;float gW;').replace('#include <map_fragment>',`#include <map_fragment>
    {float n=texture2D(gN,sW.xz*.021).r*.62+texture2D(gN,sW.xz*.071+.3).r*.3+texture2D(gN,sW.xz*.31).g*.08;vec3 c2=texture2D(map,vMapUv.yx*.37+.21).rgb;diffuseColor.rgb*=mix(vec3(1.),c2/.1,.3);gW=smoothstep(.53,.60,n)*step(abs(sW.y),.05);diffuseColor.rgb*=(.78+n*.5)*mix(vec3(1.),vec3(.30,.27,.25),gW*.85);}`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','vec3 nF=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nF,gW*.94));').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.94,.09,gW);');};m.customProgramCacheKey=()=>'wet'+low;return m;}
export function makeMaterials(low){LITE=low;
  const N=low?256:512;
  const TX=n=>tex(n,low),stone=TX('stone'),brk=TX('brick'),dirt=TX('dirt');
  const plate=bake(256,(u,v)=>fbm(u,v,24,3,4)*.35+fbm(u*1,v,5,3,8)*.3,(u,v,h)=>{const k=.72+h*.55;return[255*k,255*k,255*k].map(x=>Math.min(255,x));},null,2);
  const L=o=>new THREE.MeshLambertMaterial(o), S=o=>new THREE.MeshStandardMaterial(o), B=(c,k=1,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),...o});
  const add={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false};
  return{
    ground:wetGround(low?L({...dirt,vertexColors:true,color:new THREE.Color(.40,.405,.42)}):S({...dirt,roughness:1,metalness:0,vertexColors:true,envMapIntensity:.9,color:new THREE.Color(1.1,1.1,1.12)}),low),
    wall:sur({...stone,color:new THREE.Color(1.15,1.15,1.17)}),tx:TX,sur,
    brick:sur({...brk,color:new THREE.Color(.86,.80,.78)}),snowcap:L({color:0xcfd9e2}),sack:L({color:0x8a7f66,map:plate.map,normalMap:plate.normalMap}),black:new THREE.MeshBasicMaterial({color:0x07080a}),
    tank:grit(S({vertexColors:true,roughness:.55,metalness:.75}),{sc:.62,edge:26,blood:.12,rust:.75}),
    snow:(()=>{const n=low?256:512,tr=(u,v)=>sat((fbm(u,v,3,4,210)-.5)*7),b=bake(n,(u,v)=>fbm(u,v,7,5,200)*.8-tr(u,v)*.35+fbm(u,v,40,2,220)*.12,(u,v,h)=>{const t=tr(u,v)*.8,g=fbm(u,v,26,3,230),k=.72+h*.42;return[mix(196,88,t)*k*(.9+g*.2),mix(206,86,t)*k*(.9+g*.2),mix(218,86,t)*k*(.9+g*.2)];},null,5,(u,v)=>mix(.82,.38,tr(u,v)));const sm=low?L({map:b.map,normalMap:b.normalMap,vertexColors:true}):S({map:b.map,normalMap:b.normalMap,roughnessMap:b.roughnessMap,roughness:1,metalness:0,vertexColors:true,envMapIntensity:.4});const k0=sm.onBeforeCompile;sm.onBeforeCompile=s=>{s.uniforms.gN={value:gritTex()};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gN;').replace('#include <map_fragment>','#include <map_fragment>\n{float a=texture2D(gN,vMapUv*3.7).r,b=texture2D(gN,vMapUv*17.).g,c=texture2D(gN,vMapUv*61.).g;diffuseColor.rgb*=.78+a*.22+b*.16+(c-.5)*.2;}');};sm.customProgramCacheKey=()=>'snow'+low;return sm;})(),
    rock:sur({...dirt,color:new THREE.Color(1.2,1.2,1.2)}),
    pale:sur({...TX('conc'),color:0xa9a59c,rough:.85,normalScale:new THREE.Vector2(.55,.55)}),
    metal:grit(S({color:0x4b4f52,roughness:.5,metalness:.8}),{sc:.55,edge:1e5,blood:.1,rust:1}),
    gear:grit(S({vertexColors:true,roughness:.46,metalness:.9}),{sc:2.1,edge:30,blood:.5,rust:.4}),
    foeMat:()=>grit(S({color:0xa8a49a,vertexColors:true,roughness:.6,metalness:.8}),{sc:1.9,edge:26,blood:.10,rust:.5}),solMat:solMaker(low),headMat:solMaker(low,'hed'),dogMat:solMaker(low,'dog'),genMat:solMaker(low,'gen'),brtMat:solMaker(low,"brt"),
    noiseT:gritTex(),teal:B(C.teal,1.8), ember:B(C.ember,1.9), hot:B(C.emberHot,2),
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
export const TO=(r,t,a=6,b=20,arc=Math.PI*2)=>new THREE.TorusGeometry(r,t,a,b,arc);
export const merge=l=>mergeGeometries(l);
// the sculpted skull, facing +Z. uv.x=2 marks bone for the wear shader.
const u8=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,SG={};
function rawSkull(l){if(SG[l])return SG[l];const d=SK[l],g=new THREE.BufferGeometry(),c8=new Uint8Array(u8(d.c)),c=new Float32Array(c8.length);for(let i=0;i<c.length;i++)c[i]=Math.pow(c8[i]/255,2.1)*.82;
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(u8(d.p)),v=>v/16000),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(u8(d.q)),v=>v/127),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(d.n*2).fill(2),2));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(u8(d.i)),1));return SG[l]=g;}
export function skull(s,x=0,y=0,z=0,rx=0,ry=0,rz=0,lod='mid'){if(lod===true)lod='lo';if(!SK[lod])lod='mid';if(LITE&&lod==='mid')lod='vr';if(LITE&&lod==='hi')lod='mid';const g=rawSkull(lod).toNonIndexed();g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s)));return g;}
export const skullGeo=l=>rawSkull(l);
export function boxUV(w,h,d,s=.22){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const[a,b]=f[i>>2];u.setXY(i,u.getX(i)*a*s,u.getY(i)*b*s);}return g;}

// a boulder: a fine sphere, pushed about by noise, then split along flat planes the way stone breaks
export function boulder(s,seed=1,n=5){let q=seed*7919+13;const r=()=>(q=(q*16807)%2147483647)/2147483647;let g=new THREE.IcosahedronGeometry(1,n);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);const p=g.attributes.position,v=new THREE.Vector3(),pl=[];for(let i=0;i<9;i++){v.set(r()*2-1,r()*1.6-.5,r()*2-1).normalize();pl.push([v.x,v.y,v.z,.62+r()*.24]);}
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const f=.82+.5*fbm(v.x*.16+.5,v.y*.16+v.z*.12+.5,4,3,seed%40);v.multiplyScalar(f);for(const[a,b,c,h]of pl){const d=v.x*a+v.y*b+v.z*c-h;if(d>0){v.x-=a*d;v.y-=b*d;v.z-=c*d;}}const t=(fbm(v.x*.5+.5,v.y*.5+v.z*.4+.5,9,4,(seed+7)%40)-.5)*.09;v.multiplyScalar(1+t);p.setXYZ(i,v.x*s,v.y*s*.85,v.z*s);}
  g.computeVertexNormals();g=g.toNonIndexed();const P2=g.attributes.position,N=g.attributes.normal,u=new Float32Array(P2.count*2);for(let i=0;i<P2.count;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=Math.abs(N.getX(i+k));y+=Math.abs(N.getY(i+k));z+=Math.abs(N.getZ(i+k));}for(let k=0;k<3;k++){const j=i+k,A=P2.getX(j),B=P2.getY(j),C=P2.getZ(j);u[j*2]=(x>y&&x>z?C:A)*.3;u[j*2+1]=(y>=x&&y>=z?C:B)*.3;}}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g;}
/* ---------- player weapons ---------- */
const bolt=(x,y,z,r=.008,rx=0,rz=0)=>P(CY(r,r*1.1,r*.9,6),C.steelD,x,y,z,rx,0,rz);
// A LEFT hand closed round a bar on Z (mirror it on x for a right hand). The index finger and thumb are at the -Z end,
// the back of the hand is -X, the knuckles lead toward -Y and the wrist is at +Y. So a blade whose edge faces -Y lines up with the knuckles.
// forearm built along +Y from the wrist, so it can be aimed at the elbow
function forearm(heavy){const RC=heavy?0x6b645b:C.blood;const g=[],c=(y,a,b,h,col,s=16)=>g.push(P(CY(b,a,h,s),col,0,y,0));g.push(P(SP(.046,14,10),C.leather,0,.005,0));c(.045,.041,.045,.08,C.leather);c(.095,.05,.056,.05,C.iron);c(.118,.058,.06,.014,C.steelD);c(.205,heavy?.066:.055,heavy?.086:.07,.17,RC);c(.292,.072,.075,.018,C.steelD);c(.37,.068,.08,.15,C.iron);c(.452,.083,.086,.02,C.steelD);c(.52,.07,.078,.13,C.leather);
  for(let i=0;i<6;i++){const a=i*1.047;g.push(P(CY(.006,.007,.007,6),C.steelD,Math.sin(a)*.0735,.302,Math.cos(a)*.0735,Math.PI/2*Math.cos(a),0,-Math.PI/2*Math.sin(a)));}g.push(P(RB(.03,.17,.02,.006),C.iron,-.058,.2,0,0,0,-.09),P(RB(.022,.13,.016,.005),C.iron,-.076,.37,0,0,0,-.08));for(const y of[.15,.25])g.push(P(TO(.064,.006,6,20),C.leather,0,y,0,Math.PI/2));for(const q of g){const p=q.attributes.position;for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,(p.getY(i)-.06)/.3)),k=1+(heavy?.42:.5)*t*t*(3-2*t);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}}return g;}
function fist(trig){const g=[],UP=new THREE.Vector3(0,1,0),v=p=>new THREE.Vector3(...p),pol=(d,r,z)=>[Math.cos(d*Math.PI/180)*r,Math.sin(d*Math.PI/180)*r,z];
  // one finger bone: a leather capsule with an iron plate on its outer side
  const bone=(p,q,r,plate,out)=>{const A=v(p),B=v(q),d=B.clone().sub(A),l=d.length(),m=A.clone().add(B).multiplyScalar(.5);d.divideScalar(l);const c=new THREE.CapsuleGeometry(r,l,3,9);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d));g.push(P(c,C.leather,m.x,m.y,m.z));
    if(plate){const o=(out?v(out):new THREE.Vector3(m.x,m.y,0)).addScaledVector(d,-(out?v(out):new THREE.Vector3(m.x,m.y,0)).dot(d)).normalize(),x=new THREE.Vector3().crossVectors(d,o),b=RB(r*1.75,l*.86,r*.62,.004);b.applyMatrix4(new THREE.Matrix4().makeBasis(x,d,o));g.push(P(b,plate,m.x+o.x*r*.86,m.y+o.y*r*.86,m.z+o.z*r*.86));}};
  const L=[1,1.05,1,.9];
  for(let i=0;i<4;i++){const z=-.053+i*.034,k=L[i],r=.0142*(i===3?.9:1);let J=[pol(-140,.057,z),pol(-76,.053*k,z),pol(-14,.046*k,z),pol(36,.041,z)];if(i===0&&trig)J=[J[0],...trig];
    bone(J[0],J[1],r,C.iron,i===0&&trig?[-1,-.1,0]:0);bone(J[1],J[2],r*.95,C.iron,i===0&&trig?[-.6,-1,0]:0);bone(J[2],J[3],r*.9,i===0&&trig?0:C.ironD);g.push(P(SP(.0175,9,7),C.steelD,J[0][0]*1.08,J[0][1]*1.08,z));}
  // back of the hand, palm heel and wrist
  g.push(P(RB(.036,.098,.142,.016),C.leather,-.046,.008,-.001),P(RB(.016,.082,.13,.006),C.iron,-.068,.006,-.001),P(RB(.012,.05,.088,.005),C.blood,-.078,.006,-.001));for(const z of[-.05,.05])for(const y of[-.022,.034])g.push(bolt(-.078,y,z,.006,0,Math.PI/2));
  bone([-.03,.046,.045],[-.026,.048,-.03],.02);
  // thumb: from the wrist over the top of the bar, resting on the index and middle fingers
  const T=trig?[[-.03,.046,-.034],[.004,.055,-.066],[.04,.033,-.07],[.052,-.006,-.064]]:[[-.03,.046,-.034],[.002,.056,-.07],[.04,.039,-.066],[.061,.004,-.05]];
  bone(T[0],T[1],.0205);bone(T[1],T[2],.0168,C.iron);bone(T[2],T[3],.0152,C.iron);g.push(P(SP(.0185,9,7),C.steelD,T[1][0]*1.04,T[1][1]*1.06,T[1][2]));
  return g;}
export function buildCannon(M){
  const root=new THREE.Group(),model=new THREE.Group();root.add(model);
  const g=[P(RB(.072,.088,.27,.012),C.ironD,0,.075,-.07),P(RB(.08,.03,.22,.008),C.iron,0,.118,-.07),P(CY(.032,.036,.27,14),C.steelD,0,.082,-.33,Math.PI/2),P(CY(.047,.05,.075,12),C.iron,0,.082,-.45,Math.PI/2),P(CY(.052,.052,.016,12),C.steelD,0,.082,-.482,Math.PI/2),P(CY(.024,.024,.01,12),0x050505,0,.082,-.4915,Math.PI/2),
    P(RB(.046,.16,.062,.014),C.leather,0,-.03,.022,-.28),P(CY(.064,.064,.115,16),C.steelD,0,.06,-.135,0,0,Math.PI/2),P(CY(.05,.05,.122,16),C.ironD,0,.06,-.135,0,0,Math.PI/2),P(CY(.018,.018,.13,8),C.steelD,0,.06,-.135,0,0,Math.PI/2),
    P(RB(.018,.022,.2,.005),C.steelD,0,.14,-.09),P(RB(.016,.03,.022,.004),C.steelD,0,.155,-.18),P(RB(.05,.035,.22,.01),C.iron,0,.035,-.3),P(RB(.014,.05,.07,.005),C.steelD,0,.0,-.055),
    P(CY(.01,.01,.22,7),C.ironD,.046,.045,-.25,Math.PI/2),P(CY(.01,.01,.22,7),C.ironD,-.046,.045,-.25,Math.PI/2)];
  for(let i=0;i<5;i++)g.push(P(CY(.041,.041,.009,14),C.ironD,0,.082,-.24-i*.032,Math.PI/2));for(const s of[-1,1])for(const[y,z]of[[.05,-.02],[.1,-.02],[.1,.05],[.05,.05]])g.push(bolt(s*.037,y,z,.007,0,Math.PI/2));
  for(let i=0;i<6;i++){const a=i*1.047;g.push(P(CY(.011,.011,.12,8),0x0a0a0a,0,.06+Math.sin(a)*.04,-.135+Math.cos(a)*.04,0,0,Math.PI/2));}
  g.push(skull(.04,-.074,.06,-.135,0,-1.3));
  // the hand on the grip: index end up, knuckles forward, finger on the trigger. Mirrored by hand.scale.x
  const hand=new THREE.Group(),arm=new THREE.Group(),hm=new THREE.Matrix4().makeRotationX(Math.PI/2-.28).setPosition(0,-.035,.024),hi=hm.clone().invert(),hf=merge(fist([[-.036,.003,-.066],[-.02,.001,-.087],[.008,0,-.082]].map(p=>new THREE.Vector3(...p).applyMatrix4(hi).toArray())));
  hf.applyMatrix4(hm);hand.add(new THREE.Mesh(hf,M.gear),arm);arm.position.set(-.04,.052,.012).applyMatrix4(hm);arm.add(new THREE.Mesh(merge(forearm()),M.gear));hand.scale.x=-1;model.add(hand);
  model.add(new THREE.Mesh(merge(g),M.gear));
  model.add(new THREE.Mesh(merge([P(RB(.084,.008,.06,.003),0xffffff,0,.095,-.06),P(TO(.036,.004,5,14),0xffffff,0,.082,-.49)]),M.ember));
  const c=document.createElement('canvas');c.width=128;c.height=64;const tex=canvasTex(c,true);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.062,.031),new THREE.MeshBasicMaterial({map:tex,fog:false}));scr.position.set(0,.146,.05);scr.rotation.x=-.5;model.add(scr);
  const muzzle=new THREE.Object3D();muzzle.position.set(0,.082,-.5);model.add(muzzle);
  root.userData={model,hand,arm,muzzle,kick:0,shown:'',draw(t){if(t===this.shown)return;this.shown=t;const x=c.getContext('2d');x.fillStyle='#120a04';x.fillRect(0,0,128,64);x.fillStyle='#ffb35c';x.font='700 50px Rajdhani,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,36);tex.needsUpdate=true;}};return root;
}
// The Ironclad's gun: a hand-held rotary cannon with a single thick fluted barrel that spins. Same interface as the pistol above.
export function buildRotary(M){
  const root=new THREE.Group(),model=new THREE.Group();root.add(model);const SB=0x6b645b,SD=0x322f2b,BR=0xb08a3c,BY=.02,T=M.tank;
  const g=[P(RB(.13,.15,.3,.02),SB,0,BY,-.16),P(RB(.145,.05,.24,.012),SD,0,BY+.06,-.15),P(CY(.082,.088,.07,20),C.steelD,0,BY,-.34,Math.PI/2),P(CY(.09,.09,.018,20),C.iron,0,BY,-.315,Math.PI/2),P(CY(.09,.09,.018,20),C.iron,0,BY,-.372,Math.PI/2),
    // motor on the right flank, feed chute and drum on the left
    P(CY(.05,.05,.17,16),SD,.092,BY-.02,-.17,Math.PI/2),P(CY(.053,.053,.02,16),C.steelD,.092,BY-.02,-.1,Math.PI/2),P(CY(.034,.034,.03,12),C.iron,.092,BY-.02,-.075,Math.PI/2),
    P(CY(.095,.095,.13,22),SB,-.12,BY-.085,-.14,0,0,Math.PI/2),P(CY(.1,.1,.016,22),C.steelD,-.06,BY-.085,-.14,0,0,Math.PI/2),P(CY(.1,.1,.016,22),C.steelD,-.18,BY-.085,-.14,0,0,Math.PI/2),P(CY(.03,.03,.15,10),C.iron,-.12,BY-.085,-.14,0,0,Math.PI/2),
    // carry handle, rear plate, grip
    P(RB(.11,.12,.03,.012),SD,0,BY,.0),
  ];
  for(let i=0;i<8;i++){const k=i/7,x=-.13+k*.075,y=BY+.005+Math.sin(k*3.14)*.028;g.push(P(CY(.0085,.0085,.062,7),BR,x,y,-.14,Math.PI/2),P(new THREE.ConeGeometry(.0085,.02,7),0x7a4a28,x,y,-.181,-Math.PI/2));}
  for(let i=0;i<10;i++){const q=i*.628;g.push(P(CY(.007,.007,.012,6),BR,-.1815,BY-.085+Math.sin(q)*.07,-.14+Math.cos(q)*.07,0,0,Math.PI/2));}
  for(const s of[-1,1])for(const[y,z]of[[.055,-.05],[-.055,-.05],[.055,-.27],[-.055,-.27]])g.push(bolt(s*.067,BY+y,z,.009,0,Math.PI/2));for(let i=0;i<5;i++)for(const s of[-1,1])g.push(P(RB(.006,.05,.012,.003),0x08090a,s*.067,BY,-.1-i*.028,.25));
  // everything so far is the core; blow it up to cannon size around the bore, then add what stays at hand scale and the heavy outer plates
  {const m=new THREE.Matrix4().makeScale(1.45,1.3,1.25).setPosition(0,BY*-.3,0);for(const q of g)q.applyMatrix4(m);}
  g.push(...[-1,1].flatMap(s=>[P(RB(.024,.15,.04,.007),C.iron,s*.1,BY+.155,-.22),P(RB(.04,.04,.085,.01),SD,s*.1,BY+.105,-.22)]),P(CY(.0165,.0165,.2,12),C.leather,0,BY+.225,-.22,0,0,Math.PI/2),
    P(RB(.046,.15,.062,.014),C.leather,0,-.075,.03,-.28),P(RB(.014,.05,.07,.005),C.steelD,0,-.035,-.035),
    // breech block and a stepped collar where the barrel goes in
    P(CY(.142,.142,.05,24),SB,0,BY,-.485,Math.PI/2),P(CY(.118,.13,.06,24),SD,0,BY,-.535,Math.PI/2),P(CY(.122,.122,.014,24),C.steelD,0,BY,-.566,Math.PI/2),
    // two bearing rings on a deep lower keel, tied to the breech by side rods
    ...[-.82,-1.08].flatMap(z=>[P(TO(.103,.019,8,26),C.iron,0,BY,z),P(TO(.082,.01,6,24),C.steelD,0,BY,z),P(RB(.05,.05,.05,.008),SD,0,BY-.115,z)]),P(RB(.055,.034,.66,.008),SB,0,BY-.137,-.78),P(RB(.03,.03,.64,.006),SD,0,BY-.163,-.77),
    ...[-1,1].flatMap(s=>[P(CY(.011,.011,.6,8),C.steelD,s*.1,BY-.05,-.79,Math.PI/2),P(RB(.03,.12,.27,.01),SB,s*.118,BY+.02,-.21),P(RB(.034,.018,.275,.005),C.iron,s*.118,BY+.085,-.21),P(RB(.034,.018,.275,.005),C.iron,s*.118,BY-.045,-.21)]));
  for(let i=0;i<8;i++){const q=i*.785+.39;g.push(bolt(Math.cos(q)*.127,BY+Math.sin(q)*.127,-.512,.01,Math.PI/2,0));}
  model.add(new THREE.Mesh(merge(g),T));
  // the barrel. Spiral flutes and an off-round muzzle brake make the spin easy to see
  const barrel=new THREE.Group();barrel.position.set(0,BY,0);model.add(barrel);const bore=new THREE.Group();bore.scale.set(1.85,1.85,1.75);bore.position.z=.14;barrel.add(bore);const b=[P(CY(.034,.038,.52,18),0x4a5055,0,0,-.62,Math.PI/2),P(CY(.05,.05,.03,16),C.steelD,0,0,-.41,Math.PI/2),P(CY(.047,.041,.05,8),C.iron,0,0,-.86,Math.PI/2),P(CY(.051,.051,.022,8),C.steelD,0,0,-.9,Math.PI/2),P(CY(.024,.024,.008,14),0x030303,0,0,-.913,Math.PI/2)];
  for(let k=0;k<3;k++){const p=[];for(let i=0;i<=16;i++){const q=k*2.094+i/16*4.4;p.push(new THREE.Vector3(Math.cos(q)*.0365,Math.sin(q)*.0365,-.43-i/16*.4));}b.push(P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),LITE?20:34,.0072,5),k?C.steelD:0xa87a2c));}for(let k=0;k<4;k++)b.push(P(RB(.011,.03,.04,.003),0x060606,Math.cos(k*1.571)*.044,Math.sin(k*1.571)*.044,-.862,0,0,k*1.571+1.571));
  bore.add(new THREE.Mesh(merge(b),T));const heat=new THREE.MeshBasicMaterial({...M.add,color:0xff4a12,opacity:0});{const m=new THREE.Mesh(CY(.0385,.0395,.3,16),heat);m.rotation.x=Math.PI/2;m.position.z=-.72;bore.add(m);}
  const lamp=new THREE.MeshBasicMaterial({color:0x8fd8ff});model.add(new THREE.Mesh(merge([P(RB(.05,.008,.02,.002),0xffffff,0,BY+.118,-.32),P(RB(.05,.008,.02,.002),0xffffff,0,BY+.118,-.35)]),lamp));
  const hand=new THREE.Group(),arm=new THREE.Group(),hm=new THREE.Matrix4().makeRotationX(Math.PI/2-.28).setPosition(0,-.075,.03),hi=hm.clone().invert(),hf=merge(fist([[-.036,-.034,-.05],[-.02,-.034,-.072],[.008,-.035,-.067]].map(p=>new THREE.Vector3(...p).applyMatrix4(hi).toArray())));hf.applyMatrix4(hm);hand.add(new THREE.Mesh(hf,T),arm);arm.position.set(-.04,.052,.012).applyMatrix4(hm);arm.add(new THREE.Mesh(merge(forearm(1)),T));hand.scale.x=-1;model.add(hand);
  // the off hand on the top bar: palm down, thumb to the inside, forearm coming from behind. Outer group mirrors it for left-handers
  const hold=new THREE.Group(),hin=new THREE.Group(),arm2=new THREE.Group(),tilt=new THREE.Group();hold.position.set(0,BY+.225,-.22);tilt.rotation.x=.16;hin.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0)));hin.add(new THREE.Mesh(merge(fist()),T),new THREE.Mesh(merge(gauntlet(1)),T),arm2);arm2.position.set(-.04,.052,.012);arm2.add(new THREE.Mesh(merge(forearm(1)),T));tilt.add(hin);hold.add(tilt);model.add(hold);
  const c=document.createElement('canvas');c.width=128;c.height=64;const tex=canvasTex(c,true),scr=new THREE.Mesh(new THREE.PlaneGeometry(.085,.0425),new THREE.MeshBasicMaterial({map:tex,fog:false}));scr.position.set(0,BY+.112,.024);scr.rotation.x=-.5;model.add(scr);
  const muzzle=new THREE.Object3D();muzzle.position.set(0,BY,-1.48);model.add(muzzle);
  root.userData={model,hand,arm,hold,hin,arm2,muzzle,barrel,heat,lamp,kick:0,shown:'',draw(t){if(t===this.shown)return;this.shown=t;const x=c.getContext('2d');x.fillStyle='#04090c';x.fillRect(0,0,128,64);x.fillStyle='#9fdcff';x.font='700 48px Rajdhani,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,36);tex.needsUpdate=true;}};return root;
}
// what the Ironclad has instead of an axe: a slab-knuckled gauntlet over the left fist
function gauntlet(open){const SB=0x6b645b,SD=0x322f2b,g=[P(RB(.15,.05,.175,.014),SB,-.012,-.082,0),P(RB(.05,.12,.17,.014),SB,-.088,-.012,0),P(RB(.03,.13,.13,.01),SD,-.112,.01,0),...(open?[]:[P(CY(.078,.07,.07,16),SD,-.04,.075,.01),P(TO(.078,.009,6,20),C.steelD,-.04,.108,.01,Math.PI/2)])];for(let i=0;i<4;i++)g.push(P(RB(.1,.032,.034,.007),C.steelD,-.006,-.116,-.063+i*.042),P(new THREE.ConeGeometry(.013,.022,4),C.steelD,-.006,-.142,-.063+i*.042,Math.PI));for(const y of[-.05,.05])for(const z of[-.05,.05])g.push(bolt(-.128,y+.01,z,.009,0,Math.PI/2));return g;}
// The Kilnmaw: a bearded war axe fed from the furnace. Forged wedge blade, no moving teeth; the edge burns when opened up.
export function buildSaw(M){
  const root=new THREE.Group(),model=new THREE.Group();root.add(model);
  const bz=(p,t)=>{const m=1-t;return[0,1].map(k=>m*m*m*p[0][k]+3*m*m*t*p[1][k]+3*m*t*t*p[2][k]+t*t*t*p[3][k]);};
  // (u,v): u runs up the haft, v is off it. The edge faces -v, toe swept forward, long beard hooked back to the hand.
  const E=[[1.1,-.2],[1.05,-.4],[.78,-.5],[.47,-.43]],NS=44,bite=s=>{let n=0;for(const[c,w,d]of[[.17,.012,.011],[.39,.008,.006],[.52,.018,.014],[.71,.01,.009],[.86,.014,.008]])n=Math.max(n,d*Math.max(0,1-Math.abs(s-c)/w));return n;};
  const pt=(s,t)=>{const e=bz(E,s),x=.915-s*.2,k=Math.pow(t,2.1),q=t*(1-(t>.97?bite(s)*3:0));return[x+(e[0]-x)*k,-.035+(e[1]+.035)*q];};const SL=.64;
  const TH=t=>t<.1?.034:t<.16?.034-(t-.1)*.2:t<.66?.022-(t-.16)*.008:.018-(t-.66)*.05;
  const grid=(t0,t1,nt,col)=>{const p=[],ix=[],c=[],uv=[],cc=new THREE.Color(col);for(const sd of[1,-1]){const b=p.length/3;for(let i=0;i<=NS;i++)for(let j=0;j<=nt;j++){const s=i/NS,t=t0+(t1-t0)*j/nt,[u,v]=pt(s,t),rim=Math.min(1,Math.min(s,1-s)*22+.35);p.push(sd*TH(t)*rim,v,-u);c.push(cc.r,cc.g,cc.b);uv.push(0,0);}for(let i=0;i<NS;i++)for(let j=0;j<nt;j++){const o=b+i*(nt+1)+j,q=[o,o+1,o+nt+1,o+1,o+nt+2,o+nt+1];ix.push(...(sd<0?q:[q[0],q[2],q[1],q[3],q[5],q[4]]));}}
    for(const i of[0,NS])for(let j=0;j<nt;j++){const b=p.length/3;for(const t of[j,j+1])for(const sd of[1,-1]){const T=t0+(t1-t0)*t/nt,[u,v]=pt(i/NS,T);p.push(sd*TH(T)*.35,v,-u);c.push(cc.r,cc.g,cc.b);uv.push(0,0);}ix.push(...(i?[b,b+1,b+2,b+1,b+3,b+2]:[b,b+2,b+1,b+1,b+2,b+3]));}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g.toNonIndexed();};
  const lip=()=>{const p=[],c=[],uv=[],q=(i,sd)=>{const s=i/NS,[u,v]=pt(s,SL);return[sd*TH(SL)*Math.min(1,Math.min(s,1-s)*22+.35),v,-u];};for(let i=0;i<NS;i++)for(const w of[q(i,1),q(i,-1),q(i+1,1),q(i,-1),q(i+1,-1),q(i+1,1)]){p.push(...w);c.push(.01,.009,.008);uv.push(0,0);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;};
  const face=(s,t,f)=>{for(const sd of[-1,1]){const[u,v]=pt(s,t);f(sd,sd*TH(t),v,-u);}};
  const g=[grid(0,.16,3,C.iron),grid(.16,SL,14,0xa3a7aa),lip(),P(CY(.02,.022,1.14,12),C.iron,0,0,-.33,Math.PI/2),
    // socket block, straps and collar
    P(RB(.084,.1,.27,.014),C.ironD,0,0,-.82),P(RB(.096,.066,.2,.01),C.iron,0,.008,-.82),P(CY(.046,.046,.03,16),C.steelD,0,0,-.96,Math.PI/2),P(CY(.03,.042,.05,10),C.iron,0,0,-.995,Math.PI/2),P(CY(.045,.05,.05,16),C.iron,0,0,-.67,Math.PI/2),P(CY(.034,.038,.09,14),C.steelD,0,0,-.6,Math.PI/2),
    // square war-pick on the back
    P(CY(.022,.04,.1,4),C.iron,0,.085,-.82,0,Math.PI/4),P(CY(.002,.024,.2,4),C.steelD,0,.225,-.81,.16,Math.PI/4),
    P(CY(.045,.034,.05,8),C.iron,0,0,.28,Math.PI/2),P(CY(.03,.045,.03,8),C.steelD,0,0,.32,Math.PI/2)];
  for(let i=0;i<6;i++)for(const s of[-1,1])g.push(P(RB(.01,.034,.011,.003),0x060606,s*.0475,.012,-.755-i*.026,.25));
  for(const s of[-1,1])for(const[y,z]of[[.034,-.705],[-.034,-.705],[.034,-.935],[-.034,-.935]])g.push(bolt(s*.045,y,z,.008,0,Math.PI/2));
  // riveted cheek plates and rim straps
  face(.5,.24,(s,x,v,z)=>{g.push(P(RB(.012,.11,.14,.005),C.ironD,x*1.05,v,z),P(CY(.021,.024,.016,6),C.steelD,x*1.05+s*.009,v,z,0,0,Math.PI/2));for(const[a,b]of[[-.04,-.055],[.04,-.055],[-.04,.055],[.04,.055]])g.push(bolt(x*1.05+s*.007,v+a,z+b,.006,0,Math.PI/2));});
  for(const e of[.07,.93])for(const t of[.42,.56,.69])face(e,t,(s,x,v,z)=>g.push(bolt(x*.9,v,z,.007,0,Math.PI/2)));
  for(let i=0;i<17;i++)g.push(P(CY(.0275+(i%3)*.0012,.0275+((i+1)%3)*.0012,.026,10),i%4?C.leather:0x382b22,0,0,-.29+i*.0235,Math.PI/2+.22,0,.1));
  {const c=new THREE.CatmullRomCurve3([[.02,.05,-.72],[.045,.09,-.6],[.03,.06,-.46],[.026,.03,-.34]].map(p=>new THREE.Vector3(...p)));g.push(P(new THREE.TubeGeometry(c,22,.009,7),C.ironD));for(let i=0;i<18;i++){const p=c.getPoint(i/17);g.push(P(new THREE.TorusGeometry(.0095,.0026,4,8),C.steelD,p.x,p.y,p.z,.3));}}
  const hand=new THREE.Group(),arm=new THREE.Group();hand.position.z=.02;hand.add(new THREE.Mesh(merge(fist()),M.gear),arm);arm.position.set(-.04,.052,.012);arm.rotation.order='YXZ';arm.add(new THREE.Mesh(merge(forearm()),M.gear));model.add(hand);g.push(skull(.058,0,.082,-.5,-.3,0,0,'hi'));for(const s of[-1,1])g.push(P(new THREE.TorusGeometry(.055,.0035,5,16),C.steelD,0,.04,-.5+s*.012));
  model.add(new THREE.Mesh(merge(g),M.gear));
  // the cutting edge: two serrated blades, side by side, sliding in opposite directions along the arc like an electric knife
  const dm=grit(new THREE.MeshStandardMaterial({vertexColors:true,metalness:.7,roughness:.3,envMapIntensity:2.2,emissive:C.ember,emissiveIntensity:0,side:THREE.DoubleSide}),{sc:2.4,edge:1e5,blood:.7,rust:.03}),halo=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({...M.add,vertexColors:true,opacity:0,side:THREE.DoubleSide}));
  const A=pt(.1,1),B=pt(.5,1),D=pt(.9,1),dd=2*(A[0]*(B[1]-D[1])+B[0]*(D[1]-A[1])+D[0]*(A[1]-B[1])),sq=p=>p[0]*p[0]+p[1]*p[1],cu=(sq(A)*(B[1]-D[1])+sq(B)*(D[1]-A[1])+sq(D)*(A[1]-B[1]))/dd,cv=(sq(A)*(D[0]-B[0])+sq(B)*(A[0]-D[0])+sq(D)*(B[0]-A[0]))/dd,Rr=Math.hypot(A[0]-cu,A[1]-cv);
  const TN=8,PT=LITE?10:18,NR=[0,.45,.72,.88,1],blade=(side,glow)=>{const n=TN*PT,p=[],c=[],uv=[],ix=[],W=NR.length;for(const f of[1,-1]){const b=p.length/3;for(let i=0;i<=n;i++){const s=.025+.95*i/n,k=Math.abs(Math.sin(Math.PI*(i/PT+(side>0?.5:0)))),deep=.15*Math.pow(k,.85);for(let r=0;r<W;r++){const e=1.1-deep,t=.56+(e-.56)*NR[r],[u,v]=pt(s,Math.min(t,.9699)),[u2,v2]=pt(s,.96),x=t>.9699?(t-.9699)/.01:0,[u1,v1]=pt(s,.95),th=.0036*(NR[r]<.5?1:1-(NR[r]-.45)/.55)+.0003;
      p.push(side*.005+f*th*(glow?1.25:1),v+(v2-v1)*x-cv,-(u+(u2-u1)*x)+cu);const h=glow?Math.pow(NR[r],5):1;glow?c.push(1.7*h,(.3+.5*NR[r]**6)*h,(.03+.25*NR[r]**9)*h):c.push(.86,.88,.9);uv.push(0,0);}}
      for(let i=0;i<n;i++)for(let r=0;r<W-1;r++){const o=b+i*W+r;ix.push(...(f<0?[o,o+1,o+W,o+1,o+W+1,o+W]:[o,o+W,o+1,o+1,o+W,o+W+1]));}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));q.setIndex(ix);q.computeVertexNormals();return q;};
  const knives=[1,-1].map(sd=>{const m=new THREE.Mesh(blade(sd,false),dm),h=new THREE.Mesh(blade(sd,true),halo.material);m.position.set(0,cv,-cu);m.add(h);model.add(m);return m;});
  // fuel channels cut from the socket toward the edge
  const vg=[];for(const s0 of[.2,.5,.8]){const c=[];for(let i=0;i<=8;i++){const t=.34+.34*i/8,[u,v]=pt(s0+(s0-.5)*.1*i/8,t);c.push([TH(t),v,-u]);}for(const sd of[-1,1])vg.push(P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.map(([x,y,z])=>new THREE.Vector3(sd*(x+.0003),y,z))),10,.0032,5),0xffffff));}
  const vm=new THREE.MeshBasicMaterial({color:0x200804});model.add(new THREE.Mesh(merge(vg),vm));
  let ph=0;const cold=new THREE.Color(0x3a0e04),hot=new THREE.Color(C.ember).multiplyScalar(2.2),run=(d,k=0)=>{ph+=d;const sl=Math.sin(ph*(k>.3?24:7))*.036/Rr*Math.min(1,.42+k);knives[0].rotation.x=sl;knives[1].rotation.x=-sl;vm.color.copy(cold).lerp(hot,Math.min(1,k*(.85+.15*Math.sin(ph*9))+.12));};run(0);
  const tro=new THREE.InstancedMesh(skull(.034),M.gear,9),d3=new THREE.Object3D();for(let i=0;i<9;i++){d3.position.set((i%3-1)*.036,-.066-(i%2)*.022,-.32-i*.034);d3.rotation.set(-.3+(i%2)*.3,(i%3-1)*.7,(i%3-1)*.4);d3.updateMatrix();tro.setMatrixAt(i,d3.matrix);}tro.count=0;tro.frustumCulled=false;model.add(tro);
  const o=(y,z)=>{const e=new THREE.Object3D();e.position.set(0,y,z);model.add(e);return e;},tip=o(-.3,-.86),outer=o(-.3,-1.07),inner=o(-.42,-.6),axe=model.children.filter(k=>k!==hand&&k.isMesh),gl=new THREE.Mesh(merge(gauntlet()),M.tank),hm=[];gl.visible=false;hand.add(gl);hand.traverse(k=>{if(k.isMesh&&k!==gl)hm.push(k);});
  // swap between the axe and the bare gauntlet. The points used for hit tests move to match
  const fistMode=on=>{for(const k of axe)k.visible=!on;gl.visible=on;for(const k of hm)k.material=on?M.tank:M.gear;tip.position.set(0,on?-.15:-.3,on?-.02:-.86);outer.position.set(0,on?-.12:-.3,on?-.12:-1.07);inner.position.set(0,on?-.1:-.42,on?.1:-.6);};
  root.userData={model,hand,arm,tro,run,dm,halo,tip,outer,inner,fistMode,spin:0,heat:0};return root;
}

/* ---------- enemies (face +Z) ---------- */
const W=0xffffff;
export function part(n,py=0){const d=SD[n]||SE[n]||SB[n],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(u8(d.p)),v=>v/16000),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(u8(d.q)),v=>v/127),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(new Uint16Array(u8(d.t)),v=>v/65535),2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(u8(d.i)),1));if(py)g.translate(0,-py,0);return g;}
// Soldiers in olive drab. Invented kit, no real unit markings.
export function buildFoes(){
  const F={},base={torso:part('torso'),heads:[0,1,2,3].map(k=>part('head'+k,1.66)),armR:part('armR'),armL:part('armL'),leg:part('thigh'),shin:part('shin'),pelvis:part('pelvis'),foot:part('foot')},G1=0x6b774a,G2=0x4e5838,GK=0x34373b,chem=P(CY(.0065,.0065,.06,8),W,.128,1.45,.128,.1),lamp=P(CY(.0125,.0125,.006,12),W,.128,-.126,.582,Math.PI/2);
  const pv={arm:[.235,1.49],leg:[.088,.92]};
  F.rifle={...base,glow:chem,glowR:lamp,pv,muz:[.1,-.124,.87],muzArm:true};F.sentry=F.rifle;
  F.stalker={...base,armR:part('armK'),glow:chem,pv,muz:[0,1.4,.5]};F.stalker.armL=F.stalker.armR;
  // shield bearer: blast collar, shoulder plates, launcher, ballistic shield
  F.bulwark={...base,torsoX:merge([P(TO(.15,.04,8,22),G2,0,1.63,-.01,Math.PI/2),P(RB(.34,.3,.05,.03),G1,0,1.38,.2),P(RB(.3,.13,.05,.025),G1,0,1.1,.19),...[-1,1].flatMap(s=>[P(RB(.19,.07,.24,.035),G1,s*.28,1.6,0,0,0,-s*.35),P(RB(.17,.06,.22,.03),G2,s*.33,1.52,0,0,0,-s*.6),P(RB(.15,.2,.05,.025),G1,s*.11,.86,.14,-.12)])]),glow:chem,
    armRX:merge([P(CY(.05,.05,.34,14),G2,.1,-.19,.62,Math.PI/2),P(CY(.058,.058,.04,14),GK,.1,-.19,.79,Math.PI/2),P(CY(.04,.04,.01,14),0x060606,.1,-.19,.812,Math.PI/2)]),
    shield:merge([P(RB(.74,1.32,.035,.016),G1,-.06,-.5,.6),P(RB(.78,.05,.06,.02),G2,-.06,.14,.6),P(RB(.78,.05,.06,.02),G2,-.06,-1.14,.6),P(RB(.05,1.3,.06,.02),G2,.31,-.5,.6),P(RB(.05,1.3,.06,.02),G2,-.43,-.5,.6),P(RB(.42,.17,.05,.015),GK,-.06,-.02,.605),P(RB(.37,.12,.056,.01),0x0c1410,-.06,-.02,.606),P(RB(.66,.035,.05,.01),G2,-.06,-.45,.605),...[-.38,.26].flatMap(x=>[.06,-.25,-.56,-.87,-1.07].map(y=>P(CY(.012,.012,.012,6),0x8b9094,x,y,.632,Math.PI/2)))]),legX:P(RB(.14,.28,.045,.02),G1,0,-.2,.085),shinX:P(RB(.115,.22,.04,.018),G1,0,-.19,.05),pv,muz:[.1,-.19,.84],muzArm:true};
  // the Castellan: their commander, strapped into a riveted green assault rig
  const riv=(l)=>l.map(([x,y,z])=>P(CY(.012,.012,.012,6),0x8b9094,x,y,z,Math.PI/2)),pst=(x,y,z,l,rx=0,rz=0)=>[P(CY(.034,.034,l*.55,10),G2,x,y,z,rx,0,rz),P(CY(.019,.019,l,8),0xb2b7ba,x,y,z,rx,0,rz)];
  F.boss={...base,off:[0,.14,-.02],torsoX:merge([P(RB(.5,.3,.14,.04),G1,0,1.7,.17),P(RB(.42,.2,.12,.035),G1,0,1.3,.17),P(CY(.14,.15,.07,16),GK,0,1.52,.235,Math.PI/2),P(TO(.125,.022,8,22),0x8b9094,0,1.52,.27),P(RB(.62,.62,.26,.05),G2,0,1.5,-.34),P(RB(.5,.16,.34,.04),G1,0,1.02,0),
      ...[-1,1].flatMap(s=>[P(RB(.36,.17,.44,.05),G1,s*.54,1.84,-.02,0,0,-s*.22),P(RB(.33,.12,.4,.04),G2,s*.6,1.7,-.02,0,0,-s*.35),P(CY(.12,.12,.2,14),GK,s*.5,1.66,-.02,0,0,Math.PI/2),P(CY(.06,.075,.5,10),GK,s*.2,2.02,-.4),P(CY(.075,.075,.06,10),0x6a6e72,s*.2,2.27,-.4),...pst(s*.3,1.28,.16,.42,0,s*.22),P(RB(.05,.5,.05,.015),G2,s*.25,2.0,-.18,.25),...riv([[s*.2,1.8,.245],[s*.2,1.6,.245],[s*.17,1.36,.235],[s*.17,1.24,.235]])]),P(RB(.56,.05,.06,.015),G2,0,2.2,-.12)]),
    glow:merge([P(SP(.1,16,12),W,0,1.52,.235),P(RB(.09,.03,.02),W,.44,1.86,.2),P(RB(.09,.03,.02),W,-.44,1.86,.2)]),
    armR:null,armL:null,armRX:merge([P(CY(.085,.08,.42,12),GK,0,-.2,0),P(RB(.2,.36,.24,.05),G1,0,-.28,.02),P(CY(.1,.1,.24,14),GK,0,-.52,.02,0,0,Math.PI/2),P(RB(.22,.24,.66,.05),G1,0,-.62,.4),...pst(.12,-.5,.36,.6,Math.PI/2),...pst(-.12,-.5,.36,.6,Math.PI/2),P(CY(.12,.12,.2,12),GK,0,-.64,.8,Math.PI/2),P(RB(.44,.46,.36,.05),G2,0,-.64,1.04),P(RB(.48,.5,.1,.03),0x7c8285,0,-.64,1.22),...[-.16,0,.16].flatMap(x=>[-.16,0,.16].map(y=>P(new THREE.ConeGeometry(.05,.1,4),0xa4a9ac,x,y-.64,1.3,Math.PI/2)))]),
    armLX:merge([P(CY(.085,.08,.42,12),GK,0,-.2,0),P(RB(.2,.36,.24,.05),G1,0,-.28,.02),P(CY(.1,.1,.24,14),GK,0,-.5,.02,0,0,Math.PI/2),P(RB(.26,.28,.5,.05),G1,0,-.56,.28),P(CY(.1,.1,.1,14),GK,0,-.56,.56,Math.PI/2),...[0,1,2,3,4,5].map(i=>P(CY(.022,.022,.5,8),0x54585c,Math.cos(i*1.047)*.062,-.56+Math.sin(i*1.047)*.062,.78,Math.PI/2)),P(TO(.062,.018,6,16),GK,0,-.56,.96),P(CY(.16,.16,.16,14),G2,.2,-.56,.26,0,0,Math.PI/2)]),
    legX:merge([P(RB(.19,.34,.17,.045),G1,0,-.19,.05),P(CY(.095,.095,.24,14),GK,0,-.43,.02,0,0,Math.PI/2)]),shinX:merge([P(RB(.18,.32,.18,.045),G1,0,-.21,.015),P(RB(.24,.12,.4,.04),G2,0,-.43,.04),...pst(0,-.13,-.12,.4)]),pv:{arm:[.58,1.68],leg:[.2,.94]},muz:[.58,1.12,1.05]};
  F.dog={body:part('dbody'),head:part('dhead'),legFU:part('legFU'),legFL:part('legFL'),legRU:part('legRU'),legRL:part('legRL'),tail:part('tail')};
  F.general={torso:part('gtorso'),head:part('headG',1.66),armR:part('armS'),armL:part('armG')};
  return F;
}

/* ---------- sky ---------- */
export function buildSky(low){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=fbm(i/n,j/n,5,5,30)*255,k=(j*n+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255;}x.putImageData(im,0,0);
  const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0},fl:{value:0},gn:{value:new THREE.Vector3(1,1,1)},n:{value:canvasTex(c,false,true)},hz:{value:new THREE.Color(C.fog)}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform float t,fl;uniform vec3 gn;uniform sampler2D n;uniform vec3 hz;
    void main(){vec3 r=normalize(d);float h=max(r.y,0.);vec3 c=mix(vec3(.10,.115,.125),vec3(.028,.034,.041),pow(h,.5));
      vec3 pd=normalize(vec3(.42,.4,-.83));float mg=max(dot(r,pd),0.);vec2 uv=r.xz/(r.y+.13);float a=texture2D(n,uv*.05+t*.0016).r,b=texture2D(n,uv*.13-t*.003).r,e=texture2D(n,uv*.37+t*.005).r;float cl=smoothstep(.34,.74,a*.58+b*.34+e*.12);
      c+=vec3(.5,.55,.58)*smoothstep(.9965,.9978,mg)*(1.-cl*.75)+vec3(.13,.15,.165)*pow(mg,26.)*(1.-cl*.5);
      vec3 lit=mix(vec3(.030,.034,.038),vec3(.135,.148,.155),pow(1.-cl,1.2)*.8+b*.28);c=mix(c,lit+fl*vec3(.75,.85,.95)*a,smoothstep(.02,.2,r.y)*(.55+cl*.45));
      float f1=pow(max(0.,dot(normalize(r.xz+1e-5),vec2(-.45,-.893))),5.),f2=pow(max(0.,dot(normalize(r.xz+1e-5),vec2(.88,-.47))),9.);c+=vec3(1.,.36,.1)*(f1*.5+f2*.32)*exp(-h*8.)*(.6+b*.8);
      c*=gn;c=mix(hz,c,smoothstep(-.02,.16,r.y));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const m=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),mat);m.renderOrder=-10;m.frustumCulled=false;return m;
}
export {fbm,canvasTex};
