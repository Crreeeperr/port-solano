'use strict';
/* Port Solano — add-on 9: hands that do the work (reloads, inspects), gun internals, exact dropped-gun collision,
   rocket jumping, decapitation, heavier .50 gore, destructible house, sandbox basketball, surf and bhop maps.
   Loaded after ps-more.js. */

/* =====================================================================================
   1. Nobody carries on without a head
   ===================================================================================== */
{const _hu=Human.prototype.update;Human.prototype.update=function(dt){
   if(this.alive&&this.parts&&this.parts.head&&(this.parts.head.userData.gone||this.headCut)){try{this.hp=Math.min(this.hp,1);this.damage(1e6,V3(0,0,1))}catch(e){}if(this.alive){this.alive=false;this.deadT=0;try{this.rag=new Rag(this,V3(0,1,0))}catch(e){}}}
   return _hu.call(this,dt)}}

/* =====================================================================================
   2. Rocket jumping: your own rocket throws you, and never hurts you
   ===================================================================================== */
const RJ={on:0,t:0};
function rocketBoom(p,k){RJ.on++;try{explode(p,k)}finally{RJ.on--}
  if(P.car||G.dead)return;const c=V3(P.pos.x,P.pos.y+.7,P.pos.z),d=c.distanceTo(p),R=7;if(d>R)return;
  const dir=c.clone().sub(p);if(dir.lengthSq()<1e-4)dir.set(0,1,0);dir.normalize();const f=17*(1-d/R)*(P.crouch>.5?1.15:1);
  P.vx=(P.vx||0)+dir.x*f;P.vz=(P.vz||0)+dir.z*f;P.vy=Math.min(12.4,Math.max(P.vy,0)+f*Math.max(.45,dir.y));P.onGround=false;P.pos.y+=.06;RJ.t=6;G.shake=Math.max(G.shake,.5);
  if(f>6&&typeof achieve==='function')try{achieve('rocketjump')}catch(e){}}
{const _h=hurtPlayer;hurtPlayer=function(d){if(RJ.on)return;return _h(d)};
 const _k=knockPlayer;knockPlayer=function(vx,vz,up,dmg){if(RJ.on)return;return _k(vx,vz,up,dmg)}}
if(typeof ACH!=='undefined')ACH.push(['rocketjump','Rocket jump','Ride your own RPG blast into the air']);

/* =====================================================================================
   3. The Barrett takes people apart
   ===================================================================================== */
{const _hit=Human.prototype.hit;Human.prototype.hit=function(part,dmg,point,dir,o){
   if(!(o&&o.wep==='m99'))return _hit.call(this,part,dmg,point,dir,o);
   const was=this.alive,r=_hit.call(this,part,dmg,point,dir,o);
   try{if(FX.gore){const c=this.chest(),side=V3(-dir.z,0,dir.x);
     if(part==='head'){if(!this.parts.head.userData.gone)this.sever('head',dir);/* nothing left of it */const hd=this.parts.head;if(hd.parent===W.scene){hd.visible=false}gibs(point,26);for(let i=0;i<4;i++)blood(point,V3(dir.x+rnd(-.7,.7),rnd(.1,1.2),dir.z+rnd(-.7,.7)).normalize(),22)}
     else if(part==='torso'){/* the round goes through and takes the top half with it */for(const n of ['armL','armR'])if(Math.random()<.8)this.sever(n,V3(dir.x+(n==='armL'?-1:1)*side.x,.4,dir.z+(n==='armL'?-1:1)*side.z).normalize());if(Math.random()<.55)this.sever('head',V3(dir.x,.9,dir.z).normalize());
       try{woundTorso(this,point,dir,.2)}catch(e){}gibs(c,34);for(let i=0;i<5;i++)blood(c,V3(dir.x+rnd(-.8,.8),rnd(-.1,1),dir.z+rnd(-.8,.8)).normalize(),24)}
     else{this.sever(part,dir);const kid={armL:'foreL',armR:'foreR',legL:'shinL',legR:'shinR'}[part];if(kid)this.sever(kid,dir);gibs(point,16);for(let i=0;i<3;i++)blood(point,V3(dir.x+rnd(-.6,.6),rnd(0,.8),dir.z+rnd(-.6,.6)).normalize(),20)}
     /* a fan of blood on whatever is behind, a long smear on the floor, and a red mist */
     for(let i=0;i<9;i++){const d2=V3(dir.x+rnd(-.5,.5),rnd(-.35,.45),dir.z+rnd(-.5,.5)).normalize(),h=W.ray(point,d2,7);if(h&&!h.box.ground){if(typeof splat==='function')splat(point.clone().addScaledVector(d2,h.t),h.n,rnd(.5,1.5));else decal(point.clone().addScaledVector(d2,h.t),h.n,pick(FX.bloodDecal),rnd(.6,1.4))}}
     for(let i=0;i<11;i++){const t=rnd(.3,6),x=point.x+dir.x*t+rnd(-.5,.5)*(.4+t*.25),z=point.z+dir.z*t+rnd(-.5,.5)*(.4+t*.25);decal(V3(x,W.ground(x,z,point.y,.1)+.014,z),V3(0,1,0),pick(FX.bloodDecal),rnd(.35,1.3)*(1-t/9))}
     for(let i=0;i<14;i++)particle(point,V3(dir.x*rnd(2,9)+rnd(-2,2),rnd(0,3.5),dir.z*rnd(2,9)+rnd(-2,2)),{color:FX.bloodHex||0x7d0306,s:rnd(.25,.7),grow:1.6,life:rnd(.35,.9),g:1.5,op:.7});
     A.splat(1)}
     if(this.alive)this.damage(1e5,dir);if(this.rag)this.rag.impulse(point,dir.clone().multiplyScalar(14))}catch(e){}
   return r}}

/* =====================================================================================
   4. Aiming down sights while moving fast (bunny hopping): the sprint tilt no longer drags the sights off the eye
   ===================================================================================== */
function adsLevel(){if(!P.cur||!vModel)return;const a=VM.ads*VM.ads*(3-2*VM.ads);if(a>.001&&VM.run){vHolder.rotation.x+=VM.run*.2*a;vHolder.rotation.z*=1-a*.0}}

/* =====================================================================================
   5. Hands: jointed fingers that close round what they hold, a forearm that always runs back to the elbow,
      and a small rig that walks each hand to the part being worked (magazine, slide, handle, bolt, cylinder, shell, rocket)
   ===================================================================================== */
const HSG={},hSph=r=>{const k=Math.round(r*2e4);return HSG[k]||(HSG[k]=new T.SphereGeometry(r,10,8))};
function hSeg(g,len,r0,r1,mat){const m=new T.Mesh(new T.CylinderGeometry(r1,r0,len,10,1,true),mat);m.rotation.x=-Math.PI/2;m.position.z=-len/2;g.add(m);g.add(new T.Mesh(hSph(r0),mat));return m}
function hFinger(par,x,y,z,L,r){const a=new T.Group();a.position.set(x,y,z);par.add(a);hSeg(a,L[0],r,r*.94,GM.glove);const b=new T.Group();b.position.z=-L[0];a.add(b);hSeg(b,L[1],r*.94,r*.86,GM.skin);const c=new T.Group();c.position.z=-L[1];b.add(c);hSeg(c,L[2],r*.86,r*.76,GM.skin);const t=new T.Mesh(hSph(r*.76),GM.skin);t.position.z=-L[2];c.add(t);return[a,b,c]}
/* side +1 right, -1 left. Origin: the middle of the palm's inner face. Fingers point along -z, the palm faces -x*side, the thumb is on +y, the wrist on +z */
function mkHand(side){const g=new T.Group(),rig={side,f:[],t:[]},s=side;
  const palm=new T.Mesh(new T.CapsuleGeometry(.04,.024,4,12),GM.glove);palm.rotation.x=Math.PI/2;palm.scale.set(.34,1,1.06);palm.position.set(.0135*s,0,.004);g.add(palm);
  const kn=new T.Mesh(new T.CapsuleGeometry(.0125,.062,3,8),GM.glove);kn.position.set(.0135*s,0,-.043);g.add(kn);                                        /* knuckle ridge */
  const LEN=[[.04,.025,.021],[.044,.028,.022],[.041,.026,.021],[.033,.02,.018]],RAD=[.0098,.0102,.0096,.0086],Y=[.0315,.0105,-.0105,-.0305],Z=[-.046,-.05,-.047,-.04];
  for(let i=0;i<4;i++)rig.f.push(hFinger(g,(RAD[i]+.001)*s,Y[i],Z[i],LEN[i],RAD[i]));
  const th=new T.Mesh(hSph(.021),GM.glove);th.scale.set(.7,1,1.25);th.position.set(.012*s,.027,.03);g.add(th);                                           /* ball of the thumb */
  const t0=new T.Group();t0.position.set(.008*s,.035,.03);g.add(t0);hSeg(t0,.042,.0125,.0115,GM.glove);const t1=new T.Group();t1.position.z=-.042;t0.add(t1);hSeg(t1,.032,.0112,.0096,GM.skin);const tt=new T.Mesh(hSph(.0096),GM.skin);tt.position.z=-.032;t1.add(tt);rig.t=[t0,t1];
  const fo=new T.Group();fo.position.set(.0145*s,0,.054);g.add(fo);rig.fore=fo;const cz=(r0,r1,len,z,mat)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r0,len,14),mat);m.rotation.x=Math.PI/2;m.position.z=z+len/2;fo.add(m);return m};
  fo.add(new T.Mesh(hSph(.028),GM.glove));cz(.027,.031,.036,0,GM.glove);cz(.026,.028,.03,.034,GM.skin);cz(.04,.041,.02,.06,GM.sleeve);
  const sl=new T.Group();sl.position.z=.07;fo.add(sl);const sm=new T.Mesh(new T.CylinderGeometry(.062,.037,1,14),GM.sleeve);sm.rotation.x=Math.PI/2;sm.position.z=.5;sl.add(sm);rig.sleeve=sl;
  g.userData.rig=rig;return g}
const HP={
 trig:{f:[[.3,.85,.6],[1.3,1.3,.5],[1.32,1.3,.5],[1.36,1.3,.5]],t:[.15,1.2,0,-.95]},
 fist:{f:[[1.22,1.3,.5],[1.28,1.3,.5],[1.3,1.3,.5],[1.34,1.3,.5]],t:[.1,1.2,0,-.6]},
 wrap:{f:[[1.05,1.1,.45],[1.1,1.1,.45],[1.1,1.1,.45],[1.12,1.1,.45]],t:[.2,1,0,-.7]},
 cup:{f:[[.85,.75,.4],[.9,.75,.4],[.9,.75,.4],[.9,.75,.4]],t:[0,1.35,0,.45]},
 pinch:{f:[[.6,.85,.45],[1.3,1.4,.6],[1.35,1.4,.6],[1.4,1.4,.6]],t:[0,.8,0,.3]},
 over:{f:[[.9,.9,.4],[.95,.9,.4],[.95,.9,.4],[.95,.9,.4]],t:[0,1.35,0,.3]},
 flat:{f:[[.3,.35,.2],[.3,.35,.2],[.3,.35,.2],[.34,.35,.2]],t:[0,.7,0,.15]}};
function hApply(rig,ps){const s=rig.side;for(let i=0;i<4;i++)for(let j=0;j<3;j++)rig.f[i][j].rotation.y=ps.f[i][j]*s;rig.t[0].rotation.set(ps.t[0],ps.t[1]*s,ps.t[2]*s);rig.t[1].rotation.y=ps.t[3]*s}
function hMix(a,b,k){if(k>=1||a===b)return b;const o={f:[],t:[]};for(let i=0;i<4;i++){o.f.push([0,0,0]);for(let j=0;j<3;j++)o.f[i][j]=a.f[i][j]+(b.f[i][j]-a.f[i][j])*k}for(let j=0;j<4;j++)o.t[j]=a.t[j]+(b.t[j]-a.t[j])*k;return o}
const hBasis=(X,Y,Z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V3(...X),V3(...Y),V3(...Z)));
const hRake=(a,yaw=0,roll=0)=>new T.Quaternion().setFromEuler(new T.Euler(a,yaw,roll,'YXZ'));
/* left-hand attitudes: cup = palm up under something, fingers going up its far side; over = palm down on top; under = palm up, fingers forward */
const HQ={id:new T.Quaternion(),cup:hBasis([0,1,0],[0,0,-1],[-1,0,0]),over:hBasis([0,-1,0],[0,0,1],[-1,0,0]),under:hBasis([0,1,0],[-1,0,0],[0,0,1])};
const HT={p:V3(),e:V3(),d:V3(),z:V3(0,0,1),EL:{R:V3(.42,-.64,.3),L:V3(-.4,-.64,.2)}};
function handRest(id,cfg,u){const D=GUNS[id],pis=!!D.pistol,hw=(id==='glock'||id==='g18')?.0195:id==='rpg'?.015:.0165,rk=pis?-.3:id==='rpg'?-.16:-.36,r=u.right,l=u.left;
  u.rest={R:{p:V3(r[0]+hw,r[1]+(pis?.006:-.002),r[2]+(pis?.004:.01)),q:hRake(rk),pose:HP.trig}};
  if(pis)u.rest.L={p:V3(-(hw+.02),r[1]-.012,r[2]-.002),q:hRake(rk,-.2),pose:HP.wrap};
  else if(u.leftPose==='vgrip')u.rest.L={p:V3(l[0]-.0165,l[1]-.012,l[2]+.014),q:hRake(id==='rpg'?-.16:-.08),pose:HP.fist};
  else{const R_=u.leftR||.03;u.rest.L={p:V3(l[0]-.016,l[1]-R_-.002,l[2]),q:HQ.cup,pose:HP.cup,follow:u.leftParent||null}}}
function hTarget(u,k,name){const r=u.rest[k],t=name==='rest'?null:u.tg[name],p=HT.p;if(!t){if(r.follow){p.copy(r.p).add(r.follow.position);return{p,q:r.q,pose:r.pose}}return r}
  if(t.obj){p.copy(t.pt);t.obj.localToWorld(p);u.gun.worldToLocal(p)}else p.copy(t.pt);return{p,q:t.q,pose:t.pose}}
function handsSolve(dt){const u=inspectU();if(!u||!u.hands)return;vHolder.updateMatrixWorld(true);
  for(const k of ['R','L']){const h=u.hands[k],want=h.want!=='rest'&&u.tg[h.want]?h.want:'rest';
    if(want!==h.tgt){h.from={p:h.g.position.clone(),q:h.g.quaternion.clone(),ps:h.ps};h.tgt=want;h.k=0}
    const G_=hTarget(u,k,h.tgt);
    if(h.k<1){h.k=Math.min(1,h.k+dt/.17);const e=h.k*h.k*(3-2*h.k);h.g.position.lerpVectors(h.from.p,G_.p,e);h.g.position.y-=Math.sin(Math.PI*e)*Math.min(.03,h.from.p.distanceTo(G_.p)*.18);h.g.quaternion.slerpQuaternions(h.from.q,G_.q,e);h.ps=hMix(h.from.ps,G_.pose,e)}
    else{h.g.position.copy(G_.p);h.g.quaternion.copy(G_.q);h.ps=G_.pose}
    hApply(h.rig,h.ps);h.g.updateMatrixWorld(true);const f=h.rig.fore,el=HT.e.copy(HT.EL[k]);h.g.worldToLocal(el);HT.d.copy(el).sub(f.position);const len=HT.d.length();f.quaternion.setFromUnitVectors(HT.z,HT.d.normalize());h.rig.sleeve.scale.z=Math.max(.1,len-.07);h.want='rest'}}

