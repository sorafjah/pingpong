import * as T from 'three';
import {CFG,VERSION} from './cfg.js?v=2026-12-24b';import {Sim,STEP} from './sim.js?v=2026-12-24b';import {makeStage,makeRacket,makeArm,orient} from './stage.js?v=2026-12-24b';
import {makeFx,kindOf,COL} from './fx.js?v=2026-12-24b';import {makeChar,poseChar,NAMES} from './chars.js?v=2026-12-24b';import {makeInput} from './input.js?v=2026-12-24b';
import {se,unlock,setOn,isOn,suspend,hype} from './audio.js?v=2026-12-24b';
const $=q=>document.querySelector(q),cv=$('#c'),St=makeStage(cv),{S,cam,R}=St,fx=makeFx(S,St.glow),sim=new Sim(),demo={on:true,id:1e6,shot:0};
const mine=makeRacket(0xe5372f,0x24242c),his=makeRacket(0x24242c,0xe5372f);const arm=makeArm();S.add(mine,his,arm); // 自分からは赤い面が見える
for(const q of his.mats.slice(1,3))q.emissive.copy(q.color).multiplyScalar(.45); // 逆光でも面が見えるように
const chars=[0,1,2].map(i=>{const c=makeChar(i);c.group.visible=false;S.add(c.group);return c});let ch=chars[0];const pickChar=i=>{chars.forEach((c,k)=>c.group.visible=k===i);ch=chars[i]};
let ui='title',level=0,mode='match',frames=0,manual=false,T0=0,energy=0,mood=0,moodT=0,oSide=-1,shotN=0;
const active=()=>ui==='play'&&!manual;
// 画面の点 → 打つ面（z=hitZ）の位置
const ray=new T.Vector3();const toWorld=(x,y)=>{ray.set(x/innerWidth*2-1,1-y/(cv.clientHeight||innerHeight)*2,.5).unproject(cam).sub(cam.position);const k=(CFG.hitZ-cam.position.z)/ray.z;return{x:cam.position.x+ray.x*k,y:cam.position.y+ray.y*k}};
const inp=makeInput(cv,{toWorld,sim:()=>sim,active});
// ---- 画面の文字 ----
const pop=(t,c='',big)=>{const e=$('#pop');e.textContent=t;e.className='';void e.offsetWidth;e.className='pp '+c+(big?' big':'')},lab=(t,c)=>{const e=$('#lab');e.textContent=t;e.className='';void e.offsetWidth;e.className='pp '+c};
function hud(){$('#s0').textContent=sim.score[0];$('#s1').textContent=sim.score[1];$('#hud').dataset.mode=sim.mode;$('#v0').className=sim.phase!=='over'&&sim.srv===0?'on':'';$('#v1').className=sim.phase!=='over'&&sim.srv===1?'on':'';$('#best').textContent=sim.best}
function rally(n){const e=$('#ral');$('#rn').textContent=n;e.classList.toggle('show',n>=(sim.mode==='practice'?0:4));e.classList.toggle('hot',n>=10);if(n>1){e.classList.remove('b');void e.offsetWidth;e.classList.add('b')}}
const KN={curve:'カーブ！',top:'トップスピン！',back:'したかいてん'};
const WHY={far:'とどかなかった…',late:'おしい！ もうすこし はやく',early:'おしい！ はやすぎたよ'};
function onEv(e){const quiet=demo.on;
  if(e.k==='hit'){fx.hit(e);const n=sim.rally,k=kindOf(e);if(e.by===0)strike(e);else ostrike(e);if(quiet)return;se.hit(e.pow,e.by===0,n);se.whoosh(e.pow);
    if(e.by===0){if(e.pow>.72&&!e.serve){St.flash.position.set(e.x,e.y+.25,e.z-.1);St.flash.intensity=.5+e.pow;lab(k==='flat'?'つよい！':'つよい '+KN[k],k)}else if(KN[k]&&!e.soft)lab(KN[k],k)}else if(k==='curve')lab('あいての カーブ！','curve o');
    if(n>=8&&n%2===0)se.tap(Math.min(1.6,.5+n*.03))}
  else if(e.k==='bounce'){fx.bounce(e);if(!quiet)se.table(1)}
  else if(quiet){if(e.k==='point')mood=0;return}
  else if(e.k==='rally'){rally(e.n);energy=Math.min(1,Math.max(energy,e.n/32));if(e.n%10===0){pop(e.n+' ラリー！','y');se.chime(e.n);se.cheer(.55+Math.min(.7,e.n/50));energy=Math.min(1,energy+.4)}}
  else if(e.k==='floor')se.floor(e.v);else if(e.k==='net')se.net();
  else if(e.k==='passed'){se.ooh(.8);energy=Math.min(1,energy+.3)}
  else if(e.k==='point'){hud();moodT=0;mood=e.w?1:-1;const pr=sim.mode==='practice';$('#s'+e.w).classList.remove('bump');void $('#s'+e.w).offsetWidth;$('#s'+e.w).classList.add('bump');
    if(e.w===0){const c=Math.abs(e.curve)>.3&&e.why==='pass';pop(c?'カーブで ぬいた！':e.why==='pass'?(e.pow>.72?'スマッシュ！':'ナイス！'):e.why==='net'?'あいてが ネット！':'あいてが アウト！','y',e.why==='pass');se.cheer(.6+Math.min(.8,e.rally/18)+(e.why==='pass'?.2:0));energy=1}
    else{pop(pr&&e.rally>1?e.rally+' かい つづいた！':WHY[e.why]||'あいての てん',pr&&e.rally>9?'y':'r');if(e.rally>9)se.clap(.9);else se.aww();if(pr)mood=0}}
  else if(e.k==='ready'){hud();rally(0);mood=0;fx.clear();$('#tip').hidden=e.srv!==0;if(e.srv===0)$('#tipT').textContent=sim.score[0]+sim.score[1]>=2||shotN>3?'サーブ！ はらって うとう':'ボールを はらって サーブ！';shotN++}
  else if(e.k==='over'){ui='end';$('#tip').hidden=true;const w=e.w===0;$('#eT').textContent=w?'かち！':'まけちゃった…';$('#eT').className=w?'win':'';$('#eS').textContent=sim.score[0]+' − '+sim.score[1];$('#eR').textContent=sim.maxRally;$('#eM').textContent=w?(level<2?'つぎは「'+CFG.levels[level+1].name+'」に ちょうせん！':'さいきょうの とらに かった！'):'カーブで ぬくと かちやすいよ';mood=w?-1:1;moodT=0;w?se.win():se.lose();setTimeout(()=>{if(ui==='end')$('#end').hidden=false},manual?0:900)}
  if(e.k==='hit'||e.k==='point')$('#tip').hidden=true}
