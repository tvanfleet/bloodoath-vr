// Sound effects are finished recordings (sounds.js, see CREDITS.md) placed by distance and direction. The score is synthesized.
let A=null,out,mus,nb,axe,tank,wind,musOn=true,live=0,L={x:0,z:0,rx:1,rz:0};const B={},last={},bank=import('./sounds.js').then(m=>m.default);
export const listener=L,ready=()=>Object.keys(B).length,ctx=()=>A;
export function start(){if(A){A.resume();return;}try{A=new(window.AudioContext||window.webkitAudioContext)();}catch{return;}
  const cp=A.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.18;cp.connect(A.destination);out=A.createGain();out.gain.value=.95;out.connect(cp);mus=A.createGain();mus.gain.value=musOn?.3:0;mus.connect(cp);
  nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;load();}
// decode, and note where the sound really starts: mp3 decoders differ in the silence they leave in front
async function load(){const S=await bank;await Promise.all(Object.entries(S).map(async([k,[len,b]])=>{try{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const buf=await A.decodeAudioData(u.buffer),d=buf.getChannelData(0);let i=0;const lp=k[0]==='L';if(!lp)while(i<d.length&&Math.abs(d[i])<.006)i++;B[k]={buf,at:lp?Math.max(0,buf.duration-len)/2:i/buf.sampleRate,len};}catch{}}));
  axe=loop('L_axe',0);tank=loop('L_tank',0,true);wind=loop('L_wind',.12);}
function loop(k,v,pan){const b=B[k];if(!b)return null;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b.buf;s.loop=true;s.loopStart=b.at;s.loopEnd=Math.min(b.buf.duration,b.at+b.len-.002);f.type='lowpass';f.frequency.value=900;g.gain.value=v;s.connect(f);f.connect(g);let p=null;if(pan){p=A.createStereoPanner();g.connect(p);p.connect(out);}else g.connect(out);s.start(0,b.at);return{s,f,g,p};}
export function pause(p){if(A)p?A.suspend():A.resume();}
export function setMusic(on){musOn=on;if(mus)mus.gain.setTargetAtTime(on?.3:0,A.currentTime,.05);}
// where a sound is: louder and brighter when near, duller far away or behind you
function where(p){const dx=p.x-L.x,dz=p.z-L.z,d=Math.hypot(dx,dz)||1,n=Math.min(1,d/3);return{d,g:1/(1+Math.pow(d/11,1.25)),pan:Math.max(-.9,Math.min(.9,(dx*L.rx+dz*L.rz)/d*n)),back:Math.max(0,-(dx*L.rz-dz*L.rx)/d)*n};}
function play(k,v=1,p,rate=1,at=0,gap=.03){if(!A||A.state!=='running')return;const q=B[k];if(!q)return;const t=A.currentTime+at;if(!at){if(t-(last[k]??-9)<gap)return;last[k]=t;}let w=null;if(p){w=where(p);if(w.g*v<.03)return;if(live>26&&w.g*v<.3)return;}
  const s=A.createBufferSource(),g=A.createGain();s.buffer=q.buf;s.playbackRate.value=rate*(.95+Math.random()*.1);g.gain.value=v*(w?w.g:1);let o=s;if(w){const f=A.createBiquadFilter(),n=A.createStereoPanner();f.type='lowpass';f.frequency.value=Math.max(700,15000/(1+w.d/9)*(1-w.back*.55));n.pan.value=w.pan;s.connect(f);f.connect(n);o=n;}o.connect(g);g.connect(out);live++;s.onended=()=>{live--;g.disconnect();};s.start(t,q.at);}
