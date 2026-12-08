'use strict';
/* Port Solano — people add-on: feet and masks, pathfinding, enemies that use cover, flank, call out and
   shoot with both hands on the weapon, armed civilians, hostages that find their way, rescue timer and leaderboard. */

/* =====================================================================================
   1. Bodies: shoes with soles, balaclavas on gunmen, the odd civilian carrying
   ===================================================================================== */
const MASK=cm('#0c0c0e',.95);
{const _add=addHuman;addHuman=function(o,x,z,yaw=0,y){const city=W&&W.name==='city';if(o.kind==='ped'&&city&&o.armed===undefined&&!o.gun&&Math.random()<.14)o=Object.assign({},o,{gun:'glock',armed:true,accuracy:.2,dmg:5});
   const h=_add(o,x,z,yaw,y),p=h.parts,mk=(g,geo,mat,px,py,pz)=>{const m=new T.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m};
   if(o.kind!=='dummy'){const shoe=cm('#17120f',.55),sole=cm('#d8d2c4',.8);for(const n of ['L','R']){const s=p['shin'+n];mk(s,new T.BoxGeometry(.105,.075,.27),shoe,0,-.44,.065);mk(s,new T.BoxGeometry(.11,.022,.285),sole,0,-.474,.068);mk(s,new T.BoxGeometry(.1,.06,.1),shoe,0,-.415,-.03);mergeGroup(s,q=>q!==s&&q.isGroup)}}
   if((o.kind==='enemy'||o.kind==='crook')&&o.mask!==false){const hd=p.head;mk(hd,new T.SphereGeometry(.121,18,14),MASK,0,.097,0).scale.set(.93,1.15,1.03);mk(hd,new T.CylinderGeometry(.07,.085,.1,12),MASK,0,-.02,.005);const sk=cm(o.skin||'#c58c6a',.65);mk(hd,new T.BoxGeometry(.125,.03,.03),sk,0,.117,.106);for(const s of [-1,1]){mk(hd,new T.SphereGeometry(.013,8,6),cm('#e9e4de',.3),s*.034,.117,.12);mk(hd,new T.SphereGeometry(.007,6,6),cm('#120d09',.2),s*.034,.117,.13)}mergeGroup(hd,q=>q!==hd&&q.isGroup)}
   if(o.armed&&h.gun){h.gun.visible=false;h.armed=true}
   h.role=Math.random()<.42?'def':'rush';return h}}

/* =====================================================================================
   2. Getting around: straight if the way is clear, otherwise A* over a local grid
   ===================================================================================== */
const N8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
/* Everything that is drawn is something to walk round. Solid colliders already are; this records the footprint of every
   other piece of scenery (benches, beds, stools, shelves, bushes, crates of decoration) as it is built, so that walkers plan
   and step round them too. Nothing here stops the player or a bullet: it is only what people on foot know about. */
const NAV={self:null};
{const WP=World.prototype,_geo=WP.geo,_box=WP.box,_cyl=WP.cyl,bb=new T.Box3();
 WP.geo=function(g,mat,x,y,z,rx=0,ry=0,rz=0,shadow=true){
   try{if(!this._solid&&mat&&!mat.transparent&&!(mat.opacity<1)){if(!g.boundingBox)g.computeBoundingBox();bb.copy(g.boundingBox).applyMatrix4(new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V3(1,1,1)));
       const w=bb.max.x-bb.min.x,d=bb.max.z-bb.min.z,tilt=Math.abs(Math.sin(rx))>.08&&Math.abs(Math.cos(rx))>.08||Math.abs(Math.sin(rz))>.08&&Math.abs(Math.cos(rz))>.08;
       if(bb.max.y-bb.min.y>.12&&Math.max(w,d)>.1&&Math.max(w,d)<14&&Math.min(w,d)<6&&!(tilt&&Math.min(w,d)>.9)){const s={x0:bb.min.x,x1:bb.max.x,y0:bb.min.y,y1:bb.max.y,z0:bb.min.z,z1:bb.max.z},S=this.soft||(this.soft=new Map());
         for(let gx=Math.floor(s.x0/4);gx<=Math.floor(s.x1/4);gx++)for(let gz=Math.floor(s.z0/4);gz<=Math.floor(s.z1/4);gz++){const k=(gx+1000)*4000+(gz+1000);let a=S.get(k);if(!a)S.set(k,a=[]);a.push(s)}}}}catch(e){}
   return _geo.call(this,g,mat,x,y,z,rx,ry,rz,shadow)};
 WP.box=function(x,y,z,w,h,d,mat,o={}){const p=this._solid;this._solid=o.col!==false;try{return _box.call(this,x,y,z,w,h,d,mat,o)}finally{this._solid=p}};
 WP.cyl=function(x,y,z,rt,rb,h,mat,o={}){const p=this._solid;this._solid=!!o.col;try{return _cyl.call(this,x,y,z,rt,rb,h,mat,o)}finally{this._solid=p}}}
function navBlocked(x,z,feet,height,r){const me=NAV.self,q=.2;/* furniture the walker is already inside (the chair it sat on, the bench it lay on) never traps it; walls still do */
  const b=me?W.near(x,z,r,b=>b!==W.skip&&x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&b.y1>feet+.45&&b.y0<feet+height&&!navOut(b,me,x,z,r)?b:null):W.blocked(x,z,feet,height,r);
  if(b)return b;const S=W.soft;if(!S)return null;const lo=feet+.42,hi=feet+Math.min(height,1.5);
  for(let gx=Math.floor((x-r)/4);gx<=Math.floor((x+r)/4);gx++)for(let gz=Math.floor((z-r)/4);gz<=Math.floor((z+r)/4);gz++){const a=S.get((gx+1000)*4000+(gz+1000));if(!a)continue;
    for(const s of a){if(x+r<=s.x0||x-r>=s.x1||z+r<=s.z0||z-r>=s.z1||s.y1<=lo||s.y0>=hi)continue;/* whatever the walker is already standing in (a seat it has just left) does not hold it there */if(me&&navOut(s,me,x,z,r))continue;return s}}return null}