// ---- 自分のラケット ----
const rk={t:9,x:0,y:0,z:0,dx:0,dy:1,p:0,side:1,want:1},V=new T.Vector3(),TIP=new T.Vector3(),FACE=new T.Vector3(),HAND=new T.Vector3(),FROM=new T.Vector3();
function strike(e){const s=sim.lastSw||{dx:0,dy:1};const l=Math.hypot(s.dx,s.dy)||1;Object.assign(rk,{t:0,x:e.x,y:e.y,z:e.z+.03,dx:e.soft?0:s.dx/l,dy:e.soft?.1:s.dy/l,p:e.pow})}
const meHit0=sim.shotFrom.bind(sim);sim.shotFrom=(s,b,v)=>{sim.lastSw=s;return meHit0(s,b,v)};
function racket(dt){const m=sim.me,P=sim.plan;let x=m.x,y=m.y,z=CFG.hitZ+.02;
  if(sim.phase==='rally'&&sim.ball.by===1&&P&&P.hit&&!sim.ball.fault&&!sim.passed){const l=P.hit.t-sim.t,d=P.hit.x-x;if(l<.4&&Math.abs(d)<sim.L.reach){const k=(1-Math.max(0,l)/.4)*(m.swing?.95:.45);x+=d*k;y+=(P.hit.y-y)*k}} // 近ければ すこし吸いつく
  if(sim.phase==='serve'&&sim.srv===0){x=sim.ball.x+(m.x-sim.ball.x)*.5;y=Math.min(y,.1);z=CFG.hitZ-.04}
  rk.t+=dt;
  // 持ち手は体のほうへ。体より右ならフォア（先が右）、左ならバック（先が左）
  if(x>.06)rk.want=1;else if(x<-.06)rk.want=-1;rk.side+=(rk.want-rk.side)*Math.min(1,dt*14);
  TIP.set(.85*rk.side,.34+y*.2,-.42-.3*(1-Math.abs(rk.side)));FACE.set(-.14*rk.side,.34,1);
  if(rk.t<.42){const a=Math.min(1,rk.t/.1),e=1-(1-a)**2,b=T.MathUtils.smoothstep(rk.t,.14,.42),r=.1+rk.p*.14;const X=rk.x+rk.dx*r*e,Y=rk.y+rk.dy*r*e,Z=rk.z-.1*e;x=X+(x-X)*b;y=Y+(y-Y)*b;z=Z+(z-Z)*b;const q=e*(1-b); // 打つ向きへ手首を返す。上に払うと面をかぶせ、下は上に向ける
    TIP.x+=rk.dx*.45*q;TIP.y+=rk.dy*.6*q;FACE.y+=(-rk.dy*.55)*q;FACE.x+=rk.dx*.5*q}
  orient(mine,TIP,FACE);TIP.normalize();mine.position.set(x,y,z);
  HAND.set(0,-.19,0).applyQuaternion(mine.quaternion).add(mine.position);FROM.set(x*.7+.62,y*.5-.62,2.35);arm.set(HAND,TIP,FROM);
  const see=sim.phase==='rally'&&sim.ball.by===1&&sim.ball.z<CFG.hitZ&&rk.t>.42;for(const q of mine.mats){q.transparent=true;q.opacity+=((see?.62:1)-q.opacity)*Math.min(1,dt*12);q.depthWrite=true}
  mine.visible=arm.visible=ui!=='title'&&sim.phase!=='over'||demo.on}
