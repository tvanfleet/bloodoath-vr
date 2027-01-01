// Level: ash plain, two shield pylons, the fortress, and the lander.
import * as THREE from 'three';
import {C,P,RB,CY,SP,merge,boxUV,fbm,skull,skullGeo} from './art.js';
export const FZ=-70,FX=26,FB=-120;
export function buildWorld(scene,M,low){
  const cols=[],batch={},W={cols,structs:[],fires:[]};
  const put=(mat,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{(batch[mat]??=[]).push(P(g,0xffffff,x,y,z,rx,ry,rz));};
  const col=(x,z,w,d,h,extra={})=>{const c={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,minY:0,maxY:h,active:true,...extra};cols.push(c);return c;};
  const box=(mat,w,h,d,x,y,z,solid=true)=>{put(mat,boxUV(w,h,d),x,y,z);if(solid)col(x,z,w,d,y+h/2);};
  /* ground */
  const gg=new THREE.PlaneGeometry(760,760,low?90:130,low?90:130);gg.rotateX(-Math.PI/2);const gp=gg.attributes.position,gc=new Float32Array(gp.count*3),guv=gg.attributes.uv;
  for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i),r=Math.max(Math.abs(x)-62,z-34,-z-126,0),n=fbm(x/760+.5,z/760+.5,14,4,40);gp.setY(i,r>0?Math.min(1,r/70)*(n*46-9)-Math.min(r,2)*.05:0);const k=.55+n*.8;gc[i*3]=k;gc[i*3+1]=k*.99;gc[i*3+2]=k*.98;guv.setXY(i,x/11,z/11);}
  gg.setAttribute('color',new THREE.BufferAttribute(gc,3));gg.computeVertexNormals();const ground=new THREE.Mesh(gg,M.ground);ground.receiveShadow=true;scene.add(ground);W.ground=ground;
  /* fortress */
  const wall=(w,h,d,x,z)=>{box('wall',w,h,d,x,h/2,z);put('pale',boxUV(w+.3,.5,d+.5),x,h+.1,z);put('metal',boxUV(w+.2,.35,d+.3),x,h*.55,z);};
  wall(FX-3.5,11,2.4,-(FX+3.5)/2,FZ);wall(FX-3.5,11,2.4,(FX+3.5)/2,FZ);wall(FX*2,12,2.4,0,FB);wall(2.4,11,FZ-FB,-FX,(FZ+FB)/2);wall(2.4,11,FZ-FB,FX,(FZ+FB)/2);
  box('wall',9,3,3,0,10.5,FZ,false);put('pale',boxUV(9.6,.6,3.6),0,12.2,FZ);
  for(const s of[-1,1]){ // gatehouse
    box('wall',4,16,5,s*5.6,8,FZ);put('pale',boxUV(4.5,.7,5.5),s*5.6,16.2,FZ);put('wall',CY(.3,2.9,5,4),s*5.6,19,FZ,0,Math.PI/4);put('teal',new THREE.BoxGeometry(.22,6,.1),s*5.6,9,FZ+2.56);put('metal',boxUV(1,13,1),s*3.9,6.5,FZ+2.2);
    for(let i=0;i<4;i++){const x=s*(10.5+i*4.2);put('wall',boxUV(1.3,9.5,1.4),x,4.7,FZ+1.6);put('pale',boxUV(1.6,.4,1.7),x,9.6,FZ+1.6);put('teal',new THREE.BoxGeometry(.14,2,.06),x+s*2.1,7.8,FZ+1.24);}
    for(const z of[FZ,FB]){const x=s*FX;put('wall',CY(3.6,4.4,19,8),x,9.5,z);col(x,z,7.6,7.6,19);put('pale',CY(4.3,4,1,8),x,19.3,z);put('wall',CY(.2,3.6,8,8),x,23.6,z);put('metal',CY(.06,.06,5,5),x,29.5,z);for(let k=0;k<4;k++){const a=k*Math.PI/2+.39;put('teal',new THREE.BoxGeometry(.3,2.4,.12),x+Math.sin(a)*3.82,14,z+Math.cos(a)*3.82,0,a);}}
    for(let i=0;i<4;i++){const z=FZ-9-i*11;put('wall',boxUV(1.6,9,1.3),s*(FX-1.8),4.5,z);put('teal',new THREE.BoxGeometry(.06,2.2,.16),s*(FX-1.23),7.2,z-5);}
  }
  for(let x=-FX+3;x<=FX-3;x+=2.6)if(Math.abs(x)>8){put('wall',boxUV(1.3,1.2,.7),x,11.9,FZ+.9);put('wall',boxUV(1.3,1.2,.7),x,12.9,FB+.9);}
  // keep
  box('wall',26,15,9,0,7.5,FB+6);put('pale',boxUV(27,.7,10),0,15.2,FB+6);box('wall',14,8,7,0,19,FB+6,false);put('pale',boxUV(15,.6,8),0,23.2,FB+6);put('wall',CY(.3,5,9,4),0,28,FB+6,0,Math.PI/4);
  put('metal',boxUV(5.4,7.6,.4),0,3.8,FB+10.6);for(const x of[-9.5,-6.3,6.3,9.5]){put('pale',CY(.55,.75,13,8),x,6.5,FB+11.5);col(x,FB+11.5,1.4,1.4,13);put('teal',new THREE.BoxGeometry(.3,4,.1),x+(x<0?1.6:-1.6),8.5,FB+10.55);}
  // courtyard cover
  for(const[x,z]of[[-13,-84],[13,-84],[-13,-97],[13,-97]]){box('wall',3.4,1.2,3.4,x,.6,z);put('pale',CY(.7,.9,5.5,8),x,3.8,z);put('teal',SP(.42,10,8),x,7,z);}
  box('wall',5,1.15,1,-6,.57,-80);box('wall',5,1.15,1,6,.57,-80);
  /* battlefield */
  let sd=23;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const spots=[];const free=(x,z,r)=>spots.every(s=>Math.hypot(s[0]-x,s[1]-z)>r+s[2]);spots.push([0,4,9],[-27,-36,7],[27,-44,7],[0,-64,8],[0,-30,4]);
  for(let i=0;i<26;i++){let x,z,k=0;do{x=-44+R()*88;z=-61+R()*62;}while(!free(x,z,4)&&k++<40);spots.push([x,z,3]);const t=R();
    if(t<.4){const w=3+R()*3,r=R()<.5,h=1.15+R()*.5;box('wall',r?1.1:w,h,r?w:1.1,x,h/2,z);put('pale',boxUV(r?1.3:w+.2,.14,r?w+.2:1.3),x,h,z);}
    else if(t<.7){const h=2.6+R()*4;box('wall',1.8,h,1.8,x,h/2,z);put('pale',boxUV(2.1,.3,2.1),x,h*.7,z);put('metal',CY(.05,.05,2,5),x+.3,h+.8,z,.3,0,.4);}
    else{const s=1.5+R();const g=new THREE.DodecahedronGeometry(s,1);const a=g.attributes.position;for(let j=0;j<a.count;j++){const f=.8+.45*fbm(a.getX(j)*.2+.5,a.getY(j)*.2+a.getZ(j)*.13+.5,4,2,i);a.setXYZ(j,a.getX(j)*f,a.getY(j)*f*.85,a.getZ(j)*f);}g.computeVertexNormals();put('rock',g,x,s*.35,z,0,R()*6);col(x,z,s*1.6,s*1.6,s*1.05);}}
  for(let i=0;i<60;i++){const a=R()*6.28,r=50+R()*110,x=Math.cos(a)*r,z=Math.sin(a)*r-30;if(Math.abs(x)<58&&z>-124&&z<36)continue;const s=1.5+R()*5;put('rock',new THREE.DodecahedronGeometry(s,0),x,0,z,R()*3,R()*3,0);}