/* a walker that is already overlapping something may always move so as to overlap it less (or no more): out of a chair, off a bench, away from a table edge, never further in */
function navOut(b,me,x,z,r){const R=Math.max(r,.3),a=Math.min(me.x+R-b.x0,b.x1-me.x+R,me.z+R-b.z0,b.z1-me.z+R);if(a<=0)return false;return Math.min(x+R-b.x0,b.x1-x+R,z+R-b.z0,b.z1-z+R)<=a+.002}
function clearLine(x0,z0,x1,z1,y,max){const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz),n=Math.ceil(Math.min(d,max)/.45);for(let i=1;i<=n;i++){const t=i*.45/d;if(t>1)break;if(navBlocked(x0+dx*t,z0+dz*t,y,1.6,.28))return false}return true}
/* A* on a grid fine enough (0.45 m) that a doorway always has a node in it; walls are whatever W.blocked says is solid at body height.
   Returns the route to the goal, or to the reachable point nearest to it. */
function findPath(sx,sz,tx,tz,y){const S_=.45,M_=72,key=(i,j)=>(i+128)*256+(j+128),blk=new Map(),free=(i,j)=>{const k=key(i,j);let v=blk.get(k);if(v===undefined){v=!navBlocked(sx+i*S_,sz+j*S_,y,1.6,.3);blk.set(k,v)}return v};
  let gi=clamp(Math.round((tx-sx)/S_),-M_,M_),gj=clamp(Math.round((tz-sz)/S_),-M_,M_);
  if(!free(gi,gj)){/* the goal is inside something: aim for the nearest clear cell next to it */let f=null;for(let r=1;r<=4&&!f;r++)for(let a=-r;a<=r&&!f;a++)for(let b=-r;b<=r&&!f;b++)if(Math.max(Math.abs(a),Math.abs(b))===r&&Math.abs(gi+a)<=M_&&Math.abs(gj+b)<=M_&&free(gi+a,gj+b))f=[gi+a,gj+b];if(f){gi=f[0];gj=f[1]}}
  const heap=[],push=n=>{let i=heap.length;heap.push(n);while(i>0){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p}heap[i]=n},
    pop=()=>{const top=heap[0],last=heap.pop(),L=heap.length;if(L){let i=0;for(;;){let c=i*2+1;if(c>=L)break;if(c+1<L&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c}heap[i]=last}return top};
  const start={i:0,j:0,g:0,f:0,p:null},seen=new Map([[key(0,0),0]]);push(start);let best=start,bh=Math.hypot(gi,gj),n=0;
  while(heap.length&&n++<3200){const c=pop();if(c.g>seen.get(key(c.i,c.j)))continue;const hh=Math.hypot(gi-c.i,gj-c.j);if(hh<bh){bh=hh;best=c}if(hh<.5)break;
    for(const[di,dj]of N8){const i=c.i+di,j=c.j+dj;if(Math.abs(i)>M_||Math.abs(j)>M_||!free(i,j))continue;if(di&&dj&&(!free(c.i+di,c.j)||!free(c.i,c.j+dj)))continue;const g=c.g+(di&&dj?1.414:1),k=key(i,j),o=seen.get(k);if(o!==undefined&&o<=g)continue;seen.set(k,g);push({i,j,g,f:g+Math.hypot(gi-i,gj-j)*1.08,p:c})}}
  const out=[];for(let c=best;c;c=c.p)out.push({x:sx+c.i*S_,z:sz+c.j*S_});out.reverse();return out}
/* one collision-checked step in roughly the wanted direction */
function stepMove(h,yaw,sp,dt){const pos=h.root.position,b=h.baseY||0,sd=h.side||(h.side=pick([-1,1]));
  for(const off of [0,.35,-.35,.7,-.7,1.1,-1.1,1.57,-1.57,2,-2,2.5,-2.5]){const a=yaw+off*sd,sx=Math.sin(a),cz=Math.cos(a),nx=pos.x+sx*sp*dt,nz=pos.z+cz*sp*dt;if(Math.abs(nx)>W.bound||Math.abs(nz)>W.bound)continue;
    if(!navBlocked(nx,nz,b,1.7,.3)&&!navBlocked(pos.x+sx*.6,pos.z+cz*.6,b,1.7,.3)){pos.x=nx;pos.z=nz;h.moveYaw=a;return true}}h.side=-sd;return false}
/* walk towards a point: straight if nothing is in the way, otherwise along a planned route, re-planned when the goal moves or the walker stops making progress */
function steer(h,tx,tz,sp,dt){NAV.self=h.root.position;try{return steer0(h,tx,tz,sp,dt)}finally{NAV.self=null}}
function steer0(h,tx,tz,sp,dt){const pos=h.root.position,b=h.baseY||0,d=Math.hypot(tx-pos.x,tz-pos.z);if(d<.3)return 0;let gx=tx,gz=tz;
  if(!clearLine(pos.x,pos.z,tx,tz,b,Math.min(d,8))){h.navT=(h.navT||0)-dt;if(!h.path||h.navT<=0||Math.hypot(h.pgx-tx,h.pgz-tz)>2.5){h.path=findPath(pos.x,pos.z,tx,tz,b);h.pgx=tx;h.pgz=tz;h.navT=rnd(1.6,2.6);h.pi=0}
    const pa=h.path;if(pa&&pa.length>1){while(h.pi<pa.length-1&&Math.hypot(pa[h.pi].x-pos.x,pa[h.pi].z-pos.z)<.5)h.pi++;let i=h.pi;while(i<pa.length-1&&i<h.pi+9&&clearLine(pos.x,pos.z,pa[i+1].x,pa[i+1].z,b,99))i++;h.pi=i;gx=pa[i].x;gz=pa[i].z}}
  else h.path=null;
  /* progress check: a walker that has barely moved in a second plans again from where it stands */
  h.pgT=(h.pgT||0)+dt;if(h.pgT>1){if(h.pgP&&Math.hypot(h.pgP.x-pos.x,h.pgP.z-pos.z)<sp*.25){h.navT=0;h.path=null;h.side=-(h.side||1);/* wedged for three seconds running: step to the nearest clear floor rather than stand there */h.wedge=(h.wedge||0)+1;if(h.wedge>=3){h.wedge=0;try{const a=Math.atan2(tx-pos.x,tz-pos.z);for(const R of [.5,.8,1.2])for(const o of [0,.8,-.8,1.6,-1.6,2.4,-2.4,3.14]){const x=pos.x+Math.sin(a+o)*R,z=pos.z+Math.cos(a+o)*R;NAV.self=null;if(!navBlocked(x,z,b,1.7,.32)&&Math.abs(W.ground(x,z,b+.1,.2)-b)<.3){pos.x=x;pos.z=z;throw 0}}}catch(e){}NAV.self=pos}}else h.wedge=0;h.pgT=0;h.pgP={x:pos.x,z:pos.z}}
  return stepMove(h,Math.atan2(gx-pos.x,gz-pos.z),sp,dt)?sp:0}
/* somewhere to run to, away from a threat: the furthest reachable-looking open ground on the far side */
function fleeSpot(h,src){const pos=h.root.position,y=h.baseY||0,a0=Math.atan2(pos.x-src.x,pos.z-src.z);for(const R of [20,13,8])for(const o of [0,.5,-.5,1,-1,1.6,-1.6]){const x=pos.x+Math.sin(a0+o)*R,z=pos.z+Math.cos(a0+o)*R;if(Math.abs(x)>W.bound-2||Math.abs(z)>W.bound-2)continue;if(!navBlocked(x,z,y,1.7,.4))return{x,z}}
  const[x,z]=freeSpot(pos.x+Math.sin(a0)*10,pos.z+Math.cos(a0)*10,y,.4);return{x,z}}

/* =====================================================================================
   3. Fighting
   ===================================================================================== */
const YELL={enemy:['Contact!','There he is! Take him down!','I see him!','Cover me!','Flank him! Go, go!','He is over there!','Kill him!'],cop:['Police! Drop the weapon!','Stop right there!','Shots fired, shots fired!','Suspect is armed!'],ped:['Back off! I am armed!','You picked the wrong one!'],crook:['Nobody move!','Get back or I shoot!']};
function hostile(h){return h.kind==='enemy'||(h.kind==='cop'&&(G.wanted>0||h.prov>0))||!!h.armedNow||(h.kind==='crook'&&h.prov>0)}
function alertH(h,at,quiet){if(!h.alive)return;if(at)h.lastSeen={x:at.x,z:at.z};if(h.alert&&h.st)return;h.alert=true;h.react=rnd(.3,.75);h.st='fight';h.stT=rnd(1,2.4);
  if(!quiet){const l=YELL[h.kind]||YELL.enemy;bark(h,pick(l))}
  for(const o of W.humans)if(o!==h&&o.alive&&!o.alert&&o.kind===h.kind&&(o.kind==='enemy'||o.kind==='cop')&&o.root.position.distanceTo(h.root.position)<12){o.alertIn=rnd(.4,1.3);o.alertAt=h.lastSeen}}
function findCover(h,te){const pos=h.root.position,y=h.baseY||0,home=h.home;let best=null,bs=1e9;const a0=Math.random()*6.28;W.seeThru=true;
  for(const R of [2.2,4,6.5])for(let k=0;k<10;k++){const a=a0+k*.628,x=pos.x+Math.sin(a)*R,z=pos.z+Math.cos(a)*R;if(Math.abs(x)>W.bound||Math.abs(z)>W.bound||W.blocked(x,z,y,1.7,.32))continue;if(h.role==='def'&&home&&Math.hypot(x-home.x,z-home.z)>11)continue;
    const lo=V3(x,y+.95,z),dv=te.clone().sub(lo),dl=dv.length();dv.normalize();if(dl<4)continue;const r=W.ray(lo,dv,dl-.3);if(!r||r.box.ground||r.t>3.2)continue;
    const hi=V3(x,y+1.52,z),dh=te.clone().sub(hi),hl=dh.length();dh.normalize();const pop=!W.ray(hi,dh,hl-.3);if(!clearLine(pos.x,pos.z,x,z,y,R))continue;
    const s=R+(pop?-2.5:0)+Math.abs(dl-13)*.06;if(s<bs){bs=s;best={x,z,pop}}}
  W.seeThru=false;return best}
function npcShoot(h,T_,te,d,mv){if(!h.gun)return;h.gun.updateWorldMatrix(true,false);const m=h.gun.localToWorld(h.gun.userData.muzzle.clone()),rifle=h.gunId!=='glock';
  if(rifle){if(!h.burst)h.burst=3;h.burst--;h.cool=h.burst?.1:rnd(.7,1.4)}else h.cool=rnd(.42,.9);
  const skill=(h.accuracy||.26)/.26,pl=!T_;let ch=clamp(.44*skill*clamp(1.25-d/52,.3,1)*(mv?.6:1)*(pl?(P.speed>5?.6:1)*(P.crouch>.5?.82:1)*(P.car?.5:1)*(P.lean?.8:1):.8)*(h.shots?1:.6),.07,.62);h.shots=(h.shots||0)+1;
  let hitP=Math.random()<ch,aim=te.clone().add(hitP?V3(0,-.25,0):V3(rnd(-1,1)*(.5+d*.03),rnd(-.7,.8),rnd(-1,1)*(.5+d*.03))),md=aim.clone().sub(m),ml=md.length();md.normalize();
  let wr=W.ray(m,md,hitP?ml-.3:ml+25);if(wr&&wr.box.glass){breakGlass(wr.box);wr=W.ray(m,md,hitP?ml-.3:ml+25)}
  if(wr){hitP=false;const e=m.clone().addScaledVector(md,wr.t);tracer(m,e);if(!wr.box.ground||wr.t<60){decal(e,wr.n,FX.hole,rnd(.09,.13));A.impact(wr.box.metal,clamp(4/(3+e.distanceTo(P.pos)),.05,.5),panOf(e))}}
  else{tracer(m,hitP?aim:m.clone().addScaledVector(md,ml+25));if(pl&&!hitP&&d<60)A.hiss({f:rnd(2600,4200),type:'bandpass',q:3,dur:.07,gain:.22,pan:rnd(-.8,.8)})}
  particle(m,V3(),{map:FX.flash,add:true,s:rifle?.5:.36,life:.05,g:0});A.shot(h.gunId,false,clamp(7/(5+m.distanceTo(P.pos)),.05,.45),panOf(m));
  if(hitP){if(pl)hurtPlayer(h.dmg);else{T_._npc=true;T_.hit(Math.random()<.14?'head':Math.random()<.6?'torso':pick(['armL','armR','legL','legR']),h.dmg*3.4,te.clone().add(V3(0,-.25,0)),md,{wep:h.gunId});T_._npc=false}}
  if(T_&&T_.alive&&!T_.alert)alertH(T_,h.root.position,true)}
/* returns {mv,run,face,aim,duck,pitch} or null when there is nobody to fight */
function aiCombat(h,dt){const pos=h.root.position;let T_=h.tgt&&h.tgt.alive&&!h.tgt.gaveUp&&!h.tgt.cuffed?h.tgt:null;if(h.tgt&&!T_)h.tgt=null;const vsP=!T_&&hostile(h)&&!G.dead&&G.mode!=='menu';if(!T_&&!vsP){h.st=null;return null}
  const tp=T_?T_.root.position:P.pos,te=T_?V3(tp.x,tp.y+1.42,tp.z):P.eye(),to=V3(tp.x-pos.x,0,tp.z-pos.z),d=Math.hypot(to.x,to.z),eye=V3(pos.x,pos.y+(h.duck?.98:1.5),pos.z),dv=te.clone().sub(eye),dl=dv.length();dv.normalize();
  h.losT=(h.losT||0)-dt;if(h.losT<=0){h.losT=.1+Math.random()*.1;W.seeThru=true;h.sees=dl<85&&!W.ray(eye,dv,dl-.25)&&!(vsP&&P.under)&&!W.blocked(pos.x,pos.z,pos.y,1.5,.02);W.seeThru=false}const sees=h.sees;
  if(!h.alert||!h.st){if(h.alert){alertH(h,h.lastSeen||tp,true);h.st=h.st||'fight'}else{const yaw=h.root.rotation.y,front=(to.x*Math.sin(yaw)+to.z*Math.cos(yaw))/(d||1);if(sees&&(T_||d<(h.sight||28))&&(front>-.15||d<4.5))alertH(h,tp);else return null}}
  if(!h.lastSeen)h.lastSeen={x:tp.x,z:tp.z};if(sees){h.lastSeen.x=tp.x;h.lastSeen.z=tp.z;h.blind=0}else h.blind=(h.blind||0)+dt;
  h.react=Math.max(0,(h.react||0)-dt);h.stT=(h.stT||0)-dt;h.supp=Math.max(0,(h.supp||0)-dt);h.coverT=(h.coverT||0)-dt;
  let mv=0,run=false,face=Math.atan2(to.x,to.z),duck=false,aim=sees||h.blind<1.2,fire=sees;const rs=(h.speed||2.4)*1.6,pitch=Math.atan2(te.y-(pos.y+1.42),Math.max(1,d));
  if(h.st==='fight'){if(!sees&&h.blind>.8){if(h.role==='def'&&h.blind<3.5){}else{h.st='push';h.stT=rnd(4,8)}}
    else if(h.stT<=0||h.supp>0){const c=h.coverT>0?null:findCover(h,te);h.coverT=1.3;if(c){h.cov=c;h.from={x:pos.x,z:pos.z};h.st='cover';h.stT=5;h.inCov=0;h.waitC=rnd(.8,2.2);h.popT=rnd(.6,1.4);h.up=false}else{h.stT=rnd(1.4,3);h.supp=0;if(h.role!=='def'&&d>11){h.st='push';h.stT=rnd(2,4)}}}
    else{/* shuffle sideways between shots so they are not a fixed target */h.sfT=(h.sfT||0)-dt;if(h.sfT<=0){h.sfT=rnd(.7,1.8);h.sf=pick([-1,0,1])}if(h.sf&&stepMove(h,face+h.sf*1.5708,1.25,dt))mv=1.25}}
  else if(h.st==='cover'){const c=h.cov,dc=Math.hypot(c.x-pos.x,c.z-pos.z);if(dc>.45&&h.stT>0){mv=steer(h,c.x,c.z,rs,dt);run=true;aim=false;fire=false;face=h.moveYaw===undefined?face:h.moveYaw;if(!mv&&h.stT<3.5)h.stT=0}
    else{h.inCov+=dt;if(c.pop){h.popT-=dt;if(h.popT<=0){h.up=!h.up;h.popT=h.up?rnd(1.2,2.6):rnd(.7,1.8)}duck=!h.up;fire=sees&&h.up;if(h.inCov>rnd(9,16)||(!sees&&h.up&&h.blind>3)){h.st=h.role==='def'?'fight':'push';h.stT=rnd(2,5)}}
      else{duck=true;fire=false;if(h.inCov>h.waitC){h.st='peek';h.stT=3}}}}
  else if(h.st==='peek'){const f=h.from||h.lastSeen;if(sees){h.st='fight';h.stT=rnd(1.2,2.6)}else if(h.stT<=0||Math.hypot(f.x-pos.x,f.z-pos.z)<.4){h.st=h.role==='def'?'fight':'push';h.stT=rnd(3,6)}else mv=steer(h,f.x,f.z,2.2,dt)}
  else if(h.st==='push'){const L=h.lastSeen,dL=Math.hypot(L.x-pos.x,L.z-pos.z);if(sees&&(d<15||h.stT<=0)){h.st='fight';h.stT=rnd(1.5,3)}
    else{if(dL<1.6&&!sees){/* nothing here: sweep the area */const a=rnd(0,6.28),R=rnd(4,10),[fx,fz]=freeSpot(L.x+Math.sin(a)*R,L.z+Math.cos(a)*R,h.baseY||0);h.lastSeen={x:fx,z:fz}}
      mv=steer(h,h.lastSeen.x,h.lastSeen.z,sees?rs*.8:rs,dt);run=true;if(!sees){aim=false;face=h.moveYaw===undefined?face:h.moveYaw}}}
  if(fire&&h.react<=0&&h.gun&&(T_||P.hp>0)){h.cool-=dt;if(h.cool<=0)npcShoot(h,T_,te,d,mv>1.5)}
  return{mv,run,face,aim,duck,pitch,sees}}

/* being shot at, hearing shots, seeing a friend fall */
{const _b=bullet;bullet=function(o,d,s,mz){_b(o,d,s,mz);for(const h of W.humans){if(!h.alive||h.kind==='animal'||h.kind==='dummy'||h.kind==='hostage')continue;const c=h.chest(),v=c.clone().sub(o),t=v.dot(d);if(t<1||t>s.range)continue;const off=Math.sqrt(Math.max(0,v.lengthSq()-t*t));if(off>2.6)continue;
     if(h.kind==='enemy'){alertH(h,P.pos);h.supp=1.2}else if(h.kind==='cop'||h.kind==='crook'){h.prov=45;alertH(h,P.pos);h.supp=1}else if(h.armed&&!h.armedNow&&Math.random()<.6)drawGun(h)}};
 const _sn=shotNoise;shotNoise=function(o,q){_sn(o,q);const R=q?13:70;for(const h of W.humans)if(h.alive&&h.kind==='enemy'&&!h.alert){const d=h.root.position.distanceTo(o);if(d<R){h.alertIn=rnd(.15,.5)+d/90;h.alertAt={x:o.x,z:o.z}}}};
 const _dm=Human.prototype.damage;Human.prototype.damage=function(d,dir){const was=this.alive;_dm.call(this,d,dir);if(was&&!this.alive&&(this.kind==='enemy'||this.kind==='cop')){const at=this._npc?null:P.pos;for(const o of W.humans)if(o!==this&&o.alive&&o.kind===this.kind&&o.root.position.distanceTo(this.root.position)<24){if(at){if(this.kind==='cop')o.prov=60;alertH(o,at,Math.random()<.5)}o.supp=Math.max(o.supp||0,.6)}}
   if(was&&!this.alive&&this.gun){this.gun.visible=true}};
 const _hit=Human.prototype.hit;Human.prototype.hit=function(part,dmg,point,dir,o={}){const npc=this._npc;_hit.call(this,part,dmg,point,dir,o);if(npc||!this.alive)return;if(this.kind==='cop'||this.kind==='crook'){this.prov=60;alertH(this,P.pos)}else if(this.kind==='enemy'){alertH(this,P.pos);this.supp=1}else if(this.armed&&!this.armedNow)drawGun(this)}}
function drawGun(h){if(!h.gun||h.armedNow)return;h.armedNow=true;h.gun.visible=true;h.mode=null;h.modeT=0;h.provT=30;h.act=null;alertH(h,P.pos)}

/* =====================================================================================
   4. The per-frame update for every person
   ===================================================================================== */
const TH=.43,SH=.485;
Human.prototype.update=function(dt){const r=this.root,p=this.parts,pos=r.position,now=performance.now(),ok=n=>!p[n].userData.gone;
  if(this.stump&&this.stump.t>0){this.stump.t-=dt;if(Math.random()<dt*26*this.stump.t/4){const w=this.stump.o.getWorldPosition(V3());particle(w,V3(rnd(-.5,.5),rnd(.8,2.2),rnd(-.5,.5)),{color:FX.bloodHex||0x7d0306,s:.045,life:.55,hit:Math.random()<.2})}}
  if(this.bleed&&this.bleed.length)bleedTick(this,dt);
  if(!this.alive){this.deadT+=dt;this.rag&&this.rag.step(dt);if(this.respawn&&this.deadT>this.respawn){removeHuman(this);addHuman(this.respawnOpts,this.home.x,this.home.z,this.homeYaw)}return}
  const pd=Math.hypot(pos.x-P.pos.x,pos.z-P.pos.z),civ=this.kind==='ped'||this.beat||this.station;r.visible=pd<(civ?105:190);
  /* distant people stop casting shadows: that pass was costing as much as drawing them */{const sh=pd<38;if(sh!==this.shOn){this.shOn=sh;r.traverse(o=>{if(o.isMesh)o.castShadow=sh})}}
  if(pd>115&&civ&&!this.freed&&!this.goal)return;
  if(this.alertIn>0){this.alertIn-=dt;if(this.alertIn<=0)alertH(this,this.alertAt,Math.random()<.6)}if(this.prov>0)this.prov-=dt;if(this.provT>0){this.provT-=dt;if(this.provT<=0&&this.armedNow){this.armedNow=false;this.alert=false;this.st=null;if(this.gun)this.gun.visible=false}}
  let moving=0,run=false,face=null,pose=this.pose||null,aim=false,duck=false,pitch=0,C=null;
  if(this.stun>0){this.stun-=dt;pose='stun'}
  else if(this.pose==='handsup'||this.pose==='cuffed'){if(this.goal){moving=steer(this,this.goal.x,this.goal.z,this.goal.sp||1.6,dt);face=this.moveYaw}}
  else if((this.kind==='enemy'||this.kind==='cop'||this.kind==='crook'||this.armedNow)&&(C=aiCombat(this,dt))){moving=C.mv;run=C.run;face=C.face;aim=C.aim;duck=C.duck;pitch=C.pitch;pose=null}
  else if(this.goal){const g=this.goal,d=Math.hypot(g.x-pos.x,g.z-pos.z);if(d>(g.r||.5)){moving=steer(this,g.x,g.z,g.sp||1.5,dt);run=!!g.run;face=this.moveYaw}else if(g.face!==undefined)face=g.face}
  else if(this.kind==='hostage'&&this.follow){const dx=P.pos.x-pos.x,dz=P.pos.z-pos.z,d=Math.hypot(dx,dz);if(d>2.3){const sp=Math.min(5.4,1.4+d);moving=steer(this,P.pos.x,P.pos.z,sp,dt);run=d>4.5;face=moving?this.moveYaw:Math.atan2(dx,dz);
      /* properly wedged: hop to the nearest clear floor rather than run on the spot */this.jam=moving?0:(this.jam||0)+dt;if(this.jam>1.6){this.jam=0;const[x,z]=freeSpot(pos.x+dx/d*1.2,pos.z+dz/d*1.2,this.baseY||0,.34);pos.x=x;pos.z=z;this.path=null}}else face=Math.atan2(dx,dz)}
  else if(this.kind==='hostage'&&!this.safe&&!this.follow){pose='kneel'}
  else if((this.kind==='ped'||this.beat)&&(this.route||this.mode)){if(this.modeT>0){this.modeT-=dt;if(this.modeT<=0){this.mode=null;this.act=this.act0||null}}
    if(this.mode==='flee'){const src=this.fleeFrom||P.pos;this.fleeT=(this.fleeT||0)-dt;let ft=this.fleeTo;if(!ft||this.fleeT<=0||Math.hypot(ft.x-pos.x,ft.z-pos.z)<1.5){this.fleeT=rnd(2.5,4);ft=this.fleeTo=fleeSpot(this,src)}if(steer(this,ft.x,ft.z,5.4,dt)){moving=5.4;face=this.moveYaw;this.jam=0}else{this.jam=(this.jam||0)+dt;if(this.jam>.5){this.fleeT=0;this.jam=0}}run=true;pose=null;this.act=null}
    else if(this.mode==='freeze'){pose='prone';this.act=null}
    else if(this.act){pose=this.act;if(this.actFace!==undefined)face=this.actFace}
    else if(this.route&&!this.idle){const t=this.route[this.leg],dx=t.x-pos.x,dz=t.z-pos.z;if(Math.hypot(dx,dz)<.8){this.leg=(this.leg+1)%this.route.length;this.jam=0}if(steer(this,t.x,t.z,1.35,dt)){moving=1.35;face=this.moveYaw;this.jam=0}else{/* a stop on the route that cannot be reached is skipped */this.jam=(this.jam||0)+dt;if(this.jam>3){this.jam=0;this.leg=(this.leg+1)%this.route.length}}}}
  else if(this.kind==='dummy'&&this.patrol){this.walkT=(this.walkT||0)+dt*.5;const off=Math.sin(this.walkT)*4;pos.x=this.home.x+Math.cos(this.homeYaw)*off;pos.z=this.home.z-Math.sin(this.homeYaw)*off;r.rotation.y=this.homeYaw+(Math.cos(this.walkT)>0?1.57:-1.57);moving=1.8;this.fake=true}
  else if(this.act){pose=this.act;if(this.actFace!==undefined)face=this.actFace}
  if(face!==null&&face!==undefined&&!this.fake){let dy=face-r.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));r.rotation.y+=dy*Math.min(1,dt*(aim?12:8))}
  if(!this.fake&&this.kind!=='dummy'){let gy;/* seated: the floor the chair stands on, not the seat itself */if((pose==='sit'||pose==='watch')&&!this.onBed){if(this._sy===undefined){const b=this.baseY||0,s=W.ground(pos.x,pos.z,b-.55,.05);this._sy=s>-50&&b-s>.2&&b-s<.7?s:b}gy=this._sy}else{this._sy=undefined;gy=W.ground(pos.x,pos.z,(this.baseY||0)+.1,.2)}this.baseY=gy;pos.y=Math.abs(pos.y-gy)<.6?lerp(pos.y,gy,Math.min(1,dt*14)):gy}
  this.duck=duck;
  /* ---- animation ---- */
  const sprint=run&&moving>3,armed=!!(this.gun&&this.gun.visible&&this.gunId&&(this.alert||this.armedNow)&&C),rifle=this.gunId&&this.gunId!=='glock';this.walk+=dt*moving*(sprint?2.05:3.4);const ph=this.walk,amp=moving?(sprint?.92:.52):0,L={},K={},k=Math.min(1,dt*14);
  const set=(n,x,y,z)=>{const g=p[n];if(!g||g.userData.gone)return;g.rotation.x=lerp(g.rotation.x,x,k);g.rotation.y=lerp(g.rotation.y,y||0,k);g.rotation.z=lerp(g.rotation.z,z||0,k)};
  let py=null,prx=0,tx=sprint?.2:0,hx=sprint?-.12:0,hz=0;
  for(const[n,s]of [['L',1],['R',-1]]){const sw=Math.sin(ph)*s;L[n]=sw*amp-(sprint?.12:0);K[n]=moving?(sprint?.3:.06)+Math.max(0,-Math.cos(ph)*s)*(sprint?1.35:.75):0}
  let aL=[-Math.sin(ph)*amp*(sprint?.95:.6),0,-.07],aR=[Math.sin(ph)*amp*(sprint?.95:.6),0,.07],fL=sprint?-1.35:moving?-.2:0,fR=fL;
  if(pose==='prone'){/* face down, hands over the head */py=.2;prx=1.48;L.L=L.R=.06;K.L=K.R=.12+Math.sin(now/90+this.walk)*.03;aL=[-2.75,0,-.3];aR=[-2.75,0,.3];fL=fR=-1.2;hx=-.25;tx=0}
  else if(pose==='back'){/* asleep on the back, hands folded on the stomach */py=.15;prx=-1.5;L.L=L.R=-.05;K.L=K.R=.03;const br=Math.sin(now/1500+this.walk)*.025;aL=[.04,0,-.1];aR=[.04,0,.1];fL=fR=-.1;hx=.06;hz=Math.sin(this.walk*7)*.2;tx=br}
  else if(pose==='watch'){/* sitting back, hands on the knees, now and then a laugh */const g=Math.sin(now/260+this.walk*5),lf=Math.sin(now/3100+this.walk*3)>.72;py=.6;L.L=L.R=-1.5;K.L=K.R=1.5;aL=[-.75,0,-.12];aR=lf?[-1.3-g*.2,0,.2]:[-.75,0,.12];fL=-.5;fR=lf?-1.5:-.5;tx=lf?-.16+g*.05:-.1;hx=lf?-.22+g*.08:Math.sin(now/2300+this.walk)*.04;hz=Math.sin(now/1700+this.walk*2)*.1}
  else if(pose==='kneel'){L.L=L.R=.05;K.L=K.R=1.62;aL=[-2.5,0,.55];aR=[-2.5,0,-.55];fL=fR=-2.1;hx=.3;tx=.12}
  else if(pose==='sit'){py=.6;L.L=L.R=-1.5;K.L=K.R=1.5;aL=[-.5,0,-.1];aR=[-.5,0,.1];fL=fR=-.7;tx=-.06}
  else if(pose==='talk'){const g=Math.sin(now/420+this.walk*3);aR=[-.55-g*.25,0,.12];fR=-1.1-g*.3;aL=[0,0,-.07];fL=-.1;hx=Math.sin(now/1300+this.walk)*.06;hz=Math.sin(now/900+this.walk)*.05}
  else if(pose==='phone'){aR=[-.9,0,-.25];fR=-2.2;hz=-.12}
  else if(pose==='lean'){tx=-.08;aL=[-.4,0,.5];aR=[-.4,0,-.5];fL=fR=-1.6}
  else if(pose==='play'){const g=Math.sin(now/230+this.walk*5);aL=[-2.4+g*.5,0,-.3];aR=[-2.4-g*.5,0,.3];fL=fR=-.3;L.L=g*.25;L.R=-g*.25;K.L=K.R=.2+Math.abs(g)*.3}
  else if(pose==='rob'){aR=[-1.5,0,-.2];fR=-.07;aL=[-.3,0,-.2];fL=-.5;tx=.05}
  else if(pose==='handsup'){aL=[-2.95,0,-.28];aR=[-2.95,0,.28];fL=fR=-.25;hx=.1}
  else if(pose==='cuffed'){aL=[.45,0,.32];aR=[.45,0,-.32];fL=fR=.35;hx=.25;tx=.1}
  else if(pose==='stun'){tx=.5;hx=.4;aL=[-1.7,0,.4];aR=[-1.7,0,-.4];fL=fR=-1.9;L.L=-.25;K.L=.5;L.R=.2;K.R=.3}
  else if(armed){const pt=clamp(pitch,-.6,.6);
    if(duck){/* kneeling behind cover, weapon held close */L.L=-1.25;K.L=2.05;L.R=.25;K.R=1.75;tx=.3;aR=[-.5,0,-.2];fR=-1.3;aL=[-.6,0,.5];fL=-1.2;hx=.1}
    else if(aim&&!sprint){/* both hands on the weapon, eye behind the sights */
      if(rifle){aR=[-.86-pt,0,-.1];fR=-.71;aL=[-1.24-pt,0,.5];fL=-.34;hz=-.2;hx=.06;tx=.07}else{aR=[-1.5-pt,0,-.29];fR=-.07;aL=[-1.46-pt,0,.44];fL=-.1;hz=-.08;hx=.04;tx=.06}
      if(moving){L.L*=.6;L.R*=.6}else{L.L=-.14;L.R=.16;K.L=.12;K.R=.2}}
    else{/* low ready on the move */const b=Math.sin(ph*2)*.05;aR=[-.55+b,0,-.2];fR=rifle?-.75:-.95;aL=[-.72+b,0,.5];fL=rifle?-.7:-.9}}
  this._pz=armed&&pose!=='stun'?(duck?1:aim&&!sprint?2:3):0;this._pt=pitch;
  set('legL',L.L);set('legR',L.R);set('shinL',K.L);set('shinR',K.R);set('armL',...aL);set('armR',...aR);set('foreL',fL);set('foreR',fR);set('head',hx,0,hz);set('torso',tx);
  /* hips sit exactly as high as the lower of the two feet needs: nobody skates or hovers */
  if(py===null){const e=n=>TH*Math.cos(p['leg'+n].rotation.x)+SH*Math.cos(p['leg'+n].rotation.x+p['shin'+n].rotation.x);py=.03+Math.max(ok('legL')?e('L'):0,ok('legR')?e('R'):0)+(moving?0:Math.sin(now/700+this.walk)*.003)}
  this.pelvis.position.y=lerp(this.pelvis.position.y,py,Math.min(1,dt*(pose==='prone'||pose==='sit'||pose==='back'||pose==='watch'?7:22)));this.pelvis.rotation.x=lerp(this.pelvis.rotation.x,prx,Math.min(1,dt*7))};