/* ---------- what each weapon has inside, what the hands can take hold of, and the loose things they carry ---------- */
function gunExtras(id,cfg,u,gun){gun.updateMatrixWorld(true);const D=GUNS[id],I=(u.slide&&u.slide.parent)||gun,cu=GM.copper||(GM.copper=flat('#b5673c',.32,.95)),pis=!!D.pistol;
  const tg=(name,obj,at,q,pose)=>{const pt=V3(at[0],at[1],at[2]);if(obj){gun.localToWorld(pt);obj.updateMatrixWorld(true);obj.worldToLocal(pt)}u.tg[name]={obj,pt,q,pose}};
  const round=(g,r,len,x,y,z,bl=.42,neck)=>{const c=new T.Group();c.position.set(x,y,z);g.add(c);tube(c,r,len,GM.brass,0,0,0);tube(c,r*1.08,len*.06,GM.brass,0,0,len*.5);if(neck){part(c,new T.CylinderGeometry(r*.62,r,len*.14,10),GM.brass,0,0,-len*.57,-Math.PI/2);tube(c,r*.62,len*.14,GM.brass,0,0,-len*.71);part(c,new T.CylinderGeometry(r*.12,r*.6,len*bl,10),cu,0,0,-len*(.78+bl/2),-Math.PI/2)}else part(c,new T.CylinderGeometry(r*.3,r*.9,len*bl,10),cu,0,0,-len*(.5+bl/2),-Math.PI/2);return c};
  const mb=new T.Box3().setFromObject(u.mag),mc=mb.getCenter(V3()),hasMag=isFinite(mc.x)&&mb.max.y>mb.min.y;
  const magTop=(w,top,f0,f1,ext,rake,rr,rl,neck)=>{prof(u.mag,[[f0,top],[f1,top],[f1+rake*ext,top+ext],[f0+rake*ext,top+ext]],w*.94,GM.alu,.002);round(u.mag,rr,rl,0,top+ext+rr*.6,-((f0+f1)/2+rake*ext),.42,neck);bx(u.mag,w*.5,.004,(f1-f0)*.8,GM.poly,0,top+ext-.001,-((f0+f1)/2+rake*ext))};
  const bcg=(w,h,d,x,y,z)=>{u.bcg=new T.Group();I.add(u.bcg);bx(u.bcg,w,h,d,GM.steel,x,y,z);bx(u.bcg,w*1.2,h*.5,d*.16,GM.dark,x,y,z-d*.3)};
  if(u.charge)u.charge.userData.z0=u.charge.position.z;
  if(id==='glock'||id==='g18'){tube(I,.0062,.168,GM.steel,0,.041,-.049);tube(I,.003,.125,GM.steel,0,.0283,-.068);for(let k=0;k<11;k++)part(I,new T.TorusGeometry(.0044,.0009,5,12),GM.steel,0,.0283,-.012-k*.0105);bx(I,.017,.017,.034,GM.steel,0,.044,.004);
    magTop(.021,-.07,-.06,-.024,.085,.4,.0047,.019);tg('mag',u.mag,[0,mb.min.y-.004,-(mc.z*-1)+.012],HQ.under,HP.flat);tg('slide',u.slide,[0,.0605,.018],HQ.over,HP.over)}
  if(id==='deagle'){tube(gun,.0095,.07,GM.steel,0,.047,-.035);bx(gun,.02,.02,.03,GM.steel,0,.046,.02);magTop(.023,-.075,-.066,-.022,.09,.4,.0058,.024);tg('mag',u.mag,[0,mb.min.y-.004,mc.z+.012],HQ.under,HP.flat);tg('slide',u.slide,[0,.0685,.03],HQ.over,HP.over)}
  if(id==='taser'){tg('mag',u.mag,[-.02,.038,-.078],HQ.id,HP.wrap)}
  if(id==='sw500'){u.noses=u.rounds.map(rd=>part(rd,new T.CylinderGeometry(.0022,.0058,.012,10),cu,0,0,-.027,-Math.PI/2));tg('cyl',null,[-.05,-.012,-.0455],HQ.cup,HP.cup);const r=round(gun,.0062,.04,0,0,0,.34);r.visible=false;u.props.round=r;tg('round',r,[-.028,-.03,.07],HQ.id,HP.pinch)}
  if(id==='m4'){bcg(.0022,.013,.056,.0206,.05,-.05);bx(gun,.0022,.016,.062,GM.alu,.0222,.031,-.05,0,0,.45);magTop(.024,-.035,.062,.112,.05,0,.0046,.04,true);tg('charge',u.charge,[0,.077,.082],HQ.over,HP.over)}
  if(id==='ak'){bcg(.0022,.011,.07,.0182,.05,-.03);magTop(.025,0,.076,.128,.03,0,.0055,.034,true);tg('charge',u.charge,[.004,.077,-.04],HQ.over,HP.over)}
  if(id==='mp5'){bcg(.0022,.012,.044,.0189,.05,-.03);magTop(.021,-.012,.072,.108,.03,0,.0047,.019);tg('charge',u.charge,[-.04,.058,-.246],HQ.id,HP.fist)}
  if(id==='hk91'){bcg(.0022,.012,.054,.0187,.048,-.12);bx(u.mag,.024,.04,.058,GM.steel,0,.014,-.105);round(u.mag,.0058,.045,0,.037,-.1,.3,true);tg('charge',u.charge,[-.038,.056,-.43],HQ.id,HP.fist)}
  if(id==='m1014'){bcg(.0022,.016,.064,.0206,.036,-.03);tg('charge',u.charge,[.004,.07,-.05],HQ.over,HP.over)}
  if(id==='m249'){tg('charge',u.charge,[.006,.09,-.06],HQ.over,HP.over);tg('mag',u.mag,[mb.min.x-.002,mc.y,mc.z+.02],hRake(-.05),HP.wrap)}
  if(id==='awp'){magTop(.03,-.03,.082,.15,.035,0,.006,.055,true);u.chRound=round(gun,.0058,.05,.006,.054,-.05,.3,true);tg('bolt',u.bolt,[.077,.03,.108],hRake(-.15),HP.wrap)}
  if(id==='m99'){u.chRound=round(gun,.0085,.085,.006,.05,.085,.3,true);tg('bolt',u.bolt,[.081,.04,.228],hRake(-.15),HP.wrap);const r=round(gun,.0095,.095,0,0,0,.3,true);r.visible=false;u.props.round=r;tg('round',r,[.03,-.032,.075],hRake(-.1),HP.pinch)}
  if(id==='pump'||id==='m1014'){const s=new T.Group();gun.add(s);tube(s,.0098,.05,M.red,0,0,-.008);tube(s,.0101,.014,GM.brass,0,0,.024);s.visible=false;u.props.shell=s;tg('shell',s,[0,-.013,.068],HQ.under,HP.flat)}
  if(id==='rpg'){tg('mag',u.mag,[-.016,-.008,-.55],HQ.cup,HP.cup)}
  if(!u.tg.mag&&hasMag&&id!=='sw500'&&id!=='pump'&&id!=='m1014'&&id!=='m99')tg('mag',u.mag,[mb.min.x-.002,mc.y-.005,mc.z+.02],hRake(-.05),HP.wrap)}
buildViewGun=function(id,cfg){const root=new T.Group(),gun=buildGunFull(id,cfg),u=gun.userData;root.add(gun);root.userData=u;u.gun=gun;
  const R=mkHand(1),L=mkHand(-1);gun.add(R,L);u.leftHand=L;u.rightHand=R;u.hands={R:{g:R,rig:R.userData.rig,tgt:'rest',k:1,want:'rest'},L:{g:L,rig:L.userData.rig,tgt:'rest',k:1,want:'rest'}};u.tg={};u.props={};
  try{gunExtras(id,cfg,u,gun)}catch(e){console.error(e)}handRest(id,cfg,u);
  for(const k of ['R','L']){const h=u.hands[k],r=u.rest[k];h.g.position.copy(r.p);h.g.quaternion.copy(r.q);h.ps=r.pose;hApply(h.rig,r.pose)}
  root.traverse(o=>{if(o.isMesh)o.castShadow=false});return root};

/* ---------- reloads: the parts move, and a hand is on every part that moves ---------- */
const RL={on:false,last:0,emp:false,need:1,ej:false};
const RP={ak:{rock:.3,pull:.07},m4:{pull:.065},mp5:{pull:.05},hk91:{pull:.07},m249:{always:true,away:[-.22,-.4,.1],pull:.05},taser:{out:[0,0,-1],away:[-.12,-.36,.22]},glock:{out:[0,-.92,.38]},g18:{out:[0,-.92,.38]},deagle:{out:[0,-.92,.38]}};
const RKIND={pump:'shell',m1014:'shell',sw500:'revolver',rpg:'rocket',m99:'single'};
function rlChg(u,d){if(u.charge)u.charge.position.z=u.charge.userData.z0+d}
function rlCase(x,y,z,r,len){try{camera.updateMatrixWorld();const c=new T.Mesh(new T.CylinderGeometry(r,r,len,8),GM.brass);c.position.copy(V3(x,y,z).applyMatrix4(camera.matrixWorld));W.scene.add(c);debris(c,V3(rnd(-.6,.6),rnd(-.2,.6),rnd(-.6,.6)),V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),8,r)}catch(e){}}
const RLP={pis:{roll:-.38,pitch:.3,yaw:.15,x:-.03,y:.085,z:0},rif:{roll:-.4,pitch:.25,yaw:.25,x:-.05,y:.07,z:-.05},shell:{roll:-.8,pitch:.25,yaw:.1,x:-.02,y:.075,z:.04},rocket:{roll:0,pitch:-.16,yaw:.5,x:.06,y:0,z:.14},single:{roll:.32,pitch:.1,yaw:-.22,x:-.03,y:.05,z:.03},rev:{roll:-.4,pitch:0,yaw:.15,x:-.03,y:.075,z:0}};
const RLA={
 mag(u,id,t,L,R){const m=u.mag,q=RP[id]||{},out=q.out||[0,-1,0],aw=q.away||[-.1,-.42,.12],a=ism(.13,.24,t)*(1-ism(.56,.68,t)),b=ism(.22,.34,t)*(1-ism(.44,.58,t)),d=.11*a;
   m.position.set(out[0]*d+aw[0]*b,out[1]*d+aw[1]*b,out[2]*d+aw[2]*b);m.rotation.x=q.rock?-q.rock*a*(1-b):0;if(t>.05&&t<.72)L.want='mag';vHolder.position.y+=ipl(.66,.69,.7,.74,t)*.006;
   RL.tg=t<.74?1:0;RL.ps=GUNS[id].pistol?RLP.pis:RLP.rif;                                                                                                      /* turned and brought up so the magazine well is in view */
   if(u.charge){if(RL.emp||q.always){rlChg(u,ipl(.8,.86,.88,.93,t)*(q.pull||.06));if(t>.74&&t<.95)L.want='charge'}}
   else if(u.slide){if(RL.emp){if(t>.76)L.want='slide';u.slide.position.z+=.006*ipl(.84,.9,.92,.97,t)}}
   else if(u.bolt){const c=ipl(.74,.82,.86,.94,t);u.bolt.position.z+=c*.085;vHolder.rotation.z+=c*.2;if(t>.68&&t<.97)R.want='bolt'}},
 shell(u,id,t,L,R){const s=u.props.shell,n=id==='pump'?1:Math.max(1,Math.min(4,RL.need)),a0=id==='pump'?0:.06,a1=id==='pump'?1:.84,x=clamp((t-a0)/(a1-a0),0,.9999)*n,k=x-Math.floor(x),on=t>=a0&&t<a1;
   const off=V3(-.09,-.36,.13),port=V3(0,-.036,-.03),inn=V3(0,-.006,-.115),e1=ism(.05,.5,k),e2=ism(.52,.8,k);s.visible=on&&k<.82;s.position.copy(off).lerp(port,e1).lerp(inn,e2);if(on&&k<.92)L.want='shell';RL.tg=on?1:0;RL.ps=RLP.shell;
   if(id==='m1014'&&RL.emp){rlChg(u,ipl(.87,.91,.93,.97,t)*.05);if(t>.84)L.want='charge'}},
 rocket(u,id,t,L,R){const m=u.mag,e=ipl(.1,.3,.8,.95,t);m.visible=t>.14;m.position.set(-.2,-.45,.35).lerp(V3(0,0,-.34),ism(.15,.5,t)).lerp(V3(0,0,0),ism(.56,.78,t));RL.tg=t>.06&&t<.84?1:0;RL.ps=RLP.rocket;if(t>.12&&t<.86)L.want='mag'},
 single(u,id,t,L,R){const o=ism(.1,.2,t)*(1-ism(.76,.86,t)),r=u.props.round;RL.tg=t<.9?1:0;RL.ps=RLP.single;u.bolt.position.z+=.09*o;vHolder.rotation.z+=.22*o;if(t<.3||t>.68)R.want='bolt';if(!RL.ej&&t>.2){RL.ej=true;rlCase(.2,-.12,-.4,.009,.09)}
   r.visible=t>.3&&t<.66;r.position.set(.24,-.36,.28).lerp(V3(.075,.052,.07),ism(.32,.52,t)).lerp(V3(.004,.052,.075),ism(.55,.66,t));if(t>=.3&&t<=.68)R.want='round'},
 revolver(u,id,t,L,R){const arm=u.cylArm,cyl=u.cyl,r=u.props.round,n=Math.max(1,Math.min(5,RL.need)),o=ism(.06,.14,t)*(1-ism(.88,.95,t)),ej=ipl(.17,.21,.24,.29,t);RL.tg=t<.95?1:0;RL.ps=RLP.rev;arm.rotation.z=1.35*o;u.rod.position.z=.022*ej;u.star.position.z=.033+.022*ej;
   vHolder.rotation.x+=.85*ipl(.12,.18,.27,.33,t)-.2*ipl(.3,.38,.86,.93,t);
   if(!RL.ej&&t>.2){RL.ej=true;for(let i=0;i<5;i++)rlCase(-.02+rnd(-.02,.02),-.1,-.33,.0062,.04);try{A.click(0,2600,.2)}catch(e){}}
   const x=clamp((t-.36)/(.86-.36),0,.9999)*n,i=Math.floor(x),k=x-i,loading=t>=.36&&t<.86;cyl.rotation.z=t<.36?0:-(i+ism(.8,1,k))*1.2566;
   if(t>.2)u.noses.forEach(o=>o.visible=true);
   u.rounds.forEach((g,j)=>{g.visible=t<.2||(t>=.36&&(j<i||(j===i&&k>.74)))||t>=.86&&j<n});
   if(loading){const a=i/5*6.2832,p=V3(Math.sin(a)*.0175,Math.cos(a)*.0175,.036);vHolder.updateMatrixWorld(true);cyl.updateMatrixWorld(true);cyl.localToWorld(p);u.gun.worldToLocal(p);const back=p.clone().add(V3(0,0,.06));
     r.visible=k<.74;r.position.set(-.12,-.3,.16).lerp(back,ism(.04,.42,k)).lerp(p.add(V3(0,0,-.022)),ism(.48,.74,k));if(k<.82)L.want='round'}else r.visible=false;
   if(t>.03&&t<.34||t>.84&&t<.97)L.want='cyl'}};
