// 音はぜんぶ Web Audio で合成
let C=null,out,crowdG,noise,clapB,on=true;
const buf=(s,f)=>{const b=C.createBuffer(1,C.sampleRate*s|0,C.sampleRate),d=b.getChannelData(0);f(d,C.sampleRate);return b};
export function unlock(){if(C){C.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();C.resume();
  out=C.createGain();out.gain.value=on?1:0;const k=C.createDynamicsCompressor();out.connect(k);k.connect(C.destination);
  noise=buf(2,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
  clapB=buf(2.6,(d,r)=>{for(let n=0;n<230;n++){const p=(Math.random()**1.25*2.2*r)|0,a=(.25+Math.random()*.5)*(1-p/d.length),q=.0025+Math.random()*.004,f=900+Math.random()*1500;for(let i=0;i<r*.03;i++)if(p+i<d.length)d[p+i]+=(Math.random()*2-1)*a*Math.exp(-i/r/q)*(.6+.4*Math.sin(i/r*f*6.28))}});
  crowdG=C.createGain();crowdG.gain.value=.0;crowdG.connect(out);for(const[f,q,g]of[[420,.7,.5],[950,.9,.22]]){const s=C.createBufferSource(),b=C.createBiquadFilter(),a=C.createGain();s.buffer=noise;s.loop=true;s.playbackRate.value=.6;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.value=g;s.connect(b);b.connect(a);a.connect(crowdG);s.start()}}
export const setOn=v=>{on=v;if(out)out.gain.setTargetAtTime(v?1:0,C.currentTime,.02)},isOn=()=>on,suspend=v=>{if(C)v?C.suspend():C.resume()};
export const hype=h=>{if(C)crowdG.gain.setTargetAtTime(.035+h*.17,C.currentTime,.3)};
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(f,d,p,ty='sine',f2=f,dl=0,a=.001){const t=C.currentTime+dl,o=C.createOscillator(),g=C.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,a,p,d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)}
function ns(d,p,f,q=1,a=.001,dl=0,f2=0){const t=C.currentTime+dl,s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=noise;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+a+d);b.Q.value=q;env(g,t,a,p,d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+a+d+.05)}
// 「わー！」：のこぎり波をたくさん重ね、口の形（フォルマント）で声らしくする
function voices(n,f0,f1,d,p,F){const t=C.currentTime,m=C.createGain();env(m,t,.12,p,d);m.connect(out);const fs=F.map(([f,q,g])=>{const b=C.createBiquadFilter(),a=C.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.value=g;b.connect(a);a.connect(m);return b});
  for(let i=0;i<n;i++){const o=C.createOscillator(),g=C.createGain(),k=2**((Math.random()-.5)*1.1),s=t+Math.random()*.12;o.type='sawtooth';o.frequency.setValueAtTime(f0*k*.85,s);o.frequency.linearRampToValueAtTime(f1*k,s+d*.3);o.frequency.linearRampToValueAtTime(f0*k*.9,s+d);g.gain.value=1/n;o.connect(g);for(const b of fs)g.connect(b);o.start(s);o.stop(t+d+.3)}}
export const se={
  hit(p,me,n){if(!C)return;const k=1+Math.min(n,30)*.006,v=(me?.55:.32)+p*.4;tone(860*k*(me?1:.93),.05,v,'sine',640*k);tone(1720*k,.026,v*.5,'triangle',1500*k);ns(.018,v*.7,2600,1.2);if(p>.55){tone(190,.16,.75*p,'triangle',60);ns(.17,.5*p,1300,.6,.001,0,420);ns(.3,.16,5200,.8)}},
  table(v){if(!C)return;tone(1380,.035,.3*v,'sine',1180);tone(2750,.018,.13*v,'triangle',2500);ns(.012,.2*v,3400,1.5)},
  floor(v){if(!C)return;tone(620,.05,.12*Math.min(1,v),'sine',480)},
  net(){if(!C)return;ns(.12,.3,650,.8);tone(140,.1,.2,'sine',80)},
  whoosh(p){if(!C)return;ns(.09,.05+p*.13,700,1.2,.03,0,2200)},
  clap(p=1){if(!C)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=clapB;s.playbackRate.value=.95+Math.random()*.1;g.gain.value=.3*p;s.connect(g);g.connect(out);s.start()},
  tap(p){if(!C)return;for(let i=0;i<5;i++)ns(.03,.06*p,1300+Math.random()*700,.9,.001,Math.random()*.03)},
  cheer(p=1){if(!C)return;voices(16,330,470,1.5,.5*p,[[780,4,1],[1250,6,.6],[2700,6,.2]]);ns(1.5,.1*p,1500,.5,.2);se.clap(p)},
  ooh(p=1){if(!C)return;voices(12,210,290,.8,.42*p,[[430,5,1],[820,7,.5]])},
  aww(){if(!C)return;voices(12,300,215,.9,.32,[[450,5,1],[850,7,.4]])},
  chime(n){if(!C)return;[0,4,7,12].forEach((s,i)=>tone(523*2**((s+Math.min(12,n/5))/12),.28,.13,'triangle',523*2**((s+Math.min(12,n/5))/12),i*.06,.004))},
  win(){if(!C)return;[0,4,7,12,7,12,16].forEach((s,i)=>{const f=523*2**(s/12);tone(f,.3,.2,'triangle',f,i*.12,.005)});se.cheer(1.2)},
  lose(){if(!C)return;[7,4,0].forEach((s,i)=>{const f=392*2**(s/12);tone(f,.35,.15,'triangle',f,i*.18,.005)});se.clap(.6)},
  ui(){if(!C)return;tone(700,.07,.15,'triangle',980)}};