/* =====================================================================================
   5. Hostage rescue: smarter set-ups, a run timer, personal bests and a leaderboard
   ===================================================================================== */
RESCUE.house.foes[6]=[-2.5,4.2,1];RESCUE.house.foes[7]=[3.2,-1.2];
const LB={url:store.get('lbUrl',''),name:store.get('lbName',''),local:store.get('lbLocal',{}),remote:{},
  pb(map){const a=(this.local[map]||[]).filter(e=>e.me);return a.length?Math.min(...a.map(e=>e.t)):null},
  submit(map,t){const name=this.name||'You',e={name,t:Math.round(t*100)/100,d:Date.now(),me:true};(this.local[map]||(this.local[map]=[])).push(e);this.local[map].sort((a,b)=>a.t-b.t);this.local[map].length=Math.min(this.local[map].length,20);store.set('lbLocal',this.local);
    if(this.url)fetch(this.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({map,name,t:e.t})}).then(()=>this.pull(map)).catch(()=>{})},
  pull(map){if(!this.url)return Promise.resolve();return fetch(this.url+(this.url.includes('?')?'&':'?')+'map='+encodeURIComponent(map)).then(r=>r.json()).then(a=>{if(Array.isArray(a))this.remote[map]=a.filter(e=>e&&typeof e.t==='number').slice(0,50)}).catch(()=>{})},
  rows(map){const a=(this.url&&this.remote[map])?this.remote[map]:(this.local[map]||[]);return a.slice().sort((x,y)=>x.t-y.t).slice(0,10)}};
