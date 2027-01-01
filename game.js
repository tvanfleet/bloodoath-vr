// Bloodoath: Drop Assault — main game. Shared by the Quest and AURA editions.
import * as THREE from 'three';
import {C,makeMaterials,buildCannon,buildSaw,buildFoes,buildSky,merge,P,canvasTex} from './art.js';
import {buildWorld,radial,FZ,FX,FB} from './world.js';
import * as AU from './audio.js';
const fx=AU.fx,$=i=>document.getElementById(i),R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const AURA=document.documentElement.dataset.edition==='aura',TOUCH=matchMedia('(pointer:coarse)').matches&&!/OculusBrowser|Quest/i.test(navigator.userAgent),MAG=12;
/* ---------- settings ---------- */
const set={diff:'raider',turn:'snap',vig:'on',hand:'right',gfx:TOUCH?'low':'high',world:'clear'};
try{Object.assign(set,JSON.parse(localStorage.getItem('bloodoath2')||'{}'));}catch{}
let best=0;try{best=+localStorage.getItem('bloodoath2best')||0;}catch{}
const save=()=>{try{localStorage.setItem('bloodoath2',JSON.stringify(set));}catch{}};
const DIFF={recruit:{dmg:.55,drain:.65,hp:.8},raider:{dmg:1,drain:1,hp:1},butcher:{dmg:1.5,drain:1.35,hp:1.25}};
let D=DIFF[set.diff]||DIFF.raider;
/* ---------- renderer ---------- */
const low=TOUCH||AURA||/OculusBrowser|Quest|Android/i.test(navigator.userAgent);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1.25:1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.5;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.cameraAutoUpdate=false;renderer.xr.setFoveation(1);
$('stage').appendChild(renderer.domElement);const cvs=renderer.domElement;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(C.fog,18,210);
const camera=new THREE.PerspectiveCamera(75,1,.04,900),rig=new THREE.Group();rig.add(camera);scene.add(rig);camera.position.y=1.75;
const hemi=new THREE.HemisphereLight(0x9fb0bb,0x2e2620,1.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xcfdde6,2.3);scene.add(sun,sun.target);sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:140});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
const flash=new THREE.PointLight(0xff9a40,0,16,1.8),glow=new THREE.PointLight(0xff7a2c,0,9,1.8);scene.add(flash,glow);
const M=makeMaterials(low),sky=buildSky(low);scene.add(sky);
{const e=new THREE.Scene(),b=(c,k,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m);};
  e.add(new THREE.Mesh(new THREE.SphereGeometry(50,16,8),new THREE.MeshBasicMaterial({color:0x1d2226,side:THREE.BackSide})));b(0xdfeaf2,7,6,14,-14,7);b(0xff8a3c,8,-14,0,-6,5);b(0xff7a30,4,15,-2,-9,4);b(0xa8b8c4,2.2,0,18,8,12);b(0x100b08,1,0,-20,0,24);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(e,.05).texture;}