function rlReset(u){if(u.cylArm){u.cylArm.rotation.z=0;u.cyl.rotation.z=0;u.star.position.z=.033;u.rod.position.z=0;u.rounds.forEach(g=>g.visible=true);u.noses.forEach(o=>o.visible=true);u.cylA=0}for(const k in u.props)u.props[k].visible=false;if(u.mag){u.mag.rotation.x=0;u.mag.visible=true}rlChg(u,0)}
/* what a hand should be on during each inspect: [from, to, hand, part] in seconds */
const INSP_H={glock:[[.55,1.3,'L','slide']],g18:[[.45,1.4,'L','mag']],deagle:[[.55,1.8,'L','slide']],sw500:[[.55,3.36,'L','cyl']],mp5:[[.4,1.95,'L','charge']],m4:[[.55,1.66,'L','mag']],ak:[[.65,1.26,'L','charge'],[1.85,2.66,'L','mag']],hk91:[[.75,1.6,'L','charge']],
  m1014:[[.6,1.26,'L','charge']],awp:[[.65,1.82,'R','bolt']],m99:[[.75,1.96,'R','bolt']],m249:[[.85,1.86,'L','mag'],[1.9,2.46,'L','charge']],rpg:[[.85,2.06,'L','mag']],taser:[]};
function gunAnim(dt){const u=inspectU();if(!u||!u.hands||!P.cur||!P.inv[P.cur])return;const id=P.cur,w=P.inv[id],L=u.hands.L,R=u.hands.R,cyc=VM.cycle<.08?Math.sin(VM.cycle/.08*Math.PI):0;
  if(VM.reload>0&&VM.reloadDur>0){if(!RL.on||VM.reload>RL.last+.01){RL.on=true;RL.ej=false;RL.emp=w.ammo===0;try{RL.need=Math.max(1,Math.min(stats().mag-w.ammo,w.reserve))}catch(e){RL.need=1}}RL.last=VM.reload;
    const t=clamp(1-VM.reload/VM.reloadDur,0,1),env=Math.sin(Math.PI*t);u.mag.position.set(0,0,0);RL.tg=0;
    /* the stock reload sway is taken back out; each routine sets its own attitude */if(id==='pump'){vHolder.rotation.z-=env*.5;vHolder.rotation.x-=env*.15}else{vHolder.rotation.x-=env*.28;vHolder.rotation.z-=env*.55;vHolder.position.y+=env*.03}
    try{RLA[RKIND[id]||'mag'](u,id,t,L,R)}catch(e){}}
  else{RL.tg=0;if(RL.on){RL.on=false;rlReset(u)}
    if(id==='rpg')u.mag.visible=w.ammo>0;
    if(u.cylArm&&!INSP.on){/* the cylinder indexes one chamber per shot; fired chambers show an empty case */const fired=clamp(GUNS.sw500.mag-w.ammo,0,5),ta=-fired*1.2566;u.cylA=u.cylA===undefined?ta:u.cylA+(ta-u.cylA)*Math.min(1,dt*30);u.cyl.rotation.z=u.cylA;u.noses.forEach((o,j)=>o.visible=j>=fired)}
    if(!INSP.on&&(id==='ak'||id==='m1014'))rlChg(u,cyc*.05);
    if(u.bolt&&VM.cycle>.36&&VM.cycle<1.16&&!INSP.on&&id!=='m99')R.want='bolt';
    if(INSP.on)for(const s of INSP_H[id]||[])if(INSP.t>=s[0]&&INSP.t<=s[1])u.hands[s[2]].want=s[3]}
  RL.e=(RL.e||0)+(RL.tg-(RL.e||0))*Math.min(1,dt*9);if(RL.e>.002&&RL.ps){const e=RL.e,q=RL.ps;vHolder.rotation.z+=q.roll*e;vHolder.rotation.x+=q.pitch*e;vHolder.rotation.y+=q.yaw*e;vHolder.position.x+=q.x*e;vHolder.position.y+=q.y*e;vHolder.position.z+=q.z*e}
  if(u.bcg)u.bcg.position.z=(u.charge?u.charge.position.z-u.charge.userData.z0:0)+(id==='ak'||id==='m1014'?0:cyc*.05);
  if(u.chRound)u.chRound.visible=u.bolt.position.z>.03&&(w.ammo>0||RL.on)}
/* a revolver keeps its brass, a rocket and a stun cartridge leave none */
let NOCASE=false;{const _f=fire;fire=function(){NOCASE=P.cur==='sw500'||P.cur==='rpg'||P.cur==='taser';try{return _f()}finally{NOCASE=false}};const _d=debris;debris=function(o,...a){if(NOCASE&&o&&o.material===GM.brass){o.parent&&o.parent.remove(o);return}return _d(o,...a)}}
GUNS.sw500.reload=3.8;GUNS.m99.reload=3;GUNS.rpg.reload=3.2;
{const _up=update;update=function(dt){_up(dt);try{gunAnim(dt);adsLevel();handsSolve(dt)}catch(e){console.error(e)}}}

/* =====================================================================================
   6. Gun finishes: parkerised steel, brushed bare metal, stippled polymer. One small tiled detail map each,
      used for colour, roughness and relief.
   ===================================================================================== */