const fmtT=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(3)};
{const st=document.createElement('style');st.textContent='#rtime{position:absolute;right:18px;top:16px;font:700 30px/1 "Barlow Condensed","Oswald",system-ui,sans-serif;letter-spacing:.04em;text-shadow:0 2px 8px #000;z-index:5;display:none;text-align:right}#rtime small{display:block;font-size:13px;font-weight:600;opacity:.8;margin-top:4px;color:#fff}#lb{position:absolute;inset:0;background:rgba(8,10,14,.9);z-index:30;display:none;overflow:auto;padding:40px}#lb h2{margin:0 0 14px}#lb .cols{display:flex;gap:28px;flex-wrap:wrap}#lb table{border-collapse:collapse;min-width:250px}#lb td,#lb th{padding:5px 12px;text-align:left;border-bottom:1px solid rgba(255,255,255,.09)}#lb .me td{color:#7bd88f}#lb input{background:#12161d;border:1px solid #2b3340;color:#fff;padding:8px 10px;font:inherit;border-radius:4px}';document.head.appendChild(st)}
function lbShow(){let e=$('lb');if(!e){e=document.createElement('div');e.id='lb';($('menu')||document.body).parentNode.appendChild(e)}const draw=()=>{let h='<h2>Hostage rescue · fastest clean runs</h2><p style="opacity:.75;max-width:720px">A run counts when every hostage walks out alive. '+(LB.url?'Showing the shared board.':'Times are saved on this computer.')+'</p><p><label>Name on the board <input id="lbn" maxlength="16" value="'+(LB.name||'').replace(/"/g,'')+'"></label> <button id="lbs">Save</button> <button id="lbx" class="on">Close</button></p><div class="cols">';
    for(const m in RESCUE){h+='<div><h3>'+RESCUE[m].name+'</h3><table><tr><th>#</th><th>Name</th><th>Time</th></tr>';const rows=LB.rows(m);if(!rows.length)h+='<tr><td colspan="3" style="opacity:.6">No runs yet</td></tr>';rows.forEach((r,i)=>{h+='<tr class="'+(r.me?'me':'')+'"><td>'+(i+1)+'</td><td>'+String(r.name||'?').replace(/[<>&]/g,'').slice(0,16)+'</td><td>'+fmtT(r.t)+'</td></tr>'});h+='</table></div>'}
    e.innerHTML=h+'</div>';$('lbx').onclick=()=>{e.style.display='none'};$('lbs').onclick=()=>{const old=LB.name;LB.name=$('lbn').value.trim();store.set('lbName',LB.name);(old&&LB.name&&old!==LB.name&&LB.rename?LB.rename(old):Promise.resolve()).then(()=>Promise.all(Object.keys(RESCUE).map(m=>LB.pull(m)))).then(draw)}};
  e.style.display='block';draw();if(LB.url)Promise.all(Object.keys(RESCUE).map(m=>LB.pull(m))).then(draw)}
{const _sr=startRescue;startRescue=function(name){_sr(name);const R_=G.rescue,sp=W.spawnAt;
   for(const h of R_.foes){h.hold=false;h.role=Math.random()<.45?'def':'rush';if(name==='office'){/* they know someone is coming up */h.alert=true;h.st='fight';h.stT=rnd(.5,3);h.react=rnd(.4,1);h.lastSeen={x:sp.x+rnd(-3,3),z:sp.z+rnd(-3,3)};h.role=Math.random()<.6?'def':'rush';h.blind=h.role==='def'?0:5}}
   for(const h of R_.hos){/* out in the open floor, never wedged between furniture */const[x,z]=freeSpot(h.root.position.x,h.root.position.z,0,.8);h.root.position.x=x;h.root.position.z=z;h.home.set(x,h.root.position.y,z);h.mode='freeze'}
   R_.pb=LB.pb(name);let e=$('rtime');if(!e){e=document.createElement('div');e.id='rtime';$('game').appendChild(e)}};
 const _ia=interactAny;interactAny=function(){const h=hostageNear&&hostageNear();_ia();if(h)h.pose=null};
 const _u=update;update=function(dt){_u(dt);const e=$('rtime'),R_=G.rescue;if(!e)return;if(G.mode!=='rescue'||!R_){e.style.display='none';return}e.style.display='block';const pb=R_.pb;e.style.color=pb==null?'#fff':R_.t<=pb?'#7bd88f':'#ff5b4f';e.innerHTML=fmtT(R_.t)+'<small>'+(pb==null?'No personal best yet':'Best '+fmtT(pb))+'</small>';
   if(R_.done&&!R_.logged){R_.logged=true;if(R_.saved===R_.hos.length){const better=pb==null||R_.t<pb;LB.submit(G.mapName,R_.t);if(better){const run=G.run;setTimeout(()=>{if(run===G.run)banner('New personal best  '+fmtT(R_.t),3.5)},1800)}}}};
 const _bm=bindMenu;bindMenu=function(){_bm();const b=document.createElement('button');b.className='big';b.textContent='Leaderboard';b.onclick=lbShow;const rows=$('menu').querySelectorAll('.row');const row=[...rows].find(r=>[...r.children].some(c=>c.textContent===RESCUE.house.name));if(row)row.appendChild(b)}}
/* =====================================================================================
   6. Chest wounds: always land on the torso surface, never float outside it or stack up
   ===================================================================================== */
{const _wt=woundTorso;woundTorso=function(h,point,dir,r){const t=h.parts.torso;if(!t||t.userData.gone||(h.holes||0)>=3)return;t.updateMatrixWorld(true);const lp=t.worldToLocal(point.clone());
   /* pull the hit onto the rib cage: an ellipse about .17 wide and .1 deep between the belt and the collar */lp.y=clamp(lp.y,.14,.46);const a=Math.atan2(lp.x/.17,lp.z/.1);lp.x=Math.sin(a)*.15;lp.z=Math.cos(a)*.092;
   const wp=t.localToWorld(lp.clone()),n=t.localToWorld(V3(Math.sin(a)*.3,lp.y,Math.cos(a)*.2)).sub(t.localToWorld(V3(0,lp.y,0))).normalize(),before=t.children.length;
   _wt(h,wp,n.negate(),Math.min(r,.055));
   /* keep the cavity and ribs inside the body */for(let i=before;i<t.children.length;i++){const m=t.children[i];if(!m.userData.wound)continue;m.position.x=clamp(m.position.x,-.13,.13);m.position.z=clamp(m.position.z,-.07,.07);m.position.y=clamp(m.position.y,.1,.48);if(m.geometry.type==='SphereGeometry')m.scale.setScalar(.8)}}}