const W=buildWorld(scene,M,low),FO=buildFoes(),{pod,gate}=W;
const rebuildables=W.structs.map(s=>({s,hp:s.hp}));
/* bloom + tone mapping for flat screens only */
let comp=null,bloom=null;
async function setupFx(){if(comp||set.gfx!=='high')return;try{const q='three/addons/postprocessing/';const[a,b,c,d]=await Promise.all([import(q+'EffectComposer.js'),import(q+'RenderPass.js'),import(q+'UnrealBloomPass.js'),import(q+'OutputPass.js')]);
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});comp=new a.EffectComposer(renderer,rt);comp.addPass(new b.RenderPass(scene,camera));bloom=new c.UnrealBloomPass(new THREE.Vector2(256,256),.55,.6,.92);comp.addPass(bloom);comp.addPass(new d.OutputPass());resize();}catch(e){comp=null;console.warn(e);}}
/* ---------- particles ---------- */
const ptMat=[];
function pool(n,add){const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*4),sz=new Float32Array(n);
  for(const[k,a,i]of[['position',pos,3],['aC',col,4],['aS',sz,1]]){const b=new THREE.BufferAttribute(a,i);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);}
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{uH:{value:700},tN:sky.material.uniforms.n},
    vertexShader:'attribute vec4 aC;attribute float aS;varying vec4 c;flat varying vec2 sd;uniform float uH;void main(){c=aC;float id=float(gl_VertexID);sd=vec2(fract(id*.6180339),fract(id*.7548776));vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=aS<=0.?0.:min(380.,aS*uH*projectionMatrix[1][1]*.5/max(.05,-p.z));}',
    fragmentShader:`varying vec4 c;flat varying vec2 sd;uniform sampler2D tN;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;float a=smoothstep(1.,0.,d);
    ${add?'if(c.a<.995){float n=texture2D(tN,gl_PointCoord*.42+sd).r;a*=smoothstep(.28,.72,n+a*.42);}':'float g=sd.x*6.283;q=mat2(cos(g),-sin(g),sin(g),cos(g))*q;float n=texture2D(tN,q*.5+sd).r,n2=texture2D(tN,q*1.3+sd.yx).r;a=smoothstep(.34,.95,a*.95+n*.55+n2*.2-.22)*smoothstep(1.,.55,d);'}
    if(a*c.a<.01)discard;gl_FragColor=vec4(${add?'c.rgb*(1.+a*a*1.6)':'c.rgb*(.62+n2*.75)'},a*${add?'a*':''}c.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});ptMat.push(m);const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=add?5:4;scene.add(p);
  const vel=new Float32Array(n*3),life=new Float32Array(n),max=new Float32Array(n),s0=new Float32Array(n),s1=new Float32Array(n),gr=new Float32Array(n),al=new Float32Array(n);let nx=0;const c=new THREE.Color();
  return{n,life,emit(x,y,z,vx,vy,vz,l,a,b,color,alpha=1,grav=0){const i=nx;nx=(nx+1)%n;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;vel[i*3]=vx;vel[i*3+1]=vy;vel[i*3+2]=vz;life[i]=max[i]=l;s0[i]=a;s1[i]=b;gr[i]=grav;al[i]=alpha;c.set(color);col[i*4]=c.r;col[i*4+1]=c.g;col[i*4+2]=c.b;},
    step(dt){for(let i=0;i<n;i++){if(life[i]<=0){if(sz[i])sz[i]=0;continue;}life[i]-=dt;const j=i*3,k=Math.max(0,life[i]/max[i]);vel[j+1]-=gr[i]*dt;const dr=1-dt*.9;vel[j]*=dr;vel[j+2]*=dr;pos[j]+=vel[j]*dt;pos[j+1]+=vel[j+1]*dt;pos[j+2]+=vel[j+2]*dt;if(gr[i]>0&&pos[j+1]<.03){pos[j+1]=.03;vel[j+1]*=-.35;}sz[i]=life[i]>0?lerp(s1[i],s0[i],k):0;col[i*4+3]=al[i]*Math.min(1,k*1.8);}
      for(const q of['position','aC','aS'])g.attributes[q].needsUpdate=true;},clear(){life.fill(0);}};}
const smoke=pool(low?150:420,false),spark=pool(low?520:1000,true);
const CN=low?110:200,chunkM=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1,0),new THREE.MeshLambertMaterial(),CN),ch=Array.from({length:CN},()=>({l:0,p:V(),v:V(),r:V(),s:0}));chunkM.frustumCulled=false;scene.add(chunkM);
const Z0=new THREE.Matrix4().makeScale(0,0,0),O=new THREE.Object3D(),tc=new THREE.Color();for(let i=0;i<CN;i++){chunkM.setMatrixAt(i,Z0);chunkM.setColorAt(i,tc.set(W0()));}function W0(){return 0xffffff;}let cn=0;
function chunk(p,n,cols,sp,s,up=3){for(let i=0;i<n;i++){const c=ch[cn];c.l=R(1.2,2.6);c.p.copy(p);c.v.set(R(-1,1)*sp,R(.1,1)*sp*.6+up,R(-1,1)*sp);c.r.set(R(-9,9),R(-9,9),R(-9,9));c.s=s*R(.5,1.4);chunkM.setColorAt(cn,tc.set(cols[i%cols.length]));cn=(cn+1)%CN;}chunkM.instanceColor.needsUpdate=true;}
function stepChunks(dt){for(let i=0;i<CN;i++){const c=ch[i];if(c.l<=0)continue;c.l-=dt;if(c.l<=0){chunkM.setMatrixAt(i,Z0);continue;}c.v.y-=20*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<.05){c.p.y=.05;c.v.y*=-.3;c.v.x*=.6;c.v.z*=.6;}O.position.copy(c.p);O.rotation.set(c.r.x*c.l,c.r.y*c.l,c.r.z*c.l);O.scale.setScalar(c.s*Math.min(1,c.l*2));O.updateMatrix();chunkM.setMatrixAt(i,O.matrix);}chunkM.instanceMatrix.needsUpdate=true;}
const EM=[C.ember,C.emberHot,0xff8a30],TE=[C.teal,C.tealHot,0x5fae6c],SH=[0x39412a,0x6a0a07,0x24281a],ST=[0x665c58,0x443a38,0x857a72];
function sparks(p,n,cols,sp,l=.5,s=.09,g=9){for(let i=0;i<n;i++){const a=R(0,6.28),b=R(-1,1),q=Math.sqrt(1-b*b),v=sp*R(.25,1);spark.emit(p.x,p.y,p.z,Math.cos(a)*q*v,b*v+1.5,Math.sin(a)*q*v,l*R(.5,1.3),s*R(.6,1.3),.01,cols[i%cols.length],1,g);}}
function puff(p,n,sp,s,l,c=0x39424a,a=.5){for(let i=0;i<n;i++)smoke.emit(p.x+R(-.4,.4),p.y+R(0,.4),p.z+R(-.4,.4),R(-1,1)*sp,R(.2,1)*sp*.6,R(-1,1)*sp,l*R(.6,1.3),s*.4,s*R(1.2,2.2),c,a,-.4);}
function gore(p,n,sp,s=.16){for(let i=0;i<n;i++){const a=R(0,6.28),v=sp*R(.2,1);smoke.emit(p.x,p.y,p.z,Math.cos(a)*v,R(-.2,1)*sp*.8,Math.sin(a)*v,R(.4,.9),s*R(.4,1.2),s*.5,i%3?0x420504:0x6a0a07,.95,14);}for(let i=0;i<Math.min(4,n/8);i++)stain(p.x+R(-1.1,1.1),p.z+R(-1.1,1.1),R(.7,2));}
const splat=(n,W1,edge)=>{const c=document.createElement('canvas');c.width=c.height=W1;const x=c.getContext('2d');
  const blob=(X,Y,q)=>{x.beginPath();const k=9,o=R(0,6);for(let i=0;i<=k;i++){const a=o+(i%k)/k*6.283,r=q*(.65+.35*Math.sin(i%k*2.4+o)+(i%k%3?0:.25));const px=X+Math.cos(a)*r*(edge?.62:1),py=Y+Math.sin(a)*r;i?x.lineTo(px,py):x.moveTo(px,py);}x.fill();};
  for(let i=0;i<n;i++){const a=R(0,6.28),r=edge?R(.36,.5):Math.abs(R(-.3,.3)),X=(.5+Math.cos(a)*r*(edge?.96:1))*W1,Y=(.5+Math.sin(a)*r*(edge?.9:1))*W1,big=Math.random()<.14,q=(edge?(big?R(.012,.024):R(.0015,.007)):R(.02,.13)*(1-r*1.8))*W1;x.fillStyle=`rgba(${R(58,104)|0},${R(0,6)|0},3,${edge?R(.7,.96):.85})`;blob(X,Y,Math.max(1,q));
    if(edge&&big){for(let k=0;k<9;k++){const b=R(0,6.28),d=q*R(1.2,3.4);blob(X+Math.cos(b)*d,Y+Math.sin(b)*d,q*R(.06,.24));}}}return canvasTex(c,true);};
const DN=low?34:60,dec=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:splat(46,128),transparent:true,depthWrite:false,opacity:.8,color:0x8a8080,polygonOffset:true,polygonOffsetFactor:-2}),DN);dec.frustumCulled=false;scene.add(dec);for(let i=0;i<DN;i++)dec.setMatrixAt(i,Z0);let dn=0;
function stain(x,z,s){O.position.set(x,.025+dn*.0004,z);O.rotation.set(0,R(0,6),0);O.scale.setScalar(s);O.updateMatrix();dec.setMatrixAt(dn,O.matrix);dn=(dn+1)%DN;dec.instanceMatrix.needsUpdate=true;}
/* rings (shockwaves, markers) */
const ringG=new THREE.RingGeometry(.86,1,48);ringG.rotateX(-Math.PI/2);const rings=Array.from({length:10},()=>{const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({...M.add,side:THREE.DoubleSide}));m.visible=false;scene.add(m);return{m,t:0,l:1,a:0,b:1};});
function ring(x,y,z,a,b,l,c,k=1){const r=rings.find(r=>!r.m.visible)||rings[0];r.t=0;r.l=l;r.a=a;r.b=b;r.k=k;r.m.position.set(x,y,z);r.m.material.color.set(c);r.m.visible=true;return r;}
/* tracers */
const trG=new THREE.CylinderGeometry(.018,.03,1,5,1,true);trG.rotateX(-Math.PI/2);trG.translate(0,0,.5);const trs=Array.from({length:8},()=>{const m=new THREE.Mesh(trG,new THREE.MeshBasicMaterial({...M.add,color:C.emberHot}));m.visible=false;scene.add(m);return{m,t:0};});let tn=0;
const shad=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:radial(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),26);shad.frustumCulled=false;scene.add(shad);
/* enemy bolts */
const BN=70,boltG=new THREE.CapsuleGeometry(.075,.45,3,8);boltG.rotateX(Math.PI/2);const boltM=new THREE.InstancedMesh(boltG,new THREE.MeshBasicMaterial({fog:false}),BN),bolts=Array.from({length:BN},()=>({l:0,p:V(),v:V(),d:0,own:0,s:1}));boltM.frustumCulled=false;scene.add(boltM);
const paintBolt=(i,c)=>{boltM.setColorAt(i,tc.set(c).multiplyScalar(2.2));boltM.instanceColor.needsUpdate=true;};for(let i=0;i<BN;i++){boltM.setMatrixAt(i,Z0);paintBolt(i,C.teal);}
function fireBolt(p,dir,sp,d,s=1){const i=bolts.findIndex(b=>b.l<=0);if(i<0)return;const b=bolts[i];b.l=4.5;b.p.copy(p);b.v.copy(dir).multiplyScalar(sp);b.d=d;b.own=0;b.s=s;paintBolt(i,C.teal);}
const mortars=[],orbs=[],debris=[];
const orbG=new THREE.OctahedronGeometry(.17,0);
/* ---------- weapons ---------- */
const fireL=new THREE.PointLight(0xff7a2a,0,24,1.6),gun=buildCannon(M),saw=buildSaw(M),gu=gun.userData,su=saw.userData;scene.add(fireL);
const lz=new THREE.Mesh(new THREE.CylinderGeometry(.0016,.0016,1,4).rotateX(Math.PI/2).translate(0,0,-.5),new THREE.MeshBasicMaterial({...M.add,color:C.ember,opacity:.5}));gu.muzzle.add(lz);
const dot=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({...M.add,color:C.emberHot}));scene.add(dot);
const mf=new THREE.Mesh(new THREE.ConeGeometry(.11,.42,7,1,true).rotateX(-Math.PI/2).translate(0,0,-.2),M.beamE);mf.visible=false;gu.muzzle.add(mf);
const ctrl={},grip={};for(let i=0;i<2;i++){const c=renderer.xr.getController(i),g=renderer.xr.getControllerGrip(i);rig.add(c,g);c.addEventListener('connected',e=>{const h=e.data.handedness==='left'?'left':'right';ctrl[h]=c;grip[h]=g;});c.addEventListener('disconnected',()=>{for(const h of['left','right'])if(ctrl[h]===c){delete ctrl[h];delete grip[h];}});}
const gunH=()=>set.hand==='left'?'left':'right',sawH=()=>set.hand==='left'?'right':'left';
const SB={p:[-.56,-.4,-.66],r:[.6,-.92,.12]};
function mount(){const xr=renderer.xr.isPresenting,g=GL&&xr,sd=set.hand==='left'?-1:1;const gp=xr&&ctrl[gunH()]?.visible?ctrl[gunH()]:camera,sg=xr?(grip[sawH()]?.visible?grip[sawH()]:ctrl[sawH()]?.visible?ctrl[sawH()]:camera):camera;
  if(gun.parent!==gp)gp.add(gun);if(gp===camera){const b=S.sprint&&!xr?1:0;gun.scale.setScalar(g?.6:.8);gun.position.set((g?.2:.31)*sd,(g?-.17:-.29)-b*.03,-.52);gun.rotation.set(b*.35,b*.4*sd,0);}else{gun.scale.setScalar(1);gun.position.set(0,-.035,.06);gun.rotation.set(0,0,0);}
  if(saw.parent!==sg){sg.add(saw);tipOk=false;}if(sg===camera){saw.scale.setScalar(g?.52:.78);poseSaw(sd,g);}else{saw.scale.setScalar(1);saw.position.set(0,0,0);saw.rotation.set(0,0,0);}
  lz.visible=xr&&gp!==camera;dot.visible=lz.visible&&S.mode==='play';}
function poseSaw(sd,g){let p=SB.p.slice(),r=SB.r.slice();if(g){p=[-.26,-.2,-.5];}const t=S.swT;if(t>=0){const k=t/.4,L=S.swDir>0,a=L?[-.5,.1,-.45]:[.35,-.35,-.5],b=L?[.3,-.3,-.62]:[-.35,.1,-.6],ra=L?[1.0,.5,.9]:[.2,-.9,-1.2],rb=L?[-.35,-1.0,1.3]:[.1,.9,-1.1],e=k<.22?0:Math.min(1,(k-.22)/.36),q=e*e*(3-2*e);const w=k<.22?k/.22:k>.72?(1-k)/.28:1;for(let i=0;i<3;i++){p[i]=lerp(p[i],lerp(a[i],b[i],q),w);r[i]=lerp(r[i],lerp(ra[i],rb[i],q),w);}}else if(IN.rev&&!renderer.xr.isPresenting){p=[-.4,-.34,-.62];r=[.4,-.72,0];}
  const s=S.t*2;saw.position.lerp(tv.set(p[0]*sd,p[1]+Math.sin(s)*.004,p[2]),.6);const c=saw.rotation;c.set(lerp(c.x,r[0],.6),lerp(c.y,r[1]*sd,.6),lerp(c.z,r[2]*sd,.6));}
/* saw trail */
const TR=16,tpos=new Float32Array(TR*6),tcol=new Float32Array(TR*6),tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tpos,3));tg.setAttribute('color',new THREE.BufferAttribute(tcol,3));{const ix=[];for(let i=0;i<TR-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}tg.setIndex(ix);}
const trail=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({...M.add,vertexColors:true,side:THREE.DoubleSide}));trail.frustumCulled=false;scene.add(trail);
/* ---------- state ---------- */
const S={mode:'menu',t:0,ts:1,paused:false},head=V(),fwd=V(),tv=V(),tv2=V(),foes=[];let GL=false,pitch=0;
const IN={mx:0,mz:0,fire:false,rev:false,swing:false,reload:false,dash:false,erupt:false,turn:0,sprint:false,ok:false};
const say=(t,s='',d=2.4)=>{S.msg=t;S.sub=s;S.msgT=d;};
function resetWorld(ph){for(const f of foes)scene.remove(f.g);foes.length=0;for(const b of bolts)b.l=0;for(let i=0;i<BN;i++)boltM.setMatrixAt(i,Z0);boltM.instanceMatrix.needsUpdate=true;for(const o of orbs)scene.remove(o.m);orbs.length=0;for(const d of debris)scene.remove(d.m);debris.length=0;for(const m of mortars)m.r.m.visible=false;mortars.length=0;for(const r of rings)r.m.visible=false;
  for(const{s,hp}of rebuildables){const dead=(s.kind==='pylon'&&ph>0)||(s.kind==='gate'&&ph>1);s.max=s.hp=s.kind==='tank'?hp:hp*D.hp;s.alive=!dead;s.c.active=!dead;s.g.visible=!dead||s.kind==='gate';if(s.beam)s.beam.visible=!dead;}
  gate.shielded=ph===0;W.shield.visible=ph===0;gate.door.rotation.x=ph>1?-Math.PI/2+.03:0;gate.door.position.set(0,ph>1?.3:0,0);gate.fall=ph>1?9:0;
  Object.assign(S,{phase:ph,hp:100,heart:100,ammo:MAG,reT:0,fireCD:0,swT:-1,swDir:1,swHit:false,dashT:0,dashCD:0,iT:0,fury:S.keep?.fury||0,rage:0,msg:'',msgT:0,hurtT:0,hurtA:0,hitT:0,headT:0,pulse:0,beatT:0,spawnT:1,streak:0,lastK:-99,boss:null,bossIn:false,winT:0,bit:false,shake:0,endT:0,ts:1,tsT:0,bite:0,hk:0,tick:0});}
const START=[[0,4],[0,FZ+22],[0,FZ+6]];
function newGame(){D=DIFF[set.diff];su.tro.count=0;S.wet=0;S.stats={k:0,saw:0,head:0,parry:0,shots:0,hits:0,time:0,score:0,max:0,deaths:0};S.keep=null;resetWorld(0);drop();}
function retry(){const ph=S.phase;S.stats.deaths++;resetWorld(ph);hideEnd();const[x,z]=START[ph];rig.position.set(x,0,z);rig.rotation.y=0;pitch=0;recenter(x,z);pod.visible=ph===0;pod.position.set(0,0,4);S.mode='play';enterPhase(ph,true);}
function recenter(x,z){camera.updateMatrixWorld(true);camera.getWorldPosition(head);rig.position.x+=x-head.x;rig.position.z+=z-head.z;}
function drop(){S.mode='drop';S.dt=0;hideEnd();pod.visible=true;W.crater.visible=false;W.petals.forEach(p=>p.rotation.x=0);W.roof.visible=true;W.roof.position.set(0,3.3,0);W.roof.rotation.set(0,0,0);S.rv=null;rig.rotation.y=0;pitch=-.16;say('BREACH LANDER RELEASED','Feed the furnace. Break their fortress.',3.2);AU.windSet(.5,700);}
const DT=9;
function stepDrop(dt){S.dt+=dt;const k=Math.min(1,S.dt/DT),e=1-Math.pow(1-k,1.35),y=330*(1-e),z=4+190*(1-e),j=renderer.xr.isPresenting?.006:.03*(k>.75?1.6:1);rig.position.set(R(-j,j),y+R(-j,j),z);pod.position.set(0,y,z);glow.position.set(0,y+2.6,z);glow.intensity=2+R(0,1);if(!GL)scene.fog.far=lerp(760,210,Math.max(0,k-.6)/.4);
  for(let i=0;i<(low?3:6);i++){const a=R(0,6.28);spark.emit(Math.cos(a)*2.1,y+R(-1.5,3),z+Math.sin(a)*2.1,R(-1,1),R(4,16),R(4,12),.4,R(.15,.5),.02,EM[i%3],.8);}
  if(R(0,1)<dt*3.2&&k>.12){tv.set(R(-60,60),y+R(-40,12),z-R(45,120));sparks(tv,26,TE,22,.7,1.1,0);puff(tv,4,3,7,1.6,0x24343a,.6);fx.boom(tv,.35);}
  if(R(0,1)<dt*1.4){const x=R(-90,90),zz=z-R(60,150);for(let i=0;i<14;i++)spark.emit(x+i*.35,y+30+i*1.6,zz+i,-3,-46,-20,1.7,1.3-i*.07,.05,EM[i%3],1);}
  buzz('both',.2+k*.3,30);if(k>.72&&!S.brace){S.brace=1;say('BRACE','',2.2);}if(k>=1){S.brace=0;S.mode='land';S.lt=0;rig.position.set(0,0,4);pod.position.set(0,0,4);W.crater.visible=true;fx.boom(null,1.4);ring(0,.2,4,2,22,.9,C.ember,.8);puff(tv.set(0,.3,4),26,9,4,2.4,0x343a40,.7);sparks(tv,70,EM,17,1.1,.2);chunk(tv,30,ST,12,.25,5);S.shake=1;buzz('both',1,300);AU.windSet(.06);}}
function stepLand(dt){S.lt+=dt;if(S.lt>.7){if(!S.rv){S.rv=V(R(-3,3),15,5);fx.boom(null,.7);sparks(tv.set(0,2,4),40,EM,10,.7,.15);say('SPILL THEM','',1.8);}const u=1-Math.pow(1-Math.min(1,(S.lt-.7)/.45),3);W.petals.forEach(p=>p.rotation.x=u*1.5);glow.intensity=5*(1-u);}
  if(S.lt>1.6){S.mode='play';enterPhase(0);}}
function stepRoof(dt){if(!S.rv||!W.roof.visible)return;S.rv.y-=22*dt;W.roof.position.addScaledVector(S.rv,dt);W.roof.rotation.x+=dt*4;if(W.roof.position.y<-3)W.roof.visible=false;}
function enterPhase(ph,re){S.phase=ph;S.spawnT=.6;const T=[['DESTROY THE SHIELD PYLONS','Two pylons feed the gate shield'],['BREACH THE GATE','Chop it, shoot it, bring it down'],['BREAK THE GARRISON','Then their Castellan will come']][ph];say(T[0],T[1],3.4);if(re)S.heart=100;
  if(ph<2)for(const x of[-17,-10,10,17])spawn('sentry',x,FZ,{y:11.4});
  if(ph===0)for(const[x,z,k]of[[-6,-20,'rifle'],[7,-23,'rifle'],[-24,-31,'rifle'],[23,-39,'rifle']])spawn(k,x,z,{});
  if(ph===2)for(const[x,z,k]of[[-8,-88,'rifle'],[8,-88,'rifle'],[-17,-92,'rifle'],[17,-92,'rifle'],[-4,-94,'bulwark'],[5,-98,'bulwark'],[0,-101,'stalker'],[-12,-104,'stalker'],[12,-104,'stalker']])spawn(k,x,z,{g:1});}
/* ---------- collision ---------- */
const cols=W.cols;
function push(x,z,r,y=0,skip){for(let n=0;n<2;n++)for(const c of cols){if(!c.active||c===skip||y>c.maxY)continue;if(x>c.minX-r&&x<c.maxX+r&&z>c.minZ-r&&z<c.maxZ+r){const a=x-c.minX+r,b=c.maxX+r-x,d=z-c.minZ+r,e=c.maxZ+r-z,m=Math.min(a,b,d,e);if(m===a)x=c.minX-r;else if(m===b)x=c.maxX+r;else if(m===d)z=c.minZ-r;else z=c.maxZ+r;}}return[x,z];}
function rayBox(o,d,c,max){let a=0,b=max;for(const[k,l,h]of[['x',c.minX,c.maxX],['y',c.minY,c.maxY],['z',c.minZ,c.maxZ]]){if(Math.abs(d[k])<1e-7){if(o[k]<l||o[k]>h)return-1;continue;}let u=(l-o[k])/d[k],v=(h-o[k])/d[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v);if(a>b)return-1;}return a;}
const ld=V();function los(a,b){ld.subVectors(b,a);const l=ld.length();ld.divideScalar(l);for(const c of cols)if(c.active){const t=rayBox(a,ld,c,l);if(t>=0&&t<l-.1)return false;}return true;}
function rayFoe(o,d,f,max){const px=f.g.position.x-o.x,pz=f.g.position.z-o.z,y0=f.g.position.y;
  const hy=y0+f.K.hy*f.s-o.y,b=px*d.x+hy*d.y+pz*d.z,q=px*px+hy*hy+pz*pz-b*b,hr=f.K.hr*f.s;let best=null;if(b>0&&b<max&&q<hr*hr)best={t:b-Math.sqrt(hr*hr-q),head:true};
  const A=d.x*d.x+d.z*d.z;if(A>1e-6){const B=(px*d.x+pz*d.z)/A,q2=px*px+pz*pz-B*B*A,r=f.K.r*f.s;if(q2<r*r){const t=Math.max(0,B-Math.sqrt((r*r-q2)/A)),y=o.y+d.y*t;if(t<max&&y>y0&&y<y0+f.K.h*f.s&&(!best||t<best.t-.25))best={t,head:false};}}return best;}
function cast(o,d,max=170){let h={t:max,k:'sky'};if(d.y<-1e-4){const t=-o.y/d.y;if(t<h.t)h={t,k:'ground'};}for(const c of cols)if(c.active){const t=rayBox(o,d,c,h.t);if(t>=0&&t<h.t)h={t,k:c.struct?'struct':'wall',s:c.struct};}for(const f of foes)if(!f.dead&&f.in<=0){const q=rayFoe(o,d,f,h.t);if(q&&q.t<h.t)h={t:q.t,k:'foe',f,head:q.head};}h.p=V().copy(o).addScaledVector(d,h.t);return h;}
/* ---------- enemies ---------- */
const KD={rifle:{hp:60,spd:3.3,pref:13,r:.42,h:1.62,hy:1.8,hr:.2,d:8,sc:100,s:1.05},sentry:{hp:50,spd:0,pref:0,r:.42,h:1.62,hy:1.8,hr:.22,d:7,sc:100,s:1.05},stalker:{hp:50,spd:6.6,pref:0,r:.4,h:1.62,hy:1.8,hr:.2,d:14,sc:130,s:1.02},bulwark:{hp:190,spd:2.1,pref:6,r:.58,h:1.72,hy:1.86,hr:.2,d:13,sc:260,s:1.18},boss:{hp:8200,spd:2.6,pref:6,r:.62,h:1.85,hy:2,hr:.22,d:12,sc:5000,s:2.7}};
function spawn(kind,x,z,o={}){const K=KD[kind],F=FO[kind],g=new THREE.Group(),mat=M.foe.clone(),gm=new THREE.MeshBasicMaterial({color:M.teal.color.clone()}),f={kind,K,g,mat,gm,s:K.s,hp:K.hp*D.hp,max:K.hp*D.hp,dead:false,parts:[],in:o.y!=null||o.g?0:.8,st:'move',stT:0,cd:R(.8,2.4),side:R(0,1)<.5?-1:1,sideT:R(1,3),walk:R(0,6),fl:0,hitCD:0,stag:0,vy:0,g0:o.g,vx:0,vz:0,see:false,seeT:R(0,.3)};
  const mk=(geo,x,y,z,m=mat)=>{const h=new THREE.Mesh(geo,m);h.position.set(x,y,z);h.castShadow=m===mat;g.add(h);if(m===mat)f.parts.push(h);return h;};f.torso=mk(F.torso,0,0,0);f.glow=new THREE.Mesh(F.glow,gm);f.torso.add(f.glow);const a=F.pv.arm,l=F.pv.leg;f.aR=mk(F.armR,-a[0],a[1],a[2]||0);f.aL=mk(F.armL,a[0],a[1],a[2]||0);f.lR=mk(F.leg,-l[0],l[1],l[2]||0);f.lL=mk(F.leg,l[0],l[1],l[2]||0);
  if(F.shield){f.sh=mk(F.shield,0,0,0);f.g.remove(f.sh);f.aL.add(f.sh);f.shHp=170*D.hp;}
  f.muz=new THREE.Object3D();f.muz.position.set(...F.muz);g.add(f.muz);g.scale.setScalar(f.s);g.position.set(x,o.y||0,z);g.rotation.y=Math.atan2(head.x-x,head.z-z);if(f.in>0){g.visible=false;for(let i=0;i<14;i++)spark.emit(x+R(-.4,.4),R(0,.5),z+R(-.4,.4),0,R(5,14),0,.9,.5,.05,TE[i%3],.8);ring(x,.1,z,2,.3,.8,C.teal,.7);}scene.add(g);foes.push(f);return f;}
function spawnField(){for(let n=0;n<16;n++){const a=Math.atan2(fwd.x,fwd.z)+R(-1.3,1.3),r=R(20,34),x=head.x+Math.sin(a)*r,z=head.z+Math.cos(a)*r;if(Math.abs(x)>46||z>22||z<FZ+6)continue;const[px,pz]=push(x,z,.8);if(Math.hypot(px-x,pz-z)>.01)continue;const q=Math.random(),p=S.phase;spawn(q<(p?.3:.24)?'stalker':q<(p?.48:.34)?'bulwark':'rifle',x,z);return;}}
const face=(f,x,z,k)=>{let a=Math.atan2(x-f.g.position.x,z-f.g.position.z)-f.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));f.g.rotation.y+=a*Math.min(1,k);};
function shoot(f,spread=0,sp=19,big=1,pitchA=0){f.g.updateMatrixWorld(true);f.muz.getWorldPosition(tv);const e=.35+Math.hypot(head.x-tv.x,head.z-tv.z)*.022;tv2.set(head.x+R(-e,e),head.y-.35+R(-.25,.25),head.z+R(-e,e)).sub(tv).normalize();if(spread)tv2.applyAxisAngle(THREE.Object3D.DEFAULT_UP,spread);fireBolt(tv,tv2,sp,f.K.d,big);sparks(tv,4,TE,3,.2,.12,0);fx.foe(tv);}
function stepFoes(dt){const live=S.mode==='play';let si=0;
  for(let i=foes.length-1;i>=0;i--){const f=foes[i],g=f.g,p=g.position;if(f.dead){foes.splice(i,1);continue;}
    if(f.in>0){f.in-=dt;if(f.in<=0)g.visible=true;continue;}
    f.fl=Math.max(0,f.fl-dt*7);{const e=f.fl*(f.kind==='boss'?.05:.035);f.mat.emissive.setRGB(e,e*.3,e*.12);};f.hitCD-=dt;f.cd-=dt;
    if(si<26){O.position.set(p.x,f.kind==='sentry'?p.y+.02:.04,p.z);O.rotation.set(0,0,0);O.scale.setScalar(f.s*1.7);O.updateMatrix();shad.setMatrixAt(si++,O.matrix);}
    const dx=head.x-p.x,dz=head.z-p.z,d=Math.hypot(dx,dz)||.01;f.seeT-=dt;if(f.seeT<=0){f.seeT=.3;tv.set(p.x,p.y+1.5*f.s,p.z);f.see=f.kind==='boss'||los(tv,head);}
    p.x+=f.vx*dt;p.z+=f.vz*dt;f.vx*=1-dt*5;f.vz*=1-dt*5;let mv=0,tele=0;
    if(live&&f.stag>0){f.stag-=dt;f.torso.rotation.x=lerp(f.torso.rotation.x,.4,dt*8);}
    else if(live){f.torso.rotation.x*=1-dt*6;face(f,head.x,head.z,dt*(f.kind==='boss'?2.5:7));
      if(f.kind==='boss')mv=bossAI(f,dt,d,dx,dz);else{
        const inF=p.z<FZ,hF=head.z<FZ,route=f.kind!=='sentry'&&inF!==hF&&!gate.alive;let gx=dx,gz=dz,gd=d;if(route){gx=-p.x;gz=(inF?FZ+4:FZ-4)-p.z;gd=Math.hypot(gx,gz)||1;}
        if(f.kind==='stalker'){
          if(f.st==='move'){if(d>5.5||!f.see){mv=f.K.spd;}else if(f.cd<=0){f.st='tele';f.stT=0;fx.charge(p);}else{gx=-dz*f.side;gz=dx*f.side;mv=4;}}
          else if(f.st==='tele'){f.stT+=dt;tele=f.stT/.45;f.torso.position.y=-tele*.22;if(f.stT>.45){f.st='leap';f.stT=0;f.vy=5;f.vx=dx/d*(d+1.5)*2.6;f.vz=dz/d*(d+1.5)*2.6;f.bit=false;f.torso.position.y=0;fx.leap(p);}}
          else{f.stT+=dt;f.vx*=1+dt*4.6;f.vz*=1+dt*4.6;p.y+=f.vy*dt;f.vy-=14*dt;if(!f.bit&&d<1.35&&p.y<1.6){f.bit=true;hurt(f.K.d,p.x,p.z);}if(p.y<=0){p.y=0;f.st='move';f.cd=R(1,2);f.side*=-1;puff(p,3,1.5,1,.6);}}
        }else{
          if(f.st==='move'){if(f.kind!=='sentry'){if(route||d>f.K.pref||!f.see)mv=f.K.spd;else{f.sideT-=dt;if(f.sideT<0){f.side*=-1;f.sideT=R(1,3);}gx=-dz*f.side;gz=dx*f.side;gd=d;mv=f.kind==='bulwark'?.8:1.8;}}if(f.cd<=0&&f.see&&d<62){f.st='tele';f.stT=0;f.n=0;fx.charge(p);}}
          else{f.stT+=dt;const w=f.kind==='bulwark'?.75:.5;tele=Math.min(1,f.stT/w);if(f.stT>w+f.n*.14){shoot(f,0,f.kind==='bulwark'?13:20,f.kind==='bulwark'?2:1);f.n++;if(f.n>=(f.kind==='bulwark'?1:f.kind==='sentry'?2:3)){f.st='move';f.cd=R(1.7,3.4);}}}
          if(f.kind==='bulwark'&&d<2.6&&f.cd<1.4&&f.st==='move'){f.cd=2.2;f.vx=dx/d*5;f.vz=dz/d*5;hurt(10,p.x,p.z);}
        }
        if(mv){const l=Math.hypot(gx,gz)||1;p.x+=gx/l*mv*dt;p.z+=gz/l*mv*dt;}}
      if(f.kind!=='sentry'){for(const o of foes)if(o!==f&&!o.dead){const ax=p.x-o.g.position.x,az=p.z-o.g.position.z,q=Math.hypot(ax,az),m=(f.K.r*f.s+o.K.r*o.s)+.25;if(q<m&&q>.001){p.x+=ax/q*(m-q)*.3;p.z+=az/q*(m-q)*.3;}}const[a,b]=push(p.x,p.z,f.K.r*f.s*.9,0);if(Math.hypot(a-p.x,b-p.z)>.02&&f.st!=='leap'){f.jam=(f.jam||0)+dt;if(f.jam>.15){const s=f.side*dt*f.K.spd;p.x=a+dz/d*s;p.z=b-dx/d*s;if(f.jam>1.6){f.side*=-1;f.jam=0;}}}else{p.x=a;p.z=b;f.jam=0;}p.x=cl(p.x,-56,56);p.z=cl(p.z,FB+3,30);}}
    // animation
    const cy=f.kind==='stalker';if(mv){f.walk+=dt*mv*(cy?2.2:2.6)/f.s*1.1;const a=Math.sin(f.walk)*(cy?.95:.55);f.lL.rotation.x=a;f.lR.rotation.x=-a;if(cy){f.aL.rotation.x=-a;f.aR.rotation.x=a;}f.torso.position.y=cy?f.torso.position.y:Math.abs(Math.cos(f.walk))*.035;}else{f.lL.rotation.x*=.85;f.lR.rotation.x*=.85;}
    if(!cy&&f.kind!=='boss'){f.aR.rotation.x=-Math.atan2(head.y-.35-(p.y+1.35*f.s),d)+(f.st==='tele'?0:.18);f.aL.rotation.x=f.sh?0:f.aR.rotation.x;}
    const b=1.6+tele*4+Math.sin(S.t*3+f.walk)*.2;f.gm.color.set(tele>.05?C.tealHot:C.teal).multiplyScalar(b);if(tele>.1&&!cy&&Math.random()<dt*50){f.muz.getWorldPosition(tv);spark.emit(tv.x,tv.y,tv.z,0,0,0,.1,.5*tele*f.s,.1,C.tealHot,.8);}
  }for(;si<26;si++)shad.setMatrixAt(si,Z0);shad.instanceMatrix.needsUpdate=true;}
function bossAI(f,dt,d,dx,dz){const p=f.g.position,half=f.hp<f.max*.5,sp=half?1.35:1;let mv=0;f.open=Math.max(0,(f.open||0)-dt);f.sumT=(f.sumT||0)-dt;f.stT+=dt*sp;const ar=a=>f.aR.rotation.x=lerp(f.aR.rotation.x,a,dt*9);
  if(f.st==='enter'){mv=0;p.y=Math.max(0,p.y-dt*30);if(p.y<=0&&!f.landed){f.landed=true;slamFx(p,true);say('THE CASTELLAN','Dash through its shockwaves. Hit the open core.',3.4);fx.horn(p);}if(f.stT>2.6){f.st='move';f.cd=.8;}return 0;}
  if(f.st==='move'){ar(-.35);if(d>f.K.pref){mv=f.K.spd*sp*(d>18?1.7:1);p.x+=dx/d*mv*dt;p.z+=dz/d*mv*dt;}
    if(half&&f.sumT<=0){f.sumT=15;for(const s of[-1,1]){const[x,z]=push(p.x+s*5,p.z+2,.8);spawn('stalker',x,z);}say('IT CALLS FOR HELP','',1.6);}
    if(f.cd<=0){f.stT=0;f.n=0;const q=Math.random();f.st=d<8.5&&q<.75?'slam':q<.45?'mortar':'volley';if(f.st===f.last&&f.st!=='slam')f.st=f.st==='mortar'?'volley':'mortar';f.last=f.st;fx.charge(p);}}
  else if(f.st==='volley'){f.aL.rotation.x=lerp(f.aL.rotation.x,-.6,dt*8);if(f.stT>.7+f.n*.38){const n=half?4:3;for(let k=-n;k<=n;k++)shoot(f,k*.13+(f.n%2?.065:0),15,1.5);f.n++;if(f.n>=3){f.st='move';f.cd=R(1.2,2)/sp;}}}
  else if(f.st==='mortar'){f.aL.rotation.x=lerp(f.aL.rotation.x,-2.4,dt*8);if(f.stT>.6+f.n*.2){const a=R(0,6.28),r=f.n?R(1.5,6):0,x=head.x+Math.cos(a)*r,z=head.z+Math.sin(a)*r;mortars.push({x,z,t:1.35,r:ring(x,.08,z,2.6,2.6,1.35,C.tealHot,.9)});tv.set(p.x,6,p.z);sparks(tv,6,TE,4,.3,.4,0);fx.foe(p);f.n++;if(f.n>=(half?8:5)){f.st='move';f.cd=R(1.4,2.2)/sp;}}}
  else if(f.st==='slam'){if(f.stT<.95){f.aR.rotation.x=lerp(f.aR.rotation.x,-2.7,dt*7);f.torso.rotation.x=-.15;}else if(!f.n){f.n=1;f.aR.rotation.x=-.1;f.torso.rotation.x=.35;tv.copy(p).add(tv2.set(dx/d*3.4,0,dz/d*3.4));slamFx(tv);f.wave={x:tv.x,z:tv.z,r:1,hit:false};if(d<4.6)hurt(22,p.x,p.z);}
    else if(f.stT>1.15&&!f.dz){f.dz=true;f.open=half?1.6:2.3;f.stag=f.open;}if(f.dz&&f.stag<=0){f.dz=false;f.st='move';f.cd=R(.6,1.4)/sp;}}
  return mv;}
function stepWave(f,dt){if(!f?.wave)return;const w=f.wave;w.r+=dt*12;const d=Math.hypot(head.x-w.x,head.z-w.z);if(!w.hit&&Math.abs(d-w.r)<.7){w.hit=true;if(S.iT<=0)hurt(18,w.x,w.z);else{S.stats.score+=150;say('THROUGH THE WAVE','',1);}}for(let i=0;i<(low?5:12);i++){const a=R(0,6.28);spark.emit(w.x+Math.cos(a)*w.r,.2,w.z+Math.sin(a)*w.r,0,R(2,5),0,.35,.4,.05,TE[i%3],.9);}if(w.r>17)f.wave=null;}
function slamFx(p,big){fx.boom(p,1.2);ring(p.x,.12,p.z,1,17,1.35,C.teal,1);puff(p,14,6,2.4,1.6);chunk(tv2.set(p.x,.3,p.z),18,ST,8,.2,5);S.shake=Math.max(S.shake,.7);buzz('both',1,180);}
/* ---------- damage ---------- */
function hurt(d,x,z){if(S.mode!=='play'||S.iT>0||S.winT>0)return;S.hp-=d*D.dmg*(S.fury>0?.6:1);S.hurtT=1;S.hurtA=Math.atan2(x-head.x,z-head.z);S.shake=Math.max(S.shake,.35);fx.hurt();buzz('both',.8,110);if(S.hp<=0)end(false);}
function hitFoe(f,dmg,type,pt,hd){if(f.dead||f.in>0)return false;const saw=type==='saw',dx=f.g.position.x-head.x,dz=f.g.position.z-head.z;
  if(f.sh&&type!=='blast'&&type!=='erupt'){const a=Math.atan2(-dx,-dz)-f.g.rotation.y;if(Math.cos(a)>.35&&f.stag<=0){f.shHp-=dmg*(saw?2.4:.35);sparks(pt,10,saw?EM:TE,7,.4,.1);fx.clang(pt);if(f.shHp<=0){f.stag=1.6;const s=f.sh;f.sh=null;fling(s,pt,6);say('SHIELD BROKEN','',1.2);fx.rip(pt);}return true;}}
  if(hd){dmg*=2.2;S.headT=.25;}if(f.open>0)dmg*=2;if(saw&&S.heart<=0)dmg*=1.5;if(S.fury>0)dmg*=1.5;f.hp-=dmg;f.fl=1;S.hitT=.15;sparks(pt,saw?12:7,saw?EM:TE,saw?8:6,.5,.1);gore(pt,saw?12:6,saw?5:3.4,.13);if(saw)S.wet=Math.min(1,(S.wet||0)+.12);if(Math.random()<.5)chunk(pt,2,SH,4,.05,2);
  if(f.hp<=0)kill(f,type,hd,pt);else if(f.kind!=='boss'&&saw)f.stag=Math.max(f.stag,.35);return true;}
function fling(m,from,sp){scene.attach(m);const v=V().subVectors(m.getWorldPosition(tv2),from).setY(0).normalize().multiplyScalar(sp*R(.4,1));v.y=R(2.5,6);debris.push({m,v,r:V(R(-7,7),R(-7,7),R(-7,7)),l:R(4,6)});if(debris.length>(low?45:80)){scene.remove(debris.shift().m);}}
function kill(f,type,hd,pt){f.dead=true;const c=V().copy(f.g.position);c.y+=1.1*f.s;const saw=type==='saw',b=f.kind==='boss';for(const m of f.parts.slice())if(m.parent)fling(m,c.clone().lerp(head,.25).setY(c.y),(saw?6:8)*(b?1.4:1));f.glow.visible=false;scene.remove(f.g);
  gore(c,b?90:30,b?11:6.5,b?.5:.24);if(saw)S.wet=1;sparks(c,b?120:12,TE,b?18:8,b?1.4:.5,b?.4:.13);sparks(c,14,EM,9,.6,.12);chunk(c,b?40:8,SH,b?12:6,b?.3:.1);puff(c,b?16:3,b?5:1.4,b?4:1.1,1.2);spark.emit(c.x,c.y,c.z,0,0,0,.18,b?14:3.2,.2,C.tealHot,.9);fx.kill(c);
  const st=S.stats;st.k++;su.tro.count=Math.min(9,1+(st.k/5|0));if(saw)st.saw++;if(hd)st.head++;S.streak=S.t-S.lastK<4?S.streak+1:1;S.lastK=S.t;st.max=Math.max(st.max,S.streak);st.score+=Math.round(f.K.sc*(1+Math.min(9,S.streak-1)*.25)*(saw?1.3:1)*(hd?1.4:1));
  S.heart=Math.min(100,S.heart+(saw?50:32));if(saw)S.hp=Math.min(100,S.hp+10);const r0=S.rage;S.rage=Math.min(100,S.rage+(saw?16:11));if(r0<100&&S.rage>=100){fx.ready();say('ERUPTION READY',keyName('erupt'),2);}
  if(S.streak>1)say([,,'DOUBLE KILL','TRIPLE KILL','RAMPAGE'][S.streak]||`RAMPAGE ×${S.streak}`,'',1.3);if(!b&&Math.random()<.24&&S.hp<85)orb(c);
  if(saw||hd){S.ts=.35;S.tsT=.09;}if(b){S.winT=3.6;S.ts=.25;S.tsT=.9;say('THE CASTELLAN IS SCRAP','',3.4);fx.boom(c,1.5);ring(c.x,.2,c.z,1,30,1.6,C.ember,1);for(const o of foes)if(!o.dead&&o!==f)o.hp=0,kill(o,'blast',false,c);}}
function orb(p){const m=new THREE.Mesh(orbG,M.ember);m.position.copy(p);scene.add(m);orbs.push({m,t:12});}
function hitStruct(s,dmg,pt,type){if(!s.alive)return;if(s.shielded){W.shield.material.uniforms.hit.value=.8;sparks(pt,6,TE,5,.3,.12,0);fx.clang(pt);if(S.t-(S.shMsg||-9)>5){S.shMsg=S.t;say('SHIELDED','Destroy both pylons first',1.8);}return;}
  s.hp-=dmg*(S.fury>0?1.5:1);s.flash=1;S.hitT=.12;sparks(pt,type==='saw'?14:8,EM,8,.5,.1);if(s.kind!=='tank'){fx.clang(pt);if(Math.random()<.5)chunk(pt,2,ST,4,.09,2);}if(s.hp>0)return;
  s.alive=false;s.c.active=false;const c=V(s.x,s.h*.5,s.z);if(s.kind==='tank'){s.g.visible=false;blast(c.setY(.8),5.2,150);return;}
  S.stats.score+=1000;S.heart=100;fx.boom(c,1.3);S.shake=.9;buzz('both',1,250);sparks(c,90,s.kind==='pylon'?TE:EM,17,1.2,.3);chunk(c,36,ST,11,.32,6);puff(c,16,5,3.4,2);
  if(s.kind==='pylon'){s.g.visible=false;s.beam.visible=false;c.y=8;sparks(c,60,TE,20,1.2,.5);ring(s.x,.2,s.z,1,14,1,C.teal,1);orb(V(s.x+1,1.2,s.z+2.4));const left=W.structs.filter(q=>q.kind==='pylon'&&q.alive).length;if(left)say('PYLON DOWN','One more',2.4);else{gate.shielded=false;W.shield.visible=false;enterPhase(1);}}
  else{gate.fall=.001;S.phase=2;for(const f of foes)if(f.kind==='sentry')f.cd+=2;enterPhase(2);}}
function blast(p,r,d){fx.boom(p,1);sparks(p,46,EM,15,.9,.32);puff(p,10,4,2.6,1.5);chunk(p,14,ST,9,.14,5);spark.emit(p.x,p.y+.4,p.z,0,0,0,.22,9,1,C.emberHot,1);ring(p.x,.15,p.z,.6,r*1.2,.45,C.ember,1);flash.position.copy(p).setY(2);flash.intensity=90;S.flT=.12;const q=Math.hypot(head.x-p.x,head.z-p.z);S.shake=Math.max(S.shake,.7*Math.max(0,1-q/22));
  for(const f of foes)if(!f.dead){const k=Math.hypot(f.g.position.x-p.x,f.g.position.z-p.z);if(k<r+f.K.r*f.s&&f.g.position.y<4){f.vx=(f.g.position.x-p.x)/(k||1)*7;f.vz=(f.g.position.z-p.z)/(k||1)*7;if(f.kind==='boss')f.vx=f.vz=0;hitFoe(f,d*(1-.5*k/(r+1)),'blast',tv2.copy(f.g.position).setY(1.2));}}
  for(const s of W.structs)if(s.alive&&s.kind!=='tank'&&!s.shielded&&Math.hypot(s.x-p.x,s.z-p.z)<r+1)hitStruct(s,d*.8,p);else if(s.alive&&s.kind==='tank'&&Math.hypot(s.x-p.x,s.z-p.z)<r)setTimeoutG(.12,()=>hitStruct(s,99,V(s.x,.7,s.z)));if(q<r*.75)hurt(16*(1-q/r),p.x,p.z);}
const later=[];const setTimeoutG=(t,fn)=>later.push({t,fn});
/* ---------- player actions ---------- */
const go=V(),gd=V(),q4=new THREE.Quaternion();
function aim(){if(gun.parent!==camera){gu.muzzle.getWorldPosition(go);gu.muzzle.getWorldQuaternion(q4);gd.set(0,0,-1).applyQuaternion(q4);}else{camera.getWorldPosition(go);gd.copy(fwd);
    if((TOUCH||IN.pad||renderer.xr.isPresenting)){let b=null,bd=.9945;for(const f of foes)if(!f.dead&&f.in<=0){tv.copy(f.g.position);tv.y+=1.35*f.s;tv.sub(go);const l=tv.length();tv.divideScalar(l);const k=tv.dot(gd);if(k>bd&&l<60){bd=k;b=tv.clone();}}if(b)gd.copy(b);}}}
function fire(){if(S.reT>0||S.fireCD>0)return;if(S.ammo<=0){reload();return;}if(S.fury<=0)S.ammo--;S.fireCD=.2;S.stats.shots++;aim();const h=cast(go,gd);gu.muzzle.getWorldPosition(tv);const t=trs[tn++%8];t.m.position.copy(tv);t.m.lookAt(h.p);t.m.scale.z=tv.distanceTo(h.p);t.t=.09;t.m.visible=true;
  mf.visible=true;mf.rotation.z=R(0,6);flash.position.copy(tv).addScaledVector(gd,1.6);flash.intensity=9;S.flT=.06;gu.kick=1;fx.shot();buzz(gunH(),.8,60);sparks(tv,5,EM,3,.18,.1,0);puff(tv,1,.5,.35,.5,0x50585f,.25);
  if(h.k==='foe'){S.stats.hits++;hitFoe(h.f,34,'gun',h.p,h.head);}else if(h.k==='struct'){S.stats.hits++;hitStruct(h.s,34,h.p,'gun');}else if(h.k!=='sky'){sparks(h.p,8,EM,6,.35,.08);puff(h.p,2,1,.7,.7);chunk(h.p,3,ST,4,.05,2);}if(S.ammo<=0&&S.fury<=0)reload();}
function reload(){if(S.reT>0||S.ammo>=MAG)return;S.reT=.95;fx.reload();}
function dash(){if(S.dashCD>0)return;S.dashCD=1.5;S.dashT=.2;S.iT=.34;const l=Math.hypot(fwd.x,fwd.z)||1,x=fwd.x/l,z=fwd.z/l;let a=-z*IN.mx-x*IN.mz,b=x*IN.mx-z*IN.mz;if(!IN.mx&&!IN.mz){a=x;b=z;}const n=Math.hypot(a,b)||1;S.dx=a/n;S.dz=b/n;fx.dash();buzz('both',.4,60);}
function erupt(){if(S.rage<100)return;S.rage=0;S.fury=7;S.ammo=MAG;S.reT=0;S.heart=100;S.hp=Math.min(100,S.hp+20);S.shake=1;buzz('both',1,300);fx.boom(null,1.4);say('ERUPTION','Every blow hits harder',2);const p=V(head.x,.3,head.z);ring(p.x,.15,p.z,.8,13,.7,C.ember,1);ring(p.x,.9,p.z,.5,9,.5,C.emberHot,.8);for(let i=0;i<120;i++){const a=R(0,6.28),v=R(8,20);spark.emit(p.x+Math.cos(a),R(.1,1),p.z+Math.sin(a),Math.cos(a)*v,R(1,7),Math.sin(a)*v,R(.4,1),.35,.02,EM[i%3],1,8);}
  for(const b of bolts)if(!b.own)b.l=0;for(const f of foes)if(!f.dead){const dx=f.g.position.x-p.x,dz=f.g.position.z-p.z,d=Math.hypot(dx,dz)||1;if(d<11&&f.g.position.y<4){if(f.kind!=='boss'){f.vx=dx/d*9;f.vz=dz/d*9;f.stag=1.4;}hitFoe(f,150,'erupt',tv2.copy(f.g.position).setY(1.2));}}}
function parry(i){const b=bolts[i];b.own=1;b.l=3;let t=null,bd=1e9;for(const f of foes)if(!f.dead&&f.in<=0){tv.copy(f.g.position).sub(head);const l=tv.length(),k=(tv.x*fwd.x+tv.z*fwd.z)/(l||1);if(k>.5&&l<bd){bd=l;t=f;}}if(t)b.v.copy(t.g.position).setY(t.g.position.y+1.3*t.s).sub(b.p).normalize().multiplyScalar(38);else b.v.multiplyScalar(-1.8);b.d=75;paintBolt(i,C.ember);S.stats.parry++;S.stats.score+=50;S.heart=Math.min(100,S.heart+6);S.rage=Math.min(100,S.rage+3);sparks(b.p,16,EM,9,.4,.14);fx.parry(b.p);buzz(sawH(),1,70);}
const tip=V(),out=V(),inn=V(),lt=V(),lp=V();let tipOk=false,tipSp=0;
function sawStep(dt,raw){su.tip.getWorldPosition(tip);su.outer.getWorldPosition(out);su.inner.getWorldPosition(inn);
  // speed is measured relative to the player, so walking or snap-turning never counts as a swing
  lt.copy(tip);rig.worldToLocal(lt);const sp=tipOk&&raw>0?lt.distanceTo(lp)/raw:0;lp.copy(lt);tipOk=true;tipSp=lerp(tipSp,Math.min(sp,14),.5);const xr=saw.parent!==camera,rev=IN.rev||S.swT>=0,pow=S.swT>=0?1:0;S.bite=Math.max(0,S.bite-dt);
  su.heat=lerp(su.heat,rev?1:S.fury>0?.6:0,dt*6);su.spin+=dt*(3+su.heat*48);{const fh=Math.min(1,su.heat+(S.bite>0?.35:0))*(.9+.1*Math.sin(S.t*47));su.run(dt*(1+su.heat),fh);su.dm.emissiveIntensity=fh*.22;su.halo.material.opacity=.3+fh*.5;}su.model.position.set(R(-1,1)*su.heat*.0016,R(-1,1)*su.heat*.0016,0);
  for(let i=TR-1;i>0;i--){tpos.copyWithin(i*6,(i-1)*6,i*6);}out.toArray(tpos,0);inn.toArray(tpos,3);const br=xr?cl((tipSp-1.6)/4,0,1):pow*(S.swT>.08&&S.swT<.3?1:0);for(let i=0;i<TR;i++){const k=(1-i/TR)**2*br*.7;tcol.set([k,k*.36,k*.08,k*.25,k*.05,0],i*6);}tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true;
  if(IN.rev&&Math.random()<dt*40){const q=Math.random()<.5?out:tip;spark.emit(q.x,q.y,q.z,R(-3,3),R(-1,3),R(-3,3),.35,.05,.01,C.emberHot,1,12);}
  if(rev&&Math.random()<dt*14)spark.emit(tip.x,tip.y,tip.z,R(-2,2),R(1,3),R(-2,2),.3,.06,.01,C.ember,1,9);
  if(S.mode!=='play')return;S.tick-=dt;const tk=S.tick<=0;if(tk)S.tick=.1;
  if(!xr){if(S.swT>=0){const p=S.swT/.4;if(p>.28&&!S.swHit){S.swHit=true;coneHit(105,3.3,.35);}}else if(IN.rev&&tk)coneHit(19,2.9,.72);}
  else{for(const f of foes){if(f.dead||f.in>0)continue;const p=f.g.position,l=Math.hypot(tip.x-p.x,tip.z-p.z),y=tip.y-p.y;if(l>f.K.r*f.s+.27||y<-.1||y>(f.K.h+.35)*f.s)continue;if(tipSp>2.2&&f.hitCD<=0){f.hitCD=.32;hitFoe(f,(IN.rev?125:75)*cl(tipSp/3.5,.8,1.6),'saw',tip,y>(f.K.hy-.25)*f.s);knock(f,3);bite();}else if(IN.rev&&tk){hitFoe(f,20,'saw',tip);bite();}}
    for(const s of W.structs){if(!s.alive)continue;const c=s.c,l=Math.hypot(tip.x-cl(tip.x,c.minX,c.maxX),tip.z-cl(tip.z,c.minZ,c.maxZ));if(l>.3||tip.y>c.maxY)continue;if(tipSp>2.2&&!(s.cd>S.t)){s.cd=S.t+.3;hitStruct(s,IN.rev?90:55,tip,'saw');bite();}else if(IN.rev&&tk){hitStruct(s,13,tip,'saw');bite();}}}
  const act=xr?IN.rev||tipSp>2.4:rev;if(act)for(let i=0;i<BN;i++){const b=bolts[i];if(b.l<=0||b.own)continue;const l=xr?Math.min(b.p.distanceTo(tip),b.p.distanceTo(inn)):b.p.distanceTo(head),t=b.v.length()*dt;if(xr?l<.5+t:l<2.1+t&&tv.subVectors(b.p,head).normalize().dot(fwd)>.45)parry(i);}}
const bite=()=>{S.bite=.14;buzz(sawH(),1,60);},knock=(f,v)=>{if(f.kind==='boss'||f.kind==='sentry')return;const x=f.g.position.x-head.x,z=f.g.position.z-head.z,l=Math.hypot(x,z)||1;f.vx=x/l*v;f.vz=z/l*v;};
function coneHit(dmg,r,cs){const l=Math.hypot(fwd.x,fwd.z)||1,fx0=fwd.x/l,fz=fwd.z/l;for(const f of foes){if(f.dead||f.in>0)continue;const x=f.g.position.x-head.x,z=f.g.position.z-head.z,d=Math.hypot(x,z)||.01;if(d-f.K.r*f.s>r||(x*fx0+z*fz)/d<cs||f.g.position.y>3)continue;hitFoe(f,dmg,'saw',tv.set(f.g.position.x-x/d*.4,Math.min(1.25*f.s,2),f.g.position.z-z/d*.4).clone());if(dmg>50)knock(f,4);bite();}
  for(const s of W.structs){if(!s.alive)continue;const c=s.c,px=cl(head.x+fx0*.8,c.minX,c.maxX),pz=cl(head.z+fz*.8,c.minZ,c.maxZ),x=px-head.x,z=pz-head.z,d=Math.hypot(x,z)||.01;if(d>r||(x*fx0+z*fz)/d<cs)continue;hitStruct(s,dmg*(s.kind==='tank'?1:.85),V(px,1.3,pz),'saw');bite();}}
/* ---------- input ---------- */
const prevB={},edge=(k,v)=>{const p=prevB[k];prevB[k]=v;return v&&!p;},dz=v=>Math.abs(v||0)<.17?0:v,keys={},ptr={fire:false,rev:false},pend={},pinch={left:0,right:0},touch={mx:0,mz:0,fire:false,rev:false};
const xrPad={};function buzz(h,v,ms){for(const s of h==='both'?['left','right']:[h]){const a=xrPad[s]?.hapticActuators?.[0],n=performance.now();if(!a||(v<1&&n-(a._l||0)<45))continue;a._l=n;try{a.pulse(v,ms);}catch{}}}
const getPad=()=>{for(const p of navigator.getGamepads?.()||[])if(p&&p.connected&&p.mapping==='standard'&&p.axes.length>=4)return p;return null;};
let IK='kb';const keyName=k=>({kb:{erupt:'Press E',swing:'Right click'},touch:{erupt:'Tap ERUPT'},pad:{erupt:'Press Y'},xr:{erupt:'Press X or Y'},hand:{erupt:'Bring your fists together'}}[IK]||{})[k]||'';
function read(dt){Object.assign(IN,{mx:0,mz:0,fire:false,rev:false,swing:false,reload:false,dash:false,erupt:false,turn:0,sprint:false,ok:false,pad:false});const xr=renderer.xr.isPresenting;let look=0;xrPad.left=xrPad.right=null;
  if(xr){const ses=renderer.xr.getSession();let hand=false;for(const s of ses.inputSources){if(s.hand){hand=true;continue;}if(s.gamepad&&(s.handedness==='left'||s.handedness==='right'))xrPad[s.handedness]=s.gamepad;}
    const L=xrPad.left,Q=xrPad.right,G=xrPad[gunH()],K=xrPad[sawH()],b=(g,i)=>!!g?.buttons[i]?.pressed,v=(g,i)=>g?.buttons[i]?.value||0,ax=(g,i)=>dz(g?(g.axes.length>=4?g.axes[i+2]:g.axes[i]):0);
    if(L||Q){IK='xr';IN.mx=ax(L,0);IN.mz=ax(L,1);IN.sprint=b(L,3)||Math.hypot(IN.mx,IN.mz)>.97;look=ax(Q,0);IN.fire=v(G,0)>.45;IN.rev=v(K,0)>.3;IN.dash=edge('a',b(Q,4));IN.reload=edge('b',b(Q,5));IN.erupt=edge('x',b(L,4)||b(L,5));IN.ok=edge('ok',IN.fire||b(Q,4));}
    if(hand){IK='hand';const g=pinch[gunH()],s=pinch[sawH()];if(s&&g&&s<g)IN.mz=-1;else{IN.fire=IN.fire||!!g;}IN.rev=IN.rev||!!s;IN.ok=IN.ok||edge('hk',!!g);const a=ctrl.left,c=ctrl.right;if(a?.visible&&c?.visible&&a.position.distanceTo(c.position)<.13)IN.erupt=true;}
    if(gun.parent!==camera&&S.mode==='play'){gu.muzzle.getWorldQuaternion(q4);if(tv.set(0,0,-1).applyQuaternion(q4).y<-.85&&S.ammo<MAG)IN.reload=true;}
    if(set.turn==='smooth')rigTurn(-look*2.2*dt);else{if(Math.abs(look)>.7&&!prevB.tn){prevB.tn=true;IN.turn=-Math.sign(look)*Math.PI/6;}if(Math.abs(look)<.3)prevB.tn=false;}
  }else{const k=keys;IN.mx=(k.KeyD?1:0)-(k.KeyA?1:0)||touch.mx;IN.mz=(k.KeyS?1:0)-(k.KeyW?1:0)||touch.mz;IN.sprint=!!k.ShiftLeft||Math.hypot(touch.mx,touch.mz)>.95;rig.rotation.y+=((k.ArrowLeft?1:0)-(k.ArrowRight?1:0))*2.4*dt;IN.fire=ptr.fire||touch.fire;IN.rev=!!k.KeyF||touch.rev||ptr.rev;for(const n of['swing','reload','dash','erupt'])if(pend[n]){IN[n]=true;pend[n]=false;}}
  const p=getPad();if(p){const b=i=>(p.buttons[i]?.value||0)>.4||!!p.buttons[i]?.pressed,mx=dz(p.axes[0]),mz=dz(p.axes[1]);if(mx||mz){IN.mx=mx;IN.mz=mz;}const lx=dz(p.axes[2]),ly=dz(p.axes[3]);if(b(7)||b(6)||mx||mz||lx){IN.pad=true;if(IK!=='xr')IK='pad';}
    if(b(7))IN.fire=true;if(b(6))IN.rev=true;if(b(10))IN.sprint=true;if(edge('p5',b(5)))IN.swing=true;if(edge('p2',b(2)))IN.reload=true;if(edge('p0',b(0)||b(1))){IN.dash=true;IN.ok=true;}if(edge('p3',b(3)||b(4)))IN.erupt=true;if(!xr&&edge('p9',b(9)))setPause(!S.paused);
    if(xr){if(set.turn==='smooth')rigTurn(-lx*2.2*dt);else{if(Math.abs(lx)>.7&&!prevB.pt){prevB.pt=true;IN.turn=-Math.sign(lx)*Math.PI/6;}if(Math.abs(lx)<.3)prevB.pt=false;}}else{rig.rotation.y-=lx*2.8*dt;pitch=cl(pitch-ly*2*dt,-1.4,1.4);}}}
function rigTurn(a){if(!a)return;camera.getWorldPosition(tv);const x=rig.position.x-tv.x,z=rig.position.z-tv.z,c=Math.cos(a),s=Math.sin(a);rig.position.x=tv.x+x*c+z*s;rig.position.z=tv.z-x*s+z*c;rig.rotation.y+=a;}
addEventListener('keydown',e=>{if(S.mode==='menu')return;keys[e.code]=true;IK='kb';if(e.repeat)return;if(e.code==='KeyR')pend.reload=true;if(e.code==='KeyQ')pend.swing=true;if(e.code==='Space'){pend.dash=true;e.preventDefault();}if(e.code==='KeyE')pend.erupt=true;if(e.code==='KeyP')setPause(!S.paused);if(e.code.startsWith('Arrow'))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;ptr.fire=ptr.rev=false;if(S.mode==='play'&&!renderer.xr.isPresenting)setPause(true);});
const lock=()=>{if(TOUCH)return;try{cvs.requestPointerLock()?.catch?.(()=>{});}catch{}};
cvs.addEventListener('mousedown',e=>{if(TOUCH||renderer.xr.isPresenting)return;if(document.pointerLockElement!==cvs)lock();if(e.button===0)ptr.fire=true;if(e.button===2){ptr.rt=performance.now();ptr.down=true;}});
addEventListener('mouseup',e=>{if(e.button===0)ptr.fire=false;if(e.button===2){if(ptr.down&&!ptr.rev)pend.swing=true;ptr.down=ptr.rev=false;}});cvs.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(document.pointerLockElement!==cvs)return;rig.rotation.y-=e.movementX*.0021;pitch=cl(pitch-e.movementY*.0021,-1.4,1.4);});
let hadLock=false;document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===cvs;if(hadLock&&!l&&['play','drop','land'].includes(S.mode))setPause(true);hadLock=l;});
if(TOUCH){const ids={};const el=$('touch');el.addEventListener('touchstart',e=>{IK='touch';for(const t of e.changedTouches){const b=t.target.closest('[data-b]')?.dataset.b;if(b){ids[t.identifier]={b,x:t.clientX,y:t.clientY};if(b==='fire')touch.fire=true;else if(b==='saw'){touch.sT=performance.now();touch.hold=true;}else if(b==='pause')setPause(true);else pend[b]=true;}else ids[t.identifier]={s:t.clientX<innerWidth*.42?'m':'l',x:t.clientX,y:t.clientY};}e.preventDefault();},{passive:false});
  el.addEventListener('touchmove',e=>{for(const t of e.changedTouches){const i=ids[t.identifier];if(!i)continue;const x=t.clientX-i.x,y=t.clientY-i.y;if(i.s==='m'){const l=Math.max(1,Math.hypot(x,y)/55);touch.mx=x/55/l;touch.mz=y/55/l;}else{rig.rotation.y-=x*.0055;pitch=cl(pitch-y*.0045,-1.4,1.4);i.x=t.clientX;i.y=t.clientY;}}e.preventDefault();},{passive:false});
  const up=e=>{for(const t of e.changedTouches){const i=ids[t.identifier];delete ids[t.identifier];if(!i)continue;if(i.s==='m')touch.mx=touch.mz=0;if(i.b==='fire')touch.fire=false;if(i.b==='saw'){if(!touch.rev)pend.swing=true;touch.hold=touch.rev=false;}}};el.addEventListener('touchend',up);el.addEventListener('touchcancel',up);}
/* ---------- HUD ---------- */
const ov=(w,h,map,o=1,ro=990)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,opacity:o,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));m.renderOrder=ro;m.frustumCulled=false;camera.add(m);return m;};
function visor(glass){const w=1600,h=1000,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  // wide faceted lens with a heavy bolted brow and a breathing vent
  const pt=[[.035,.45],[.06,.25],[.15,.115],[.3,.07],[.44,.085],[.5,.105],[.56,.085],[.7,.07],[.85,.115],[.94,.25],[.965,.45],[.945,.68],[.86,.865],[.7,.93],[.61,.93],[.575,.875],[.425,.875],[.39,.93],[.3,.93],[.14,.865],[.055,.68]];
  const path=(k,o=0)=>{x.beginPath();const q=pt.map(([u,v])=>[(.5+(u-.5)*k)*w,(.5+(v-.5)*k)*h+o]),n=q.length;for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i)x.moveTo(m[0],m[1]);const d=q[(i+2)%n],m2=[(b[0]+d[0])/2,(b[1]+d[1])/2];x.arcTo(b[0],b[1],m2[0],m2[1],26);}x.closePath();};x.lineJoin='round';
  if(glass){x.shadowColor='#ff8a30';x.shadowBlur=18;x.strokeStyle='rgba(255,165,80,.85)';x.lineWidth=4;path(.98);x.stroke();return canvasTex(c,true);}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d1f20');g.addColorStop(.1,'#2f3233');g.addColorStop(.5,'#0e0f10');g.addColorStop(.9,'#222425');g.addColorStop(1,'#111213');x.fillStyle=g;x.fillRect(0,0,w,h);
  // brushed, chipped steel
  for(let i=0;i<5200;i++){const v=Math.random();x.fillStyle=v<.5?`rgba(0,0,0,${R(.05,.25)})`:v<.9?`rgba(150,156,160,${R(.02,.1)})`:`rgba(96,58,36,${R(.05,.25)})`;const s=R(1,v>.9?9:5);x.fillRect(R(0,w),R(0,h),s*R(.6,3),s*.6);}
  const pan=(p,l)=>{x.beginPath();p.forEach(([u,v],i)=>i?x.lineTo(u*w,v*h):x.moveTo(u*w,v*h));x.closePath();x.fillStyle=`rgba(${l?'88,92,95':'6,7,8'},.35)`;x.fill();x.strokeStyle='rgba(0,0,0,.9)';x.lineWidth=5;x.stroke();x.strokeStyle='rgba(150,156,160,.28)';x.lineWidth=1.5;x.stroke();};
  for(const m of[0,1]){const f=p=>p.map(([u,v])=>[m?1-u:u,v]);pan(f([[0,0],[.13,0],[.16,.07],[.05,.2],[0,.26]]),1);pan(f([[0,.72],[.045,.74],[.15,.93],[.12,1],[0,1]]),1);pan(f([[.18,0],[.42,0],[.41,.05],[.3,.035],[.2,.07]]),0);}
  pan([[.43,0],[.57,0],[.55,.075],[.45,.075]],1);pan([[.4,1],[.43,.91],[.57,.91],[.6,1]],1);for(let i=0;i<4;i++){x.fillStyle='#040404';x.fillRect(w*.452,h*(.928+i*.017),w*.096,h*.008);x.fillStyle='rgba(160,165,168,.25)';x.fillRect(w*.452,h*(.9365+i*.017),w*.096,1.5);}
  for(const[u,v]of[[.07,.06],[.93,.06],[.03,.86],[.97,.86],[.25,.02],[.75,.02],[.46,.03],[.54,.03],[.09,.95],[.91,.95]]){const X=u*w,Y=v*h,q=x.createRadialGradient(X-3,Y-4,1,X,Y,12);q.addColorStop(0,'#9a9fa2');q.addColorStop(.5,'#4a4d4f');q.addColorStop(1,'#0c0d0d');x.fillStyle='rgba(0,0,0,.7)';x.beginPath();x.arc(X+1,Y+3,14,0,7);x.fill();x.fillStyle=q;x.beginPath();x.arc(X,Y,11,0,7);x.fill();}
  // layered rim, lit from above
  for(const[k,o,c1,l]of[[1.062,0,'#050505',16],[1.05,2,'#54585a',9],[1.046,-1,'#8b9093',2.5],[1.036,0,'#1a1b1c',12],[1.022,0,'#060606',18]]){x.strokeStyle=c1;x.lineWidth=l;path(k,o);x.stroke();}x.save();x.globalCompositeOperation='source-atop';const s=x.createLinearGradient(0,0,0,h);s.addColorStop(0,'rgba(0,0,0,.55)');s.addColorStop(.3,'rgba(0,0,0,.1)');s.addColorStop(.8,'rgba(0,0,0,.05)');s.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=s;x.fillRect(0,0,w,h);x.restore();
  x.save();x.globalCompositeOperation='destination-out';path(1);x.fill();x.restore();
  // the glass: soot at the edges, smears, fine scratches
  x.save();path(1);x.clip();x.shadowColor='rgba(0,0,0,.95)';x.shadowBlur=46;x.strokeStyle='#000';x.lineWidth=14;path(1.012);x.stroke();x.shadowBlur=0;
  for(let i=0;i<150;i++){const a=R(0,6.28),r=R(.36,.52),X=(.5+Math.cos(a)*r)*w,Y=(.5+Math.sin(a)*r)*h,q=R(18,90),f=x.createRadialGradient(X,Y,0,X,Y,q);f.addColorStop(0,`rgba(${Math.random()<.5?'150,160,165':'20,18,16'},${R(.015,.06)})`);f.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=f;x.fillRect(X-q,Y-q,q*2,q*2);}
  for(let i=0;i<170;i++){const a=R(0,6.28),r=R(.24,.52)*(Math.random()<.15?.6:1),X=(.5+Math.cos(a)*r)*w,Y=(.5+Math.sin(a)*r)*h,l=R(5,Math.random()<.12?150:38),t=R(0,6.28);x.strokeStyle=`rgba(205,216,222,${R(.04,.2)})`;x.lineWidth=R(.4,1.3);x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(t)*l*.5+R(-3,3),Y+Math.sin(t)*l*.5+R(-3,3),X+Math.cos(t)*l,Y+Math.sin(t)*l);x.stroke();}x.restore();
  return canvasTex(c,true);}
const HM=ov(1.5,.94,visor(false),1,992);HM.position.z=-.5;{const mt=new THREE.MeshBasicMaterial({color:0x0c0d0e,depthTest:false,depthWrite:false,fog:false,transparent:true});for(const[w,q,x,y]of[[6,3,0,1.965],[6,3,0,-1.965],[3,1,2.245,0],[3,1,-2.245,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,q),mt);m.position.set(x,y,0);m.renderOrder=992;m.frustumCulled=false;HM.add(m);}}const HG=ov(.66,.42,visor(true),1,992);HG.position.z=-.5;HG.visible=false;
const pc=document.createElement('canvas');pc.width=256;pc.height=160;{const x=pc.getContext('2d'),g=x.createRadialGradient(128,80,30,128,80,150);g.addColorStop(0,'rgba(255,60,0,0)');g.addColorStop(.5,'rgba(150,10,4,.35)');g.addColorStop(1,'rgba(215,20,8,.95)');x.fillStyle=g;x.fillRect(0,0,256,160);}
const BL=ov(1.5,.94,splat(420,1024,true),0,993);BL.position.z=-.499;
const PM=ov(1.5,.94,canvasTex(pc,true),0,991);PM.position.z=-.51;
const vc=document.createElement('canvas');vc.width=vc.height=256;{const x=vc.getContext('2d'),g=x.createRadialGradient(128,128,40,128,128,128);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.45,'rgba(0,0,0,.9)');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,256,256);}const VG=ov(1.9,1.9,canvasTex(vc,true),0,989);VG.position.z=-.49;
const HW=1280,HH=720,hc=document.createElement('canvas');hc.width=HW;hc.height=HH;const h=hc.getContext('2d'),ht=canvasTex(hc,true);ht.generateMipmaps=false;ht.minFilter=THREE.LinearFilter;const HD=ov(1,.5625,ht,1,995);HD.position.z=-.7;
const FN='Rajdhani,"Arial Narrow",sans-serif',OR='#f0a648',HO='#ffd79a',BO='#f4f1ea',TL='#b6f2b0',RD='#ff5a48';
const tx=(s,x,y,z,c,a='left',w=700)=>{h.font=`${w} ${z}px ${FN}`;h.textAlign=a;h.fillStyle=c;h.fillText(s,x,y);};
function slant(x,y,w,hh,f,c,seg,rt){h.fillStyle='rgba(10,8,6,.62)';const q=(a,b)=>{h.beginPath();h.moveTo(a+hh*.5,y);h.lineTo(b+hh*.5,y);h.lineTo(b-hh*.5,y+hh);h.lineTo(a-hh*.5,y+hh);h.closePath();h.fill();};const g=5,sw=(w-(seg-1)*g)/seg;for(let i=0;i<seg;i++){const k=rt?seg-1-i:i,a=x+k*(sw+g);h.fillStyle='rgba(10,8,6,.62)';q(a,a+sw);const p=cl(f*seg-i,0,1);if(p>0){h.fillStyle=c;rt?q(a+sw*(1-p),a+sw):q(a,a+sw*p);}}}
function objective(){if(S.phase===0){let b=null,bd=1e9;for(const s of W.structs)if(s.kind==='pylon'&&s.alive){const d=Math.hypot(s.x-head.x,s.z-head.z);if(d<bd){bd=d;b=s;}}return b;}if(S.phase===1)return gate;return S.boss&&!S.boss.dead?{x:S.boss.g.position.x,z:S.boss.g.position.z}:foes.find(f=>f.g0&&!f.dead)?.g.position||{x:0,z:-96};}
const rel=(x,z)=>{const l=Math.hypot(fwd.x,fwd.z)||1,a=fwd.x/l,b=fwd.z/l,X=x-head.x,Z=z-head.z;return Math.atan2(a*Z-b*X,a*X+b*Z);};
const LX=(x,y,x2,y2)=>{h.beginPath();h.moveTo(x,y);h.lineTo(x2,y2);h.stroke();};
const tilt=(x,y,k,fn)=>{h.save();h.transform(1,k,0,1,x,y);fn();h.restore();},frame=(x,y,w,q,c,f)=>{h.fillStyle=f||'rgba(14,10,6,.42)';h.fillRect(x,y,w,q);h.strokeStyle=c;h.lineWidth=1.5;h.globalAlpha*=.55;h.strokeRect(x,y,w,q);h.globalAlpha/=.55;h.lineWidth=3.5;const L=12;h.beginPath();for(const[a,b,s,t]of[[x,y,1,1],[x+w,y,-1,1],[x,y+q,1,-1],[x+w,y+q,-1,-1]]){h.moveTo(a+s*L,b);h.lineTo(a,b);h.lineTo(a,b+t*L);}h.stroke();};
function cells(x,y,w,q,f,n,col,off){const g=3,s=(w-(n-1)*g)/n;for(let i=0;i<n;i++){const p=cl(f*n-i,0,1);h.fillStyle=off;h.fillRect(x+i*(s+g),y,s,q);if(p>0){h.fillStyle=typeof col==='function'?col(i/n):col;h.fillRect(x+i*(s+g),y,s*p,q);}}}
function arcGauge(sd,f,col,lab,on){const cx=HW/2-sd*(330-215),cy=HH/2+6,r=330,a=.52,N=30;h.lineWidth=2.5;h.strokeStyle=col;h.globalAlpha=.8;h.beginPath();h.arc(cx,cy,r,sd>0?-a:Math.PI-a,sd>0?a:Math.PI+a);h.stroke();h.globalAlpha=1;for(let i=0;i<N;i++){const t=(i+.5)/N,an=(a*.93)*(1-2*t),A=sd>0?an:Math.PI-an,lit=t<f;h.strokeStyle=lit?col:'rgba(120,90,50,.35)';h.lineWidth=lit?5:3;LX(cx+Math.cos(A)*(r+9),cy+Math.sin(A)*(r+9),cx+Math.cos(A)*(r+(i%5?22:28)),cy+Math.sin(A)*(r+(i%5?22:28)));}tx(lab,cx+sd*Math.cos(a)*r+sd*4,cy+Math.sin(a)*r+24,20,on?BO:col,'center',600);}
function skullIcon(X,Z,k,c){h.save();h.translate(X,Z);h.scale(k,k);h.fillStyle=c;h.beginPath();h.moveTo(-10,20);h.lineTo(-11,11);h.bezierCurveTo(-25,8,-24,-24,0,-24);h.bezierCurveTo(24,-24,25,8,11,11);h.lineTo(10,20);h.closePath();h.fill();h.fillStyle='#140d07';for(const e of[-1,1]){h.beginPath();h.ellipse(e*9,-3,6,6.6,e*.2,0,7);h.fill();}h.beginPath();h.moveTo(0,3);h.lineTo(3,9);h.lineTo(-3,9);h.fill();for(let i=-1;i<2;i++)h.fillRect(i*5.5-.8,13,1.6,8);h.restore();}
function drawHUD(){h.clearRect(0,0,HW,HH);h.textBaseline='middle';h.shadowColor=GL?'transparent':'rgba(255,130,30,.5)';h.shadowBlur=GL?0:7;const m=S.mode,xr=renderer.xr.isPresenting,st=S.stats;if(!st)return;const fl=m!=='play'?0:S.hurtT;h.save();if(fl>.3)h.translate(R(-5,5)*fl,R(-3,3)*fl);
  if(m==='drop'){tx(`${Math.max(0,Math.round(rig.position.y*9))} m`,HW/2,110,50,BO,'center');tx('to surface',HW/2,146,22,OR,'center',600);}
  if(m==='play'){const ph=S.phase,ob=objective(),bs=S.boss&&!S.boss.dead?S.boss:null,low1=S.hp<30,bk=S.t*3%1<.55;
    // compass tape
    const hd=((Math.atan2(fwd.x,-fwd.z)*180/Math.PI)+360)%360,cy=70;h.strokeStyle=OR;h.fillStyle=OR;for(let d=-50;d<=50;d+=5){const v=Math.round((hd+d)/5)*5,o=v-hd;if(Math.abs(o)>48)continue;const X=HW/2+o*5.6,k=((v%360)+360)%360,a=1-Math.abs(o)/52;h.globalAlpha=a;h.lineWidth=2;LX(X,cy+12,X,cy+(k%15?19:26));if(k%45===0)tx(['N','NE','E','SE','S','SW','W','NW'][k/45],X,cy-4,24,OR,'center');}h.globalAlpha=1;h.fillStyle='rgba(12,9,6,.75)';h.fillRect(HW/2-30,cy-20,60,30);tx(String(Math.round(hd)%360).padStart(3,'0'),HW/2,cy-4,26,BO,'center');
    if(ob&&S.winT<=0){const a=rel(ob.x,ob.z),X=HW/2+cl(a*180/Math.PI,-47,47)*5.6;h.fillStyle=RD;h.beginPath();h.moveTo(X,cy+30);h.lineTo(X+9,cy+44);h.lineTo(X-9,cy+44);h.fill();tx(`${Math.round(Math.hypot(ob.x-head.x,ob.z-head.z))} m`,X,cy+56,19,BO,'center',600);}
    if(bs&&S.winT<=0){tx('THE CASTELLAN',HW/2,146,24,bs.open>0&&bk?'#fff':RD,'center');cells(HW/2-250,162,500,11,bs.hp/bs.max,40,bs.open>0?'#fff':RD,'rgba(90,20,14,.5)');}
    else{const py=W.structs.filter(s=>s.kind==='pylon'&&s.alive).length,gl=foes.filter(f=>f.g0&&!f.dead).length;tx(S.winT>0?'The fortress is broken':ph===0?`Destroy the shield pylons  ${2-py} / 2`:ph===1?'Breach the gate':`Break the garrison  ${gl} left`,HW/2,148,25,HO,'center',600);if(ob?.kind&&(ob.hp<ob.max||ph===1))cells(HW/2-150,164,300,8,ob.hp/ob.max,24,OR,'rgba(110,76,34,.4)');}
    // live warnings
    const near=foes.filter(f=>!f.dead&&f.in<=0&&Math.hypot(f.g.position.x-head.x,f.g.position.z-head.z)<9).length,wr=[];if(bs?.open>0)wr.push(['Core exposed: strike now',1]);if(S.heart<=0)wr.push(['Furnace is eating you: kill']);else if(S.heart<30)wr.push(['Furnace starving']);if(low1)wr.push(['Health critical']);if(near>2)wr.push([`${near} hostiles closing`]);
    wr.slice(0,3).forEach(([s],i)=>{h.font=`700 22px ${FN}`;const w=h.measureText(s).width,Y=HH-122-i*34,X=HW/2-w/2;h.globalAlpha=i===0&&!bk?.6:1;h.fillStyle='rgba(60,8,5,.55)';h.fillRect(X-6,Y-14,w+12,28);h.strokeStyle=RD;h.lineWidth=1.5;h.strokeRect(X-6,Y-14,w+12,28);h.fillStyle=RD;h.beginPath();h.moveTo(X-28,Y-12);h.lineTo(X-14,Y+12);h.lineTo(X-42,Y+12);h.fill();h.fillStyle='#200';h.fillRect(X-29.5,Y-4,3,8);h.fillRect(X-29.5,Y+6,3,3);tx(s,X,Y+1,22,'#ffb0a4');h.globalAlpha=1;});
    // body (left), leaning with the curve of the glass
    tilt(112,HH-214,-.085,()=>{tx('Health',0,0,27,OR);tx(`${Math.max(0,Math.ceil(S.hp))}%`,84,0,31,low1?RD:BO);if(low1)tx('Critical',262,0,24,bk?RD:'#8a2a20','right');frame(0,18,264,26,low1?RD:OR);cells(5,23,254,16,S.hp/100,22,i=>low1?RD:i<.25?'#ff8a48':HO,'rgba(120,60,30,.35)');
      frame(0,52,264,58,RD,'rgba(44,8,6,.4)');h.strokeStyle='rgba(255,90,72,.16)';h.lineWidth=1;for(let i=1;i<14;i++)LX(i*19,53,i*19,109);for(let i=1;i<3;i++)LX(1,52+i*19,263,52+i*19);
      const rt=S.heart<=0?2.6:S.heart<30?2:1.15,hdx=S.t*.42%1;h.strokeStyle=RD;h.lineWidth=2.5;let pv=null;for(let i=0;i<=88;i++){const u=i/88,age=(hdx-u+1)%1;if(age>.93){pv=null;continue;}const b=((S.t-age/.42)*rt%1+1)%1,y=82-(b<.06?Math.sin(b/.06*3.14)*4:b>.1&&b<.14?-7*(b-.1)/.04:b>=.14&&b<.18?24*Math.sin((b-.14)/.04*1.57):b>=.18&&b<.22?24-38*(b-.18)/.04:b>=.22&&b<.26?-14+14*(b-.22)/.04:b>.4&&b<.52?Math.sin((b-.4)/.12*3.14)*6:0);h.globalAlpha=1-age*.85;if(pv)LX(pv[0],pv[1],2+u*260,y);pv=[2+u*260,y];}h.globalAlpha=1;
      tx(S.fury>0?`Eruption ${S.fury.toFixed(1)}s`:S.dashCD>0?'Dash recharging':'Dash ready',0,130,22,S.fury>0?BO:S.dashCD>0?'#9a7340':OR,'left',600);});
    // kills (upper right)
    tilt(HW-318,150,.085*-1,()=>{h.font=`700 27px ${FN}`;tx('Kills',0,0,27,OR);tx(String(st.k),64,0,36,BO);if(S.streak>1&&S.t-S.lastK<4)tx(`×${(1+Math.min(9,S.streak-1)*.25).toFixed(2)}`,206,0,25,RD,'right');frame(0,22,206,52,OR);skullIcon(178,48,.92,OR);h.strokeStyle=HO;h.lineWidth=2.5;const k=st.k%25||(st.k?25:0);for(let i=0;i<k;i++){const gq=i/5|0,X=12+gq*29,n=i%5;n<4?LX(X+n*5.5,32,X+n*5.5-1,62):LX(X-5,57,X+21,37);}});
    // weapon (lower right)
    tilt(HW-376,HH-196,.085,()=>{const lo=S.ammo<4&&S.fury<=0;tx('Ammo',0,0,27,OR);tx(S.reT>0?'--':S.fury>0?'∞':String(S.ammo).padStart(2,'0'),76,0,34,lo?RD:BO);tx(S.reT>0?'Reloading':lo?'Low':'',264,0,24,bk?RD:'#8a2a20','right');frame(0,20,264,78,OR);cells(8,80,248,10,S.fury>0?1:S.reT>0?1-S.reT/.95:S.ammo/MAG,MAG,lo?RD:HO,'rgba(120,86,40,.35)');
      h.strokeStyle=OR;h.lineWidth=2;h.beginPath();h.moveTo(72,34);h.lineTo(112,34);h.lineTo(116,38);h.lineTo(188,38);h.lineTo(188,33);h.lineTo(204,33);h.lineTo(204,52);h.lineTo(188,52);h.lineTo(188,47);h.lineTo(126,50);h.lineTo(104,56);h.lineTo(98,55);h.lineTo(88,75);h.lineTo(68,75);h.lineTo(76,52);h.closePath();h.stroke();h.beginPath();h.arc(112,47,8.5,0,7);h.stroke();h.beginPath();h.arc(112,47,3,0,7);h.stroke();});
    // gauges either side of the sight
    arcGauge(-1,S.heart/100,S.heart<30?(bk?RD:'#8a2a20'):OR,'Furnace',S.heart<30);arcGauge(1,S.rage/100,S.rage>=100?(bk?BO:OR):'#c9862f',S.rage>=100?'Erupt ready':'Eruption',S.rage>=100);
    if(S.hurtT>0){const a=rel(head.x+Math.sin(S.hurtA),head.z+Math.cos(S.hurtA));h.save();h.translate(HW/2,HH/2);h.rotate(a);h.globalAlpha=S.hurtT;h.strokeStyle=RD;h.lineWidth=12;h.beginPath();h.arc(0,0,150,-Math.PI/2-.35,-Math.PI/2+.35);h.stroke();h.restore();}
    // sight
    if(gun.parent===camera){const X=HW/2,Y=HH/2,ht1=S.hitT>0||S.headT>0;h.strokeStyle=ht1?RD:HO;h.lineWidth=2;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){h.beginPath();h.moveTo(X+a*58,Y+b*26);h.lineTo(X+a*58,Y+b*36);h.lineTo(X+a*48,Y+b*44);h.lineTo(X+a*34,Y+b*44);h.stroke();}for(let i=0;i<4;i++){h.beginPath();h.arc(X,Y,15,i*1.571+.3,i*1.571+1.27);h.stroke();}LX(X-28,Y,X-10,Y);LX(X+10,Y,X+28,Y);LX(X,Y-28,X,Y-10);LX(X,Y+10,X,Y+28);h.fillStyle=ht1?RD:BO;h.fillRect(X-1.5,Y-1.5,3,3);if(S.rng)tx(`${S.rng} m`,X+70,Y+1,20,HO,'left',600);}
    if(S.hitT>0||S.headT>0){h.strokeStyle=S.headT>0?RD:'#fff';h.lineWidth=S.headT>0?5:3.5;h.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){h.moveTo(HW/2+a*12,HH/2+b*12);h.lineTo(HW/2+a*24,HH/2+b*24);}h.stroke();}}
  if(S.msgT>0&&m!=='dead'&&m!=='win'){h.globalAlpha=Math.min(1,S.msgT*3);tx(S.msg,HW/2,HH*.3,42,BO,'center');if(S.sub)tx(S.sub,HW/2,HH*.3+34,24,OR,'center',600);h.globalAlpha=1;}
  if(xr&&(m==='dead'||m==='win')){tx(m==='win'?'FORTRESS BROKEN':'BURNED OUT',HW/2,HH*.33,84,BO,'center');tx(`${st.k} kills    ${st.score} points    ${clock(st.time)}`,HW/2,HH*.45,34,HO,'center',600);if(S.endT>1.2)tx(m==='win'?'Fire to drop again':'Fire to retry from checkpoint',HW/2,HH*.55,32,OR,'center');}
  if(S.paused&&xr)tx('PAUSED',HW/2,HH/2,70,BO,'center');h.restore();ht.needsUpdate=true;gu.draw(S.reT>0?'--':S.fury>0?'∞':String(S.ammo));}
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
/* ---------- main step ---------- */
let light=6,lfl=0;
function step(raw){S.t+=raw;const xr=renderer.xr.isPresenting;read(raw);if(!xr)camera.rotation.set(pitch,0,0,'YXZ');if(ptr.down&&performance.now()-ptr.rt>220)ptr.rev=true;if(touch.hold&&performance.now()-touch.sT>220)touch.rev=true;
  if(S.paused)return;S.tsT-=raw;if(S.tsT<=0)S.ts=1;const dt=raw*S.ts,m=S.mode;camera.updateMatrixWorld(true);camera.getWorldPosition(head);camera.getWorldDirection(fwd);
  if(m==='menu'){const a=S.t*.035;rig.position.set(Math.sin(a)*16,5.5,-14+Math.cos(a*1.3)*6);rig.rotation.y=-Math.sin(a)*.3-.1;pitch=.07;}else if(m==='drop')stepDrop(dt);else if(m==='land')stepLand(dt);if(IN.turn)rigTurn(IN.turn);stepRoof(dt);
  let mvv=0;
  if(m==='play'){S.stats.time+=dt;const D0=D;
    if(IN.mx||IN.mz){S.sprint=IN.sprint&&IN.mz<0&&!IN.fire&&!IN.rev&&S.swT<0;const sp=(S.sprint?7.2:4.6)*(S.fury>0?1.25:1),l=Math.hypot(fwd.x,fwd.z)||1,x=fwd.x/l,z=fwd.z/l,a=-z*IN.mx-x*IN.mz,b=x*IN.mx-z*IN.mz,n=Math.max(1,Math.hypot(a,b));rig.position.x+=a/n*sp*raw;rig.position.z+=b/n*sp*raw;mvv=1;}else S.sprint=false;
    S.dashCD-=dt;S.iT-=dt;if(IN.dash)dash();if(S.dashT>0){S.dashT-=raw;rig.position.x+=S.dx*24*raw;rig.position.z+=S.dz*24*raw;mvv=1.4;}
    camera.updateMatrixWorld(true);camera.getWorldPosition(head);const[a,b]=push(head.x,head.z,.42),x=cl(a,-54,54),z=cl(b,FB+2,26);rig.position.x+=x-head.x;rig.position.z+=z-head.z;head.x=x;head.z=z;
    S.fireCD-=dt;if(S.reT>0){S.reT-=dt;if(S.reT<=0)S.ammo=MAG;}if(IN.reload)reload();if(IN.erupt)erupt();if(IN.swing&&S.swT<0){S.swT=0;S.swHit=false;S.swDir*=-1;fx.swing();}
    // the furnace heart
    S.fury-=dt;if(S.fury<=0&&S.winT<=0)S.heart=Math.max(0,S.heart-3.3*D0.drain*dt);const st=S.heart<=0,hu=S.heart<30;if(st&&S.winT<=0){S.hp-=4.2*D0.dmg*dt;if(!S.bit){S.bit=true;say('THE FURNACE TURNS ON YOU','Kill something',2.6);fx.hurt();}if(S.hp<=0)end(false);}else if(S.heart>40)S.bit=false;
    S.beatT-=dt;if(hu&&S.beatT<=0){S.beatT=st?.55:.95;S.pulse=1;fx.beat();buzz('both',st?.8:.35,st?120:60);}
    S.spawnT-=dt;if(S.spawnT<=0&&S.winT<=0){S.spawnT=R(1.3,2.6);const n=foes.filter(f=>!f.dead&&f.kind!=='sentry').length;if(S.phase<2&&n<(S.phase?8:7)&&S.stats.time>3)spawnField();}
    if(S.phase===2&&!S.bossIn&&foes.filter(f=>f.g0&&!f.dead).length<=1){S.bossIn=true;S.boss=spawn('boss',0,-98,{y:34,g:0});S.boss.g0=0;S.boss.in=0;S.boss.st='enter';S.boss.stT=0;}
    if(S.phase===2&&S.boss&&S.winT<=0&&foes.filter(f=>!f.dead).length<3&&S.t-(S.addT||0)>11){S.addT=S.t;for(const s of[-1,1])spawn('rifle',s*R(10,20),R(-108,-90));}
    if(S.winT>0){S.winT-=raw;if(S.winT<=0)end(true);}}
  if(m==='dead'||m==='win'){S.endT+=raw;if(IN.ok&&S.endT>1.2&&(xr||IN.pad||getPad()))m==='win'?newGame():retry();}
  mount();if(S.swT>=0){S.swT+=dt;if(S.swT>.4)S.swT=-1;}camera.updateMatrixWorld(true);gun.updateMatrixWorld(true);saw.updateMatrixWorld(true);if(m!=='menu')sawStep(dt,raw);if(m==='play'&&S.mode==='play'&&IN.fire)fire();if(dot.visible){aim();const c=cast(go,gd,70);dot.position.copy(c.p);dot.scale.setScalar(1+c.t*.06);lz.scale.z=Math.min(c.t,9);}
  if(m!=='menu'){stepFoes(dt);stepWave(S.boss,dt);}
  // bolts
  let any=false;for(let i=0;i<BN;i++){const b=bolts[i];if(b.l<=0){if(b.on){boltM.setMatrixAt(i,Z0);b.on=false;any=true;}continue;}any=b.on=true;b.l-=dt;b.p.addScaledVector(b.v,dt);let hit=b.p.y<.03;if(!hit)for(const c of cols)if(c.active&&b.p.y<c.maxY&&b.p.x>c.minX&&b.p.x<c.maxX&&b.p.z>c.minZ&&b.p.z<c.maxZ){hit=true;if(b.own&&c.struct)hitStruct(c.struct,b.d,b.p,'bolt');break;}
    if(!hit&&b.own){for(const f of foes)if(!f.dead&&f.in<=0&&Math.hypot(b.p.x-f.g.position.x,b.p.z-f.g.position.z)<f.K.r*f.s+.3&&b.p.y>f.g.position.y&&b.p.y<f.g.position.y+2.1*f.s){hitFoe(f,b.d,'bolt',b.p);hit=true;break;}}
    else if(!hit&&S.mode==='play'&&Math.hypot(b.p.x-head.x,b.p.z-head.z)<.36&&b.p.y<head.y+.2&&b.p.y>head.y-1.6){hit=true;hurt(b.d,b.p.x-b.v.x,b.p.z-b.v.z);}
    if(hit){b.l=0;sparks(b.p,6,b.own?EM:TE,4,.3,.1);}O.position.copy(b.p);O.scale.setScalar(b.l>0?b.s:0);O.lookAt(tv.copy(b.p).add(b.v));O.updateMatrix();boltM.setMatrixAt(i,O.matrix);if(b.l>0&&Math.random()<dt*28)spark.emit(b.p.x,b.p.y,b.p.z,0,0,0,.22,.26*b.s,.03,b.own?C.ember:C.teal,.7);}if(any)boltM.instanceMatrix.needsUpdate=true;
  for(let i=mortars.length-1;i>=0;i--){const q=mortars[i];q.t-=dt;if(q.t<.35)spark.emit(q.x,q.t*60,q.z,0,-10,0,.25,1.2,.1,C.tealHot,1);if(q.t<=0){mortars.splice(i,1);tv.set(q.x,.3,q.z);sparks(tv,30,TE,12,.7,.28);puff(tv,6,3,2,1.2);chunk(tv,6,ST,6,.12,4);fx.boom(tv,.6);if(Math.hypot(head.x-q.x,head.z-q.z)<2.6)hurt(17,q.x,q.z);}}
  for(let i=orbs.length-1;i>=0;i--){const o=orbs[i],p=o.m.position;o.t-=dt;o.m.rotation.y+=dt*3;const d=Math.hypot(head.x-p.x,head.z-p.z);if(d<5){p.x+=(head.x-p.x)*dt*4;p.z+=(head.z-p.z)*dt*4;}p.y=lerp(p.y,.9+Math.sin(S.t*3)*.1,dt*4);if(d<1){S.hp=Math.min(100,S.hp+22);fx.pick();sparks(p,12,EM,4,.4,.12);o.t=0;}if(o.t<=0){scene.remove(o.m);orbs.splice(i,1);}}
  for(let i=debris.length-1;i>=0;i--){const d=debris[i];d.l-=dt;d.v.y-=19*dt;d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=d.r.x*dt;d.m.rotation.z+=d.r.z*dt;if(d.m.position.y<.12&&d.v.y<0){d.m.position.y=.12;d.v.y*=-.25;d.v.x*=.55;d.v.z*=.55;d.r.multiplyScalar(.4);}if(d.l<1)d.m.scale.multiplyScalar(1-dt*4);if(d.l<=0){scene.remove(d.m);debris.splice(i,1);}}
  for(let i=later.length-1;i>=0;i--){later[i].t-=dt;if(later[i].t<=0)later.splice(i,1)[0].fn();}
  for(const r of rings)if(r.m.visible){r.t+=dt;const k=r.t/r.l;if(k>=1)r.m.visible=false;else{r.m.scale.setScalar(lerp(r.a,r.b,1-(1-k)**2));r.m.material.opacity=r.k*(r.a===r.b?.5+.5*Math.sin(r.t*18):1-k);}}
  for(const t of trs)if(t.t>0){t.t-=raw;t.m.material.opacity=Math.max(0,t.t/.09);if(t.t<=0)t.m.visible=false;}
  // structures
  for(const s of W.structs){s.flash=Math.max(0,s.flash-dt*5);if(s.kind==='pylon'&&s.alive){s.core.rotation.y+=dt*2;s.core.scale.setScalar(1+s.flash*.35);s.rings[0].rotation.set(S.t*.9,S.t*.5,0);s.rings[1].rotation.set(S.t*-.6,0,S.t*.8);}}
  gate.g.position.x=gate.alive?R(-1,1)*gate.flash*.05:0;if(gate.fall>0&&gate.fall<9){gate.fall+=dt;const k=Math.min(1,gate.fall/.9);gate.door.rotation.x=-(k**2.4)*(Math.PI/2-.03);gate.door.position.y=k*.3;if(k>=1){gate.fall=9;fx.boom({x:0,z:FZ-4},1.2);puff(tv.set(0,.3,FZ-5),22,7,3.4,2);S.shake=.8;}}
  const su0=W.shield.material.uniforms;su0.t.value=S.t;su0.hit.value=Math.max(0,su0.hit.value-dt*3);W.lights.forEach((l,i)=>{l.rotation.set(.38+Math.sin(S.t*.31+i)*.1,Math.PI+Math.sin(S.t*.23+i*2.4)*.6,0,'YXZ');});
  {let b=null,bd=1e9;for(const f of W.fires){const d=(f[0]-head.x)**2+(f[2]-head.z)**2;if(d<bd){bd=d;b=f;}if(d>7000)continue;const s=f[3],q=d<1400?1:.5;if(Math.random()<dt*(low?16:34)*q)spark.emit(f[0]+R(-.7,.7)*s,f[1]+R(0,.2),f[2]+R(-.5,.5)*s,R(-.2,.2),R(1.3,2.8)*s,R(-.2,.2),R(.45,.95),R(.6,1.2)*s/q**.5,.1,Math.random()<.5?0xff7a22:0xffa84a,.8);if(Math.random()<dt*(low?2.6:6.5)*q)smoke.emit(f[0]+R(-.3,.3),f[1]+1.5*s,f[2]+R(-.3,.3),R(.3,.8),R(1.5,2.2),R(-.15,.15),R(5,8),2*s,7.5*s,0x1b1d1f,.36,-.05);if(Math.random()<dt*5*q)spark.emit(f[0],f[1]+.5,f[2],R(-1,1.4),R(1.6,4),R(-1,1),R(1,2.4),.045,.01,C.emberHot,1,-.2);}
    if(b){fireL.position.set(b[0],b[1]+1.1,b[2]);fireL.intensity=GL?0:34*b[3]*(.8+.13*Math.sin(S.t*13)+.1*Math.sin(S.t*29.7));}if(!GL&&Math.random()<dt*(low?.9:2)){const a=R(0,6.28),r=R(9,26);smoke.emit(head.x+Math.cos(a)*r,R(.2,1.4),head.z+Math.sin(a)*r,R(.3,1),R(0,.12),R(-.2,.2),R(5,9),5,9,0x3a4146,.17,-.01);}
    S.lodT=(S.lodT||0)-dt;if(S.lodT<=0){S.lodT=.25;for(const k of W.skulls){const n=Math.hypot(k.cx-head.x,k.cz-head.z)<(low?13:24);k.n.visible=n;k.f.visible=!n;}}}
  if(Math.random()<dt*(low?16:36)){spark.emit(head.x+R(-22,22),R(0,9),head.z+R(-22,22),R(.4,1.6),R(-.1,.5),R(-.3,.3),R(2,4),R(.03,.075),.01,Math.random()<.5?C.ember:0x9a8a80,.9);}
  spark.step(dt);smoke.step(dt);stepChunks(dt);
  // storm
  light-=dt;if(light<0){light=R(5,14);lfl=1;}lfl=Math.max(0,lfl-dt*3.4);const fk=lfl*(.6+.4*Math.sin(S.t*70));sky.material.uniforms.t.value=S.t;sky.material.uniforms.fl.value=fk;hemi.intensity=(GL?3.2:1.7)+fk*2.4;sky.position.copy(head);
  sun.position.set(head.x+26,52,head.z-34);sun.target.position.set(head.x,0,head.z-6);
  S.flT=(S.flT||0)-raw;if(S.flT<=0){flash.intensity=0;mf.visible=false;}gu.kick=Math.max(0,gu.kick-raw*7);gu.model.rotation.x=gu.kick*.3+(S.reT>0?Math.sin(Math.min(1,(.95-S.reT)/.95)*Math.PI)*.7:0);gu.model.position.z=gu.kick*.06;
  if(m==='play'){glow.position.copy(tip);glow.intensity=lerp(glow.intensity,su.heat*.32+(S.fury>0?.4:0),.2);}
  const on=m!=='menu';gun.visible=saw.visible=HD.visible=trail.visible=on;HM.visible=on&&!GL;HG.visible=on&&GL;S.hurtT=Math.max(0,S.hurtT-raw*1.6);S.pulse=Math.max(0,S.pulse-raw*2.4);S.hitT-=raw;S.headT-=raw;S.msgT-=raw;
  PM.material.opacity=on?cl(Math.max(m==='dead'?.75:0,S.hurtT*.7,m==='play'&&S.heart<30?(S.heart<=0?.42+.4*S.pulse:.1+.25*S.pulse):0,S.fury>0?.1:0),0,1):0;PM.visible=PM.material.opacity>.01;S.wet=Math.max(0,(S.wet||0)-raw*.16);BL.material.opacity=on&&!GL?.35+S.wet*.6:0;BL.visible=BL.material.opacity>.01;
  VG.material.opacity=lerp(VG.material.opacity,xr&&!GL&&set.vig==='on'&&(mvv||m==='drop')?(m==='drop'?.55:.75*mvv):0,Math.min(1,raw*9));VG.visible=VG.material.opacity>.02;
  if(!xr){S.shake=Math.max(0,S.shake-raw*2.2);const k=S.shake**2*.05;camera.rotation.x+=R(-k,k);camera.rotation.z=R(-k,k)+(S.sprint?Math.sin(S.t*11)*.006:0);camera.position.y=1.75+(mvv&&S.dashT<=0?Math.sin(S.t*(S.sprint?13:9))*.03:0);const fv=75+(S.dashT>0?9:S.sprint?5:0);if(Math.abs(camera.fov-fv)>.1){camera.fov=lerp(camera.fov,fv,.18);camera.updateProjectionMatrix();fit();}}
  AU.sawSet(on&&!S.paused,(IN.rev||S.swT>=0)&&m==='play',S.bite>0);AU.listener.x=head.x;AU.listener.z=head.z;AU.listener.rx=-fwd.z;AU.listener.rz=fwd.x;AU.music(m==='menu'?0:m!=='play'?1:S.boss&&!S.boss.dead?3:S.heart<30||S.streak>2||S.fury>0?3:2);}
let hT=0;
function render(raw){const xr=renderer.xr.isPresenting;hT+=raw;if(hT>.05&&S.mode!=='menu'){hT=0;if(S.mode==='play'&&gun.parent===camera){const o0=V();camera.getWorldPosition(o0);const c=cast(o0,fwd,120);S.rng=c.k==='sky'?0:Math.round(c.t);}drawHUD();}if(xr){rig.updateMatrixWorld(true);renderer.xr.updateCamera(camera);}if(!xr&&comp&&set.gfx==='high')comp.render();else renderer.render(scene,camera);}
let last=0;function loop(t){const raw=Math.min(.05,Math.max(.001,(t-last)/1000));last=t;if(renderer.xr.isPresenting){rig.updateMatrixWorld(true);renderer.xr.updateCamera(camera);}step(raw);render(raw);}
/* ---------- sizing, modes, menu ---------- */
function fit(){if(renderer.xr.isPresenting){HM.scale.set(1,1,1);PM.scale.set(1,1,1);HD.scale.setScalar(GL?.7:.86);return;}const t=Math.tan(camera.fov*Math.PI/360),a=camera.aspect,H5=t,W5=t*a;HM.scale.set(W5/1.5*1.04,H5/.94*1.04,1);PM.scale.copy(HM.scale);BL.scale.copy(HM.scale);const Hh=2*.7*t,Wh=Hh*a;HD.scale.setScalar(Math.min(Wh*.93,Hh*1.0/.5625));}
function resize(){if(renderer.xr.isPresenting)return;const w=innerWidth,hh=innerHeight;camera.aspect=w/hh;camera.updateProjectionMatrix();renderer.setSize(w,hh);comp?.setPixelRatio(renderer.getPixelRatio());comp?.setSize(w,hh);for(const m of ptMat)m.uniforms.uH.value=hh*renderer.getPixelRatio();fit();}
addEventListener('resize',resize);
function glass(on){GL=on;for(const o of[sky,W.ground,W.peaks,...W.lights])o.visible=!on;grid.visible=on;scene.fog.color.set(on?0:C.fog);scene.fog.far=on?120:210;sun.intensity=on?4:2.6;scene.environmentIntensity=1;fit();}
const grid=new THREE.GridHelper(240,96,0xff2c14,0x7a120a);grid.position.set(0,.01,-40);grid.material.transparent=true;grid.material.opacity=.4;grid.visible=false;scene.add(grid);
const show=(id,v)=>$(id).classList.toggle('hidden',!v),hideEnd=()=>{show('end',false);show('touch',TOUCH&&!renderer.xr.isPresenting);};
function setPause(p){if(!['play','drop','land'].includes(S.mode))return;S.paused=p;AU.pause(p);if(!renderer.xr.isPresenting){show('pause',p);if(p){document.exitPointerLock?.();for(const k in touch)touch[k]=typeof touch[k]==='number'?0:false;}else lock();}}
function end(win){if(S.mode!=='play')return;S.mode=win?'win':'dead';S.endT=0;const s=S.stats;if(win)s.score+=Math.max(0,6000-Math.round(s.time*8))+(s.deaths?0:2500);if(s.score>best){best=s.score;try{localStorage.setItem('bloodoath2best',best);}catch{}}
  if(!renderer.xr.isPresenting){document.exitPointerLock?.();show('touch',false);$('eT').textContent=win?'Fortress broken':'Burned out';const acc=s.shots?Math.round(s.hits/s.shots*100):0;$('eS').innerHTML=[['Kills',s.k],['Axe kills',s.saw],['Headshots',s.head],['Shots turned back',s.parry],['Accuracy',acc+'%'],['Best streak',s.max],['Time',clock(s.time)],['Score',s.score],['Best',best]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');$('again').textContent=win?'Drop again':'Retry from checkpoint';setTimeout(()=>show('end',true),900);}}
function begin(){AU.start();show('menu',false);show('touch',TOUCH&&!renderer.xr.isPresenting);S.paused=false;newGame();}
$('play').onclick=()=>{begin();lock();if(TOUCH){document.documentElement.requestFullscreen?.().catch(()=>{});screen.orientation?.lock?.('landscape').catch(()=>{});}};
$('again').onclick=()=>{S.mode==='win'?newGame():retry();lock();};$('resume').onclick=()=>setPause(false);for(const b of document.querySelectorAll('.quit'))b.onclick=()=>{S.paused=false;AU.pause(false);S.mode='menu';show('pause',false);show('end',false);show('touch',false);show('menu',true);resetWorld(0);pod.visible=false;};
for(const g of document.querySelectorAll('[data-set]')){const k=g.dataset.set,up=()=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===set[k]));g.onclick=e=>{const b=e.target.closest('button');if(!b)return;set[k]=b.value;save();up();if(k==='gfx'){applyGfx();}};up();}
function applyGfx(){const hi=set.gfx==='high'&&!renderer.xr.isPresenting;sun.castShadow=hi;shad.visible=!hi;if(hi)setupFx();}
/* ---------- XR ---------- */
const xb=$('xr');let modes=[];
const probe=async m=>{try{return await navigator.xr.isSessionSupported(m);}catch{return false;}};
(async()=>{if(navigator.xr){const[ar,vr]=await Promise.all([probe('immersive-ar'),probe('immersive-vr')]);modes=[ar&&'immersive-ar',vr&&'immersive-vr'].filter(Boolean);}const ok=AURA?modes.length:modes.includes('immersive-vr');xb.disabled=!ok;xb.textContent=ok?(AURA?'Enter XR':'Enter VR'):'No headset found';if(!ok)$('note').textContent=AURA?'To play on the glasses, open this page in Chrome on your XREAL AURA.':'To play in VR, open this page in the Meta Quest Browser.';else xb.classList.add('main');})();
xb.onclick=async()=>{AU.start();const ar=AURA&&set.world==='clear'&&modes.includes('immersive-ar'),mode=ar?'immersive-ar':modes.includes('immersive-vr')?'immersive-vr':modes[0];
  try{const s=await navigator.xr.requestSession(mode,{optionalFeatures:['local-floor','bounded-floor','hand-tracking']});s.addEventListener('end',()=>{glass(false);S.paused=false;S.mode='menu';resetWorld(0);pod.visible=false;camera.position.set(0,1.75,0);camera.rotation.set(0,0,0);pinch.left=pinch.right=0;applyGfx();resize();show('menu',true);});
    s.addEventListener('selectstart',e=>{if(e.inputSource.hand)pinch[e.inputSource.handedness==='left'?'left':'right']=performance.now();});s.addEventListener('selectend',e=>{if(e.inputSource.hand)pinch[e.inputSource.handedness==='left'?'left':'right']=0;});
    s.addEventListener('visibilitychange',()=>{S.paused=s.visibilityState!=='visible';AU.pause(S.paused);});
    await renderer.xr.setSession(s);const bl=s.renderState.baseLayer;const hh=bl?.framebufferHeight||1800;for(const m of ptMat)m.uniforms.uH.value=hh;glass(ar);applyGfx();fit();begin();try{const fr=s.supportedFrameRates;if(fr?.includes?.(72))s.updateTargetFrameRate?.(72);}catch{}}
  catch(e){$('note').textContent=`Could not start (${e.message}). Open the page directly in the headset's browser, not inside a preview.`;}};
resetWorld(0);pod.visible=false;W.crater.visible=false;applyGfx();resize();for(const w of[600,700])document.fonts?.load(w+' 40px Rajdhani');$('loading')?.remove();
window.__g={S,IN,rig,camera,foes,W,head,fwd,step,render,spawn,hitStruct,gate,V,glass,set,bolts,fire,touch,pend,keys,renderer,kill,saw,gun,loop,scene,setPitch:p=>{pitch=p;},enterPhase,newGame,su,tipSpeed:()=>tipSp};
if(!window.__TEST)renderer.setAnimationLoop(loop);
