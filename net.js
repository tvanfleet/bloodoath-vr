// Two player co-op: the connection, and the other player's body.
// Devices talk straight to each other over WebRTC. PeerJS's public server is used only to introduce them.
import * as THREE from 'three';
import {buildCannon,buildRotary,buildSaw} from './art.js';
import {buildHero} from './hero.js';
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',PRE='bloodoath-drop-assault-';
export const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>AB[b%AB.length]).join('');
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
let lib=null;const load=()=>lib||=new Promise((ok,no)=>{if(window.Peer)return ok(window.Peer);const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>ok(window.Peer);s.onerror=()=>{lib=null;no(new Error('load'));};document.head.append(s);});
/* One link to one other player: an ordered channel for events and a lossy one for positions.
   A host also has up to four viewer seats. Viewers only receive, apart from saying who they are and where their camera floats */
const SEATS=4;
export function makeLink(on){
  const seats=new Map(),L={role:null,open:false,code:'',last:0,seats};let sid=0,beat=0;let peer=null,r=null,u=null,timer=0,gen=0;
  const drop=()=>{clearInterval(timer);timer=0;for(const c of[r,u])try{c?.close();}catch{}r=u=null;const was=L.open;L.open=false;return was;};
  const take=c=>{const g=gen;c.on('data',d=>{if(g!==gen||c!==r&&c!==u)return;L.last=performance.now();if(d==='hb')return;if(d==='full'){L.close();on.state('full');return;}try{on.msg(d);}catch(e){console.warn('co-op message',e);}});
    c.on('close',()=>{if(c===r&&g===gen){const w=drop();if(L.role!=='host')L.close();if(w)on.state('left');}});c.on('error',()=>{if(c===r&&g===gen&&drop())on.state('left');});};
  const up=()=>{L.open=true;L.last=performance.now();clearInterval(timer);let tk=performance.now();timer=setInterval(()=>{L.send('hb');const n=performance.now();/* this page was frozen, not the other one: read the queue first */if(n-tk>4000)L.last=Math.max(L.last,n-12000);tk=n;if(n-L.last>20000){const w=drop();if(L.role!=='host')L.close();if(w)on.state('left');}},1000);on.state('linked');};
  const sit=c=>{const g=gen;let q=seats.get(c.peer);if(!q){if(seats.size>=SEATS){c.on('open',()=>{try{c.send('full');}catch{}setTimeout(()=>c.close(),400);});return;}q={id:++sid,r:null,u:null,last:performance.now(),open:false};seats.set(c.peer,q);}
    const gone=()=>{if(g!==gen||seats.get(c.peer)!==q)return;seats.delete(c.peer);for(const x of[q.r,q.u])try{x?.close();}catch{}on.seat?.('out',q);};if(c.label==='wu'){q.u=c;}else{q.r=c;const ok=()=>{if(!q.open){q.open=true;on.seat?.('in',q);}};c.on('open',ok);if(c.open)ok();c.on('close',gone);c.on('error',gone);}q.gone=gone;
    c.on('data',d=>{if(g!==gen||seats.get(c.peer)!==q)return;q.last=performance.now();if(d==='hb')return;try{on.seat?.('msg',q,d);}catch(e){console.warn('viewer message',e);}});
    clearInterval(beat);let tk=performance.now();beat=setInterval(()=>{const n=performance.now(),late=n-tk>4000;tk=n;for(const x of[...seats.values()]){if(late)x.last=Math.max(x.last,n-20000);L.tellSeat(x,'hb');if(n-x.last>40000)x.gone();}},1000);};
  const fail=(e,g)=>{if(g!==gen)return;const t=e?.type||'';if(t==='unavailable-id'&&L.role==='host'){L.host();return;}if(t==='peer-unavailable'){L.close();on.state('nocode');return;}if(L.open)return;if(t==='disconnected'||t==='webrtc'&&L.role==='host')return;L.close();on.state('neterr');};
  L.host=async()=>{L.close();const g=++gen;L.role='host';L.code=newCode();on.state('opening');try{const P=await load();if(g!==gen)return;peer=new P(PRE+L.code,{debug:0,...window.__PEER});peer.on('open',()=>{if(g===gen)on.state('waiting');});peer.on('error',e=>fail(e,g));
      // keep the introduction line up so a dropped partner can come back with the same code
      peer.on('disconnected',()=>{if(g===gen)setTimeout(()=>{try{if(g===gen&&!peer.destroyed)peer.reconnect();}catch{}},1500);});
      peer.on('connection',c=>{if(g!==gen)return;if(c.label==='w'||c.label==='wu'){sit(c);return;}const own=r&&r.open&&r.peer!==c.peer;if(own){c.on('open',()=>{c.send('full');setTimeout(()=>c.close(),400);});return;}if(c.label==='u'){u=c;take(c);return;}r=c;take(c);c.on('open',up);if(c.open)up();});
    }catch(e){fail(e,g);}};
  // watch a game instead of joining it
  L.watch=code=>L.join(code,'spec');
  L.join=async(code,role='guest')=>{L.close();const g=++gen,W=role==='spec';L.role=role;L.code=cleanCode(code);if(L.code.length!==5){L.role=null;on.state('badcode');return;}on.state('joining');try{const P=await load();if(g!==gen)return;peer=new P(PRE+(W?'w-':'g-')+newCode()+newCode(),{debug:0,...window.__PEER});peer.on('error',e=>fail(e,g));peer.on('open',()=>{if(g!==gen)return;const id=PRE+L.code;r=peer.connect(id,{label:W?'w':'r',reliable:true,serialization:'json'});take(r);r.on('open',up);u=peer.connect(id,{label:W?'wu':'u',reliable:false,serialization:'json'});take(u);setTimeout(()=>{if(g===gen&&!L.open){L.close();on.state('timeout');}},15000);});}catch(e){fail(e,g);}};
  L.send=(m,fast)=>{const c=fast&&u?.open?u:r;if(!c?.open)return;try{if(fast&&c.dataChannel?.bufferedAmount>60000)return;c.send(m);}catch{}};
  const put=(c,m,fast)=>{if(!c?.open)return;try{if(fast&&c.dataChannel?.bufferedAmount>60000)return;c.send(m);}catch{}};
  L.tellSeat=(q,m,fast)=>put(fast&&q.u?.open?q.u:q.r,m,fast);L.cast=(m,fast)=>{for(const q of seats.values())if(q.open)L.tellSeat(q,m,fast);};
  L.close=()=>{gen++;clearInterval(beat);for(const q of seats.values())for(const x of[q.r,q.u])try{x?.close();}catch{}const had=[...seats.values()];seats.clear();for(const q of had)on.seat?.('out',q);drop();try{peer?.destroy();}catch{}peer=null;L.role=null;};
  return L;}