// ---- 相手 ----
const ok={t:9,x:0,y:0,z:0,s:1,x0:0,y0:.12,z0:-1.6},H=new T.Vector3();
function ostrike(e){Object.assign(ok,{t:0,x:e.x,y:e.y,z:e.z-.03,s:e.curve?Math.sign(e.curve):0})}
function opponent(dt,t){const o=sim.op,b=sim.ball,P=sim.plan;let x=o.x,y=.14,z=-1.62;const coming=sim.phase==='rally'&&b.by===0&&P&&P.hit&&!sim.passed;
  if(coming&&b.bounces>=(b.serve?2:1)){const l=P.hit.t-sim.t,k=T.MathUtils.clamp(1-l/.22,0,1);if(Math.abs(P.hit.x-x)<sim.L.ai.reach+.05){x+=(P.hit.x-x)*k;y+=(P.hit.y-y)*k;z=-1.62-.1*(1-k)}}
  if(sim.phase==='serve'&&sim.srv===1){x=b.x;y=.16;z=-1.6}ok.t+=dt;const q=1-Math.exp(-dt*22);ok.x0+=(x-ok.x0)*q;ok.y0+=(y-ok.y0)*q;ok.z0+=(z-ok.z0)*q;x=ok.x0;y=ok.y0;z=ok.z0;let sw=0,lift=0;
  if(ok.t<.36){const e=Math.min(1,ok.t/.08),bk=T.MathUtils.smoothstep(ok.t,.12,.36),X=ok.x+ok.s*.12*e,Y=ok.y+.1*e,Z=ok.z+.12*e;x=X+(x-X)*bk;y=Y+(y-Y)*bk;z=Z+(z-Z)*bk;lift=e*(1-bk);sw=ok.s*e*(1-bk)}
  if(mood&&sim.phase!=='rally'){y=mood>0?.75+Math.sin(moodT*9)*.1:-.1;z=-1.75}
  if(oSide<0&&o.x<-.62)oSide=1;else if(oSide>0&&o.x>.62)oSide=-1; // 体は ラケットの横。はしでは反対がわに立つ
  opponent.bx=(opponent.bx??.3)+((o.x-oSide*.3)-(opponent.bx??.3))*(1-Math.exp(-dt*9));
  TIP.set(-oSide*.7+sw*.4,.62+lift*.3,.25);FACE.set(oSide*.18+sw*.4,.25-lift*.45,-1);orient(his,TIP,FACE);his.position.set(x,y,z);H.set(0,-.17,0).applyQuaternion(his.quaternion).add(his.position);
  poseChar(ch,t,opponent.bx,o.vx,H,oSide,mood,moodT)}
// ---- 見本（タイトルのうしろ） ----
function demoStep(){const b=sim.ball;if(sim.phase==='serve'&&sim.srv===0&&sim.wait>.7&&!sim.me.swing)sim.setSwing(++demo.id,Math.random()-.5,1,.3,true);
  if(sim.phase==='rally'&&b.by===1&&sim.plan.hit){const h=sim.plan.hit;sim.setRacket(sim.me.sx+(h.x-sim.me.sx)*.04,sim.me.sy+(h.y-.05-sim.me.sy)*.04);if(demo.shot!==sim.shotT&&sim.t>h.t-.1){demo.shot=sim.shotT;const c=Math.random();sim.setSwing(++demo.id,c<.3?-1:c<.6?1:(Math.random()-.5)*.6,1,.25+Math.random()*.35,true)}}}
