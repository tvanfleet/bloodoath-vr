// All sound is synthesized. Includes an original percussion score that follows the fight.
let A=null,out,mus,nb,saw,wind,L={x:0,z:0,rx:1,rz:0};
export const listener=L;
export function start(){if(A){A.resume();return;}try{A=new(window.AudioContext||window.webkitAudioContext)();}catch{return;}
  const cp=A.createDynamicsCompressor();cp.connect(A.destination);out=A.createGain();out.gain.value=.6;out.connect(cp);mus=A.createGain();mus.gain.value=.3;mus.connect(cp);
  nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type=o2.type='sawtooth';o.frequency.value=55;o2.frequency.value=83;f.type='bandpass';f.frequency.value=500;f.Q.value=.8;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(out);o.start();o2.start();saw={o,o2,f,g};
  const n=A.createBufferSource(),nf=A.createBiquadFilter(),ng=A.createGain();n.buffer=nb;n.loop=true;nf.type='lowpass';nf.frequency.value=350;ng.gain.value=.05;n.connect(nf);nf.connect(ng);ng.connect(out);n.start();wind={g:ng,f:nf};}
export function pause(p){if(A)p?A.suspend():A.resume();}
function dest(p,bus){if(!p)return bus||out;const dx=p.x-L.x,dz=p.z-L.z,d=Math.hypot(dx,dz)||1,g=A.createGain(),s=A.createStereoPanner();g.gain.value=1/(1+d/14);s.pan.value=Math.max(-.85,Math.min(.85,(dx*L.rx+dz*L.rz)/d*Math.min(1,d/4)));g.connect(s);s.connect(out);return g;}
function N(dur,f0,f1,v,type='lowpass',p,at=0,bus){if(!A)return;const t=A.currentTime+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(dest(p,bus));s.start(t,Math.random());s.stop(t+dur);}
function T(f0,f1,dur,v,type='sine',p,at=0,bus){if(!A)return;const t=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(dest(p,bus));o.start(t);o.stop(t+dur);}
export const fx={
  shot(){N(.12,6000,900,.9);N(.45,1200,120,.7);T(190,38,.22,1);},boom(p,v=1){N(1.5,900,60,1.3*v,'lowpass',p);T(95,24,.9,1.2*v,'sine',p);},
  clang(p){T(1250,900,.18,.16,'square',p);T(1870,1500,.12,.1,'square',p);N(.09,6000,3000,.35,'highpass',p);},rip(p){N(.3,3500,700,.9,'bandpass',p);T(420,120,.25,.35,'sawtooth',p);},
  kill(p){N(.6,2600,180,.9,'lowpass',p);T(300,60,.35,.5,'triangle',p);T(1400,200,.3,.12,'square',p);},swing(){N(.28,500,2200,.45,'bandpass');},charge(p){T(300,1300,.4,.12,'sawtooth',p);},foe(p){T(1500,260,.16,.35,'square',p);N(.1,4000,900,.3,'bandpass',p);},
  hurt(){T(130,48,.3,.9);N(.25,900,200,.7);},beat(){T(72,38,.15,1.1);T(66,34,.15,.8,'sine',null,.19);},reload(){N(.05,3000,2000,.5,'highpass');T(240,210,.06,.3,'square',null,.05);N(.06,2500,1500,.5,'highpass',null,.5);T(420,380,.07,.35,'square',null,.55);},
  parry(p){T(2200,3300,.25,.3,'triangle',p);N(.12,8000,4000,.5,'highpass',p);},dash(){N(.35,300,2600,.6,'bandpass');},pick(){T(420,840,.16,.3,'triangle');T(630,1260,.2,.2,'triangle',null,.07);},ready(){T(110,220,.5,.4,'sawtooth');T(165,330,.5,.3,'sawtooth',null,.05);},
  horn(p){for(const f of[55,82.5,110.5])T(f,f*.93,2.6,.4,'sawtooth',p);},roar(){T(170,70,.9,.7,'sawtooth');T(92,48,1,.8,'sawtooth');N(.9,1400,300,.6,'bandpass');},whistle(p){T(2100,2250,.16,.16,'sine',p);T(2150,2600,.3,.16,'sine',p,.18);},
  bark(p){T(430,190,.11,.55,'sawtooth',p);N(.1,1800,700,.5,'bandpass',p);T(390,170,.11,.45,'sawtooth',p,.17);},howl(p){T(330,640,.5,.35,'sawtooth',p);T(640,520,.9,.35,'sawtooth',p,.5);T(655,530,.9,.2,'triangle',p,.5);},yelp(p){T(980,520,.17,.4,'sawtooth',p);},bite(p){N(.12,2500,500,.9,'bandpass',p);T(240,90,.16,.6,'sawtooth',p);},cannon(p){N(.9,2600,90,1.3,'lowpass',p);T(120,28,.7,1.3,'sine',p);N(.08,8000,3000,.7,'highpass',p);},draw(p){N(.35,3000,9000,.3,'bandpass',p);T(2400,3300,.3,.12,'triangle',p);},
  empty(){N(.04,4000,3000,.4,'highpass');},leap(p){T(700,1600,.2,.2,'sawtooth',p);}};
export function sawSet(on,rev,bite){if(!A)return;const t=A.currentTime;saw.g.gain.setTargetAtTime(on?(rev?.3:.035):0,t,.05);saw.o.frequency.setTargetAtTime(rev?(bite?70:94):46,t,.07);saw.o2.frequency.setTargetAtTime(rev?(bite?106:142):69,t,.07);saw.f.frequency.setTargetAtTime(rev?1150:380,t,.08);}
export function windSet(v,f=350){if(A){wind.g.gain.setTargetAtTime(v,A.currentTime,.3);wind.f.frequency.setTargetAtTime(f,A.currentTime,.3);}}
let step=0,next=0;const KICK='x..x..x.x..x.xx.',MET='....x.......x..x',BASS=[36,0,0,36,0,0,39,0,36,0,0,34,0,34,35,0];
export function music(level){if(!A||A.state!=='running')return;const s=60/138/4;if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.15){const at=next-A.currentTime,i=step%16;
  if(level>0&&KICK[i]==='x'){T(120,36,.16,.9,'sine',null,at,mus);}if(level>1&&MET[i]==='x'){N(.14,5000,1800,.55,'bandpass',null,at,mus);T(610,540,.1,.12,'square',null,at,mus);}
  if(level>0&&BASS[i]){const f=440*2**((BASS[i]-69+(step%128>95?3:0))/12);T(f,f*.98,.17,.42,'sawtooth',null,at,mus);if(level>2)T(f*3,f*2.96,.12,.14,'square',null,at,mus);}if(level>2&&i%2)N(.03,9000,7000,.18,'highpass',null,at,mus);
  if(i===0&&step%64===0){for(const f of[73.4,110,130.8])T(f,f,s*50,.1,'triangle',null,at,mus);}step++;next+=s;}}