const rr={},pick=(k,n)=>{let i=Math.random()*n|0;if(i===rr[k])i=(i+1)%n;rr[k]=i;return k+i;};
function N(dur,f0,f1,v,type='lowpass',p,at=0,bus){if(!A||A.state!=='running')return;const t=A.currentTime+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(bus||out);s.start(t,Math.random());s.stop(t+dur);}
function T(f0,f1,dur,v,type='sine',p,at=0,bus){if(!A||A.state!=='running')return;const t=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(bus||out);o.start(t);o.stop(t+dur);}
export const fx={
  shot(){play(pick('shot',3),.95);},rotary(){play(pick('mg',2),.75,null,.8,0,.04);play(pick('rifle',4),.3,null,.62,0,.1);},foe(p){play(pick('rifle',4),.75,p);},mg(p){play(pick('mg',2),.8,p,1,0,.05);},
  boom(p,v=1){play(pick('boom',3),Math.min(1.25,.35+.75*v),p,1.22-.2*Math.min(1.3,v));},cannon(p){play('cannon',1.5,p);},load(p){play('load',1.3,p);},lock(p){play('lock',1.5,p);play('lock',.35,null,1.3);},incoming(p){play('incoming',.8,p);},
  clang(p){play(pick('clang',3),.6,p,1,0,.05);},parry(p){play(pick('parry',2),.9,p);},rip(p){play(pick('rip',3),.95,p);},kill(p){play(pick('kill',3),.9,p);},swing(){play(pick('swing',3),.6);},
  charge(p){play('cock',.6,p);},pin(p){play('cock',.8,p,1.5);},hurt(){play(pick('hurt',2),.85);},beat(){play('beat',1);},reload(){play('reload',.7);},empty(){play('empty',.55);},dash(){play('dash',.7);},
  pick(){play('pick',.6);},ready(){play('ready',.7);},horn(p){play('horn',1.2,p);},roar(){play('roar',1.1);},whistle(p){play('whistle',.9,p);},draw(p){play('draw',1.2,p);},leap(p){play('leap',.6,p);},
  bark(p){play(pick('bark',5),.9,p);if(Math.random()<.5)play(pick('bark',5),.8,p,1,.2+Math.random()*.1);},howl(p){play(pick('howl',2),.9,p,1,0,1.5);},yelp(p){play('yelp',.9,p);},bite(p){play('bite',1,p);play('growl',.6,p);},
  hiss(p){const w=where(p),v=Math.min(.5,w.g*.8);if(v<.02)return;N(2.6,5200,1900,v,'bandpass',p);N(2.2,9000,4200,v*.5,'highpass',p);N(.35,700,180,v*1.2,'lowpass',p);play(pick('clang',3),.35*w.g,p,.7);},
  step(snow,run){play(pick(snow?'snow':'stone',4),run?.34:.24);}};
// the axe motor, the wind, and the tank's engine
export function sawSet(on,rev,bite){if(!axe)return;const t=A.currentTime;axe.g.gain.setTargetAtTime(on?(rev?.42:.05):0,t,.06);axe.s.playbackRate.setTargetAtTime(rev?(bite?.95:1.3):.55,t,.09);axe.f.frequency.setTargetAtTime(rev?(bite?3000:5200):600,t,.08);}
export function rotSet(k){if(!axe)return;const t=A.currentTime;axe.g.gain.setTargetAtTime(k*.3,t,.05);axe.s.playbackRate.setTargetAtTime(.5+k*1.25,t,.05);axe.f.frequency.setTargetAtTime(700+k*3800,t,.05);}
export function windSet(v,f=350){if(wind){wind.g.gain.setTargetAtTime(Math.min(.7,v*2),A.currentTime,.3);wind.f.frequency.setTargetAtTime(f*2.2,A.currentTime,.3);}}
export function tankSet(T){if(!tank)return;const t=A.currentTime;if(!T||T.dead){tank.g.gain.setTargetAtTime(0,t,.25);return;}const w=where(T),r=Math.min(1,Math.abs(T.v)/8);tank.g.gain.setTargetAtTime((.5+r*.5)*w.g,t,.1);tank.s.playbackRate.setTargetAtTime(.8+r*.75,t,.25);tank.f.frequency.setTargetAtTime(Math.max(500,5000/(1+w.d/9)*(1-w.back*.5)),t,.15);tank.p.pan.setTargetAtTime(w.pan,t,.08);}
let step=0,next=0;const KICK='x..x..x.x..x.xx.',MET='....x.......x..x',BASS=[36,0,0,36,0,0,39,0,36,0,0,34,0,34,35,0];
export function music(level){if(!A||!musOn||A.state!=='running')return;const s=60/138/4;if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.15){const at=next-A.currentTime,i=step%16;
  if(level>0&&KICK[i]==='x'){T(120,36,.16,.9,'sine',null,at,mus);}if(level>1&&MET[i]==='x'){N(.14,5000,1800,.55,'bandpass',null,at,mus);T(610,540,.1,.12,'square',null,at,mus);}
  if(level>0&&BASS[i]){const f=440*2**((BASS[i]-69+(step%128>95?3:0))/12);T(f,f*.98,.17,.42,'sawtooth',null,at,mus);if(level>2)T(f*3,f*2.96,.12,.14,'square',null,at,mus);}if(level>2&&i%2)N(.03,9000,7000,.18,'highpass',null,at,mus);
  if(i===0&&step%64===0){for(const f of[73.4,110,130.8])T(f,f,s*50,.1,'triangle',null,at,mus);}step++;next+=s;}}