for(const[r0,hh,k]of[[300,64,51],[240,38,57]]){const n=220,g=new THREE.PlaneGeometry(1,1,n,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const c=i%(n+1),row=i/(n+1)|0,u=(c%n)/n,a=u*Math.PI*2,rg=1-Math.abs(fbm(u,.3,9,5,k)*2-1),h=hh*(.18+Math.pow(rg,3)*1.1),f=1-row/3;const r=r0+(1-f)*-46+(fbm(u,.7,30,2,k+3)-.5)*26*(row%3?1:0);p.setXYZ(i,Math.sin(a)*r,-6+h*Math.pow(f,1.5),Math.cos(a)*r-40);}g.computeVertexNormals();put('peak',g);}
  for(const f of[[-15,.8,-27.5,.8],[17,.5,-22,.7],[-23,1.2,-46,1],[24,.6,-55,.9],[-38,4.2,-44,1.3],[40,7.4,-30,1.4],[6,.3,-40,.6],[-11,.3,-95,.7],[12,.3,-86,.7],[-5,.4,-57,.7]])W.fires.push(f);for(const[x,z]of[[-15,-22],[18,-30]]){W.fires.push([x,1.4,z,1]);put('metal',RB(4.6,1.5,2.4,.3),x,.7,z,0,.5,.12);put('metal',CY(.5,.7,2.4,7),x+1,1.7,z,.9,0,.5);put('metal',boxUV(3,.1,1.2),x-2,.8,z+1,.4,.3,.7);col(x,z,4.2,3,2);}
  /* the ossuary: skull courses in the walls, heaps, stakes, ribs, gibbets */
  const sk=[],Sk=(x,y,z,ry,s=.34,rx=0)=>sk.push([x,y,z,ry,s,rx]);
  for(let x=-23;x<=23;x+=.86)if(Math.abs(x)>8.2){Sk(x,10.2,FZ+1.3,0,.36);if(Math.abs(x*7%3)>1)Sk(x,3.1,FZ+1.3,0,.36);}for(let x=-4;x<=4;x+=.8)Sk(x,10.3,FZ+1.6,0,.42);for(const s of[-1,1])for(let y=2;y<15;y+=.95)Sk(s*7.1,y,FZ+2.55,0,.38);
  for(let z=FZ-6;z>FB+12;z-=1.3)for(const s of[-1,1])Sk(s*(FX-1.3),3,z,-s*Math.PI/2,.38);
  for(const[x,z,n]of[[-5,-12,26],[12,-15,20],[-19,-26,26],[17,-36,24],[-12,-42,28],[4,-60,20],[-10,-63,24],[11,-63,24],[-19,-80,24],[19,-80,24],[-7,-105,26],[7,-105,26]])for(let i=0;i<n;i++){const l=i<n*.55?0:i<n*.85?1:2,r=(1.5-l*.5)*Math.sqrt(R()),a=R()*6.28;Sk(x+Math.cos(a)*r,.2+l*.38,z+Math.sin(a)*r,R()*6.28,.27+R()*.08,R()*1.2-.5);}
  const o=new THREE.Object3D(),tc=new THREE.Color();
  for(let i=0;i<20;i++){let x,z,k=0;do{x=-40+R()*80;z=-62+R()*66;}while((Math.hypot(x,z-4)<9||Math.abs(x)<3.5)&&k++<30);const h=2.6+R()*1.6,t=(R()-.5)*.3;put('wood',CY(.05,.1,h,6),x,h/2,z,t,0,t);Sk(x-t*h*.5,h+.1,z+t*h*.5,Math.atan2(-x,4-z)+(R()-.5),.33);if(R()<.6)Sk(x-t*h*.33,h-.65,z+t*h*.33,R()*6,.29);}
  // real skulls, grouped in blocks so the near ones use the detailed sculpt and far ones a light one
  const cell={};for(const s of sk)(cell[Math.floor(s[0]/11)+','+Math.floor(s[2]/11)]??=[]).push(s);W.skulls=[];const sm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:0,envMapIntensity:.7});
  for(const k in cell){const l=cell[k],mk=g=>{const m=new THREE.InstancedMesh(skullGeo(g),sm,l.length);scene.add(m);return m;},n=mk(low?'vr':'mid'),f=mk('lo');n.castShadow=true;n.visible=false;let cx=0,cz=0;l.forEach(([x,y,z,ry,s,rx],i)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,(R()-.5)*.25,'YXZ');o.scale.setScalar(s*.92);o.updateMatrix();const v=.42+R()*.5,b=R();tc.setRGB(v,v*(b<.25?.62:.96),v*(b<.25?.5:.9));for(const m of[n,f]){m.setMatrixAt(i,o.matrix);m.setColorAt(i,tc);}cx+=x/l.length;cz+=z/l.length;});n.computeBoundingSphere();f.computeBoundingSphere();W.skulls.push({n,f,cx,cz});}
  // wreckage: lattice girders, slabs, hanging cable, rubble
  const truss=(x,z,l,ry,rz,y)=>{const q=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,rz,'YXZ')),new THREE.Vector3(1,1,1)),s=.42,p=[];for(const[a,b]of[[-1,-1],[-1,1],[1,-1],[1,1]])p.push(P(boxUV(l,.11,.11),0xffffff,0,a*s,b*s));const n=Math.round(l/.9);for(let i=0;i<=n;i++){const X=-l/2+i*l/n;for(const b of[-1,1]){p.push(P(boxUV(.06,s*2,.06),0xffffff,X,0,b*s));if(i<n){const L=Math.hypot(l/n,s*2);p.push(P(boxUV(L,.05,.05),0xffffff,X+l/n/2,0,b*s,0,0,(i%2?1:-1)*Math.atan2(s*2,l/n)));}p.push(P(boxUV(.05,.05,s*2),0xffffff,X,b*s,0));}}for(const g of p){g.applyMatrix4(q);put('metal',g);}};
  truss(-13,-27,10,.5,.42,2.2);truss(15,-21,9,-.7,.3,1.7);truss(-24,-47,12,1.2,.5,3);truss(22,-55,11,2.3,.36,2.3);truss(-38,-36,14,.2,1.2,6.2);truss(36,-38,15,-.4,1.32,7);truss(-6,-57,7,.15,.2,1);truss(-20,-8,9,-.3,.35,1.8);
  for(const[x,z]of[[-38,-44],[40,-30],[-42,-12],[41,-56]]){for(let f=0;f<3;f++){put('wall',boxUV(9-f*1.5,.4,7),x+f*.5,3.4*(f+1),z,(f-1)*.05,0,(f%2?1:-1)*.06);for(const[a,b]of[[-3.4,-2.6],[3.2,-2.6],[-3.4,2.6],[3.2,2.6]])if(f<2||a<0)put('wall',boxUV(.55,3.4,.55),x+a*(1-f*.12)+f*.5,3.4*f+1.7,z+b);}put('wall',boxUV(.4,8,6.4),x+(x<0?-4.2:4.2),4,z);for(let i=0;i<6;i++)put('metal',CY(.025,.025,1.4+R(),4),x-3+i*1.1,10.9,z+2.6,R()-.5,0,R()-.5);col(x,z,9,7,4);}
  {const n=low?220:420,im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),M.rock,n);im.receiveShadow=true;for(let i=0;i<n;i++){let x,z;do{x=-50+R()*100;z=-64+R()*84;}while(Math.hypot(x,z-4)<5.5);const s=.06+Math.pow(R(),3)*.55;o.position.set(x,s*.2,z);o.rotation.set(R()*6,R()*6,R()*6);o.scale.set(s*(1+R()),s*.6,s);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,tc.setScalar(.45+R()*.6));}scene.add(im);}

  for(const[X,Z,s]of[[-36,-20,1],[38,-22,1.25]]){for(let i=0;i<7;i++)for(const d of[-1,1]){const g=new THREE.TorusGeometry(4.2*s*(1-i*.05),.24*s,6,14,2.2);put('bone',g,X+d*.4,.2,Z-i*2.1*s,0,0,d>0?-.35:1.3);}put('bone',CY(.4*s,.5*s,15*s,7),X,4.3*s,Z-6.5*s,Math.PI/2);put('bone',skull(2.5*s,0,0,0,0,0,0,false,0xffffff),X,1.9*s,Z+4.4*s,.12,0,.1);cols.push({minX:X-2*s,maxX:X+2*s,minZ:Z+2*s,maxZ:Z+6.8*s,minY:0,maxY:4.6*s,active:true});}
  for(const[x,z]of[[-9,-34],[14,-48],[-31,-52]]){put('wood',boxUV(.3,7,.3),x,3.5,z);put('wood',boxUV(2.6,.25,.25),x+1.1,6.8,z);col(x,z,.4,.4,7);put('metal',CY(.02,.02,1.2,4),x+2.1,6.1,z);for(let k=0;k<6;k++){const a=k*1.047;put('metal',CY(.025,.025,1.7,4),x+2.1+Math.cos(a)*.42,4.6,z+Math.sin(a)*.42);}for(const y of[3.75,4.6,5.45])put('metal',new THREE.TorusGeometry(.42,.03,4,14),x+2.1,y,z,Math.PI/2);put('bone',skull(.27,0,0,0,0,0,0,false,0xffffff),x+2.1,4.9,z,.3,.4);put('bone',CY(.1,.16,.8,6),x+2.1,4.25,z);}
  for(const x of[-17,-12.6,12.6,17]){const g=new THREE.PlaneGeometry(2,6.4,6,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),q=p.getX(i);p.setZ(i,Math.sin(q*2+y)*.12);if(y<-3.1)p.setY(i,y+fbm(q*.3+.5+x*.01,.3,9,2,3)*2.2);}g.computeVertexNormals();put('cloth',g,x,6.2,FZ+2.05);}
  M.wood=new THREE.MeshLambertMaterial({color:0x3a322b});M.bone=new THREE.MeshStandardMaterial({vertexColors:true,color:0x8d7f68,roughness:.75,map:M.wall.map});M.cloth=new THREE.MeshLambertMaterial({color:0x4a1410,map:M.wall.map,side:THREE.DoubleSide});
  M.peak=new THREE.MeshLambertMaterial({color:0x2f363b,fog:false,flatShading:true,side:THREE.DoubleSide});
  W.statics=[];for(const k in batch){const m=new THREE.Mesh(merge(batch[k]),M[k]);m.castShadow=m.receiveShadow=k!=='peak'&&k!=='teal';m.matrixAutoUpdate=false;scene.add(m);W.statics.push(m);if(k==='peak')W.peaks=m;}
  /* tower searchlights */
  W.lights=[];for(const s of[-1,1]){const g=new THREE.ConeGeometry(4.5,60,20,1,true);g.translate(0,-30,0);g.rotateX(-Math.PI/2+.0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({...M.add,color:0x9fe8a8,opacity:.04,side:THREE.DoubleSide}));m.position.set(s*FX,20,FZ+3);scene.add(m);W.lights.push(m);}
  /* structures you can destroy */
  const struct=(kind,hp,x,z,w,d,h,g)=>{const s={kind,hp,max:hp,alive:true,g,x,z,h,shielded:false,flash:0};s.c=col(x,z,w,d,h,{struct:s});g.position.set(x,0,z);scene.add(g);W.structs.push(s);return s;};
  for(const[x,z]of[[-27,-36],[27,-44]]){const g=new THREE.Group();const b=[P(CY(1.5,2.1,1,8),W0,0,.5,0),P(CY(.5,1.1,6,6),W0,0,3.6,0)];for(let i=0;i<4;i++){const a=i*1.571+.785;b.push(P(RB(.5,3.4,.7,.1),W0,Math.sin(a)*1.3,1.9,Math.cos(a)*1.3,0,a));}
    const bm=new THREE.Mesh(merge(b),M.pale);bm.castShadow=true;g.add(bm);const core=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),M.teal);core.position.y=8;g.add(core);const rings=[1.4,1.9].map(r=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.09,6,28),M.pale);m.position.y=8;g.add(m);return m;});
    const s=struct('pylon',420,x,z,3,3,8.8,g);s.core=core;s.rings=rings;const A=new THREE.Vector3(x,8,z),B=new THREE.Vector3(x<0?-2.5:2.5,8,FZ+1.4),l=A.distanceTo(B),bg=CY(.09,.09,l,6);bg.rotateX(Math.PI/2);const beam=new THREE.Mesh(bg,M.beamT);beam.position.copy(A).lerp(B,.5);beam.lookAt(B);scene.add(beam);s.beam=beam;}
  const gg2=new THREE.Group(),dp=[];for(const s of[-1,1]){dp.push(P(boxUV(3.45,8.8,.7),W0,s*1.75,4.4,0));}const door=new THREE.Group();const dm=new THREE.Mesh(merge(dp),M.metal);door.add(dm);const tr=[];for(const s of[-1,1]){for(const y of[1.2,3.8,6.4])tr.push(P(RB(3.3,.34,.95,.05),W0,s*1.75,y,0));tr.push(P(RB(.3,8.6,.9,.05),W0,s*.22,4.4,0));}const tm=new THREE.Mesh(merge(tr),M.pale);door.add(tm);door.traverse(o=>{o.castShadow=true;});gg2.add(door);
  const gate=struct('gate',700,0,FZ,7,1.6,9,gg2);gate.door=door;gate.shielded=true;W.gate=gate;
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(7.4,9.2,1,1),new THREE.ShaderMaterial({...{transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide},uniforms:{t:{value:0},k:{value:1},hit:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform float t,k,hit;void main(){vec2 p=u*vec2(9.,11.);p.x+=.5*mod(floor(p.y),2.);vec2 f=abs(fract(p)-.5);float e=smoothstep(.36,.5,max(f.x,f.y));float b=.5+.5*sin(u.y*22.-t*4.);float r=smoothstep(.36,.5,abs(u.x-.5))+smoothstep(.42,.5,abs(u.y-.5));gl_FragColor=vec4(vec3(.5,.95,.5)*(e*.5+b*.12+r*.6+.1+hit)*k,1.);}'}));sh.position.set(0,4.6,FZ+1.5);scene.add(sh);W.shield=sh;
  W.barrels=[];for(const[x,z]of[[-8,-18],[9,-24],[-21,-31],[22,-38],[-6,-50],[8,-56],[-24,-56],[31,-50],[-9,-90],[9,-90]]){const g=new THREE.Group();const m=new THREE.Mesh(merge([P(CY(.42,.42,1.2,12),0x4a4f57,0,.6,0),P(CY(.46,.46,.1,12),C.boneD,0,.12,0),P(CY(.46,.46,.1,12),C.boneD,0,1.1,0),P(CY(.1,.1,.2,6),C.ironD,0,1.25,0)]),M.gear);m.castShadow=true;const e=new THREE.Mesh(CY(.435,.435,.34,12),M.ember);e.position.y=.6;g.add(m,e);W.barrels.push(struct('tank',20,x,z,.9,.9,1.3,g));}
  /* lander */
  const pod=new THREE.Group();W.pod=pod;scene.add(pod);const petals=[],N=8,Rr=1.55,A=Rr*Math.cos(Math.PI/N),pw=2*Rr*Math.sin(Math.PI/N);
  pod.add(new THREE.Mesh(merge([P(CY(Rr+.1,Rr+.35,.4,N),C.ironD,0,-.2,0,0,Math.PI/N),P(RB(.8,1.8,.25,.08),C.iron,0,.95,1.05),P(RB(.5,.3,.3,.05),C.blood,0,1.95,1.02),...[2,3,4,5,6].map(k=>{const a=k*2*Math.PI/8;return skull(.1,Math.sin(a)*1.36,.92,Math.cos(a)*1.36,-.15,a+Math.PI);})]),M.gear));
  for(let k=0;k<N;k++){const a=k*2*Math.PI/N,p=new THREE.Group();p.rotation.order='YXZ';p.rotation.y=a;p.position.set(Math.sin(a)*A,0,Math.cos(a)*A);const win=k>=2&&k<=6,g=[P(RB(.12,3.3,.18,.04),C.blood,pw/2,1.65,0,0,Math.PI/N)];
    if(win)g.push(P(RB(pw,.75,.12,.03),C.iron,0,.37,0),P(RB(pw,.5,.12,.03),C.iron,0,3.05,0),P(RB(pw,.08,.18,.02),C.iron,0,.77,0));else g.push(P(RB(pw,3.3,.12,.03),C.iron,0,1.65,0),P(RB(pw*.5,.1,.2,.02),C.boneD,0,1.2,0),P(RB(pw*.5,.1,.2,.02),C.boneD,0,2.1,0));
    p.add(new THREE.Mesh(merge(g),M.gear));const l=new THREE.Mesh(new THREE.BoxGeometry(pw*.5,.04,.03),M.ember);l.position.set(0,win?.6:2.6,-.075);p.add(l);pod.add(p);petals.push(p);}
  const roof=new THREE.Mesh(merge([P(CY(.5,Rr+.1,1.3,N),C.iron,0,.65,0,0,Math.PI/N),P(CY(.25,.5,1.2,8),C.bone,0,1.8,0)]),M.gear);roof.position.y=3.3;pod.add(roof);W.petals=petals;W.roof=roof;
  const cr=new THREE.Mesh(new THREE.CircleGeometry(6,28),new THREE.MeshBasicMaterial({map:radial(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));cr.rotation.x=-Math.PI/2;cr.position.set(0,.03,4);scene.add(cr);W.crater=cr;
  return W;
}
const W0=0xffffff;
export function radial(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.5,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
