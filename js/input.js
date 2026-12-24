// 指・マウス・キーボード → ラケットの位置と「はらい」
import {CFG} from './cfg.js?v=2026-12-24a';
export function makeInput(el,{toWorld,sim,active}){
  let id=0,cur=null,buf=[],pid=null,last={x:0,y:0};const S=CFG.swing,keys={};
  const unit=()=>Math.min(innerWidth,innerHeight*.62);
  const I={kx:0,ky:.2,touch:false,has:false,swipes:0,
    down(x,y,t,touch){I.touch=touch;I.has=true;buf=[[t,x,y]];cur=null;I.pos(x,y)},
    pos(x,y){last={x,y};const w=toWorld(x,y-(I.touch?CFG.touchLift*Math.min(1.35,Math.max(1,innerWidth/500)):6));sim().setRacket(w.x,w.y);I.kx=w.x;I.ky=w.y},
    move(x,y,t){if(cur&&buf.length&&t-buf[buf.length-1][0]>.07){I.end();buf=[buf[buf.length-1]]} // 指が止まっていた
      I.pos(x,y);buf.push([t,x,y]);while(buf.length>2&&t-buf[0][0]>.13)buf.shift();
      // 直前 0.05 秒の速さで「はらい」を見つける
      let a=buf[0];for(const b of buf)if(t-b[0]>=.045)a=b;const u=unit(),dt=Math.max(.008,t-a[0]),vx=(x-a[1])/u/dt,vy=-(y-a[2])/u/dt,v=Math.hypot(vx,vy);
      if(cur&&vx*cur.vx+vy*cur.vy<0){I.end();} // 向きが反対になった＝べつの はらい
      if(v>S.min){if(!cur){cur={id:++id,pk:0,vx,vy};I.swipes++}if(v>cur.pk){cur.pk=v;cur.vx=vx;cur.vy=vy}else{cur.pk*=.985;cur.vx+=(vx-cur.vx)*.12;cur.vy+=(vy-cur.vy)*.12}I.send(v<cur.pk*.6)}else if(cur&&v<S.min*.7)I.end()},
    send(done){const p=Math.min(1,Math.max(0,(cur.pk-S.min)/(S.max-S.min)))**.8;sim().setSwing(cur.id,cur.vx,cur.vy,p,done)},
    end(){if(cur){I.send(true);cur=null}},
    up(){I.end();buf=[]},
    key(dx,dy,p){sim().setSwing(++id,dx,dy,p,true);I.swipes++},
    // キーボード：矢印でラケット、Space/Z/X/C で打つ
    update(dt){let x=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),y=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0);if(x||y){I.kx=Math.max(-1.05,Math.min(1.05,I.kx+x*dt*2.1));I.ky=Math.max(0,Math.min(.6,I.ky+y*dt*1.4));sim().setRacket(I.kx,I.ky)}}};
  const now=e=>e.timeStamp/1000;
  el.addEventListener('pointerdown',e=>{if(!active()||pid!==null)return;pid=e.pointerId;try{el.setPointerCapture(pid)}catch(_){}I.down(e.clientX,e.clientY,now(e),e.pointerType!=='mouse')});
  const mv=e=>{if(!active())return;if(e.pointerType==='mouse'){if(pid===null&&!I.has){I.down(e.clientX,e.clientY,now(e),false);return}}else if(e.pointerId!==pid)return;const L=e.getCoalescedEvents?e.getCoalescedEvents():[];if(L.length>1)for(const q of L)I.move(q.clientX,q.clientY,now(q));else I.move(e.clientX,e.clientY,now(e))};
  el.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==pid)return;pid=null;I.up()};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  addEventListener('keydown',e=>{if(!active())return;if(e.key.startsWith('Arrow')||e.key===' ')e.preventDefault();if(e.repeat)return;keys[e.key]=1;const k=e.key.toLowerCase(),sh=e.shiftKey?.95:.5,x=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);if(k===' ')I.key(x*.22,1,sh);else if(k==='z')I.key(-1,1,sh);else if(k==='c')I.key(1,1,sh);else if(k==='x')I.key(x*.22,-1,sh*.8)});
  addEventListener('keyup',e=>{delete keys[e.key]});addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
  I.reset=()=>{pid=null;buf=[];cur=null};return I}
