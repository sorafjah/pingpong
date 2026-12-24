// 試合の中身。画面なし（node）でも動く。api.tick(n,dt) からも同じものを動かす
import {CFG as C} from './cfg.js?v=2026-12-24a';
const {w:TW,l:TL,net:NET,floor:FL}=C.table,R=C.ball.r,HZ=C.hitZ;
export const STEP=1/120;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export class Sim{
  constructor(){this.rnd=Math.random;this.best=0;this.reset('match',0);this.phase='title'}
  reset(mode,level){
    this.mode=mode;this.level=level;this.L=mode==='practice'?C.practice:C.levels[level];
    this.score=[0,0];this.rally=0;this.maxRally=0;this.wins=0;this.t=0;this.ev=[];this.stop=0;this.passed=0;
    this.me={x:0,y:.2,sx:0,sy:.2,swing:null,used:0,down:false};this.op={x:0,y:.22,tx:0,vx:0,ready:0};
    this.ball={x:0,y:.3,z:1.5,vx:0,vy:0,vz:0,ax:0,g:6,top:0,back:0,curve:0,by:-1,bounces:0,live:false,pow:0};
    this.plan=null;this.whiff=-9;this.startServe()}
  emit(k,o={}){this.ev.push({k,...o})}
  server(){if(this.mode==='practice')return 0;const n=this.score[0]+this.score[1];return(n/C.match.serves|0)%2}
  startServe(){this.phase='serve';this.srv=this.server();this.wait=0;this.rally=0;this.aiPlan=null;this.plan=null;const b=this.ball;b.live=false;b.by=-1;b.curve=b.top=b.back=b.ax=0;b.vx=b.vy=b.vz=0;this.me.swing=null;this.emit('ready',{srv:this.srv})}
  // ---- 指の動き（input.js か、テストの api から入る） ----
  setRacket(x,y){this.me.sx=cl(x,-1.15,1.15);this.me.sy=cl(y,-.12,.75)}
  // dx,dy=はらった向き（上が+）、pow=0〜1、done=振りおわった
  setSwing(id,dx,dy,pow,done){if(id===this.me.used)return;const s=this.me.swing;
    if(!s||s.id!==id)this.me.swing={id,dx,dy,pow,done,t0:this.t,t:this.t,x:this.me.x};else{s.dx=dx;s.dy=dy;s.pow=pow;s.done=done;s.t=this.t}}
  ripe(s){if(!s)return false;if(s.dy<-.3)return s.done?this.t-s.t>=.07:this.t-s.t0>=C.swing.ripeDown; // 下へは「ためてから上」かもしれないので少し待つ
    return s.done||this.t-s.t0>=C.swing.ripe}
  // ---- 球 ----
  // p0 から (tx,tz) へ T 秒でつく打ち方をとく。ネットにかかるなら T をのばす
  solve(p,tx,tz,T,g,bulge,clear=true){let v;
    for(let i=0;i<40;i++){const ax=8*bulge/(T*T);v={T,ax,vx:(tx-p.x)/T-.5*ax*T,vz:(tz-p.z)/T,vy:(R-p.y+.5*g*T*T)/T};
      const tn=-p.z/v.vz;if(!clear||tn<=0||p.y+v.vy*tn-.5*g*tn*tn>NET+R+.035)break;T*=1.04}
    return v}
  launch(by,sh){const b=this.ball,v=sh.v||this.solve(b,sh.tx,sh.tz,sh.T,sh.g,sh.bulge||0);
    Object.assign(b,{vx:v.vx,vy:v.vy,vz:v.vz,ax:v.ax,g:sh.g,top:sh.top||0,back:sh.back||0,curve:sh.curve||0,pow:sh.pow||0,by,bounces:0,live:true,serve:sh.serve||null,fault:sh.fault||null});
    this.plan=this.predict();this.shotT=this.t;return v}
  bounceBall(b){ // 台でのバウンド
    if(b.serve&&b.bounces===0){const s=b.serve,v=s.v2;b.vx=v.vx;b.vy=v.vy;b.vz=v.vz;b.ax=v.ax;b.g=s.g}
    else{const S=C.spin;b.vz*=.92*(1+(S.topZ-1)*b.top)*(1+(S.backZ-1)*b.back);
      b.vy=-b.vy*C.ball.e*(1+(S.topE-1)*b.top)*(1+(S.backE-1)*b.back);
      b.vx+=Math.sign(b.curve)*C.curve.kick*Math.abs(b.curve);b.ax*=C.curve.after;b.g=Math.max(b.g*.9,5.6);
      const d=b.vz>0?HZ-b.z:-HZ-b.z,t=d/b.vz;if(t>.05){const need=(.13+.5*b.g*t*t)/t;if(b.vy<need)b.vy=need;const hi=(.52+.5*b.g*t*t)/t;if(b.vy>hi)b.vy=hi}} // 低すぎ・高すぎを直して打ちやすくする
    b.y=R;b.bounces++}
  move(b,dt){b.vx+=b.ax*dt;b.vy-=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    if(b.vy<0&&b.y<R&&b.y>R-.09&&Math.abs(b.x)<TW+R&&Math.abs(b.z)<TL+R)return 1;return 0}
  predict(noCurve){const b={...this.ball};if(noCurve)b.ax*=1-noCurve;const need=b.serve?2:1,o={};
    for(let i=1;i<480;i++){const pz=b.z,px=b.x,py=b.y;if(this.move(b,STEP)){this.bounceBall(b);if(b.bounces===need){o.land={x:b.x,z:b.z,t:this.t+i*STEP}}}
      const a=b.vz>0?HZ:-HZ;if((pz-a)*(b.z-a)<=0){const k=(a-pz)/(b.z-pz||1);o.hit={x:lp(px,b.x,k),y:lp(py,b.y,k),t:this.t+i*STEP};break}}
    return o}
  // はらい方 → 球
  shotFrom(sw,p,serve){const M=C.me,S=C.spin,l=Math.hypot(sw.dx,sw.dy)||1,nx=sw.dx/l,ny=sw.dy/l,a=Math.atan2(Math.abs(nx),Math.abs(ny))*57.3,pw=sw.pow;
    const cv=Math.sign(nx)*ss(14,36,a)*(1-.55*ss(70,88,a)),top=Math.max(0,ny)*(1-.35*Math.abs(cv)),back=Math.max(0,-ny)*(1-.35*Math.abs(cv));
    const tx=cl(p.x*M.side+nx*M.aim*(1+.15*pw),-.64,.64),tz=-lp(.78,1.08,pw)+back*.12;
    return{tx,tz,T:lp(M.T[0],M.T[1],pw)*lp(1,S.topT,top)*lp(1,S.backT,back),g:lp(M.g[0],M.g[1],pw)*lp(1,S.topG,top)*lp(1,S.backG,back),
      bulge:cv*lp(M.bulge[0],M.bulge[1],pw),curve:cv,top,back,pow:pw}}
  serveLaunch(by,sh){const b=this.ball,s=by===0?1:-1,z1=s*.82,x1=lp(b.x,sh.tx,.3),T1=.2;sh.T=Math.max(sh.T,.62)*.86; // 自分の台→相手の台 の2段。どちらも必ず入る
    const p1={x:x1,y:R,z:z1},v2=this.solve(p1,sh.tx,sh.tz,sh.T,sh.g,sh.bulge||0);
    const v=this.solve(b,x1,z1,T1,sh.g,(sh.bulge||0)*.12,false);b.vx=0;sh.serve={v2,g:sh.g};sh.v=v;this.launch(by,sh)}
  meHit(sw,soft){const b=this.ball,m=this.me;let sh;
    if(soft)sh={tx:cl(b.x*.4+(this.rnd()-.5)*.3,-.5,.5),tz:-.85,T:1,g:5.8,pow:0,curve:0,top:0,back:0};else{sh=this.shotFrom(sw,b);m.used=sw.id}
    m.swing=null;this.afterMe(sh,soft)}
  afterMe(sh,soft){const b=this.ball;this.launch(0,sh);this.rally++;this.countRally();this.stop=sh.pow>.75?.05:0;
    this.emit('hit',{by:0,x:b.x,y:b.y,z:b.z,pow:sh.pow,curve:sh.curve,top:sh.top,back:sh.back,soft:!!soft});this.aiThink()}
  countRally(){if(this.rally>this.maxRally)this.maxRally=this.rally;if(this.mode==='practice'&&this.rally>this.best)this.best=this.rally;if(this.rally>1)this.emit('rally',{n:this.rally})}
  // ---- 相手 ----
  aiThink(){const A=this.L.ai,p=this.plan;if(!p.hit)return;const naive=this.predict(1).hit||p.hit;
    this.aiPlan={guess:lp(naive.x,p.hit.x,Math.min(1,A.know+this.rnd()*.22)),go:this.t+A.react*(.85+this.rnd()*.3),reach:A.reach}}
  aiHit(){const A=this.L.ai,b=this.ball,o=this.op,d=Math.abs(b.x-o.x),late=Math.min(this.rally/60,.1)*(this.mode==='practice'?0:1);
    const bad=A.miss+A.press*Math.max(0,b.pow-.3)+A.stretch*(d/A.reach)**2+Math.abs(b.curve)*A.stretch*.5+late;
    let sh=this.aiShot(b.pow<.15&&this.rnd()<A.atk);
    if(this.rnd()<bad)sh=this.aiFault(sh);
    this.launch(1,sh);this.rally++;this.countRally();this.emit('hit',{by:1,x:b.x,y:b.y,z:b.z,pow:sh.pow,curve:sh.curve||0,top:sh.top||0,back:sh.back||0,fault:!!sh.fault});this.aiPlan=null;o.tx=0}
  aiShot(atk){const A=this.L.ai,r=this.rnd,tx=(r()*2-1)*A.aim,q=r();let T=A.T+(r()*2-1)*A.rnd,g=lp(6,8.6,cl((.95-T)/.4,0,1)),sh={tx,tz:lp(.72,1.05,r()),T,g,top:0,back:0,curve:0,bulge:0,pow:cl((1-T)/.5,0,.7)};
    if(atk){sh.T*=.8;sh.g*=1.25;sh.pow=.85;sh.top=.8;sh.tz=1.02}
    else if(q<A.curve){const s=r()<.5?-1:1;sh.curve=s*(.6+.4*r());sh.bulge=sh.curve*A.bend;sh.tx=s*Math.abs(tx)*.75}
    else if(q<A.curve+A.spin){if(r()<.55){sh.top=1;sh.g*=1.25}else{sh.back=1;sh.T*=1.12;sh.g*=.85}}
    return sh}
  aiFault(sh){const b=this.ball;if(this.rnd()<.5){const T=.62,vz=-b.z/T,g=7;return{...sh,fault:'net',g,curve:0,v:{ax:0,vx:-b.x*.3/T,vz,vy:(.07-b.y+.5*g*T*T)/T,T}}}
    const side=this.rnd()<.4;return{...sh,fault:'out',g:6,curve:0,v:this.solve(b,side?(b.x<0?1:-1)*1.02:b.x*.3,side?1:1.75,.95,6,0)}}
  // ---- 進める ----
  tick(n=1,dt=STEP){for(let i=0;i<n;i++)this.step(dt)}
  step(dt){
    if(this.phase==='title'||this.phase==='over')return;if(this.stop>0){this.stop-=dt;return}
    this.t+=dt;const b=this.ball,m=this.me,o=this.op,L=this.L,k=1-Math.exp(-dt*38);m.x+=(m.sx-m.x)*k;m.y+=(m.sy-m.y)*k;
    // 相手が動く
    let tx=o.tx;const pl=this.aiPlan;if(pl&&this.t>pl.go)tx=b.bounces>(b.serve?1:0)?this.plan.hit.x:pl.guess;
    const mv=cl((tx-o.x)*9,-L.ai.speed,L.ai.speed);o.vx+=(mv-o.vx)*Math.min(1,dt*12);o.x=cl(o.x+o.vx*dt,-1.3,1.3);
    if(this.phase==='serve'){this.wait+=dt;
      if(this.srv===0){b.x+=(cl(m.x,-.6,.6)-b.x)*k;b.z=1.52;b.y=.31+Math.sin(this.t*3.4)*.018;const s=m.swing;
        if(this.wait>.35&&s&&this.t-s.t<.2&&this.ripe(s)){b.y=.24;const sh=this.shotFrom(s,b);m.used=s.id;m.swing=null;this.phase='rally';this.rally=1;this.serveLaunch(0,sh);this.stop=0;this.emit('hit',{by:0,x:b.x,y:b.y,z:b.z,pow:sh.pow,curve:sh.curve,top:sh.top,back:sh.back,serve:true});this.aiThink()}}
      else{const t=this.wait;b.x=o.x+.05;b.z=-1.52;b.y=.24+(t>.9?Math.max(0,Math.sin((t-.9)/.6*Math.PI))*.3:0);
        if(t>1.5){b.y=.24;this.phase='rally';this.rally=1;const sh=this.aiShot(false);sh.T=Math.max(sh.T,.78);this.serveLaunch(1,sh);this.emit('hit',{by:1,x:b.x,y:b.y,z:b.z,pow:sh.pow,curve:sh.curve,top:sh.top,back:sh.back,serve:true})}}
      return}
    const pz=b.z,py=b.y;
    if(this.move(b,dt)){this.bounceBall(b);this.emit('bounce',{x:b.x,z:b.z,n:b.bounces,by:b.by,curve:b.curve})}
    else if(b.y<FL+R&&b.vy<0){b.y=FL+R;b.vy*=-.6;b.vx*=.75;b.vz*=.75;b.ax=0;b.floor=1;if(b.vy>.35)this.emit('floor',{v:b.vy});if(this.phase==='rally'){this.point(b.fault?0:b.by,b.fault||'pass')}}
    if(pz*b.z<=0&&b.live&&b.y<NET+R*.6&&b.y>0&&Math.abs(b.x)<TW+.12){b.z=Math.sign(pz)*.03;b.vz*=-.12;b.vx*=.3;b.vy=Math.min(b.vy,.2);b.ax=0;this.emit('net',{});if(this.phase==='rally')this.point(1-b.by,'net')}
    if(this.phase==='point'){this.wait+=dt;if(this.wait>(this.mode==='practice'?1.25:1.7))this.next();return}
    if(this.phase!=='rally'||!this.plan||!this.plan.hit)return;
    const need=b.serve?2:1,late=this.t-this.plan.hit.t;
    if(b.by===0){if(b.bounces>=need&&late>=0&&!this.passed){if(Math.abs(b.x-o.x)<=L.ai.reach){this.aiHit()}else{this.passed=1;this.emit('passed',{curve:b.curve,pow:b.pow})}}}
    else if(!b.fault&&!this.passed){this.passed=0;
      if(b.bounces>=need){const s=m.swing,ok=s&&this.t-s.t<=C.swing.keep;
        if(ok&&this.ripe(s)&&late>=-.12&&late<=L.late){ // 甘めの判定：指の通り道のどこかが球に近ければ当たる
          const d=Math.min(Math.abs(m.x-b.x),Math.abs(s.x-b.x),(m.x-b.x)*(s.x-b.x)<0?0:9);if(d<=L.reach){this.meHit(s);return}if(late>-.02)this.far=this.t}
        if(late>.1&&!(ok&&!this.ripe(s))&&Math.abs(m.x-b.x)<L.block&&Math.abs(m.y-b.y)<.45){this.meHit(null,true);return}}
      if(late>L.late+.02){this.passed=1;const s=m.swing;this.point(1,this.far>this.t-.4?'far':this.whiff>this.t-.8?'early':Math.abs(m.x-this.plan.hit.x)>L.reach?'far':'late')}}
    const s=m.swing;if(s&&this.t-s.t>C.swing.keep){if(b.by===1&&s.id!==m.used)this.whiff=this.t;m.swing=null}
  }
  hittable(){const b=this.ball;if(this.phase!=='rally'||b.by!==1||b.fault||!this.plan||!this.plan.hit||this.passed)return 0;const l=this.t-this.plan.hit.t;return l>-this.L.early&&l<this.L.late?1:0}
  point(w,why){this.phase='point';this.wait=0;this.aiPlan=null;this.op.tx=0;this.win=w;if(this.mode==='match')this.score[w]++;this.emit('point',{w,why,rally:this.rally,curve:this.ball.curve,pow:this.ball.pow})}
  next(){this.passed=0;const P=C.match.point;if(this.mode==='match'&&(this.score[0]>=P||this.score[1]>=P)){this.phase='over';this.emit('over',{w:this.score[0]>=P?0:1});return}this.startServe()}
}