(function(){const mk=kind=>{const c=canvas(256),x=c.getContext('2d'),d=x.createImageData(256,256),a=d.data;let row=0;
    for(let i=0;i<65536;i++){if(i%256===0)row=Math.random();let v;if(kind==='brushed')v=206+row*34+Math.random()*14;else if(kind==='poly')v=(((i>>1)+(i>>9))%2?226:204)+Math.random()*26;else v=212+Math.random()*40;a[i*4]=a[i*4+1]=a[i*4+2]=v;a[i*4+3]=255}x.putImageData(d,0,0);
    if(kind!=='poly'){for(let i=0;i<70;i++){x.strokeStyle=`rgba(255,255,255,${rnd(.05,.3)})`;x.lineWidth=rnd(.4,1.2);const px=rnd(0,256),py=rnd(0,256),an=kind==='brushed'?rnd(-.1,.1):rnd(0,6.3),l=rnd(6,60);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(an)*l,py+Math.sin(an)*l);x.stroke()}
      for(let i=0;i<26;i++){const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(0,0,0,${rnd(.05,.16)})`);g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(rnd(0,256),rnd(0,256));x.scale(rnd(8,34),rnd(8,34));x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()}}
    const t=texOf(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7,7);return t},TX={park:mk('park'),brushed:mk('brushed'),poly:mk('poly')};
  const put=(m,k,b)=>{if(!m||m.map)return;m.map=TX[k];m.roughnessMap=TX[k];m.bumpMap=TX[k];m.bumpScale=b;m.needsUpdate=true};
  try{put(GM.poly,'poly',.0009);put(GM.fde,'poly',.0009);put(GM.green,'poly',.0009);put(GM.slide,'park',.0005);put(GM.alu,'park',.0005);put(GM.opt,'park',.0004);put(GM.tubeMat,'park',.0004);put(GM.steel,'brushed',.0004);put(GM.brass,'brushed',.0003);
    GM.stainless=GM.stainless||flat('#c6c9cd',.3,.92,{envMapIntensity:1.3});put(GM.stainless,'brushed',.0004)}catch(e){console.error(e)}})();

/* =====================================================================================
   7. A dropped gun is as long as it looks: every part of it is kept out of walls, not just its middle
   ===================================================================================== */
function dropFit(p){const m=p.mesh,u=m.userData;if(u.hl===undefined){const q=m.quaternion.clone(),ps=m.position.clone();m.quaternion.identity();m.position.set(0,0,0);m.updateMatrixWorld(true);const b=new T.Box3().setFromObject(m);u.z0=b.min.z;u.z1=b.max.z;u.x0=b.min.x;u.x1=b.max.x;u.y0=b.min.y;u.y1=b.max.y;u.hl=(b.max.z-b.min.z)/2;u.hr=Math.max(.02,Math.min(b.max.x-b.min.x,b.max.y-b.min.y)/2);m.quaternion.copy(q);m.position.copy(ps)}
  m.updateMatrixWorld(true);const r0=u.hr+.012,n=Math.max(3,Math.ceil(u.hl*2/.12)+1),e=.014,cx=(u.x0+u.x1)/2,cy=(u.y0+u.y1)/2;let moved=false,up=false;
  /* the middle line of the gun, and the four long edges of its box, so a magazine or stock sticking out to the side is kept out of the floor too */
  const K=[[cx,cy,r0],[u.x0+e,u.y0+e,e],[u.x1-e,u.y0+e,e],[u.x0+e,u.y1-e,e],[u.x1-e,u.y1-e,e]];
  for(let pass=0;pass<2;pass++)for(let i=0;i<n;i++)for(const[kx,ky,r]of K){const s=V3(kx,ky,u.z0+(u.z1-u.z0)*i/(n-1));m.localToWorld(s);
    if(s.y-r<0){m.position.y+=r-s.y;if(p.v&&p.v.y<0)p.v.y*=-.25;if(p.av)p.av.multiplyScalar(.8);moved=true;up=true;m.updateMatrixWorld(true);continue}
    const b=W.near(s.x,s.z,r,b=>!b.obb&&!b.dead&&s.x+r>b.x0&&s.x-r<b.x1&&s.z+r>b.z0&&s.z-r<b.z1&&s.y+r>b.y0&&s.y-r<b.y1?b:null);if(!b)continue;
    /* out by the shortest way */const dx0=s.x+r-b.x0,dx1=b.x1-(s.x-r),dz0=s.z+r-b.z0,dz1=b.z1-(s.z-r),dy1=b.y1-(s.y-r),mn=Math.min(dx0,dx1,dz0,dz1,dy1),q=m.position;
    if(mn===dy1){q.y+=dy1;up=true;if(p.v&&p.v.y<0)p.v.y*=-.25}else if(mn===dx0){q.x-=dx0;if(p.v&&p.v.x>0)p.v.x*=-.4}else if(mn===dx1){q.x+=dx1;if(p.v&&p.v.x<0)p.v.x*=-.4}else if(mn===dz0){q.z-=dz0;if(p.v&&p.v.z>0)p.v.z*=-.4}else{q.z+=dz1;if(p.v&&p.v.z<0)p.v.z*=-.4}
    if(p.av)p.av.multiplyScalar(.6);moved=true;m.updateMatrixWorld(true)}
  if(up&&!p.rest&&p.v){/* scraping along the ground slows it */p.v.x*=.8;p.v.z*=.8;p.hold=(p.hold||0)+1}else if(!up)p.hold=0;
  /* held up by an end or a corner and barely moving: let it fall flat */if(up&&!p.rest&&p.v&&(p.v.length()<1.3||p.hold>20)){p.rest=true;p.st=0;p.gy=W.ground(m.position.x,m.position.z,m.position.y+.2,.08)}
  if(moved&&p.rest)p.gy=W.ground(m.position.x,m.position.z,m.position.y+.2,.08)}
{const _dt=dropTick;dropTick=function(dt){_dt(dt);for(const p of DROP.list)if(p.w===W&&(!p.rest||p.st<.7))try{dropFit(p)}catch(e){}}}

/* =====================================================================================
   8. The house: a ceiling and roof you cannot walk through, and walls, ceiling and roof that come apart under fire.
      Map edges are whatever is built there (fences, cliffs, sea); the invisible wall is gone.
   ===================================================================================== */
{const _h=MAPS.house;MAPS.house=function(w,s){const geo=w.geo,box=w.box;
   w.geo=function(g,...a){if(g&&g.parameters&&g.parameters.width===17.4&&g.parameters.depth===7.4)return;return geo.call(this,g,...a)};
   w.box=function(x,y,z,W_,h,d,mat,o={}){if(o.col!==false&&h>=2&&Math.min(W_,d)<=.35&&Math.max(W_,d)>2.6&&!o.ry&&Math.abs(x)<9&&Math.abs(z)<7){const ax=W_>d,L=ax?W_:d,n=Math.ceil(L/2),sl=L/n;
       for(let i=0;i<n;i++){const c=-L/2+(i+.5)*sl;for(const yy of [y-h/4,y+h/4])box.call(this,ax?x+c:x,yy,ax?z:z+c,ax?sl:W_,h/2,ax?d:sl,mat,o)}return}
     return box.call(this,x,y,z,W_,h,d,mat,o)};
   try{_h(w,s)}finally{w.geo=geo;w.box=box}
   w.open=true;w.roofCols=[];for(let x=-7;x<=7;x+=2)for(let z=-5;z<=5;z+=2)w.box(x,3.2,z,2,.2,2,M.plaster,{s:3});
   const ang=.47,sn=Math.sin(ang),cs=Math.cos(ang);for(const sd of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<3;j++){const cx=-7.25+i*2.9,lz=(j-1)*2.47,y=4.65-lz*sn*sd,z=sd*3.15+lz*cs;
     w.geo(new T.BoxGeometry(2.9,.2,2.47),M.roof,cx,y,z,sd*ang,0,0);
     for(let k=0;k<3;k++){const l2=lz+(k-1)*.823,yy=4.65-l2*sn*sd,zz=sd*3.15+l2*cs,b=w.collide(cx,yy-.1,zz,2.9,.42,.823*cs+.02);w.roofCols.push({b,x:cx,y:yy,z:zz})}}}}
{const _bl=blast;blast=function(p,R){_bl(p,R);if(W.roofCols)for(const c of W.roofCols)if(!c.b.dead&&Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z)<R*.62)c.b.dead=true}}

/* =====================================================================================
   9. Sandbox: spawn basketballs and hoops anywhere
   ===================================================================================== */
const BBX={balls:[],cur:null};
function bbAdopt(){if(BB.ball&&BB.ball.parent&&!BBX.balls.some(o=>o.m===BB.ball))BBX.balls.push(BBX.cur={m:BB.ball,v:BB.vel,home:BB.home||BB.ball.position.clone()})}
function bbUse(o){BB.ball=o.m;BB.vel=o.v;BB.home=o.home;BB.idle=0;BBX.cur=o}
function bbNew(x,y,z){bbAdopt();const b=new T.Mesh(new T.SphereGeometry(.122,20,14),new T.MeshStandardMaterial({map:bbTex(),roughness:.85}));b.castShadow=true;b.position.set(x,y,z);W.scene.add(b);const o={m:b,v:V3(),home:V3(x,y,z),spawned:true};BBX.balls.push(o);if(!BB.ball||!BB.ball.parent)bbUse(o);return o}
function bbHoopNew(x,z,sd){const g=new T.Group(),add=(geo,mat,px,py,pz,rx=0)=>{const m=new T.Mesh(geo,mat);m.position.set(px,py,pz);m.rotation.x=rx;m.castShadow=true;g.add(m);return m},wh=flat('#f2f2f2',.6),or=flat('#e2571c',.5,.4);
  add(new T.CylinderGeometry(.07,.09,3.3,12),M.steel,x+sd*1.0,1.65,z);add(new T.BoxGeometry(.78,.09,.09),M.steel,x+sd*.64,3.05,z);add(new T.BoxGeometry(.05,1.15,1.75),wh,x+sd*.275,3.1,z);add(new T.BoxGeometry(.052,.48,.62),or,x+sd*.272,2.92,z).scale.set(1,1,1);
  add(new T.BoxGeometry(.054,.42,.56),wh,x+sd*.27,2.92,z);add(new T.TorusGeometry(.23,.013,8,24),or,x,2.7,z,Math.PI/2);add(new T.BoxGeometry(.4,.08,.6),M.concrete,x+sd*1.0,.04,z);
  const n=new T.Mesh(new T.CylinderGeometry(.23,.13,.42,12,3,true),new T.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.75}));n.position.set(x,2.49,z);g.add(n);W.scene.add(g);const col=W.collide(x+sd*1.0,1.65,z,.2,3.3,.2,true);
  BB.hoops.push({x,y:2.7,z,sd,bx:x+sd*.25,net:n,spawned:true,g,col})}
/* "Clear spawned things" takes the balls and hoops you placed with it; a court that came with the map stays */
function bbClear(){try{for(let i=BB.hoops.length-1;i>=0;i--){const h=BB.hoops[i];if(!h.spawned)continue;if(h.g)W.scene.remove(h.g);if(h.col){h.col.dead=true;h.col.y0=-60;h.col.y1=-59}BB.hoops.splice(i,1)}
    const gone=BBX.balls.filter(o=>o.spawned);for(const o of gone){W.scene.remove(o.m);if(o.m.geometry)o.m.geometry.dispose()}BBX.balls=BBX.balls.filter(o=>!o.spawned);
    if(gone.some(o=>o.m===BB.ball)){BB.held=false;BB.shot=false;BBX.cur=null;if(BBX.balls.length)bbUse(BBX.balls[0])}}catch(e){console.warn('bbClear',e)}}
addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('[data-c]'))bbClear()},true);
function bbMini(o,dt){const p=o.m.position,v=o.v,r=.122,g0=W.ground(p.x,p.z,p.y+.25,r);if(v.lengthSq()<1e-4&&p.y<=g0+r+.003)return;v.y-=9.8*dt;const nx=p.x+v.x*dt,nz=p.z+v.z*dt;if(W.blocked(nx,nz,p.y-r,r*2,r)){v.x*=-.55;v.z*=-.55}else{p.x=nx;p.z=nz}
  let ny=p.y+v.y*dt;const gy=W.ground(p.x,p.z,p.y+.25,r);if(ny-r<gy){ny=gy+r;if(v.y<-1.1){v.y=-v.y*.74;v.x*=.86;v.z*=.86}else{v.y=0;const f=Math.max(0,1-dt*1.6);v.x*=f;v.z*=f;if(Math.hypot(v.x,v.z)<.03)v.set(0,0,0)}}p.y=ny;
  if(!P.car){const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz);if(d<.42&&p.y-P.pos.y<1){const k=d||1;v.x+=dx/k*2.2;v.z+=dz/k*2.2;v.y=Math.max(v.y,1.2)}}}
SPAWNS.push(['Sports',[['Basketball','bball'],['Basketball hoop','hoop']]]);
{const _st=spawnThing;spawnThing=function(kind,arg){if(kind!=='bball'&&kind!=='hoop')return _st(kind,arg);const f=V3(-Math.sin(P.yaw),0,-Math.cos(P.yaw));
   if(kind==='bball'){const o=bbNew(P.pos.x+f.x*1.2,P.pos.y+1.2,P.pos.z+f.z*1.2);o.v.set(f.x*1.5,1,f.z*1.5);toast('Basketball · E picks it up')}
   else{const d=5,x=P.pos.x+f.x*d,z=P.pos.z+f.z*d;bbHoopNew(x,z,f.x>=0?1:-1);toast('Hoop placed · the backboard faces '+(f.x>=0?'west':'east'))}};
 const _lw=loadWorld;loadWorld=function(n,s){BBX.balls=[];BBX.cur=null;return _lw(n,s)};
 const _tk=tick;tick=function(dt){if(BBX.balls.length>1&&W&&G.mode!=='menu'&&!G.paused){BBX.balls=BBX.balls.filter(o=>o.m.parent);
     if(!BB.held&&!BB.shot){const e=P.eye();let best=null,bd=1e9;for(const o of BBX.balls){const d=o.m.position.distanceTo(e);if(d<bd){bd=d;best=o}}if(best&&best!==BBX.cur&&(bd<2.6||!BBX.cur||BBX.cur.v.lengthSq()<.01))bbUse(best)}
     for(const o of BBX.balls)if(o!==BBX.cur)try{bbMini(o,Math.min(dt,.05))}catch(e){}}return _tk(dt)}}

/* =====================================================================================
   10. Birds can be shot, sniper rounds go through people, the player casts a shadow
   ===================================================================================== */
if(typeof ACH!=='undefined'){ACH.push(['collateral','Collateral','Kill two with one sniper round']);ACH.push(['birdshot','Wing shot','Shoot a bird out of the air'])}
{const _b=bullet,PEN={m99:5,awp:3,hk91:1};
 const birdAt=(o,d,far)=>{let best=null,bt=far;for(const f of (W.flocks||[]))for(const b of f.B){if(b.dead||b.x===undefined)continue;const vx=b.x-o.x,vy=b.y-o.y,vz=b.z-o.z,pr=vx*d.x+vy*d.y+vz*d.z;if(pr<0||pr>bt)continue;const r=Math.max(.45,(b.s||1)*.5)+pr*.004;if(vx*vx+vy*vy+vz*vz-pr*pr<r*r){bt=pr;best=b}}return best};
 const birdDrop=(b,d)=>{b.dead=true;const p=V3(b.x,b.y,b.z),g=new T.Group(),m=flat('#1c1c1e',.8),body=new T.Mesh(new T.SphereGeometry(.09,8,6),m);body.scale.set(1,.8,2.2);g.add(body);for(const s of [-1,1]){const w=new T.Mesh(new T.BoxGeometry(.34,.012,.15),m);w.position.x=s*.19;w.rotation.z=s*rnd(.3,1.1);g.add(w)}
   g.position.copy(p);g.scale.setScalar(Math.max(1,b.s||1));W.scene.add(g);debris(g,d.clone().multiplyScalar(3).add(V3(rnd(-1,1),1.5,rnd(-1,1))),V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),25,.08,true);
   for(let i=0;i<12;i++)particle(p,V3(rnd(-1.6,1.6),rnd(-.4,1.6),rnd(-1.6,1.6)),{color:pick([0x2a2a2e,0x3c3c42,0x15151a]),s:rnd(.04,.08),life:rnd(1,2.4),g:1.1,op:.9});try{blood(p,d,8)}catch(e){}
   try{hitMark(true,false);banner('Bird down',.8);if(typeof achieve==='function')achieve('birdshot')}catch(e){}};
 bullet=function(o,d,s,muzzle){const wr=W.ray(o,d,s.range),far=wr?wr.t:s.range;
   try{if(P.cur!=='taser'&&P.cur!=='rpg'){const b=birdAt(o,d,far);if(b)birdDrop(b,d)}}catch(e){}
   const pen=PEN[P.cur]||(s.scoped?2:0);if(!pen)return _b(o,d,s,muzzle);
   /* everything on the line, nearest first; each body the round passes through costs it a quarter of its energy */
   const rc=new T.Raycaster(o,d,0,far),list=[];rc.camera=camera;
   for(const h of W.humans){const c=h.chest(),v=c.clone().sub(o),pr=v.dot(d);if(pr<-1||pr>far+1.5||v.lengthSq()-pr*pr>2.6)continue;h.root.updateMatrixWorld(true);const hits=rc.intersectObject(h.root,true);if(!hits.length||hits[0].distance>=far)continue;let n=hits[0].object;while(n&&!n.userData.part)n=n.parent;list.push({h,t:hits[0].distance,point:hits[0].point,part:n?n.userData.part:'torso'})}
   if(!list.length)return _b(o,d,s,muzzle);
   list.sort((a,b)=>a.t-b.t);let dmg=s.dmg,kills=0,head=false,stop=null,k=0;
   for(const e of list){if(k>pen){break}const was=e.h.alive;try{e.h.hit(e.part,dmg,e.point,d,{wep:P.cur,t:e.t})}catch(er){}if(was&&!e.h.alive){kills++;if(e.part==='head')head=true}dmg*=.75;k++;stop=e;
     /* the round leaves the far side */if(k<=pen)try{blood(e.point.clone().addScaledVector(d,.35),d,10)}catch(er){}}
   try{hitMark(kills>0,head)}catch(e){}
   if(kills>=2){try{banner(kills>2?'Collateral ×'+kills:'Collateral',1.4);if(typeof achieve==='function')achieve('collateral')}catch(e){}}
   if(k>pen&&list.length>pen+1){/* spent inside the last body */tracer(muzzle,stop.point);return}
   /* past the last body: the wall behind takes what is left */const H=W.humans;W.humans=[];try{_b(o,d,s,muzzle)}finally{W.humans=H}}}
/* ----- the player's own shadow: a simple body only the sun's shadow pass can see ----- */
{const PS={g:null,w:0};
 const psBuild=()=>{const g=PS.g=new T.Group(),mat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),mk=(geo,x,y,z,par=g)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.frustumCulled=false;m.renderOrder=-5;par.add(m);return m};
   PS.up=new T.Group();g.add(PS.up);PS.up.position.y=.92;mk(new T.CapsuleGeometry(.17,.42,4,10),0,.3,0,PS.up);mk(new T.SphereGeometry(.115,12,10),0,.74,0,PS.up);
   PS.arms=[];for(const s of [-1,1]){const a=new T.Group();a.position.set(s*.22,.5,0);PS.up.add(a);mk(new T.CapsuleGeometry(.05,.5,4,8),0,-.27,0,a);PS.arms.push(a)}
   PS.gun=mk(new T.BoxGeometry(.05,.1,.7),.1,.34,-.5,PS.up);
   PS.legs=[];for(const s of [-1,1]){const l=new T.Group();l.position.set(s*.1,.92,0);g.add(l);mk(new T.CapsuleGeometry(.07,.36,4,8),0,-.24,0,l);const kn=new T.Group();kn.position.y=-.46;l.add(kn);mk(new T.CapsuleGeometry(.06,.34,4,8),0,-.22,0,kn);PS.legs.push({l,kn,s})}
   return g};
 const _up=update;update=function(dt){_up(dt);try{if(!W||!W.scene)return;if(!PS.g||PS.g.parent!==W.scene){psBuild();W.scene.add(PS.g)}const g=PS.g,on=G.mode!=='menu'&&!P.car&&!G.dead&&!G.cine&&P.hp>0;g.visible=on;if(!on)return;
     const sp=Math.hypot(P.vx||0,P.vz||0),cr=clamp(P.crouch||0,0,1),air=!P.onGround;g.position.copy(P.pos);g.rotation.y=P.yaw;PS.w+=dt*Math.min(sp,8)*1.9;
     const sw=Math.sin(PS.w)*Math.min(1,sp/3)*.75;for(const L of PS.legs){const a=air?-.35*L.s-.2:sw*L.s-cr*1.1;L.l.rotation.x=a;L.kn.rotation.x=(air?.7:Math.max(0,-sw*L.s)*.9)+cr*1.9;L.l.position.y=.92-cr*.42}
     PS.up.position.y=.92-cr*.42;PS.up.rotation.x=-cr*.35-(sp>6?.18:0);const armed=!!P.cur;PS.gun.visible=armed;PS.arms[1].rotation.x=armed?-1.25:sw*.6;PS.arms[0].rotation.x=armed?-1.05:-sw*.6;PS.arms[0].rotation.z=armed?-.5:0}catch(e){}}}

/* =====================================================================================
   11. Two movement maps of our own: a surf course over the sea and a bunny-hop course down a back alley.
       Both are timed, have checkpoints, and put you back at the last one when you fall.
       Surf ramps are slanted planes handled here: velocity is clipped against the face, so holding
       a strafe key into a ramp rides it and gravity does the rest.
   ===================================================================================== */
const RUNX={on:false,hudT:0,best:{}};try{RUNX.best=JSON.parse(localStorage.getItem('ps_runs')||'{}')}catch(e){}
function runPrism(w,mat,A,B,hw,ht,R,pier){/* a ridge from A to B with a face falling away on each side */const u=V3().subVectors(B,A),L=u.length();u.normalize();const s=V3(u.z,0,-u.x).normalize(),pts=[];
  const AL=A.clone().addScaledVector(s,hw).add(V3(0,-ht,0)),BL=B.clone().addScaledVector(s,hw).add(V3(0,-ht,0)),AR=A.clone().addScaledVector(s,-hw).add(V3(0,-ht,0)),BR=B.clone().addScaledVector(s,-hw).add(V3(0,-ht,0));
  const tri=(a,b,c)=>pts.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z),quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};quad(A,B,BL,AL);quad(A,AR,BR,B);quad(AL,BL,BR,AR);tri(A,AL,AR);tri(B,BR,BL);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(pts.length/3*2).fill(0),2));g.computeVertexNormals();w.geo(g,mat,0,0,0,0,0,0,true);
  const pr={f:[]};for(const sd of [1,-1]){const v=V3().addScaledVector(s,sd*hw).add(V3(0,-ht,0)),Wd=v.length();v.normalize();const n=V3().crossVectors(u,v).normalize();if(n.y<0)n.negate();pr.f.push({o:A.clone(),u:u.clone(),v,n,L,Wd,c:u.dot(v)})}R.prisms.push(pr);
  /* a pier under each end so the thing does not hang in the air */if(pier!==false)for(const p of [A,B])w.cyl(p.x,(p.y-ht)/2,p.z,1.1,1.5,p.y-ht,M.concrete,{})}
function runSign(w,txt,x,y,z,ry,wd,col){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(10,12,18,.88)';g.fillRect(0,0,512,128);g.fillStyle=col||'#ffd23f';g.font='bold 80px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,68);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;w.geo(new T.PlaneGeometry(wd,wd/4),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,fog:false}),x,y,z,0,ry,0,false)}
function runPad(w,x,y,z,sx,sz,mat,R,kind,yaw){w.box(x,y-.5,z,sx,1,sz,mat,{s:3});w.box(x,y+.02,z,sx-.6,.04,sz-.6,kind==='end'?M.yellow:kind==='start'?(RUNX.mS||(RUNX.mS=flat('#2e86a8',.6))):(RUNX.mC||(RUNX.mC=flat('#b07a2a',.6))),{col:false});const o={x,y,z,r:Math.min(sx,sz)/2+.5,yaw:yaw||0};if(kind==='start')R.start=o;else if(kind==='end')R.end=o;else R.cps.push(o);return o}
const runDir=h=>V3(Math.sin(h),0,-Math.cos(h));
MAPS.surf=function(w){seed=311;lighting(w,{key:'forest',sun:[.62,.34,-.5],top:'#27306e',hor:'#ff9d6b',sunCol:0xffc9a0,sunI:2.1,hemiTop:0xb9c4ff,hemiBot:0x3a2f4a,hemi:.75,fog:'#c98f86',density:.0016});
  w.bound=2400;w.noFall=true;w.open=true;const R=w.run={kind:'surf',title:'Surf · Skyline Drop',prisms:[],cps:[],killY:2.2,cp:-1,t:0,going:false,done:false};
  const sea=flat('#1b4a63',.18,.5),m1=flat('#19b3a6',.55,.1),m2=flat('#7a4bd6',.55,.1),m3=flat('#e0703a',.55,.1),m4=flat('#d8c23a',.55,.1),pad=flat('#2b2f3a',.7);for(const m of [m1,m2,m3,m4])m.side=T.DoubleSide;w.floor(500,-300,4200,4200,sea,0,90);
  const Y0=480;runPad(w,0,Y0,0,14,14,pad,R,'start',0);for(const s of [-1,1])w.box(s*6.7,Y0+.6,0,.4,1.2,14,M.steel,{});w.box(0,Y0+.6,6.8,14,1.2,.4,M.steel,{});w.cyl(0,Y0/2-.5,0,2.4,3.4,Y0-1,M.concrete,{});
  /* The course runs away from the start the whole way, so the finish is never underneath it.
     A ramp is [length, drop along the ridge, heading in quarter turns, gap to the next piece, drop across the gap, half width, height, sideways offset].
     Stages one and two are wide open ramps. Stage three is tech: short narrow ramps set left and right of the line, so each one is a transfer.
     Stage four is tech too: a run-up, a three-quarter spiral ridden on its inside face, a long thin ramp, then a big drop onto the last one. */
  const C=[[70,12,0,14,5],[70,12,0,16,6],[60,10,.5,16,6],[70,12,1,14,6],'cp',
    [70,12,1,16,6],[64,10,.5,16,6],[60,10,0,16,6],[60,10,.5,14,6],'cp',
    [40,8,.5,9,4,5,7,0],[26,5,.5,8,3,4,5.5,4],[26,5,.5,8,3,4,5.5,-4],[26,5,.5,8,3,4,5.5,4],[26,5,.5,8,3,4,5.5,-4],[26,5,.5,10,4,4,5.5,4],[56,10,.5,14,6,7,9,0],'cp',
    [60,12,.5,6,2,7,9,0],{spin:270,rad:34,drop:20,hw:6,ht:8,gap:10,gd:4},[90,16,3.5,22,26,3.2,4.5,0],[84,14,3.5,14,6,11,13,0],'end'];
  let p=V3(0,Y0-2.4,-10),k=0,last=0,stage=1;const hOf=c=>Array.isArray(c)?c[2]:last,mats=[m1,m2];
  for(let ci=0;ci<C.length;ci++){const c=C[ci],nx=C[ci+1];
    if(typeof c==='string'){const d=runDir(last*Math.PI/2),q=p.clone().addScaledVector(d,9);runPad(w,q.x,p.y,q.z,18,18,pad,R,c,last*Math.PI/2);w.cyl(q.x,(p.y-1)/2,q.z,2.2,3,p.y-1,M.concrete,{});
      runSign(w,c==='end'?'FINISH':'STAGE '+(++stage),q.x+d.x*8.5,p.y+5,q.z+d.z*8.5,-last*Math.PI/2,12,c==='end'?'#ffd23f':'#7fe3ff');for(const sd of [-1,1])w.box(q.x+d.x*8.5+d.z*sd*6,p.y+2.5,q.z+d.z*8.5-d.x*sd*6,.3,5,.3,M.steel,{col:false});
      if(c==='cp'){const h2=hOf(nx),d2=runDir(h2*Math.PI/2);p=q.clone().addScaledVector(d2,9/Math.max(Math.abs(d2.x),Math.abs(d2.z))+2.5);p.y-=2.4;R.cps[R.cps.length-1].yaw=h2*Math.PI/2;last=h2;if(stage>2)mats[0]=m3,mats[1]=m4}continue}
    if(!Array.isArray(c)){/* a spiral: short straight pieces, each turned a little from the last */const n=Math.round(c.spin/15),da=c.spin/n*Math.PI/180,ch=2*c.rad*Math.sin(da/2);let hh=last*Math.PI/2;
      for(let i=0;i<n;i++){const d=runDir(hh+da/2),A=p.clone(),B=p.clone().addScaledVector(d,ch);B.y-=c.drop/n;runPrism(w,mats[k++%2],A,B,c.hw,c.ht,R,i%6===0);p=B;hh+=da}
      last=hh/(Math.PI/2);const d=runDir(hh);p=p.clone().addScaledVector(d,c.gap);p.y-=c.gd;continue}
    const[len,drop,h,gap,gd,hw,ht,lat]=c,d=runDir(h*Math.PI/2),sv=V3(d.z,0,-d.x),A=p.clone().addScaledVector(sv,lat||0),B=A.clone().addScaledVector(d,len);B.y-=drop;runPrism(w,mats[k++%2],A,B,hw||8,ht||10,R,len>30);last=h;
    const d2=typeof nx==='string'||!nx?d:runDir(hOf(nx)*Math.PI/2);p=B.clone().addScaledVector(sv,-(lat||0)).addScaledVector(d,gap*.5).addScaledVector(d2,gap*.5);p.y-=gd}
  /* a skyline on the horizon and a few rocks in the water */
  for(let i=0;i<70;i++){const a=i/70*6.283+srnd(-.05,.05),r=srnd(1500,1800),hh=srnd(60,260),ww=srnd(40,90);w.box(Math.sin(a)*r+500,hh/2,Math.cos(a)*r-300,ww,hh,ww,pick([M.concrete,M.contB,M.metal]),{col:false,s:9});if(i%3===0)w.box(Math.sin(a)*r+500,hh+2,Math.cos(a)*r-300,ww*.3,4,ww*.3,M.lampWarm,{col:false})}
  for(let i=0;i<40;i++){const g=new T.SphereGeometry(1,9,7);g.scale(srnd(6,16),srnd(2,6),srnd(6,16));w.geo(g,M.rock||M.concrete,srnd(-200,1200),0,srnd(-900,200),0,srnd(0,6),0,false)}
  R.fallBelow=30;w.spawnAt.set(0,Y0,2)};
MAPS.bhop=function(w){seed=517;lighting(w,{key:'city',sun:[.25,.5,.6],top:'#1c2440',hor:'#c2714f',sunCol:0xffb080,sunI:1.5,hemiTop:0x8fa0c8,hemiBot:0x2a2622,hemi:.7,fog:'#3a3038',density:.006});
  w.bound=330;w.noFall=true;w.open=true;const R=w.run={kind:'bhop',title:'Bhop · Back Alley Run',cps:[],killY:-4,pit:1.3,cp:-1,t:0,going:false,done:false};
  const B=(x,y,z,a,b,c,mat,o)=>w.box(x,y,z,a,b,c,mat,o),nc={col:false},pit=flat('#15181b',.25,.3),HW=6,WH=16,neon=[glow(0xff3d7f),glow(0x35e0ff),glow(0xffc940),glow(0x7dff6a)],blockM=[M.concrete,M.contB,M.contR,M.metal];
  w.floor(0,0,700,700,pit,0,6);
  /* three legs: north, north again, then east. Each leg is a run of blocks between two full-width landings. */
  const legs=[{h:0,n:14,sp:4.2,sz:2.4,dy:0,lat:1.2},{h:0,n:14,sp:5.6,sz:2.2,dy:.2,lat:1.6},{h:1,n:14,sp:6.6,sz:2,dy:.3,lat:1.8},{h:1,n:10,sp:8.2,sz:1.9,dy:.25,lat:1.8}];R.blocks=[];
  let p=V3(0,3,0),side=1;const land=(c,kind,h)=>{const d=runDir(h*Math.PI/2),ax=Math.abs(d.x)>.5;runPad(w,c.x,c.y,c.z,ax?8:2*HW-1,ax?2*HW-1:8,M.asphalt||M.concrete,R,kind,h*Math.PI/2);return c};
  land(p.clone(),'start',0);B(0,3.6,4.3,2*HW,1.2,.4,M.brick,{});
  const wall=(x0,z0,x1,z1)=>{const ax=Math.abs(x1-x0)>.1,len=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;B(cx,WH/2,cz,ax?len:1,WH,ax?1:len,M.brick,{s:3});
    /* windows, some lit; pipes; a ledge */for(let t=3;t<len-2;t+=srnd(4.5,7)){const f=t/len,x=x0+(x1-x0)*f,z=z0+(z1-z0)*f;for(const y of [5.2,9.2,13]){const lit=Math.random()<.35;B(x,y,z,ax?1.5:1.06,1.9,ax?1.06:1.5,lit?M.lampWarm:M.glass,nc)}}
    B(cx,WH+.2,cz,ax?len:1.4,.4,ax?1.4:len,M.concrete,nc)};
  for(let li=0;li<legs.length;li++){const L=legs[li],d=runDir(L.h*Math.PI/2),s=V3(d.z,0,-d.x);let q=p.clone().addScaledVector(d,4+L.sp*.5+L.sz*.2);
    for(let i=0;i<L.n;i++){side=-side;const off=side*srnd(.3,L.lat),y=p.y+Math.sin(i*1.3+li)*L.dy+(i%5===4?L.dy:0),c=q.clone().addScaledVector(s,off),hgt=y;B(c.x,hgt/2,c.z,L.sz,hgt,L.sz,blockM[(i+li)%4],{s:2});B(c.x,hgt+.02,c.z,L.sz-.3,.04,L.sz-.3,neon[(i+li)%4],nc);R.blocks.push({x:c.x,y:hgt,z:c.z});q.addScaledVector(d,L.sp)}
    const endC=q.clone().addScaledVector(d,4-L.sp*.5+L.sz*.2+.6);endC.y=p.y;land(endC,li===legs.length-1?'end':'cp',legs[Math.min(li+1,legs.length-1)].h);
    /* the walls of this leg */const a=p.clone().addScaledVector(d,-4),b=endC.clone().addScaledVector(d,4),turn=li<legs.length-1&&legs[li+1].h!==L.h,from=li>0&&legs[li-1].h!==L.h;
    for(const sd of [1,-1]){let a2=a.clone().addScaledVector(s,sd*(HW+.5)),b2=b.clone().addScaledVector(s,sd*(HW+.5));/* the inside of a corner stays open, the outside runs on to close it */
      if(turn){const nd=runDir(legs[li+1].h*Math.PI/2),inner=nd.dot(s)*sd>0;b2.addScaledVector(d,inner?-(4+HW+.5):HW+1-4)}if(from){const pd=runDir(legs[li-1].h*Math.PI/2),outer=pd.dot(s)*sd>0;a2.addScaledVector(d,outer?4-(HW+1):4+HW+.5)}wall(a2.x,a2.z,b2.x,b2.z)}
    if(turn){const e=b.clone().addScaledVector(d,HW+1.5-4),s0=e.clone().addScaledVector(s,HW+1),s1=e.clone().addScaledVector(s,-(HW+1));wall(s0.x,s0.z,s1.x,s1.z)}
    if(li===legs.length-1){const e=b.clone().addScaledVector(d,.5),s0=e.clone().addScaledVector(s,HW+1),s1=e.clone().addScaledVector(s,-(HW+1));wall(s0.x,s0.z,s1.x,s1.z)}
    /* alley dressing on each landing */{const c=endC,dn=s.clone().multiplyScalar(HW-1.6);B(c.x+dn.x,c.y+.6,c.z+dn.z,1.6,1.2,1.6,flat('#2f5d3a',.6,.3),{});B(c.x+dn.x,c.y+1.26,c.z+dn.z,1.7,.12,1.7,flat('#274d30',.6,.3),nc);w.cyl(c.x-dn.x,c.y+.45,c.z-dn.z,.3,.3,.9,M.contR||M.metal,{col:true});
      for(let i=0;i<5;i++){const f=i/4-.5;B(c.x+s.x*f*2*(HW-1),c.y+6+Math.sin(i*1.9)*.25,c.z+s.z*f*2*(HW-1),.16,.16,.16,neon[i%4],nc)}B(c.x,c.y+6.1,c.z,Math.abs(s.x)>.5?2*HW:.03,.03,Math.abs(s.x)>.5?.03:2*HW,M.black,nc)}
    if(li===legs.length-1){const f=endC.clone().addScaledVector(d,3.2);runSign(w,'FINISH',f.x,endC.y+5,f.z,-L.h*Math.PI/2,10,'#ffd23f');for(const sd of [-1,1]){B(f.x+s.x*sd*5,endC.y+2.5,f.z+s.z*sd*5,.3,5,.3,neon[2],nc)}B(endC.x,endC.y+29,endC.z,.5,40,.5,neon[2],nc)}else runSign(w,'CHECKPOINT '+(li+1),endC.x,endC.y+6.6,endC.z,-L.h*Math.PI/2,8,'#7fe3ff');
    p=endC.clone()}
  B(0,10,5.2,5,1.2,.2,neon[0],nc);w.spawnAt.set(0,3,1)};
/* the buttons, and the rules of a run */
try{const box=$('maps');if(box)for(const[n,l]of [['surf','surf'],['bhop','bhop'],['arena-stockpile','stockpile']]){const b=document.createElement('button');b.className='big';b.textContent=l;b.title=n==='surf'?'Surf · Skyline Drop':n==='bhop'?'Bhop · Back Alley Run':'Stockpile · free roam';b.onclick=()=>{A.init();startSandbox(n)};box.insertBefore(b,box.querySelector('p'))}if(box){const b=document.createElement('button');b.className='big';b.textContent='Surf / bhop times';b.onclick=()=>runBoard();box.insertBefore(b,box.querySelector('p'))}}catch(e){}
function runReset(R,full){const s=full||R.cp<0?R.start:R.cps[R.cp];if(!s)return;P.pos.set(s.x,s.y+.05,s.z);P.vx=P.vz=P.vy=0;P.yaw=-s.yaw;P.pitch=0;P.onGround=true;if(full){R.cp=-1;R.t=0;R.going=false;R.done=false}}
function runTick(R,dt){const p=P.pos,S=R.start;if(!S)return;if(!R.clr){R.clr=true;/* nobody to shoot here: the practice dummies stay home */try{for(const h of W.humans.slice())if(h.kind==='dummy')removeHuman(h)}catch(e){}}const ds=Math.hypot(p.x-S.x,p.z-S.z);
  if(!R.done){if(!R.going&&ds>S.r+.2&&(R.cp>=0||p.y<S.y+3)){R.going=true;if(R.cp<0)R.t=0}if(R.going)R.t+=dt;
    for(let i=R.cp+1;i<R.cps.length;i++){const c=R.cps[i];if(Math.hypot(p.x-c.x,p.z-c.z)<c.r&&Math.abs(p.y-c.y)<1.6){R.cp=i;try{toast('Checkpoint '+(i+1)+' of '+R.cps.length+' · '+R.t.toFixed(1)+' s');A.tone({f:660,to:990,dur:.14,gain:.08,wet:false})}catch(e){}}}
    const E=R.end,onE=E&&R.going&&Math.hypot(p.x-E.x,p.z-E.z)<E.r&&Math.abs(p.y-E.y)<1.6;if(onE&&R.cp<R.cps.length-1){if(!(RUNX.missT>performance.now())){RUNX.missT=performance.now()+2000;try{toast('You skipped a checkpoint: this finish does not count. Backspace restarts.')}catch(e){}}}else if(onE){R.done=true;R.going=false;P.vx=P.vz=0;const t=+R.t.toFixed(2),b=RUNX.best[R.kind],rec=!b||t<b;if(rec){RUNX.best[R.kind]=t;try{localStorage.setItem('ps_runs',JSON.stringify(RUNX.best))}catch(e){}}
      try{if(typeof LB!=='undefined')LB.submit(R.kind,t)}catch(e){}
      try{banner((rec?'New best · ':'Finished · ')+t.toFixed(2)+' s',2.2);A.tone({f:520,to:1040,dur:.3,gain:.1,wet:false});if(typeof achieve==='function')achieve(R.kind==='surf'?'surfer':'hopper')}catch(e){}
      const run=G.run;setTimeout(()=>{if(run===G.run&&W&&W.run===R&&R.done)runBoard(R.kind,t)},1300)}}
  /* into the water, or the bottom of the alley: back to the last checkpoint */
  if(p.y<R.killY||(R.pit&&P.onGround&&p.y<R.pit)||(R.fallBelow&&!R.done&&p.y<(R.cps[R.cp+1]||R.end).y-R.fallBelow)){runReset(R,false);try{A.tone({f:300,to:160,dur:.18,gain:.08,wet:false})}catch(e){}}
  RUNX.hudT-=dt;if(RUNX.hudT<=0){RUNX.hudT=.1;const b=RUNX.best[R.kind];try{objective(R.title,(R.done?'Finished in ':R.going?'':'Leave the pad to start · ')+(R.going||R.done?R.t.toFixed(1)+' s':'')+(b?'  ·  best '+b.toFixed(2)+' s':'')+'  ·  '+Math.round(Math.hypot(P.vx,P.vz)*3.6)+' km/h'+(R.end&&!R.done?'  ·  '+(R.cp<R.cps.length-1?'checkpoint '+(R.cp+2)+' of '+R.cps.length+' in '+Math.round(Math.hypot(p.x-R.cps[R.cp+1].x,p.z-R.cps[R.cp+1].z))+' m':'finish in '+Math.round(Math.hypot(p.x-R.end.x,p.z-R.end.z))+' m'):'')+'  ·  Backspace restarts')}catch(e){}}}
const RUN_NAMES={surf:'Surf · Skyline Drop',bhop:'Bhop · Back Alley Run'};
function runBoard(kind,t,paused){if(typeof LB==='undefined')return;let e=$('lb');if(!e){e=document.createElement('div');e.id='lb';($('menu')||document.body).parentNode.appendChild(e)}const inRun=t!=null&&W&&W.run&&G.mode!=='menu';
  const esc=v=>String(v==null?'?':v).replace(/[<>&"]/g,'').slice(0,16),close=()=>{e.style.display='none';if(G.panel==='runlb')G.panel=null};
  const draw=()=>{let h='<h2>'+(inRun?'Finished · '+fmtT(t):'Surf and bhop · fastest runs')+'</h2><p style="opacity:.75;max-width:720px">The clock starts when you leave the first pad and stops on the last one. '+(LB.url?'Showing the shared board.':'Times are saved on this computer.')+'</p><p><label>Name on the board <input id="lbn" maxlength="16" value="'+esc(LB.name||'')+'"></label> <button id="lbs">Save</button> '+(inRun?'<button id="lbr" class="on">Run again</button> <button id="lbm">Main menu</button>':'<button id="lbx" class="on">Close</button>')+'</p><div class="cols">';
    for(const m of (inRun||paused?[kind]:['surf','bhop'])){h+='<div><h3>'+RUN_NAMES[m]+'</h3><table><tr><th>#</th><th>Name</th><th>Time</th></tr>';const rows=LB.rows(m);if(!rows.length)h+='<tr><td colspan="3" style="opacity:.6">No runs yet</td></tr>';let marked=false;
      rows.forEach((r,i)=>{const mine=r.me&&inRun&&!marked&&Math.abs(r.t-t)<.006;if(mine)marked=true;h+='<tr class="'+(r.me?'me':'')+'"><td>'+(i+1)+'</td><td>'+esc(r.name)+(mine?' ◀ this run':'')+'</td><td>'+fmtT(r.t)+'</td></tr>'});h+='</table></div>'}
    e.innerHTML=h+'</div>';const x=$('lbx');if(x)x.onclick=()=>{close();if(paused)try{lock()}catch(er){}};const r=$('lbr');if(r)r.onclick=()=>{close();if(W&&W.run)runReset(W.run,true);try{lock()}catch(er){}};const mm=$('lbm');if(mm)mm.onclick=()=>{close();showMenu()};
    $('lbs').onclick=()=>{const old=LB.name;LB.name=$('lbn').value.trim();store.set('lbName',LB.name);/* runs already on this computer's board take the new name */for(const m of ['surf','bhop'])for(const r of LB.local[m]||[])if(r.me)r.name=LB.name||'You';store.set('lbLocal',LB.local);(old&&LB.name&&old!==LB.name&&LB.rename?LB.rename(old):Promise.resolve()).then(()=>Promise.all(['surf','bhop'].map(m=>LB.pull(m)))).then(draw)}};
  if(inRun||paused){G.panel='runlb';try{unlock()}catch(er){}}e.style.display='block';draw();if(LB.url)Promise.all(['surf','bhop'].map(m=>LB.pull(m))).then(draw)}
/* Each ramp is a solid wedge. You touch it only when you are behind both of its faces, and you are pushed out through the nearer one,
   so being close to the ridge never throws you over to the other side. Nothing holds you on: as in Source, you stay on a ramp by strafing into it. */
function surfSolve(R){const p=P.pos,r=.36;let hit=false;for(let it=0;it<2;it++)for(const pr of R.prisms){const f0=pr.f[0],rx=p.x-f0.o.x,ry=p.y+r-f0.o.y,rz=p.z-f0.o.z,pu=rx*f0.u.x+ry*f0.u.y+rz*f0.u.z;if(pu<-3||pu>f0.L+3)continue;
      const d0=rx*f0.n.x+ry*f0.n.y+rz*f0.n.z,f1=pr.f[1],d1=rx*f1.n.x+ry*f1.n.y+rz*f1.n.z;if(d0>=r||d1>=r)continue;const f=d0>d1?f0:f1,d=d0>d1?d0:d1;if(d<-2.4)continue;
      /* the face is a parallelogram: its two edges are not square to each other, so solve for the position along each */const pv=rx*f.v.x+ry*f.v.y+rz*f.v.z,c=f.c,a=(pu-c*pv)/(1-c*c);if(a<-.4||a>f.L+.4)continue;const b=(pv-c*pu)/(1-c*c);if(b>f.Wd+.3)continue;
      const push=r-d;p.x+=f.n.x*push;p.y+=f.n.y*push;p.z+=f.n.z*push;const vn=P.vx*f.n.x+P.vy*f.n.y+P.vz*f.n.z;if(vn<0){P.vx-=f.n.x*vn;P.vy-=f.n.y*vn;P.vz-=f.n.z*vn}hit=true}return hit}
function surfClip(R,dt,x0,y0,z0){const p=P.pos,x1=p.x,y1=p.y,z1=p.z,n=Math.min(12,Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0,z1-z0)/.3)));let hit=false;
  /* the move is checked in short steps, so a fast pass over the thin top of a ramp cannot skip through it */for(let i=1;i<=n&&!hit;i++){const t=i/n;p.set(x0+(x1-x0)*t,y0+(y1-y0)*t,z0+(z1-z0)*t);hit=surfSolve(R)}
  if(hit){P.onGround=false;RUNX.surfT=.12;if(!RUNX.hint){RUNX.hint=true;try{toast('Surfing: hold A or D toward the ramp to stay on it and steer with the mouse. Let go and you slide off the bottom.')}catch(e){}}}}
if(typeof ACH!=='undefined'){ACH.push(['surfer','Sea legs','Finish the surf course']);ACH.push(['hopper','Alley cat','Finish the bhop course'])}
{const _mp=movePlayer;movePlayer=function(dt){const R=W&&W.run;if(!R||P.car||(typeof CH!=='undefined'&&CH.fly&&G.mode==='sandbox'))return _mp(dt);if(G.panel==='runlb'&&!R.done)return;if(R.done){P.vx=P.vz=0;P.vy=Math.min(P.vy,0)}RUNX.on=true;const x0=P.pos.x,y0=P.pos.y,z0=P.pos.z;try{_mp(dt)}finally{RUNX.on=false}if(R.prisms)surfClip(R,dt,x0,y0,z0);runTick(R,dt)};
 const _h=hurtPlayer;hurtPlayer=function(d){if(RUNX.on&&W&&W.noFall)return;return _h(d)};
 try{/* hitting a ramp at full speed is not a car crash */const _s=splatter;splatter=function(d){if(W&&W.run)return;return _s(d)}}catch(e){}
 try{const row=$('pause').querySelector('.row'),mk=(t,fn)=>{const b=document.createElement('button');b.className='big';b.textContent=t;b.hidden=true;b.onclick=fn;row.insertBefore(b,$('bSetP'));return b},
   bs=[mk('Restart run',()=>{closePanels();if(W&&W.run)runReset(W.run,true);lock()}),mk('Last checkpoint',()=>{closePanels();if(W&&W.run)runReset(W.run,false);lock()}),mk('Leaderboard',()=>{closePanels();runBoard(W.run.kind,null,true)})];setInterval(()=>{const on=!!(W&&W.run&&G.mode!=='menu');for(const b of bs)b.hidden=!on},300)}catch(e){}
 addEventListener('keydown',e=>{if(e.code==='Backspace'&&W&&W.run&&G.mode!=='menu'&&!G.panel&&!G.paused){runReset(W.run,true);e.preventDefault()}})}

/* =====================================================================================
   12. Search and destroy, online. One attacker carries a bomb to site A or B, the defender stops the plant
       or defuses it. No respawns inside a round. Sides swap every two rounds, first to five.
       The host decides every round result, so both screens always agree.
   ===================================================================================== */
const SDM={on:false,n:0,att:'host',phase:'idle',t:0,bomb:null,hold:0,dead:false,parked:false,hudT:0,bar:null,beep:0};
if(typeof ARENA!=='undefined'){ARENA.stockpile=Object.assign({},ARENA.warehouse);
 /* Stockpile: the layout of FlatTarmac's Pavlov map (mod.io 3094680), rebuilt from its level data in ps-stockpile.js */
 const STK_RULE=[[/Concrete|Sidewalk/,'t','concrete'],[/Asphalt|Landscape|^none$/,'t','asphalt'],[/Brick/,'t','brick'],
  [/Slate.*Yellow/,'c','#d2a51f'],[/Slate.*Blue/,'c','#2c5f96'],[/Slate.*Green/,'c','#3d7d4f'],[/Slate_01_Black/,'c','#202226'],[/Slate_03/,'c','#6a7078'],[/Slate_02/,'c','#8d949c'],[/Slate/,'c','#b9bdbf'],
  [/Bags/,'f','#9a8f78',.95],[/Scotchtape/,'f','#b89a62',.6],[/Card_Boxes_01/,'f','#b08a5a',.9],[/Card_Boxes/,'f','#a07a4c',.9],[/Pallets/,'f','#b7915e',.85],[/Wooden_Boxes|Crate/,'f','#9a7444',.85],
  [/Metal_Frames_01_Dark/,'f','#2b2e33',.5,.6],[/Metal_Frames/,'f','#6d7379',.5,.6],[/Metal_Fence/,'f','#7d8388',.5,.6],[/Chain_Fence/,'a','#9aa0a6'],
  [/Barrels03/,'f','#2d5d8c',.5,.3],[/Barrels/,'f','#a8382c',.5,.3],[/Glass|Windows|Bottle/,'g'],[/Lamp/,'e','#fff4d6'],
  [/Pipes_01_Red/,'f','#b3261e',.5,.3],[/Pipe|Aircond/,'f','#a9aeb2',.5,.5],[/PlatformRailing|Stair/,'f','#d0a21c',.5,.4],[/Drywall/,'f','#c6c3b9',.9],[/Canisters/,'f','#3b6ea5',.5],
  [/Wheel/,'f','#151515',.9],[/OfficeCeilingProps/,'f','#6f7b86',.5,.4],[/FillerAssets/,'f','#55585c',.7],[/OfficeSofa/,'f','#3a2f28',.8],[/OfficeTools/,'f','#d4d4d4',.6],[/WorkingClothes/,'f','#d9741c',.9],[/Jeans/,'f','#33507a',.9],[/Bin/,'f','#2f4a35',.6],
  [/Trailer_01/,'f','#c4c4c0',.5,.2],[/Trlr_Base.*Black/,'f','#1d1d1f',.6,.4],[/Trlr_Base/,'f','#44474b',.6,.4],[/Trailer_Details/,'f','#8a8f94',.6,.4],[/Gastanker/,'f','#b9bec4',.35,.6],[/Car_|Van_01/,'f','#cfcfcb',.4,.3],
  [/Tent/,'f','#2f5fa0',.8],[/Tarpaulin/,'f','#3f5a3c',.8],[/Door01/,'f','#7a7f85',.6,.3],[/BaseMetal/,'f','#70757a',.5,.6],[/ForkLift2/,'f','#e0b21a',.5,.3],[/ForkLiftDetails/,'f','#222222',.6,.3],[/Handforklift/,'f','#c8401e',.5,.3],
  [/Oil_Reservoir/,'f','#c9c6bd',.6,.2],[/Vista_Tower/,'f','#8f9499',.6,.4],[/Vending|Food/,'f','#b8322a',.5,.2],[/MetalGrid/,'f','#3a3d42',.6,.6],[/^black$/,'f','#0c0c0d',.8],
  [/arrow|orange|line_|mark_/,'f','#e06a1a',.7],[/White_Mat/,'f','#d8d8d8',.7],[/Signs_Set/,'f','#e3c21c',.6],[/./,'f','#8a8a8a',.8]];
 function stkMat(name){const im=STOCK.img&&STOCK.img[name];if(im){const tx=new T.TextureLoader().load(im);tx.encoding=T.sRGBEncoding;tx.wrapS=tx.wrapT=T.RepeatWrapping;return{tex:true,img:true,s:3,m:new T.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.2,side:T.DoubleSide,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}}
  for(const r of STK_RULE)if(r[0].test(name)){const k=r[1];
    if(k==='t')return{tex:true,m:M[r[2]]||M.concrete,s:r[2]==='asphalt'?6:3,sh:true};
    if(k==='c'){const m=M.corrugated.clone();m.color=new T.Color(r[2]).convertSRGBToLinear();return{tex:true,m,s:3,sh:true}}
    if(k==='g'){const m=M.glass.clone();m.flatShading=true;return{m}}
    if(k==='a')return{m:new T.MeshStandardMaterial({color:new T.Color(r[2]).convertSRGBToLinear(),transparent:true,opacity:.32,roughness:.6,metalness:.5,side:T.DoubleSide,depthWrite:false,flatShading:true}),thin:true};
    if(k==='e')return{m:new T.MeshStandardMaterial({color:0xffffff,emissive:new T.Color(r[2]),emissiveIntensity:.9,flatShading:true})};
    return{m:flat(r[2],r[3]==null?.7:r[3],r[4]||0,{flatShading:true}),metal:(r[4]||0)>.35}}}
 const STK_Q=[[5,4,6,7],[0,1,3,2],[3,7,6,2],[0,4,5,1],[1,5,7,3],[4,0,2,6]];
 /* the real thing: the map's own meshes and textures (stockpile/map.json, map.bin, tex/), drawn as instances. They load in the background;
    until they are in (or if they are missing) the box stand-ins above are shown. Collision is the same either way. */
 const STK={state:0,p:null,data:null};
 function stkLoad(){if(STK.p)return STK.p;STK.state=1;return STK.p=Promise.all([fetch('stockpile/map.json').then(r=>{if(!r.ok)throw 0;return r.json()}),fetch('stockpile/map.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})]).then(([j,b])=>{STK.data={j,b};STK.state=2}).catch(()=>{STK.state=-1})}
 /* colours read from the mod's own material files (linear RGB): paint tints that multiply a grey texture, and the plain colour of materials that have no texture */
 const STK_TINT={MI_Slate_02_Drt1_Yellow:[.823,.497,.03],MI_Slate_02_Drt1_Blue:[.126,.259,.396],MI_Slate_01_Drt1_Green:[.258,.302,.116],MI_Slate_03:[.167,.159,.097],MI_Slate_02:[.677,.444,.068],MI_Slate_01_Black:[.12,.104,.084],MI_Pipes_01_Red:[.724,.043,.014],MI_Pipes_01:[.724,.043,.014],
   MI_Metal_Frames_01_Dark:[.26,.217,.214],MI_Trlr_Base_01_Black:[.24,.24,.24],MI_Barrels02:[.18,.22,.589],MI_Barrels03:[.142,.198,.203],MI_Door01:[.259,.263,.266]},
  STK_PLAIN={MI_Van_Glass_01:[.305,.4,.479],MI_Glass_02:[.087,.089,.099],MI_BaseGlass01:[.052,.031,.016],M_BaseMetal:[.536,.506,.46],black:[.012,.012,.012],WorldGridMaterial:[.22,.22,.22],MI_Landscape_01:[.13,.12,.075],none:[.4,.4,.4]},STK_DECAL=/arrow|orange|line_|mark_|catmat|^sign|Decal|Tire_Marks|White_Mat|Ground_Trash/,STK_FLAT=/^(arrow|asign|bsign|line|mark|catgraf|logo|logo2|white|white1|tires|grounddecal)$/;
 function stkRealMat(m,tl){const n=m.n,o={roughness:.82,metalness:/Metal|Frames|Fence|Pipe|Barrel|Gastanker|ForkLift|Stair|Railing|Aircond|KA47|Rack/.test(n)?.45:0};
   if(m.t){const tx=tl.load('stockpile/tex/'+encodeURIComponent(m.t));tx.encoding=T.sRGBEncoding;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;o.map=tx;{const c=STK_TINT[n];if(c)o.color=new T.Color().setRGB(c[0],c[1],c[2]).multiplyScalar(1.5)}
     if(m.a){if(STK_DECAL.test(n)){o.transparent=true;o.depthWrite=false;o.polygonOffset=true;o.polygonOffsetFactor=-2;o.polygonOffsetUnits=-2;o.side=T.DoubleSide;o.alphaTest=.05}else if(/Glass|Bottle/.test(n)){/* solid: the texture's alpha is ignored */}else{o.alphaTest=.4}}
     if(/Lamp/.test(n)){o.emissive=new T.Color(0xfff0d0);o.emissiveMap=tx;o.emissiveIntensity=.5}}
   else{const c=STK_PLAIN[n]||STK_PLAIN.none;o.color=new T.Color().setRGB(c[0],c[1],c[2]);if(/Glass/.test(n)){/* windows are solid panes, so no wall can be looked through */o.roughness=.18;o.metalness=.55;o.color.multiplyScalar(2)}else if(n==='M_BaseMetal'){o.metalness=.6;o.roughness=.5}}
   /* many of the map's walls and buildings are one-sided shells: draw both faces so nothing vanishes from behind */o.side=T.DoubleSide;o.shadowSide=T.DoubleSide;
   return new T.MeshStandardMaterial(o)}
 function stkGeo(b,me,flat){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,me.p,me.v*3),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(b,me.u,me.v*2),2));
   const src=me.w===4?new Uint32Array(b,me.x,me.i):new Uint16Array(b,me.x,me.i),ix=new (me.w===4?Uint32Array:Uint16Array)(me.i);/* the up axis was swapped on the way in, which turns every triangle over */for(let i=0;i<me.i;i+=3){ix[i]=src[i];ix[i+1]=src[i+2];ix[i+2]=src[i+1]}
   g.setIndex(new T.BufferAttribute(ix,1));me.g.forEach((gr,gi)=>g.addGroup(gr[1],gr[2],gi));g.computeVertexNormals();g.computeBoundingSphere();return g}
 /* Drawn in blocks of 18 to 36 m so whatever is behind you or off screen is skipped, and heavy models switch to a lighter version of themselves in two steps, past about 24 m and 52 m. */
 function stkReal(w){const{j,b}=STK.data,tl=new T.TextureLoader(),mats=j.mats.map(m=>stkRealMat(m,tl)),by=j.meshes.map(()=>new Map()),M4=new T.Matrix4(),CELL=36,lods=[];
   for(const B of j.inst){const C=j.meshes[B[0]].l?18:CELL,k=Math.floor(B[10]/C)+','+Math.floor(B[12]/C),m=by[B[0]];if(!m.has(k))m.set(k,[]);m.get(k).push(B)}
   for(const m of w.stkStand||[]){w.scene.remove(m);m.geometry.dispose()}w.stkStand=[];let tris=0,far=0,objs=0;
   j.meshes.forEach((me,k)=>{if(!by[k].size)return;const flat=STK_FLAT.test(me.n),hi=stkGeo(b,me,flat),ok=!/^ground$|^terrain$|Office|Sidewalk|Fence|Column|Frame_Set|landscape/.test(me.n),lo=me.l&&ok?stkGeo(b,me.l,flat):null,lo2=me.l2&&ok?stkGeo(b,me.l2,flat):null,cast=me.i/3<=700&&!flat&&!/Vista|Grass|Trash/.test(me.n),R=hi.boundingSphere.radius+hi.boundingSphere.center.length(),mm=me.g.map(gr=>mats[gr[0]]);
     for(const L of by[k].values()){let cx=0,cy=0,cz=0,r=0,sm=0;for(const B of L){cx+=B[10];cy+=B[11];cz+=B[12]}cx/=L.length;cy/=L.length;cz/=L.length;
       for(const B of L){const s=Math.max(Math.hypot(B[1],B[4],B[7])*(flat?8:1),Math.hypot(B[2],B[5],B[8]),Math.hypot(B[3],B[6],B[9]));sm=Math.max(sm,s);r=Math.max(r,Math.hypot(B[10]-cx,B[11]-cy,B[12]-cz)+R*s)}
       const sph=new T.Sphere(new T.Vector3(cx,cy,cz),r),mk=(geo,m3)=>{const g=new T.BufferGeometry();g.attributes=geo.attributes;g.index=geo.index;g.groups=geo.groups;g.boundingSphere=sph;const im=new T.InstancedMesh(g,m3,L.length);
           L.forEach((B,i)=>{const s=flat?8:1;M4.set(B[1]*s,B[2],B[3],B[10],B[4]*s,B[5],B[6],B[11],B[7]*s,B[8],B[9],B[12],0,0,0,1);im.setMatrixAt(i,M4)});im.instanceMatrix.needsUpdate=true;im.castShadow=cast;im.receiveShadow=!flat;im.matrixAutoUpdate=false;w.scene.add(im);objs++;return im},
         a=mk(hi,mm),small=R*sm<.7&&!flat;tris+=me.i/3*L.length;
       if(lo){const c=mk(lo,me.l.g.map(gr=>mats[gr[0]])),c2=lo2?mk(lo2,me.l2.g.map(gr=>mats[gr[0]])):null;c.visible=false;c.castShadow=false;if(c2){c2.visible=false;c2.castShadow=false}far+=(lo2?me.l2:me.l).i/3*L.length;lods.push([sph,a,c,c2,small])}else{far+=me.i/3*L.length;if(small)lods.push([sph,a,null,null,true])}}});
   w.anim.push(()=>{const p=P.pos;for(const[s,a,c,c2,small]of lods){const d=Math.hypot(p.x-s.center.x,p.y-s.center.y,p.z-s.center.z)-s.radius,gone=small&&d>60,lv=gone?-1:!c||d<24?0:!c2||d<52?1:2;a.visible=lv===0;if(c)c.visible=lv===1;if(c2)c2.visible=lv===2}});
   /* steam off the two chimneys */if(j.steam&&j.steam.length){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const tx=new T.CanvasTexture(c),puffs=[];
     for(const[x,y,z]of j.steam)for(let i=0;i<7;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:true}));sp.raycast=()=>{};w.scene.add(sp);puffs.push([sp,x,y,z,i/7])}
     w.anim.push(()=>{const t=performance.now()/9000;for(const[sp,x,y,z,o]of puffs){const f=(t+o)%1;sp.position.set(x+f*9+Math.sin((f+o)*9)*1.2,y+f*26,z+f*4);const sc=5+f*16;sp.scale.set(sc,sc,1);sp.material.opacity=f<.12?f/.12:1-f}})}
   w.stk.real=true;w.stk.tris=tris;w.stk.far=far;w.stk.objs=objs}
 MAPS['arena-stockpile']=function(w){seed=733;const D=STOCK;w.stkStand=[];lighting(w,{key:'city',sun:[.45,.8,.3],top:'#5b8fc7',hor:'#d9dde0',sunCol:0xfff2dc,sunI:1.25,hemiTop:0xdfe6ee,hemiBot:0x6e6a62,hemi:.85,fog:'#b9c4cc',density:.0035,shadowR:55});w.bound=120;
  const mats=D.mats.map(stkMat),acc=mats.map(()=>({p:[],i:[],n:[],u:[]})),c8=new Float64Array(24);let nCol=0;
  const corners=(B,cx,cy,cz,hx,hy,hz)=>{for(let k=0;k<8;k++){const x=cx+(k&4?hx:-hx),y=cy+(k&2?hy:-hy),z=cz+(k&1?hz:-hz);c8[k*3]=B[1]*x+B[2]*y+B[3]*z+B[10];c8[k*3+1]=B[4]*x+B[5]*y+B[6]*z+B[11];c8[k*3+2]=B[7]*x+B[8]*y+B[9]*z+B[12]}};
  const aabb=()=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<24;k+=3){const x=c8[k],y=c8[k+1],z=c8[k+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}return[x0,x1,y0,y1,z0,z1]};
  const col=(b,metal)=>{if(D.col)return;if(b[2]>9||b[3]<-.05)return;const dx=b[1]-b[0],dy=b[3]-b[2],dz=b[5]-b[4];if(Math.max(dx,dy,dz)<.14)return;w.collide((b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2,Math.max(dx,.06),Math.max(dy,.04),Math.max(dz,.06),!!metal);nCol++};
  /* a collider for one box part; long parts sitting at an angle are cut into short pieces so the boxes hug them */
  const colPart=(B,cx,cy,cz,hx,hy,hz,metal)=>{corners(B,cx,cy,cz,hx,hy,hz);const b=aabb(),sc=Math.cbrt(Math.abs(B[14])),vol=8*hx*hy*hz*Math.abs(B[14]),bv=(b[1]-b[0])*(b[3]-b[2])*(b[5]-b[4]),h=[hx,hy,hz],ax=hx>=hy&&hx>=hz?0:hy>=hz?1:2,len=2*h[ax]*sc;
    if(bv<2.2*Math.max(vol,1e-4)||len<1.4)return col(b,metal);const n=Math.min(40,Math.ceil(len/.7)),c=[cx,cy,cz],hh=h.slice();hh[ax]=h[ax]/n;for(let k=0;k<n;k++){const cc=c.slice();cc[ax]=c[ax]-h[ax]+hh[ax]*(2*k+1);corners(B,cc[0],cc[1],cc[2],hh[0],hh[1],hh[2]);col(aabb(),metal)}};
  const tri=(a,ax,ay,az,bx,by,bz,cx,cy,cz,s)=>{let nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const X=Math.abs(nx),Y=Math.abs(ny),Z=Math.abs(nz);
    a.p.push(ax,ay,az,bx,by,bz,cx,cy,cz);a.n.push(nx,ny,nz,nx,ny,nz,nx,ny,nz);if(Y>=X&&Y>=Z)a.u.push(ax/s,az/s,bx/s,bz/s,cx/s,cz/s);else if(X>=Z)a.u.push(az/s,ay/s,bz/s,by/s,cz/s,cy/s);else a.u.push(ax/s,ay/s,bx/s,by/s,cx/s,cy/s)};
  for(const B of D.inst){const me=D.meshes[B[0]],det=B[1]*(B[5]*B[9]-B[6]*B[8])-B[2]*(B[4]*B[9]-B[6]*B[7])+B[3]*(B[4]*B[8]-B[5]*B[7]),flip=det<0;B[14]=det;
    if(me.t){for(const[mi,t,uv]of me.t){const mt=mats[mi],a=acc[mi],q=[];for(let k=0;k<t.length;k+=3){const x=t[k]*(mt.img?8:1),y=t[k+1],z=t[k+2];q.push(B[1]*x+B[2]*y+B[3]*z+B[10],B[4]*x+B[5]*y+B[6]*z+B[11],B[7]*x+B[8]*y+B[9]*z+B[12])}
        for(let k=0;k<q.length;k+=9){if(flip)tri(a,q[k],q[k+1],q[k+2],q[k+6],q[k+7],q[k+8],q[k+3],q[k+4],q[k+5],mt.s||3);else tri(a,q[k],q[k+1],q[k+2],q[k+3],q[k+4],q[k+5],q[k+6],q[k+7],q[k+8],mt.s||3);if(uv){const n=a.u.length-6,j=k/9*6,o=flip?[0,1,4,5,2,3]:[0,1,2,3,4,5];for(let e=0;e<6;e++)a.u[n+e]=uv[j+o[e]]}}}
      const c=me.c;for(let k=0;k<c.length;k+=6)colPart(B,c[k],c[k+1],c[k+2],c[k+3]/2,c[k+4]/2,c[k+5]/2,false);continue}
    const b=me.b;let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9,Z0=1e9,Z1=-1e9,metal=false;
    for(let k=0;k<b.length;k+=8){const kind=b[k],mi=b[k+1],mt=mats[mi],a=acc[mi],hx=b[k+5]/2,hy=b[k+6]/2,hz=b[k+7]/2;corners(B,b[k+2],b[k+3],b[k+4],hx,hy,hz);const bb=aabb();if(bb[0]<X0)X0=bb[0];if(bb[1]>X1)X1=bb[1];if(bb[2]<Y0)Y0=bb[2];if(bb[3]>Y1)Y1=bb[3];if(bb[4]<Z0)Z0=bb[4];if(bb[5]>Z1)Z1=bb[5];if(mt.metal)metal=true;
      if(mt.tex){for(const f of STK_Q){const g=flip?[f[3],f[2],f[1],f[0]]:f,P=i=>[c8[g[i]*3],c8[g[i]*3+1],c8[g[i]*3+2]],p0=P(0),p1=P(1),p2=P(2),p3=P(3);tri(a,p0[0],p0[1],p0[2],p1[0],p1[1],p1[2],p2[0],p2[1],p2[2],mt.s);tri(a,p0[0],p0[1],p0[2],p2[0],p2[1],p2[2],p3[0],p3[1],p3[2],mt.s)}}
      else if(kind===0){const o=a.p.length/3;for(let i=0;i<24;i++)a.p.push(c8[i]);for(const f of STK_Q){if(flip)a.i.push(o+f[0],o+f[2],o+f[1],o+f[0],o+f[3],o+f[2]);else a.i.push(o+f[0],o+f[1],o+f[2],o+f[0],o+f[2],o+f[3])}}
      else{/* a ten-sided prism along local x, y or z */const o=a.p.length/3,N=10,cx=b[k+2],cy=b[k+3],cz=b[k+4],put=(u,v,t)=>{const x=kind===1?cx+t:kind===2?cx+u:cx+v,y=kind===1?cy+v:kind===2?cy+t:cy+u,z=kind===1?cz+u:kind===2?cz+v:cz+t;a.p.push(B[1]*x+B[2]*y+B[3]*z+B[10],B[4]*x+B[5]*y+B[6]*z+B[11],B[7]*x+B[8]*y+B[9]*z+B[12])},
          r1=kind===1?hz:kind===2?hx:hy,r2=kind===1?hy:kind===2?hz:hx,hh=kind===1?hx:kind===2?hy:hz;
        for(let i=0;i<N;i++){const t=i/N*6.2832;put(Math.cos(t)*r1,Math.sin(t)*r2,-hh);put(Math.cos(t)*r1,Math.sin(t)*r2,hh)}put(0,0,-hh);put(0,0,hh);
        for(let i=0;i<N;i++){const j=(i+1)%N,bi=o+2*i,ti=bi+1,bj=o+2*j,tj=bj+1,T3=(x,y,z)=>flip?a.i.push(x,z,y):a.i.push(x,y,z);T3(bi,ti,bj);T3(bj,ti,tj);T3(o+2*N+1,tj,ti);T3(o+2*N,bi,bj)}}
      if(b.length>8||true){}}
    if(!b.length)continue;const big=X1-X0>3.2||Z1-Z0>3.2||Y1-Y0>4;
    if(!big){if(Math.max(X1-X0,Y1-Y0,Z1-Z0)>.3)col([X0,X1,Y0,Y1,Z0,Z1],metal)}
    else for(let k=0;k<b.length;k+=8){if(mats[b[k+1]].thin&&false)continue;colPart(B,b[k+2],b[k+3],b[k+4],b[k+5]/2,b[k+6]/2,b[k+7]/2,mats[b[k+1]].metal)}}
  if(D.col){/* hitboxes fitted to the real models */const s=atob(D.col.b64),A=new Int16Array(D.col.n*6),u=new Uint8Array(A.buffer);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);for(let i=0;i<D.col.n;i++){const k=i*6,x0=A[k]/100,x1=A[k+1]/100,y0=A[k+2]/100,y1=A[k+3]/100,z0=A[k+4]/100,z1=A[k+5]/100;w.collide((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,i>=D.col.plain);nCol++}}
  /* the map's invisible blocking walls */for(const b of D.walls||[]){w.collide((b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2,Math.max(b[1]-b[0],.2),b[3]-b[2],Math.max(b[5]-b[4],.2),false);nCol++}
  if(STK.state!==2)mats.forEach((mt,i)=>{const a=acc[i];if(!a.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(a.p),3));
    if(a.n.length){g.setAttribute('normal',new T.BufferAttribute(new Float32Array(a.n),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(a.u),2))}else g.setIndex(new T.BufferAttribute(new Uint32Array(a.i),1));
    g.computeBoundingSphere();const m=new T.Mesh(g,mt.m);m.castShadow=!!mt.sh;m.receiveShadow=true;w.scene.add(m);w.stkStand.push(m)});
  /* a glass box high over the middle for whoever is out of the round */const sx=2,sy=17,sz=12;w.box(sx,sy,sz,7,.2,7,M.glass,{});for(const s of [-1,1]){w.box(sx+s*3.5,sy+1.3,sz,.15,2.6,7,M.glass,{});w.box(sx,sy+1.3,sz+s*3.5,7,2.6,.15,M.glass,{})}
  w.snd={sites:{A:{x:-1.1,z:-16.6,r:4.5},A2:{x:15.9,z:-12.9,r:2.6},B:{x:13.55,z:39.65,r:3.6},B2:{x:13.6,z:47.2,r:2.6}},att:{x:-59.4,z:-7.6,yaw:-Math.PI/2},def:{x:34.3,z:-12.4,yaw:Math.PI/2},spec:{x:sx,y:sy+.15,z:sz}};
  w.stk={col:nCol};if(STK.state===2)stkReal(w);else stkLoad().then(()=>{if(STK.state===2&&W===w&&!w.stk.real)try{stkReal(w)}catch(e){console.error(e)}});w.spawnAt.set(-59.4,0,-7.6);w.later.push(()=>{try{postBuild(w)}catch(e){}})};
 {const _sp=duelSpot;duelSpot=function(i){return W&&W.snd?(i?W.snd.def:W.snd.att):_sp(i)}}}
const sndRole=()=>(SDM.att==='host')===!!DUEL.host?'att':'def';
function sndBar(k,txt){let e=SDM.bar;if(!e){e=SDM.bar=document.createElement('div');e.style.cssText='position:fixed;left:50%;top:64%;transform:translateX(-50%);width:260px;z-index:6;pointer-events:none;font:600 13px system-ui,sans-serif;color:#fff;text-align:center;text-shadow:0 1px 3px #000';e.innerHTML='<div data-t></div><div style="height:8px;margin-top:5px;background:rgba(0,0,0,.55);border-radius:4px;overflow:hidden"><div data-b style="height:100%;width:0;background:#ffb21e"></div></div>';document.body.appendChild(e)}
  e.style.display=k>0?'block':'none';if(k>0){e.querySelector('[data-t]').textContent=txt;e.querySelector('[data-b]').style.width=Math.round(clamp(k,0,1)*100)+'%'}}
function sndBombOff(){const b=SDM.bomb;if(b&&b.m&&b.m.parent)b.m.parent.remove(b.m);SDM.bomb=null}
function sndPlant(x,z,yy){if(SDM.phase!=='live'||!W.snd)return;SDM.phase='planted';const g=new T.Group(),body=new T.Mesh(new T.BoxGeometry(.34,.12,.24),flat('#23262b',.5,.4)),led=new T.Mesh(new T.BoxGeometry(.05,.03,.05),glow(0xff2a1a));led.position.set(.1,.075,0);for(let i=0;i<3;i++){const s=new T.Mesh(new T.CylinderGeometry(.03,.03,.22,8),flat('#8a2a22',.6));s.rotation.x=Math.PI/2;s.position.set(-.1+i*.07,.08,0);g.add(s)}
  g.add(body,led);const y=W.ground(x,z,yy==null?1:yy+.3,.2);g.position.set(x,y+.06,z);W.scene.add(g);SDM.bomb={m:g,led,x,y,z,t:35};SDM.beep=0;try{banner('Bomb planted',1.6);A.tone({f:880,dur:.12,gain:.12,wet:false});A.tone({f:660,dur:.18,gain:.12,at:.14,wet:false})}catch(e){}}
function sndRound(n,att){SDM.on=true;SDM.n=n;SDM.att=att;SDM.phase='live';SDM.t=105;SDM.hold=0;SDM.dead=false;SDM.parked=false;sndBombOff();sndBar(0);const r=sndRole(),s=W.snd&&W.snd[r];if(!s)return;
  G.dead=false;P.hp=100;P.vx=P.vz=P.vy=0;place(s.x,s.z,s.yaw,0);duelKit();const av=DUEL.av;if(av){av.down=false;av.root.visible=true}
  try{banner('Round '+n+' · you '+(r==='att'?'attack':'defend'),2.4);toast(r==='att'?'You carry the bomb. Hold E on site A or B to plant it.':'Stop the plant. If the bomb goes down, hold E next to it to defuse.')}catch(e){}sndHud()}
function sndHud(){const r=sndRole(),b=SDM.bomb,mm=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
  try{objective('Search & destroy · you '+(r==='att'?'attack':'defend'),'You '+DUEL.score[0]+' : '+DUEL.score[1]+' Opponent  ·  '+(SDM.phase==='planted'&&b?'BOMB '+mm(b.t):SDM.phase==='live'?mm(SDM.t):'round over')+(SDM.dead?'  ·  you are out this round':''))}catch(e){}}
function sndNext(){if(!DUEL.host||!DUEL.on||DUEL.over)return;const n=SDM.n+1,att=((n-1)>>1)%2===0?'host':'join';duelSend({t:'bn',n,att});sndRound(n,att)}
function sndDecide(w,why){if(!DUEL.host||(SDM.phase!=='live'&&SDM.phase!=='planted'))return;duelSend({t:'br',w,why});sndEnd(w,why)}
function sndEnd(w,why){if(SDM.phase==='end'||SDM.phase==='idle')return;const b=SDM.bomb;SDM.phase='end';sndBar(0);const won=w===sndRole();DUEL.score[won?0:1]++;
  if(why==='boom'&&b){try{(typeof rocketBoom==='function'?explode:explode)(V3(b.x,b.y+.3,b.z),1.6)}catch(e){}sndBombOff()}
  const txt={kill:won?'Opponent eliminated':'You were eliminated',time:'Time ran out',boom:'The bomb went off',defuse:'Bomb defused'}[why]||'';const fin=DUEL.score[won?0:1]>=5;sndHud();
  if(fin){DUEL.over=true;try{banner((won?'Victory':'Defeat')+' · '+txt,4);if(won&&typeof achieve==='function'){achieve('duel');achieve('snd')}}catch(e){}const run=G.run;setTimeout(()=>{if(run===G.run){duelEnd(true);showMenu()}},4500);return}
  try{banner((won?'Round won':'Round lost')+' · '+txt,2.6)}catch(e){}const run=G.run;if(DUEL.host)setTimeout(()=>{if(run===G.run&&DUEL.on&&SDM.on&&!DUEL.over)sndNext()},4000)}
function sndKilled(me){/* host only: who fell, and does that end the round */const victim=me?sndRole():(sndRole()==='att'?'def':'att');if(victim==='def')sndDecide('att','kill');else if(SDM.phase==='live')sndDecide('def','kill')}
function sndTick(dt){if(!SDM.on||!DUEL.on||!W.snd)return;const r=sndRole(),b=SDM.bomb,live=SDM.phase==='live',pl=SDM.phase==='planted';
  if(live){SDM.t-=dt;if(SDM.t<=0&&DUEL.host)sndDecide('def','time')}
  if(pl&&b){b.t-=dt;SDM.beep-=dt;if(SDM.beep<=0){SDM.beep=clamp(b.t/35,.12,1);b.led.visible=!b.led.visible;const d=Math.hypot(b.x-P.pos.x,b.z-P.pos.z);try{A.tone({f:1900,dur:.05,gain:clamp(5/(4+d),.02,.16),wet:false})}catch(e){}}if(b.t<=0&&DUEL.host)sndDecide('att','boom')}
  /* out of the round: up to the glass box until the next one */if(SDM.dead&&!G.dead&&!SDM.parked){SDM.parked=true;const s=W.snd.spec;P.pos.set(s.x,s.y,s.z);P.vx=P.vz=P.vy=0;P.inv={};P.order=[];equip(null)}
  const alive=!SDM.dead&&!G.dead&&!G.panel,E=G.keys.KeyE;let k=0,txt='';
  if(alive&&E&&live&&r==='att'&&P.onGround){let site=null;for(const n in W.snd.sites){const s=W.snd.sites[n];if(Math.hypot(P.pos.x-s.x,P.pos.z-s.z)<(s.r||3.4))site=n[0]}if(site){SDM.hold+=dt;k=SDM.hold/3;txt='Planting at '+site+'…';if(SDM.hold>=3){const f=V3(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),x=P.pos.x+f.x*.5,z=P.pos.z+f.z*.5;duelSend({t:'bp',x:+x.toFixed(2),z:+z.toFixed(2),y:+P.pos.y.toFixed(2)});sndPlant(x,z,P.pos.y);SDM.hold=0;k=0}}else SDM.hold=0}
  else if(alive&&E&&pl&&r==='def'&&b&&Math.hypot(P.pos.x-b.x,P.pos.z-b.z)<1.9){SDM.hold+=dt;k=SDM.hold/5;txt='Defusing…';if(SDM.hold>=5){SDM.hold=0;k=0;if(DUEL.host)sndDecide('def','defuse');else duelSend({t:'bd'})}}
  else SDM.hold=0;sndBar(k,txt);SDM.hudT-=dt;if(SDM.hudT<=0){SDM.hudT=.25;sndHud()}}
if(typeof ACH!=='undefined')ACH.push(['snd','Bomb squad','Win a search and destroy match']);
if(typeof DUEL!=='undefined'){DUEL.mode='duel';
 const _ds=duelStart;duelStart=function(map){SDM.on=false;SDM.phase='idle';sndBombOff();sndBar(0);_ds(map);if(DUEL.host&&DUEL.mode==='snd'&&W.snd){SDM.n=0;sndNext()}};
 const _dh=duelHost;duelHost=function(map,tries){return _dh(DUEL.mode==='snd'?'stockpile':map,tries)};
 const _de=duelEnd;duelEnd=function(q){SDM.on=false;SDM.phase='idle';try{sndBombOff();sndBar(0)}catch(e){}return _de(q)};
 const _dr=duelRound;duelRound=function(won){if(!SDM.on)return _dr(won);if(SDM.phase==='end'||SDM.phase==='idle')return;if(won){const av=DUEL.av;if(av){av.down=true;av.root.visible=false}}else SDM.dead=true;if(DUEL.host)sndKilled(!won)};
 const _dd=duelData;duelData=function(m){if(m&&typeof m==='object'&&DUEL.on){const num=v=>typeof v==='number'&&isFinite(v);
     if(m.t==='bn'){if(!DUEL.host&&W.snd&&num(m.n)&&(m.att==='host'||m.att==='join')){DUEL.mode='snd';sndRound(m.n|0,m.att)}return}
     if(SDM.on){if(m.t==='bp'){if(num(m.x)&&num(m.z)&&Math.abs(m.x)<130&&Math.abs(m.z)<130)sndPlant(m.x,m.z,num(m.y)?m.y:null);return}
       if(m.t==='bd'){if(DUEL.host&&SDM.phase==='planted')sndDecide('def','defuse');return}
       if(m.t==='br'){if(!DUEL.host&&(m.w==='att'||m.w==='def')&&typeof m.why==='string')sndEnd(m.w,m.why);return}
       if(m.t==='h'&&(SDM.phase==='end'||SDM.dead))return}}
   return _dd(m)};
 const _dp=duelPanel;duelPanel=function(){_dp();try{stkLoad()}catch(e){}const p=$('duelPanel'),row=p&&p.querySelector('#duelMaps');if(!row||p.querySelector('#duelMode'))return;const d=document.createElement('div');d.innerHTML='<h3>Mode</h3><div class="row" id="duelMode"><button class="big" data-k="duel">Duel</button><button class="big" data-k="snd">Search &amp; destroy</button></div><p id="duelModeTip" style="opacity:.75;max-width:640px;margin:6px 0 0"></p>';
   row.parentNode.insertBefore(d,row.previousElementSibling);const set=k=>{DUEL.mode=k;for(const b of d.querySelectorAll('button'))b.classList.toggle('on',b.dataset.k===k);$('duelModeTip').textContent=k==='snd'?'Played on the Stockpile warehouse map whatever arena is picked below. The attacker plants at A or B (hold E, 3 s); the defender defuses (hold E, 5 s). One life a round, sides swap every two rounds, first to five. The host chooses the mode.':'A straight fight in the arena picked below. First to five rounds.'};
   for(const b of d.querySelectorAll('button'))b.onclick=()=>set(b.dataset.k);set(DUEL.mode||'duel')};
 const _up=update;update=function(dt){_up(dt);try{sndTick(dt)}catch(e){}};
 try{const b=$('bDuel');if(b)b.textContent='Online · 1v1 / Search & destroy'}catch(e){}}

/*NEXT*/