function startDemo(){demo.on=true;pickChar(level);sim.reset('practice',0);sim.ev.length=0;fx.clear();mood=0}
// ---- 進める ----
function advance(dt){sim.L&&(T0+=dt);let n=Math.round(dt*CFG.pace/STEP*1e6)/1e6;acc+=n;while(acc>=.999){acc-=1;if(demo.on)demoStep();sim.tick(1);if(sim.ev.length){const q=sim.ev;sim.ev=[];for(const e of q)onEv(e)}}moodT+=dt;energy=Math.max(ui==='play'?Math.min(.8,sim.rally/30):.1,energy-dt*.32)}
let acc=0;
function view(dt){racket(dt);opponent(dt,T0);fx.update(sim,T0,dt,cam);St.crowd(T0,energy);St.flash.intensity*=Math.exp(-dt*11);const g=$('#hand');if(!$('#tip').hidden){V.set(sim.ball.x,.2,CFG.hitZ).project(cam);g.style.transform=`translate(${(V.x+1)/2*innerWidth}px,${(1-V.y)/2*(cv.clientHeight||innerHeight)}px)`}}
let prev=performance.now(),hy=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(1/30,Math.max(0,(now-prev)/1000));prev=now;if(manual)return;
  const run=ui==='play'||ui==='title'||ui==='end'||ui==='mode';if(run&&!rotOn){if(ui==='play')inp.update(dt);advance(dt);view(dt);if((hy+=dt)>.2){hy=0;hype(demo.on?0:energy)}}
  R.render(S,cam);frames++;window.__game.frames=frames}
// ---- 画面の切りかえ ----
const show=(id,v)=>{$(id).hidden=!v};let ready=false,page=0,rotOn=false,rotSkip=false;
function toTitle(){ui='title';show('#title',true);show('#end',false);show('#how',false);$('#hud').classList.add('off');startDemo()}
function openHow(first){ready=first;ui='how';show('#title',false);show('#how',true);setPage(0);$('#start').textContent=first?'はじめる':'つづける';show('#quit',!first);if(!first)suspend(true)}
function setPage(n){page=Math.max(0,Math.min(2,n));document.querySelectorAll('#how .pg').forEach((e,i)=>e.hidden=i!==page);document.querySelectorAll('#tabs button').forEach((e,i)=>e.classList.toggle('on',i===page));show('#next',page<2)}
function begin(){unlock();suspend(false);se.ui();show('#how',false);if(ready){demo.on=false;pickChar(mode==='practice'?0:level);sim.reset(mode,level);$('#on').textContent=NAMES[mode==='practice'?0:level];$('#hud').classList.remove('off');shotN=0;rk.t=9;energy=.2;mood=0;inp.reset();fx.clear();hud();rally(0)}ui='play';prev=performance.now()}
$('#tl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;unlock();se.ui();if(b.dataset.lv==='p')mode='practice';else{mode='match';level=+b.dataset.lv}openHow(true)});
$('#next').onclick=()=>{se.ui();setPage(page+1)};$('#tabs').onclick=e=>{const i=[...$('#tabs').children].indexOf(e.target.closest('button'));if(i>=0){se.ui();setPage(i)}};
$('#start').onclick=begin;$('#help').onclick=()=>{if(ui==='play')openHow(false)};$('#quit').onclick=()=>{suspend(false);toTitle()};
$('#snd').onclick=()=>{setOn(!isOn());$('#snd').classList.toggle('mute',!isOn())};
$('#again').onclick=()=>{show('#end',false);ready=true;begin()};$('#back').onclick=()=>{se.ui();toTitle()};
$('#rotB').onclick=()=>{rotSkip=true;checkRot()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ui==='play')openHow(false);else suspend(true)}else if(ui!=='how'||ready)suspend(false)});
function checkRot(){rotOn=innerWidth>innerHeight&&innerHeight<500&&!rotSkip;show('#rot',rotOn)}
function onSize(){St.resize();checkRot()}addEventListener('resize',onSize);if(window.visualViewport)visualViewport.addEventListener('resize',onSize);
// 拡大・スクロールを止める
let lt=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lt<300&&!e.target.closest('button,a'))e.preventDefault();lt=n},{passive:false});document.addEventListener('touchmove',e=>{if(!e.target.closest('.ov'))e.preventDefault()},{passive:false});for(const g of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(g,e=>e.preventDefault(),{passive:false});
// テスト用。球と相手の位置は sim の plan（打ったときに計算した着地・打点）で決まる
window.__game={frames:0,state:sim,entities:[sim.ball,sim.me,sim.op],camera:cam,renderer:R,VERSION,api:{manual:(v=true)=>{manual=v},tick(n=1,dt=1/60){for(let i=0;i<n;i++)advance(dt);view(dt*n>1/30?1/30:dt)},view,render:()=>R.render(S,cam),
  state:()=>({ui,mode,level,phase:sim.phase,score:[...sim.score],rally:sim.rally,ball:{...sim.ball},plan:sim.plan,me:{...sim.me},swipes:inp.swipes,demo:demo.on}),swing:(dx,dy,p=.5)=>sim.setSwing(++demo.id,dx,dy,p,true),racket:(x,y=.2)=>sim.setRacket(x,y),toWorld,input:inp,start(m,l){mode=m;level=l;ready=true;begin()},page:setPage}};
$('#ver').textContent='v'+VERSION;toTitle();checkRot();requestAnimationFrame(loop);
if(document.fonts)document.fonts.ready.then(()=>{});
