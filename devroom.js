// Dev room: no enemies. A wall sized mirror, a target lane, two dummies to hit, a readout, and a red button that lets you out.
import * as THREE from 'three';
import {C,P,RB,CY,SP,TO,merge,boxUV} from './art.js';
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f?.(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
// mirror rectangle on the plane z=MZ, facing +z
const X0=-7.6,X1=.5,Y0=.12,Y1=5,MZ=-5;
export const DEV={start:[-2.9,.2],x0:-8.5,x1:12.5,z0:-27.5,z1:8.5};
export function buildDev(scene,M,low){
  const cols=[],structs=[],W={cols,structs,fires:[],lights:[],skulls:[],shield:null,dev:true},W0=0xffffff;
  const col=(x0,x1,z0,z1,h,o={})=>{const c={minX:x0,maxX:x1,minZ:z0,maxZ:z1,minY:0,maxY:h,active:true,...o};cols.push(c);return c;};
  /* shell */
  const sh=W.peaks=new THREE.Group(),gr=W.ground=new THREE.Group();scene.add(sh,gr);const H=6.6;
  const stone=new THREE.MeshLambertMaterial({color:new THREE.Color(2.5,2.55,2.65),map:M.wall.map,normalMap:M.wall.normalMap}),b=(w,h,d,x,y,z)=>P(boxUV(w,h,d),W0,x,y,z);
  const walls=new THREE.Mesh(merge([b(.8,H,38,-9.4,H/2,-9.5),b(.8,H,38,13.4,H/2,-9.5),b(24,H,.8,2,H/2,9.4),b(13,H,.8,7,H/2,-28.4),b(10,H,23.4,-4,H/2,-16.85)]),stone);walls.receiveShadow=true;sh.add(walls);
  col(-10.5,-9,-30,11,H);col(13,14.5,-30,11,H);col(-10.5,14.5,9,10.5,H);col(0,14.5,-30,-28,H);col(-10.5,1,-30,-5.15,H);
  const roof=new THREE.Mesh(merge([b(24,.4,39,2,H+.2,-9.5)]),new THREE.MeshLambertMaterial({color:0x8a9299}));sh.add(roof);
  const beams=[],lamps=[];for(const z of[6,0,-7,-13,-19,-25]){const x=z<-5?7:2,w=z<-5?12:22;beams.push(P(RB(w,.34,.3,.03),C.ironD,x,H-.17,z));for(const q of z<-5?[4,10]:[-5,2,9]){beams.push(P(RB(1.9,.1,.34,.02),C.iron,q,H-.4,z));lamps.push(P(RB(1.7,.05,.2,.01),W0,q,H-.47,z));}}
  const floorT=canvas(512,512,(x,w)=>{x.fillStyle='#4a4e53';x.fillRect(0,0,w,w);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${Math.random()<.5?'20,22,25':'150,155,160'},${Math.random()*.1})`;x.fillRect(Math.random()*w,Math.random()*w,1+Math.random()*9,1+Math.random()*5);}x.strokeStyle='rgba(200,210,218,.28)';x.lineWidth=2;for(let i=0;i<4;i++){x.strokeRect(i*128,-4,128,w+8);x.strokeRect(-4,i*128,w+8,128);}x.strokeStyle='rgba(230,236,240,.5)';x.lineWidth=5;x.strokeRect(0,0,w,w);});
  floorT.wrapS=floorT.wrapT=THREE.RepeatWrapping;{const g=new THREE.PlaneGeometry(22,37);g.rotateX(-Math.PI/2);g.translate(2,.004,-9.5);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/4,p.getZ(i)/4);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:floorT}));m.receiveShadow=true;gr.add(m);}
  /* mirror. Each eye gets a picture rendered from its own reflected position, with the mirror itself as the window, so the texture maps straight on */
  const w=X1-X0,h=Y1-Y0,tw=low?1216:2048,th=Math.round(tw*h/w),rt=()=>new THREE.WebGLRenderTarget(tw,th,{type:THREE.HalfFloatType,samples:low?2:4}),g=new THREE.PlaneGeometry(w,h);g.translate((X0+X1)/2,(Y0+Y1)/2,MZ);{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));}
  const pane=r=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{t:{value:r.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D t;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;vec2 e=min(u,1.-u);float b=smoothstep(.0,.012,min(e.x*${(w/h).toFixed(3)},e.y));gl_FragColor=vec4(c*vec3(.9,.93,.95)*mix(.55,1.,b)+vec3(.006,.008,.01),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));scene.add(m);return m;};
  const A=rt(),B=rt(),mL=pane(A),mR=pane(B),cam=new THREE.PerspectiveCamera();cam.rotation.y=Math.PI;cam.layers.enable(5);
  W.mirror={x0:X0,x1:X1,y0:Y0,y1:Y1,z:MZ,height:th,A,B,cam,
    // three draws layer 1 for the left eye only and layer 2 for the right eye only
    eyes(n){mL.layers.set(n>1?1:0);mR.layers.set(2);mR.visible=n>1;},show(v){mL.visible=v;if(!v)mR.visible=false;},
    aim(e){const d=Math.max(.05,e.z-MZ);cam.position.set(e.x,e.y,MZ-d);cam.near=d;cam.far=d+60;cam.projectionMatrix.makePerspective(e.x-X1,e.x-X0,Y1-e.y,Y0-e.y,d,d+60,THREE.WebGLCoordinateSystem);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();}};
  W.mirror.eyes(1);
  const fr=[],cx=(X0+X1)/2;for(const y of[Y0-.06,Y1+.1])fr.push(P(RB(w+.5,.22,.24,.03),C.iron,cx,y,MZ+.03));for(const x of[X0-.12,X1+.12])fr.push(P(RB(.24,h+.3,.26,.03),C.iron,x,(Y0+Y1)/2,MZ+.03));
  for(let i=0;i<=8;i++)fr.push(P(SP(.035,8,6),C.steelD,X0+w*i/8,Y1+.1,MZ+.15));for(let i=0;i<=4;i++)for(const x of[X0-.12,X1+.12])fr.push(P(SP(.035,8,6),C.steelD,x,Y0+h*i/4,MZ+.16));
  /* targets */
  const faceT=canvas(256,256,(x,n)=>{const r=['#e9e2d0','#23262a','#e9e2d0','#b3261c','#f0c04a'];r.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(n/2,n/2,n/2*(1-i*.2),0,7);x.fill();});for(let i=0;i<300;i++){x.fillStyle=`rgba(40,26,16,${Math.random()*.2})`;x.fillRect(Math.random()*n,Math.random()*n,Math.random()*7,2);}});
  const disc=(x,y,z,r,mv)=>{const g=new THREE.Group(),tilt=new THREE.Group(),m=new THREE.MeshLambertMaterial({map:faceT,emissive:0xffffff,emissiveMap:faceT,emissiveIntensity:.25}),f=new THREE.Mesh(new THREE.CircleGeometry(r,28),m);f.position.z=.045;
    const back=new THREE.Mesh(merge([P(CY(r+.04,r+.04,.07,28),C.iron,0,0,0,Math.PI/2)]),M.gear);tilt.add(back,f);back.castShadow=true;tilt.position.y=y;const post=new THREE.Mesh(merge([P(RB(.07,y,.07,.01),C.ironD,0,y/2,-.09),P(RB(.5,.06,.4,.015),C.iron,0,.03,-.09)]),M.gear);g.add(post,tilt);g.position.set(x,0,z);scene.add(g);
    const s={kind:'target',x,z,h:y*2,hp:60,max:60,alive:true,g,tilt,m,flash:0,down:0,r,cy:y,mv,x0:x,c:null};s.c=col(x-r,x+r,z-.08,z+.1,y+r,{struct:s,minY:y-r});structs.push(s);};
  disc(3.2,1.5,-8,.5);disc(6.2,2,-9,.5);disc(9.6,1.4,-8,.5);disc(5,1.9,-15,.45,[2.6,.8]);disc(9.5,1.5,-16.5,.45,[2.4,-1.1]);disc(3,2.1,-25,.42);disc(7,1.5,-26,.42);disc(11,2.4,-25,.42);
  const rail=[];for(const[x,z,a]of[[5,-15,2.6],[9.5,-16.5,2.4]])rail.push(P(RB(a*2+.6,.05,.12,.01),C.steelD,x,.03,z-.09));
  const dummy=(x,z,ry)=>{const g=new THREE.Group(),tilt=new THREE.Group(),L=0x6a5236,parts=[P(CY(.055,.065,1.1,10),L,0,.55,0),P(CY(.2,.25,.34,14),L,0,1.05,0),P(CY(.27,.2,.52,14),L,0,1.4,0),P(SP(.13,14,10),L,0,1.82,0),P(CY(.045,.045,.95,8),L,0,1.5,0,0,0,Math.PI/2),P(RB(.4,.36,.06,.02),C.iron,0,1.42,.24,-.06),P(new THREE.SphereGeometry(.16,16,8,0,6.283,0,1.5),C.iron,0,1.83,0),P(TO(.162,.014,6,22),C.steelD,0,1.84,0,Math.PI/2)];for(const y of[1.0,1.12,1.6])parts.push(P(TO(y>1.5?.262:.222,.014,6,20),0x2a1d12,0,y,0,Math.PI/2));
    tilt.add(new THREE.Mesh(merge(parts),M.gear));tilt.children[0].castShadow=true;g.add(tilt,new THREE.Mesh(merge([P(CY(.34,.42,.12,12),C.ironD,0,.06,0)]),M.gear));g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
    const s={kind:'target',dummy:true,x,z,h:2,hp:1e9,max:1e9,alive:true,g,tilt,m:null,flash:0,down:0,r:.3,cy:1.3,c:null,wob:0,wv:0};s.c=col(x-.28,x+.28,z-.28,z+.28,2,{struct:s});structs.push(s);};
  dummy(4,1.2,-.5);dummy(6.6,2.4,-.9);
  /* the way out */
  const bx=-7.5,bz=-1.4,by=1.16,bt=new THREE.Group();fr.push(P(CY(.3,.42,1,8),C.iron,bx,.5,bz),P(CY(.36,.31,.1,16),C.ironD,bx,1.05,bz),P(TO(.25,.028,8,26),C.steelD,bx,1.1,bz,Math.PI/2),P(CY(.5,.56,.1,8),C.ironD,bx,.05,bz));
  for(let i=0;i<8;i++)fr.push(P(SP(.02,7,5),C.steelD,bx+Math.cos(i*.785)*.325,1.1,bz+Math.sin(i*.785)*.325));
  const red=new THREE.MeshStandardMaterial({color:0xd01a10,roughness:.35,emissive:0xff1a08,emissiveIntensity:.7});bt.add(new THREE.Mesh(merge([P(CY(.19,.21,.12,26),W0,0,0,0),P(new THREE.SphereGeometry(.19,24,8,0,6.283,0,1.571).scale(1,.3,1),W0,0,.06,0)]),red));bt.position.set(bx,by,bz);scene.add(bt);col(bx-.3,bx+.3,bz-.3,bz+.3,1);
  W.button={x:bx,y:by,z:bz,g:bt,mat:red,d:0,done:0};
  // wall signs are redrawn, because the lobby uses the same room with other words
  const sign=z=>{const c=document.createElement('canvas');c.width=512;c.height=192;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.86),new THREE.MeshBasicMaterial({map:t}));m.position.set(-8.97,2.7,z);m.rotation.y=Math.PI/2;scene.add(m);let was='';m.draw=(a,b,col='#ff6a48')=>{if(was===a+b+col)return;was=a+b+col;const x=c.getContext('2d');x.fillStyle='#0c0a0b';x.fillRect(0,0,512,192);x.strokeStyle=col;x.lineWidth=8;x.strokeRect(10,10,492,172);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.font='700 76px Rajdhani,Arial,sans-serif';x.fillText(a,256,76,460);x.font='600 36px Rajdhani,Arial,sans-serif';x.fillText(b,256,142,460);t.needsUpdate=true;};return m;};
  W.sign=sign(bz);W.sign.draw('LEAVE','Push the red button');
  // lobby only: mission and fighter buttons, and a roster over the mirror
  const lob=W.lob=new THREE.Group();scene.add(lob);lob.visible=false;W.extra=[];for(const[z,c]of[[1.2,0x2f8fd0],[3.8,0xd09a20]]){const g=new THREE.Mesh(merge([P(CY(.3,.42,1,8),C.iron,bx,.5,z),P(CY(.36,.31,.1,16),C.ironD,bx,1.05,z),P(TO(.25,.028,8,26),C.steelD,bx,1.1,z,Math.PI/2),P(CY(.5,.56,.1,8),C.ironD,bx,.05,z)]),M.gear),mt=new THREE.MeshStandardMaterial({color:c,roughness:.35,emissive:c,emissiveIntensity:.6}),cap=new THREE.Mesh(CY(.19,.21,.14,26),mt);cap.position.set(bx,by,z);const s=sign(z);lob.add(g,cap,s);W.extra.push({x:bx,y:by,z,g:cap,mat:mt,d:0,done:0,sign:s,c:col(bx-.3,bx+.3,z-.3,z+.3,1,{active:false})});}
  {const c=document.createElement('canvas');c.width=1600;c.height=220;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(8.2,1.13),new THREE.MeshBasicMaterial({map:t}));m.position.set((X0+X1)/2,5.82,MZ+.2);m.rotation.x=.12;lob.add(m);let was='';W.roster=(top,ps)=>{const k=JSON.stringify([top,ps]);if(k===was)return;was=k;const x=c.getContext('2d');x.fillStyle='#07090b';x.fillRect(0,0,1600,220);x.strokeStyle='#e8923a';x.lineWidth=6;x.strokeRect(6,6,1588,208);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#ffd79a';x.font='700 54px Rajdhani,Arial,sans-serif';x.fillText(top,800,52,1540);ps.forEach((p,i)=>{const X=i?1200:400;x.fillStyle=p.ok?'#7ff0a0':'#dfe6ea';x.font='700 50px Rajdhani,Arial,sans-serif';x.fillText(p.name,X,118,720);x.fillStyle=p.ok?'#7ff0a0':'#8f9aa2';x.font='600 36px Rajdhani,Arial,sans-serif';x.fillText(p.line,X,170,720);});x.fillStyle='#e8923a';x.fillRect(798,92,4,108);t.needsUpdate=true;};}
  const post=new THREE.Mesh(merge([...fr,...rail]),M.gear);post.castShadow=true;scene.add(post);sh.add(new THREE.Mesh(merge(beams),M.gear),new THREE.Mesh(merge(lamps),new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,2.3,2.5)})));
  /* readout on the right wall, turned toward the firing line */
  const bc=document.createElement('canvas');bc.width=768;bc.height=400;const btx=new THREE.CanvasTexture(bc);btx.colorSpace=THREE.SRGBColorSpace;const bd=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.4),new THREE.MeshBasicMaterial({map:btx}));bd.position.set(11.2,3.1,-4.2);bd.rotation.y=-.75;scene.add(bd);{const f=new THREE.Mesh(new THREE.BoxGeometry(4.76,2.56,.1),new THREE.MeshLambertMaterial({color:0x2a2d31}));f.position.z=-.06;bd.add(f);}
  let bw='';W.board=rows=>{const k=rows.map(r=>r[1]).join('|');if(k===bw)return;bw=k;const x=bc.getContext('2d');x.fillStyle='#070b0e';x.fillRect(0,0,768,400);x.textBaseline='middle';rows.forEach(([a,v],i)=>{const X=i%2?400:36,Y=70+(i>>1)*125;x.fillStyle='#7f9aa8';x.font='600 34px Rajdhani,Arial,sans-serif';x.fillText(a,X,Y);x.fillStyle='#dff2ff';x.font='700 66px Rajdhani,Arial,sans-serif';x.fillText(v,X,Y+50);});btx.needsUpdate=true;};
  /* damage numbers */
  W.nums=Array.from({length:14},()=>{const c=document.createElement('canvas');c.width=160;c.height=80;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false}));s.visible=false;s.renderOrder=8;scene.add(s);return{s,t,x:c.getContext('2d'),l:0};});let nn=0;
  W.num=(p,v,big,d)=>{const n=W.nums[nn=(nn+1)%14];n.x.clearRect(0,0,160,80);n.x.font='700 62px Rajdhani,Arial,sans-serif';n.x.textAlign='center';n.x.textBaseline='middle';n.x.lineWidth=9;n.x.strokeStyle='rgba(0,0,0,.8)';n.x.strokeText(v,80,42);n.x.fillStyle=big?'#ffce4a':'#fff';n.x.fillText(v,80,42);n.t.needsUpdate=true;n.l=.9;n.k=Math.max(.5,d*.075)*(big?1.3:1);n.s.position.copy(p);n.s.position.x+=(Math.random()-.5)*.35;n.s.visible=true;};
  W.gate={kind:'gate',hp:1,max:1,alive:true,shielded:false,g:new THREE.Group(),door:new THREE.Group(),x:0,z:-70,h:1,flash:0,fall:0,c:{active:false}};
  return W;
}
