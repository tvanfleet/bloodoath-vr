// The Sump Brute: a mutant hulk who lives in the runoff. No gun. He charges, he jumps between floors, and he swings a spiked club.
import * as THREE from 'three';
import {leg as legAt,reach} from './gait.js';
import {part} from './art.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=(a,b,k)=>a+(b-a)*k,cl=(v,a,b)=>v<a?a:v>b?b:v,R=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const KB={hp:1000,spd:4.3,pref:0,r:.5,h:1.72,hy:1.74,hr:.17,d:24,sc:900,s:1.78};
let PG=null;const parts=()=>PG||(PG=Object.fromEntries(['btorso','bhead','barmU','barmF','bthigh','bshin','bfoot','bpelvis','bclub'].map(k=>[k,part(k)])));
// a few long greasy strands combed over nothing
let HG=null;function hairGeo(){if(HG)return HG;const p=[],ix=[];let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<12;i++){const a=(r()-.5)*1.5,x0=Math.sin(a)*.03+(r()-.5)*.02,z0=.02+(r()-.5)*.05,l=.17+r()*.16,sd=(r()-.3)*1.1,fw=-.25-r()*.8,n=7,b=p.length/3;for(let k=0;k<=n;k++){const t=k/n,w=.0042*(1-t*.85),y=.247-Math.abs(x0)*.25+Math.sin(t*2.3)*l*.34-t*t*l*.52,x=x0+sd*t*l*.8,z=z0+fw*t*l;p.push(x-w,y,z,x+w,y+.0012,z);if(k<n){const q=b+k*2;ix.push(q,q+1,q+2,q+1,q+3,q+2);}}}
  HG=new THREE.BufferGeometry();HG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));HG.setIndex(ix);HG.computeVertexNormals();return HG;}
const hairM=new THREE.MeshStandardMaterial({color:0x9ba08a,roughness:.55,side:THREE.DoubleSide});
export function rig(M,mat){const F=parts(),g=new THREE.Group(),f={g,mat};g.rotation.order='YXZ';const mk=(par,geo,x,y,z,mir)=>{const h=new THREE.Group();h.position.set(x,y,z);if(geo){const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;if(mir)m.scale.x=-1;h.add(m);}par.add(h);return h;};
  const bd=f.bd=new THREE.Group();g.add(bd);f.torso=mk(bd,F.btorso,0,0,0);f.hd=mk(f.torso,F.bhead,0,1.585,.115);const hr=f.hair=new THREE.Mesh(hairGeo(),hairM);f.hd.add(hr);
  f.aR=mk(f.torso,F.barmU,-.445,1.475,-.01,true);f.aL=mk(f.torso,F.barmU,.445,1.475,-.01);f.eR=mk(f.aR,F.barmF,0,-.37,0,true);f.eL=mk(f.aL,F.barmF,0,-.37,0);f.club=mk(f.eR,F.bclub,0,-.395,0);f.aR.rotation.order=f.aL.rotation.order='ZXY';
  f.pel=new THREE.Group();f.pel.rotation.order='YXZ';bd.add(f.pel);mk(f.pel,F.bpelvis,0,0,0);f.lR=mk(f.pel,F.bthigh,-.14,.91,0,true);f.lL=mk(f.pel,F.bthigh,.14,.91,0);f.sR=mk(f.lR,F.bshin,0,-.43,.006,true);f.sL=mk(f.lL,F.bshin,0,-.43,.006);f.fR=mk(f.sR,F.bfoot,0,-.405,0,true);f.fL=mk(f.sL,F.bfoot,0,-.405,0);
  f.muz=new THREE.Object3D();f.muz.position.set(0,1.3,.3);f.torso.add(f.muz);f.parts=[f.hd,f.club,f.eR,f.eL,f.aR,f.aL,f.lR,f.lL,f.torso];return f;}