/* The other player. A full body like yours, posed from their head and weapons */
export function makeAvatar(scene,M){
  const sets={},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),cur={h:V(),q:Q(),gp:V(),gq:Q(),sp:V(),sq:Q(),gy:0},cam=new THREE.Object3D(),fw=V(),FLIP=new THREE.Quaternion(0,1,0,0);let on=null,tw=0,spin=0,t=0;cam.matrixAutoUpdate=false;
  const tagC=document.createElement('canvas');tagC.width=256;tagC.height=72;const tagT=new THREE.CanvasTexture(tagC);tagT.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT,transparent:true,depthTest:false,fog:false}));tag.renderOrder=9;tag.visible=false;scene.add(tag);let shown='';
  const get=k=>sets[k]||=(()=>{const iron=k==='iron',B=buildHero(M,iron),g=iron?buildRotary(M):buildCannon(M),s=buildSaw(M);s.userData.fistMode(iron);s.userData.tro.visible=!iron;B.helm.traverse(o=>o.layers.set(0));const all=[B.g,B.helm,g,s];for(const o of all){o.visible=false;scene.add(o);}return{B,g,s,gu:g.userData,su:s.userData,all,iron};})();
  const A={pos:cur.h,hide(){if(on)for(const o of on.all)o.visible=false;tag.visible=false;on=null;},
    step(P,dt,eye){const a=get(P.hero);if(on!==a){A.hide();on=a;tw=0;}t+=dt;const k=tw?1-Math.exp(-dt*18):1;tw=1;const far=cur.h.distanceTo(P.h)>7;const mix=(c,p)=>far?c.copy(p):c.lerp(p,k),rot=(c,p)=>far?c.copy(p):c.slerp(p,k);mix(cur.h,P.h);rot(cur.q,P.q);mix(cur.gp,P.gp);rot(cur.gq,P.gq);mix(cur.sp,P.sp);rot(cur.sq,P.sq);cur.gy+=(P.gy-cur.gy)*k;
      cam.matrixWorld.compose(cur.h,cur.q,cam.scale);fw.set(0,0,-1).applyQuaternion(cur.q);const{B,g,s,gu,su}=a;B.g.visible=B.helm.visible=true;B.step({dt,head:cur.h,fwd:fw,cam,ground:cur.gy,stand:P.stand,moving:true,xr:P.xr,heart:P.heart/100,pulse:0,air:cur.gy>.1?Math.min(1,cur.gy/.9):0,bz:P.bz,t});
      B.helm.position.copy(cur.h);B.helm.quaternion.copy(cur.q).multiply(FLIP);B.helm.scale.setScalar(P.scale*(B.helm.userData.k||1));
      g.visible=true;g.position.copy(cur.gp);g.quaternion.copy(cur.gq);g.scale.setScalar(P.scale);const two=a.iron&&P.two;s.visible=!two;s.position.copy(cur.sp);s.quaternion.copy(cur.sq);s.scale.setScalar(P.scale);const L=P.left?-1:1;gu.hand.scale.x=-L;su.hand.scale.x=L;if(gu.hold){gu.hold.visible=two;gu.hold.scale.x=L;spin+=((P.fire?1:0)-spin)*Math.min(1,dt*4);gu.barrel.rotation.z-=dt*spin*40;}
      g.updateMatrixWorld(true);s.updateMatrixWorld(true);const o=P.left?0:1,i=P.left?1:0;two?B.arm(o,gu.hin,gu.arm2):B.arm(o,su.hand,su.arm);B.arm(i,gu.hand,gu.arm);if(!a.iron)su.run(dt,P.rev?1:0);
      const txt=P.down?'DOWN':String(Math.round(P.hp));if(txt+P.hero+P.name!==shown){shown=txt+P.hero+P.name;const x=tagC.getContext('2d'),c=P.down?'#ff5a3c':'#7ff0dc';x.clearRect(0,0,256,72);x.textAlign='center';x.textBaseline='middle';x.font='700 34px Rajdhani,Arial,sans-serif';x.lineWidth=7;x.strokeStyle='rgba(0,0,0,.75)';const n=(P.name||'Partner')+(P.down?' DOWN':'');x.strokeText(n,128,22,248);x.fillStyle=c;x.fillText(n,128,22,248);if(!P.down){x.fillStyle='rgba(0,0,0,.7)';x.fillRect(46,46,164,14);x.fillStyle=P.hp<30?'#ff5a3c':c;x.fillRect(48,48,1.6*Math.max(0,Math.min(100,P.hp)),10);}tagT.needsUpdate=true;}
      const d=eye.distanceTo(cur.h),z=Math.max(.75,d*.085);tag.visible=d>1.2&&!P.noTag;tag.position.set(cur.h.x,cur.h.y+.55+z*.14,cur.h.z);tag.scale.set(z,z*.281,1);},
    muzzle(v){return on?on.gu.muzzle.getWorldPosition(v):v.copy(cur.h);}};
  return A;}