const GR=23,POSE={carry:{aR:[-.42,0,-.34],eR:[-1.12,0,0],aL:[.12,0,.36],eL:[-.62,0,0],c:0},up:{aR:[-2.75,0,-.22],eR:[-.95,0,0],aL:[-.9,0,.5],eL:[-1.1,0,0],c:-.35},hit:{aR:[.1,0,.12],eR:[-.12,0,0],aL:[.5,0,.6],eL:[-.5,0,0],c:.5},dash:{aR:[.55,0,-.45],eR:[-.7,0,0],aL:[-1.15,0,-.25],eL:[-1.35,0,0],c:-.2},air:{aR:[-2.95,0,-.15],eR:[-.55,0,0],aL:[-2.3,0,.25],eL:[-.6,0,0],c:-.3},stun:{aR:[.25,0,-.2],eR:[-.25,0,0],aL:[.3,0,.25],eL:[-.3,0,0],c:.9},roar:{aR:[-.7,0,-1.05],eR:[-1.0,0,0],aL:[-.5,0,1.1],eL:[-.9,0,0],c:-.3}};
export function makeBrutes(G){const {S,head,foes,fx,push,hurt,puff,sparks,spark,chunk,ring,say,ST,GN,low}=G;
  const pose=(f,n,k)=>{const P=POSE[n];for(const a of['aR','eR','aL','eL']){const r=f[a].rotation,q=P[a];r.x=lerp(r.x,q[0],k);r.y=lerp(r.y,q[1],k);r.z=lerp(r.z,q[2],k);}f.club.rotation.x=lerp(f.club.rotation.x,P.c,k);};
  function make(x,y,z,o={}){const mat=G.M.brtMat(1),f=rig(G.M,mat),K=o.king?{...KB,d:30,sc:6000}:KB,s=o.king?2.3:KB.s*R(.96,1.05),hp=(o.king?6800:KB.hp)*G.D().hp;mat.sc.value.setRGB(.05,.85,.06);mat.sp.value=.1;
    Object.assign(f,{kind:'brute',K,s,hp,max:hp,king:!!o.king,tough:true,big:false,elite:false,gm:new THREE.MeshBasicMaterial(),dead:false,in:o.tp?.8:0,st:o.roar?'roar':'move',stT:0,cd:R(.6,1.4),side:1,sideT:R(0,6),walk:0,fl:0,hitCD:0,stag:0,vx:0,vz:0,vy:0,cr:0,ai:'open',dgCD:99,aimed:0,see:false,seeT:0,ph:R(0,1),sv:0,px:x,pz:z,sp:0});
    const a=new THREE.Sprite(G.glowS),b=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),G.glowF);a.scale.set(2.5,2.7,1);a.position.y=1.1;b.scale.setScalar(3.4);b.position.y=.04;b.renderOrder=2;f.g.add(a,b);f.halo=[a,b];
    f.g.scale.setScalar(s);f.g.position.set(x,y,z);f.g.rotation.y=Math.atan2(head.x-x,head.z-z);f.g.visible=!(f.in>0);G.scene.add(f.g);foes.push(f);return f;}
  const go=(f,st)=>{f.st=st;f.stT=0;f.hitN=0;};
  const reachd=(f,r)=>Math.hypot(head.x-f.g.position.x,head.z-f.g.position.z)<r&&Math.abs(S.by-f.g.position.y)<2.2;
  // a hit from him throws you. Near a pool or an edge, that is the real danger
  const shove=(f,v)=>{const p=f.g.position,x=head.x-p.x,z=head.z-p.z,l=Math.hypot(x,z)||1;if(!(S.iT>0))S.shv={t:.26,x:x/l*v,z:z/l*v};};
  function slam(f){const p=f.g.position,s=f.king?1.3:1;fx.boom(p,1.15);puff(V(p.x,p.y+.2,p.z),14,6,2.6,1.5,0x3f4a30);chunk(V(p.x,p.y+.3,p.z),16,ST,8,.18,5);ring(p.x,p.y+.12,p.z,.8,4.6*s,.45,0x5dff4a,1);sparks(V(p.x,p.y+.4,p.z),26,GN,9,.5,.18);const d=Math.hypot(head.x-p.x,head.z-p.z),q=Math.max(0,1-d/24);S.shake=Math.max(S.shake,.9*q);G.buzz('both',q,220);
    if(!G.net.guest&&reachd(f,4.3*s)){hurt(f.K.d*(1-d/9),p.x,p.z);shove(f,11);}}
  const headroom=(x,z,y)=>G.ceil(x,z,y)-y;
  function jump(f,tx,ty,tz){const p=f.g.position,ap=Math.max(p.y,ty)+(Math.abs(ty-p.y)>2?1.7:2.1),H=f.s*1.72;if(headroom(p.x,p.z,p.y)<ap-p.y+H*.9||headroom(tx,tz,ty)<H+1||headroom((p.x+tx)/2,(p.z+tz)/2,Math.min(p.y,ty)+.2)+Math.min(p.y,ty)+.2<ap+H*.8)return false;f.jx=tx;f.jy=ty;f.jz=tz;f.ap=ap;return true;}
  function step(f,dt,live,d,dx,dz){const pup=G.net.guest,p=f.g.position,T=f.g,hot=f.st==='roar'||f.st==='crouch'||f.st==='wind'||f.st==='dash',rage=f.hp<f.max*.5?1.3:1;f.stT+=dt;f.fl=Math.max(0,f.fl);const ox=p.x,oz=p.z;let want=null,v=0,tele=0;f.open=f.st==='stun'?1:0;
    f.mat.gl.value=lerp(f.mat.gl.value,hot?2.1:1+.25*Math.sin(S.t*2.4+f.sideT),dt*8);f.mat.sp.value=lerp(f.mat.sp.value,hot?.30:.10,dt*8);
    if(Math.random()<dt*(low?5:14))spark.emit(p.x+R(-.6,.6)*f.s,p.y+R(.3,1.7)*f.s,p.z+R(-.6,.6)*f.s,R(-.1,.1),R(.3,1),R(-.1,.1),R(.7,1.4),R(.05,.12),.01,GN[Math.random()*3|0],.9);
    if(live&&!pup){const same=Math.abs(S.by-p.y)<1.6,x=dx/d,z=dz/d;
      if(f.st==='roar'){want=[dx,dz];if(f.stT>1.1)go(f,'move');}
      else if(f.st==='move'){const w=same&&d<4||same&&f.see&&d<9&&!G.hole(p,head)?null:G.route(f);want=w?[w.x-p.x,w.z-p.z]:[dx,dz];f.drop6=true;v=(d>9||!same?f.K.spd*1.35:f.K.spd)*rage;if(same&&d<2.9*f.s/1.78)v=0;
        if(f.cd<=0){if(same&&d<3.5*f.s/1.78)go(f,'wind');else{const q=Math.random();if((!same||q<.5||f.last==='dash')&&d<17&&(d>4||!same)&&jump(f,head.x,S.fl6,head.z)){go(f,'crouch');f.last='jump';fx.roar?.(p);}else if(same&&f.see&&d>4.5&&d<17&&!G.hole(p,head)){go(f,'set');f.last='dash';fx.roar?.(p);}else f.cd=.35;}}}
      else if(f.st==='wind'){want=[dx,dz];if(f.stT>.42/rage){go(f,'swing');fx.swing();}}
      else if(f.st==='swing'){if(!f.hitN&&f.stT>.07){f.hitN=1;const a=Math.abs(wrap(Math.atan2(dx,dz)-T.rotation.y)),c=V(p.x+Math.sin(T.rotation.y)*2.1*f.s/1.78,p.y+.15,p.z+Math.cos(T.rotation.y)*2.1*f.s/1.78);fx.boom(c,.7);chunk(c,10,ST,6,.13,4);puff(c,6,3,1.5,.9,0x3f4a30);S.shake=Math.max(S.shake,.5*Math.max(0,1-d/14));if(a<1.15&&reachd(f,3.9*f.s/1.78)){hurt(f.K.d,p.x,p.z);shove(f,14);}}if(f.stT>.75){go(f,'move');f.cd=R(.5,1.1)/rage;}}
      else if(f.st==='crouch'){want=[dx,dz];if(f.stT>.55/rage){if(!jump(f,head.x,S.fl6,head.z)){go(f,'move');f.cd=.5;}else{const up=Math.sqrt(2*GR*(f.ap-p.y)),t=up/GR+Math.sqrt(2*(f.ap-f.jy)/GR);f.vy=up;f.jvx=(f.jx-p.x)/t;f.jvz=(f.jz-p.z)/t;f.jt=t;go(f,'jump');ring(f.jx,f.jy+.1,f.jz,3.8,3.8,t,0x5dff4a,1);fx.leap(p);puff(V(p.x,p.y+.2,p.z),8,4,2,1,0x3f4a30);}}}
      else if(f.st==='jump'){p.x+=f.jvx*dt;p.z+=f.jvz*dt;p.y+=f.vy*dt;f.vy-=GR*dt;const fl=G.floor(p.x,p.z,p.y+.1);if(f.vy<0&&p.y<=fl){p.y=fl;slam(f);go(f,'land');f.cd=R(.7,1.3)/rage;}}
      else if(f.st==='land'){if(f.stT>.55)go(f,'move');}
      else if(f.st==='set'){want=[dx,dz];if(f.stT>.6/rage){go(f,'dash');f.ddx=x;f.ddz=z;f.dt6=Math.min(1.15,(d+5)/15.5);fx.dash();}}
      else if(f.st==='dash'){const k=15.5*dt;p.x+=f.ddx*k;p.z+=f.ddz*k;want=[f.ddx,f.ddz];f.drop6=true;if(!f.hitN&&reachd(f,1.9*f.s/1.78)){f.hitN=1;hurt(f.K.d*1.1,p.x,p.z);shove(f,17);S.shake=1;}for(const o of foes)if(o!==f&&!o.dead&&o.in<=0&&o.kind!=='brute'&&Math.abs(o.g.position.y-p.y)<1.5&&Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<1.4){const a=o.g.position.x-p.x,b=o.g.position.z-p.z,l=Math.hypot(a,b)||1;o.vx=a/l*9;o.vz=b/l*9;o.stag=1;}
        const[a,b]=push(p.x,p.z,.75*f.s/1.78,p.y+.05);if(Math.hypot(a-p.x,b-p.z)>.04&&!f.air6){p.x=a;p.z=b;go(f,'stun');fx.boom(p,.9);fx.clang(p);chunk(V(p.x+f.ddx,p.y+1.6,p.z+f.ddz),20,ST,7,.17,4);S.shake=Math.max(S.shake,.6*Math.max(0,1-d/20));if(d<16)say('HE IS STUNNED','Hit him now: double damage',1.7);}
        else if(f.stT>f.dt6){go(f,'land');f.cd=R(.6,1.2)/rage;}else if(Math.random()<dt*60)puff(V(p.x,p.y+.15,p.z),1,1.5,1.4,.6,0x3f4a30);}
      else if(f.st==='stun'){if(f.stT>1.7){go(f,'move');f.cd=.3;}}
      if(v&&want){const l=Math.hypot(want[0],want[1])||1;p.x+=want[0]/l*v*dt;p.z+=want[1]/l*v*dt;}
      if(f.st!=='jump'){for(const o of foes)if(o!==f&&!o.dead&&Math.abs(o.g.position.y-p.y)<1.5){const a=p.x-o.g.position.x,b=p.z-o.g.position.z,q=Math.hypot(a,b),m=f.K.r*f.s+o.K.r*o.s;if(q<m&&q>.01){p.x+=a/q*(m-q)*.15;p.z+=b/q*(m-q)*.15;}}const[a,b]=push(p.x,p.z,.72*f.s/1.78,p.y+.05);p.x=a;p.z=b;G.bound(p);G.ground(f,dt,ox,oz);}
      if(want&&f.st!=='swing'){const e=wrap(Math.atan2(want[0],want[1])-T.rotation.y);T.rotation.y+=e*Math.min(1,dt*(f.st==='dash'?14:f.st==='move'?6:8));}}
    if(f.king&&!pup&&live&&f.hp<f.max*.5&&!f.fury6&&f.st==='move'){f.fury6=true;go(f,'roar');G.rage(f);}
    // body
    const idt=1/Math.max(dt,.001),vx=(p.x-f.px)*idt,vz=(p.z-f.pz)*idt;f.px=p.x;f.pz=p.z;let sp=Math.hypot(vx,vz);const air=f.st==='jump'||f.air6;if(air||sp>22)sp=0;f.sv=lerp(f.sv,Math.min(sp,11),Math.min(1,dt*8));const q=f.sv/f.s,w=cl((q-.15)/.6,0,1),r=cl((q-1.6)/1.6,0,1);f.ph+=q*dt/lerp(1.3,2.3,r);const a1=f.ph*6.2832,c=Math.cos(a1),n=Math.sin(a1),Lg=legAt(f.ph,r,cl(q/1.2,.45,1)),Q=legAt(f.ph+.5,r,cl(q/1.2,.45,1)),k=Math.min(1,dt*(w>.5?22:9)),br=Math.sin(S.t*1.9+f.sideT);
    const set=(o,t,k2=k)=>{o.rotation.x=lerp(o.rotation.x,t,k2);};let sq=f.st==='crouch'?cl(f.stT*3.4,0,1):f.st==='land'?cl(1.2-f.stT*2.4,0,1):f.st==='set'?.55:f.st==='wind'?.35:f.st==='swing'?.6:f.st==='stun'?.5:.16;
    const iL=[.34+sq*.75,.4+sq*1.3],iR=[-.05+sq*.75,.38+sq*1.3];if(air){set(f.lL,-1.15);set(f.sL,1.5);set(f.lR,-.5);set(f.sR,1.35);set(f.fL,.5);set(f.fR,.5);}else{set(f.lL,-lerp(iL[0],Lg[0],w));set(f.sL,lerp(iL[1],Lg[1],w));set(f.lR,-lerp(iR[0],Q[0],w));set(f.sR,lerp(iR[1],Q[1],w));set(f.fL,-lerp(iL[1]-iL[0],Lg[2],w));set(f.fR,-lerp(iR[1]-iR[0],Q[2],w));}f.lL.rotation.z=.10+.06*(1-w);f.lR.rotation.z=-.10-.06*(1-w);
    f.pel.rotation.set(0,-c*.13*w,n*.05*w);const hq=Math.max(reach(-f.lL.rotation.x,f.sL.rotation.x,-f.fL.rotation.x),reach(-f.lR.rotation.x,f.sR.rotation.x,-f.fR.rotation.x));f.hy=lerp(f.hy??hq,hq,Math.min(1,dt*22));const y=(air?0:f.hy-.9)+r*w*.05*Math.max(0,Math.cos((f.ph-.45)*12.566));f.pel.position.y=y;
    const ln=f.st==='dash'?.62:f.st==='set'?.5:f.st==='crouch'?.42:f.st==='wind'?-.16:f.st==='swing'?.62:f.st==='stun'?.5:f.st==='roar'?-.18:f.st==='land'?.45:air?.12:.16+.12*w,t=f.torso,sw=f.stag>0?.2:0;t.rotation.x=lerp(t.rotation.x,ln+sw+br*.015,Math.min(1,dt*(f.st==='swing'?22:9)));t.rotation.y=lerp(t.rotation.y,f.st==='wind'?-.55:f.st==='swing'?.5:c*.12*w,Math.min(1,dt*(f.st==='swing'?20:9)));t.rotation.z=-n*.035*w;t.position.set(0,y+(1-Math.cos(t.rotation.x))*1,-Math.sin(t.rotation.x)*1);
    pose(f,f.st==='wind'?'up':f.st==='swing'?'hit':f.st==='dash'||f.st==='set'?'dash':air||f.st==='crouch'&&f.stT>.2?'air':f.st==='stun'?'stun':f.st==='roar'?'roar':f.st==='land'?'hit':'carry',Math.min(1,dt*(f.st==='swing'?26:10)));
    if(f.st==='move'){const s2=w*(.18+.3*r);f.aR.rotation.x+=-c*s2*.35;f.aL.rotation.x=lerp(f.aL.rotation.x,.12+c*s2*1.9,Math.min(1,dt*14));f.eL.rotation.x=lerp(f.eL.rotation.x,-.62-.5*r,dt*8);}
    const hp2=cl(Math.atan2(head.y-(p.y+1.7*f.s),d),-.6,.6);f.hd.rotation.x=lerp(f.hd.rotation.x,-hp2-t.rotation.x*.9+(f.st==='stun'?.35:f.st==='roar'?-.35:0),dt*8);f.hd.rotation.y=f.st==='stun'?Math.sin(f.stT*9)*.3:lerp(f.hd.rotation.y,0,dt*6);f.hair.rotation.set(-f.torso.rotation.x*.25+Math.sin(S.t*3.1+f.sideT)*.05-w*.18,0,Math.sin(S.t*2.2)*.05);
    if(f.stag>0)f.stag-=dt;if(f.hitS!==f.st){f.hitS=f.st;}}
  return{make,step,slam};}
