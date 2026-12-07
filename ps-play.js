'use strict';
/* Port Solano — player and car add-on: melee, leaning, hip-fire stance, high-speed impact deaths,
   cars with cabins you can see into, windows that shatter, drivers, and crash damage. */

/* =====================================================================================
   1. New actions. These read the physical key directly, so they can share a key with an
      action that only applies in another situation (Q/E lean only while aiming).
   ===================================================================================== */
BINDS.melee=['Punch / gun butt','KeyT',true];BINDS.leanL=['Lean left (while aiming)','KeyQ',true];BINDS.leanR=['Lean right (while aiming)','KeyE',true];
for(const a of ['melee','leanL','leanR']){SDEF['k_'+a]=BINDS[a][1];if(S['k_'+a]===undefined)S['k_'+a]=BINDS[a][1]}
canon=function(code){for(const a in BINDS)if(!BINDS[a][2]&&S['k_'+a]===code)return BINDS[a][1];for(const a in BINDS)if(!BINDS[a][2]&&BINDS[a][1]===code)return'Unbound_'+code;return code};
G.raw={};addEventListener('keydown',e=>{G.raw[e.code]=true;if(e.repeat||REBIND||G.mode==='menu'||G.paused||G.panel)return;if(e.code===S.k_melee)melee()},true);
addEventListener('keyup',e=>{G.raw[e.code]=false},true);addEventListener('blur',()=>{G.raw={}});
const aiming=()=>VM.ads>.4&&!P.car&&!!P.cur;
{const _ia=interactAny;interactAny=function(){if(aiming()&&S.k_leanR===S.k_use)return;_ia()};const _os=openSpawn;openSpawn=function(){if(aiming()&&S.k_leanL===S.k_spawn)return;_os()}}

/* ---------- leaning ---------- */
P.lean=0;{const _eye=P.eye;P.eye=function(){const e=_eye.call(this);if(this.lean){const k=this.lean*.46;e.x+=Math.cos(this.yaw)*k;e.z-=Math.sin(this.yaw)*k;e.y-=Math.abs(this.lean)*.07}return e}}
function leanTick(dt){let t=0;if(aiming()&&!G.dead&&!G.panel){t=(G.raw[S.k_leanR]?1:0)-(G.raw[S.k_leanL]?1:0);if(t){const x=P.pos.x+Math.cos(P.yaw)*t*.6,z=P.pos.z-Math.sin(P.yaw)*t*.6;if(W.blocked(x,z,P.pos.y+1,.6,.12))t=0}}P.lean=lerp(P.lean,t,1-Math.exp(-11*dt));if(Math.abs(P.lean)<.003)P.lean=0}

/* ---------- melee: fists when unarmed, the butt of the gun otherwise ---------- */
function melee(){if(P.car||G.dead||G.cine||VM.melee>0||VM.reload>0||P.swim||P.down>0)return;VM.meleeDur=VM.melee=P.cur?.52:.36;VM.mHit=false;VM.mSide=-(VM.mSide||1);A.hiss({f:900,to:260,dur:.14,gain:.16,attack:.02})}
function meleeHit(){const o=P.eye(),f=camera.getWorldDirection(V3()),gun=!!P.cur;let best=null,bd=2.15;
  for(const h of W.humans){if(!h.alive)continue;const c=h.chest(),v=V3(c.x-o.x,0,c.z-o.z),d=v.length();if(d<bd&&d>.01&&Math.abs(c.y-o.y)<1.7&&v.normalize().dot(V3(f.x,0,f.z).normalize())>.5){best=h;bd=d}}
  if(!best){const r=W.ray(o,f,1.5);if(r&&!r.box.ground){if(r.box.glass)breakGlass(r.box);else{A.impact(r.box.metal,.5,0);if(r.box.tag&&r.box.tag.hit)r.box.tag.hit(gun?30:12)}G.shake=Math.max(G.shake,.12)}return}
  const h=best,dir=V3(f.x,.05,f.z).normalize();G.shake=Math.max(G.shake,gun?.3:.2);A.punch(gun);
  if(h.kind==='animal'){h.hit('torso',gun?55:30,h.chest(),dir,{wep:'melee'});hitMark(!h.alive,false);return}
  const face=P.pitch>-.32&&!h.parts.head.userData.gone,part=face?'head':'torso',g=h.parts[part],pt=g.getWorldPosition(V3()).add(V3(0,face?.09:.34,0)).addScaledVector(dir,-.1),dmg=gun?(face?21:52):(face?12:30),was=h.alive;
  if(face)h.php.head+=dmg;h.stun=gun?1.1:.7;h.hit(part,dmg,pt,dir,{wep:'melee'});
  if(FX.gore){blood(pt,dir,gun?16:8);if(face){for(let i=0;i<(gun?4:2);i++)particle(pt,dir.clone().multiplyScalar(rnd(1,3)).add(V3(rnd(-1,1),rnd(.5,2),rnd(-1,1))),{color:0xf2efe6,s:.014,life:.8});                /* teeth */
      const gy=W.ground(pt.x,pt.z,pt.y,.1);decal(V3(pt.x+dir.x*rnd(.3,.9),gy+.014,pt.z+dir.z*rnd(.3,.9)),V3(0,1,0),pick(FX.bloodDecal),rnd(.15,.4))}}
  A.splat(.5);if(h.alive){const x=h.root.position.x+dir.x*.4,z=h.root.position.z+dir.z*.4;if(!W.blocked(x,z,h.baseY||0,1.7,.3)){h.root.position.x=x;h.root.position.z=z}h.alert=true}
  hitMark(was&&!h.alive,false);if(h.kind==='ped')panicNear(h)}

/* ---------- firing from the hip squares the gun up to the crosshair instead of leaving it canted off to the side ---------- */
{const _f=fire;fire=function(){const a=P.cur&&P.inv[P.cur]?P.inv[P.cur].ammo:0;_f();if(P.cur&&P.inv[P.cur]&&P.inv[P.cur].ammo<a&&VM.ads<.6)VM.hipT=.75};
 VM.hip=0;VM.melee=0;
 const _vm=updateViewModel;updateViewModel=function(dt){_vm(dt);if(!vModel)return;VM.hipT=(VM.hipT||0)-dt;VM.hip=lerp(VM.hip,VM.hipT>0&&VM.ads<.6?1:0,1-Math.exp(-(VM.hipT>0?22:6)*dt));
   if(P.cur&&VM.hip>.002){const h=VM.hip*(1-VM.ads);vHolder.position.x=lerp(vHolder.position.x,.062,h*.85);vHolder.position.y+=.014*h;vHolder.position.z-=.03*h;vHolder.rotation.y=vHolder.rotation.y*(1-h)+.012*h;vHolder.rotation.x+=(VM.run||0)*.2*h}
   const fists=!P.cur,kids=vModel.children;
   if(VM.melee>0){const t=1-VM.melee/VM.meleeDur,e=t<.34?Math.pow(t/.34,.6):Math.pow(1-(t-.34)/.66,1.4);
     if(fists){const i=VM.mSide>0?0:1,s=i?-1:1,k=kids[i];if(k){k.position.set(s*(.17-.11*e),-.2+.13*e,-.34-.36*e);k.rotation.set(.25-.5*e,s*.1,-s*.3+s*.9*e)}}
     else{vHolder.position.z-=.2*e;vHolder.position.y+=.09*e;vHolder.position.x-=.05*e;vHolder.rotation.x+=1.0*e;vHolder.rotation.z-=.7*e;vHolder.rotation.y+=.5*e}}
   else if(fists)for(let i=0;i<2&&i<kids.length;i++){const s=i?-1:1;kids[i].position.set(s*.17,-.2,-.34);kids[i].rotation.set(.25,s*.1,-s*.3)}}}

/* ---------- hitting something solid at bunny-hop speeds ---------- */
function splatter(dir){if(G.dead)return;const p=P.pos.clone();G.dead=true;P.hp=0;P.vx=P.vz=0;
  const h=addHuman({kind:'ped',shirt:'#23262b',pants:'#23262e',sleeves:true},p.x-dir.x*.5,p.z-dir.z*.5,P.yaw+Math.PI,p.y);h.noCrime=true;h.mute=true;h.damage(9999,dir.clone().negate());
  if(FX.gore){for(const n of ['head','armL','armR','legL','legR','foreL','foreR','shinL','shinR']){const d=V3(rnd(-1,1)-dir.x*.6,rnd(.3,1.2),rnd(-1,1)-dir.z*.6).normalize();h.sever(n,d)}
    const c=h.chest();gibs(c,34);for(let i=0;i<7;i++)blood(c,V3(rnd(-1,1),rnd(0,1.2),rnd(-1,1)).normalize(),26);
    for(let i=0;i<14;i++){const a=rnd(0,6.3),d=rnd(.3,4.5);decal(V3(c.x+Math.cos(a)*d,W.ground(c.x,c.z,c.y,.1)+.014,c.z+Math.sin(a)*d),V3(0,1,0),pick(FX.bloodDecal),rnd(.3,1.5))}
    for(let i=0;i<10;i++){const d=V3(dir.x+rnd(-.9,.9),rnd(-.6,.9),dir.z+rnd(-.9,.9)).normalize(),r=W.ray(c,d,3.5);if(r&&!r.box.ground)splat(c.clone().addScaledVector(d,r.t),r.n,rnd(.5,1.6))}
    for(let i=0;i<16;i++)particle(c,V3(rnd(-4,4),rnd(0,5),rnd(-4,4)),{color:FX.bloodHex||0x7d0306,s:rnd(.3,.8),grow:1.5,life:rnd(.3,.7),g:2,op:.75})}
  A.boom&&A.boom(.55);A.splat(1);A.tone({f:70,to:30,dur:.4,gain:.7});G.shake=1.2;G.deathCam={c:V3(p.x-dir.x*.9,p.y+.75,p.z-dir.z*.9),a:Math.atan2(-dir.x,-dir.z),t:0};die();banner('Splattered',2.8)}
{const _mv=movePlayer;movePlayer=function(dt){const vx=P.vx,vz=P.vz,s0=Math.hypot(vx,vz);_mv(dt);if(s0>36.11&&!P.car&&!P.swim&&!CH.noclip&&!(CH.god&&G.mode==='sandbox')){const s1=Math.hypot(P.vx,P.vz);if(s0-s1>9&&s1<s0*.5)splatter(V3(vx/s0,0,vz/s0))}};
 const _cam=updateCamera;updateCamera=function(dt){_cam(dt);if(!P.car&&P.lean)camera.rotation.z-=P.lean*.16;
   const dc=G.deathCam;if(dc){if(!G.dead){G.deathCam=null;return}dc.t+=dt;/* swing through the open side only, and stop short of anything solid so the body stays in view */const a=dc.a+Math.sin(dc.t*.3)*1.05,dir=V3(Math.sin(a),.5,Math.cos(a)).normalize(),sx=Math.cos(a),sz=-Math.sin(a);let len=5.6;for(const o of [0,-.3,.3]){const d2=V3(dir.x+sx*o*.12,dir.y,dir.z+sz*o*.12).normalize(),r=W.ray(dc.c,d2,len+.5);if(r)len=Math.min(len,r.t-.45)}len=Math.max(.35,len);dc.len=dc.len===undefined?len:len<dc.len?len:lerp(dc.len,len,Math.min(1,dt*3));camera.position.copy(dc.c).addScaledVector(dir,dc.len);camera.lookAt(dc.c);camera.fov=70;camera.updateProjectionMatrix();follow(camera.position)}};
 const _u=update;update=function(dt){_u(dt);leanTick(dt);if(VM.melee>0){VM.melee-=dt;if(!VM.mHit&&1-VM.melee/VM.meleeDur>.3){VM.mHit=true;meleeHit()}}}}

/* =====================================================================================
   2. Cars: an open cabin with seats, dashboard and wheel, a driver you can see (and hit),
      six separate panes of lightly tinted glass that shatter, and bodywork that crumples.
   ===================================================================================== */
const SEAT=cm('#2a2c30',.9),TRIM=cm('#17181a',.8);
buildCar=function(color,police){const g=new T.Group(),rim=M.chrome.clone(),paint=new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.22,metalness:.65}),
    glass=new T.MeshStandardMaterial({color:0x9db9c6,roughness:.04,metalness:.35,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.6});
  const arch=f=>[[f-.46,.34],[f-.37,.62],[f-.17,.76],[f+.17,.76],[f+.37,.62],[f+.46,.34]];
  /* lower shell with the cabin cut out of it; doors and rear quarters close the sides */
  prof(g,[[-2.2,.42],...arch(-1.38),...arch(1.4),[2.18,.38],[2.28,.58],[2.2,.76],[1.9,.86],[.93,.985],[.86,.58],[-1.4,.58],[-1.48,1.0],[-2.14,.96],[-2.27,.72]],1.86,paint,.09);
  prof(g,[[-.9,1.47],[-.82,1.55],[0,1.56],[.28,1.46],[.2,1.45],[-.06,1.51],[-.82,1.49]],1.68,police?M.white:paint,.03);
  for(const s of [-1,1]){bx(g,.07,.56,1.84,police?M.white:paint,s*.895,.71,-.02);bx(g,.07,.26,.6,paint,s*.895,.87,1.19);bx(g,.03,.5,1.8,TRIM,s*.85,.74,-.02);bx(g,.03,.2,.56,TRIM,s*.85,.88,1.19);bx(g,.075,.5,.012,M.black,s*.895,.72,.02);
    limb(g,V3(s*.83,.99,-.92),V3(s*.79,1.47,-.24),.034,.03,paint);limb(g,V3(s*.83,1.0,1.47),V3(s*.79,1.49,.86),.04,.034,paint);bx(g,.05,.5,.09,paint,s*.83,1.24,.42);bx(g,.04,.03,1.1,paint,s*.8,1.475,.31);
    bx(g,.2,.11,.1,paint,s*1.01,1.07,-.78);bx(g,.012,.02,.22,M.chrome,s*.94,.9,-.45);bx(g,.012,.02,.22,M.chrome,s*.94,.9,.62);bx(g,.42,.11,.05,glow(0xfff3d6),s*.62,.68,-2.3);bx(g,.46,.1,.05,M.tail,s*.6,.76,2.3);
    /* front seats */bx(g,.46,.13,.5,SEAT,s*.38,.71,.08);bx(g,.46,.62,.12,SEAT,s*.38,1.02,.36,-.16);bx(g,.24,.15,.09,SEAT,s*.38,1.39,.43)}
  bx(g,1,.2,.06,M.black,0,.52,-2.31);bx(g,1.9,.16,.2,M.black,0,.39,-2.18);bx(g,1.9,.16,.2,M.black,0,.39,2.18);bx(g,.5,.14,.02,M.paper,0,.62,2.35);bx(g,1.7,.3,3.7,M.black,0,.45,0);
  /* cabin: carpet, rear bench, console, dashboard, wheel, mirror, parcel shelf */
  bx(g,1.68,.02,2.24,TRIM,0,.6,.27);bx(g,1.42,.13,.48,SEAT,0,.71,1.0);bx(g,1.42,.6,.12,SEAT,0,1.02,1.28,-.2);for(const s of [-1,1])bx(g,.22,.13,.08,SEAT,s*.4,1.37,1.36);bx(g,.2,.22,1,TRIM,0,.72,.1);
  bx(g,1.66,.3,.36,TRIM,0,.86,-.72);bx(g,1.66,.05,.5,TRIM,0,1.0,-.68,.12);bx(g,.4,.1,.16,TRIM,-.38,1.04,-.6,.3);bx(g,.3,.2,.03,glow(0x24323a),.05,.9,-.535);bx(g,1.56,.03,.34,TRIM,0,.99,1.47);bx(g,.2,.06,.03,TRIM,0,1.4,-.36);
  limb(g,V3(-.38,.92,-.66),V3(-.38,1.04,-.42),.02,.02,TRIM);part(g,new T.TorusGeometry(.165,.018,8,20),TRIM,-.38,1.05,-.4,-.48);bx(g,.3,.03,.03,TRIM,-.38,1.05,-.4,-.48);
  /* glazing: each pane is its own mesh so it can be shot out */
  const quad=(a,b,c,d)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));q.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));q.computeVertexNormals();return q},panes={};
  const pane=(n,a,b,c,d)=>{const m=new T.Mesh(quad(a,b,c,d),glass);m.renderOrder=2;m.userData.pane=n;g.add(m);panes[n]=m};
  pane('ws',[-.8,.99,-.92],[.8,.99,-.92],[.76,1.47,-.24],[-.76,1.47,-.24]);pane('rear',[.8,1.0,1.47],[-.8,1.0,1.47],[-.76,1.49,.86],[.76,1.49,.86]);
  for(const[s,t]of [[-1,'l'],[1,'r']]){pane('f'+t,[s*.86,1.0,-.88],[s*.86,1.0,.38],[s*.82,1.465,.38],[s*.82,1.465,-.26]);pane('b'+t,[s*.86,1.0,.46],[s*.86,1.0,1.42],[s*.82,1.475,.88],[s*.82,1.475,.46])}
  /* driver */
  const dr=new T.Group(),shirt=cm(police?'#1d2c4a':pick(['#2f3e55','#7a2e2a','#d9d4c8','#33452f','#b8862f','#566a7d','#1d1d20']),.9),skin=cm(pick(SKINS),.65),hair=cm(pick(['#17100b','#3a2414','#0b0b0c','#8a6a3a']),.9);dr.position.set(-.38,0,.12);g.add(dr);
  part(dr,new T.CapsuleGeometry(.15,.3,4,10),shirt,0,1.02,.02,-.1).scale.set(1.15,1,.75);part(dr,new T.CylinderGeometry(.045,.05,.1,8),skin,0,1.27,0);const hd=part(dr,new T.SphereGeometry(.105,14,12),skin,0,1.385,-.01);hd.scale.set(.9,1.1,1);
  part(dr,police?new T.SphereGeometry(.112,14,8,0,6.3,0,1.3):new T.SphereGeometry(.11,14,10,0,6.3,0,1.35),police?cm('#101a30',.8):hair,0,1.4,police?0:.012).rotation.x=police?0:.25;
  for(const s of [-1,1]){limb(dr,V3(s*.19,1.2,0),V3(s*.2,1.0,-.26),.045,.04,shirt);limb(dr,V3(s*.2,1.0,-.26),V3(s*.13,1.07,-.5),.036,.03,skin);bx(dr,.15,.12,.42,cm('#23262e',.9),s*.1,.8,-.2)}
  const wheels=[];for(const x of [-.84,.84])for(const z of [-1.4,1.38]){const wg=new T.Group();wg.position.set(x,.37,z);g.add(wg);const spin=new T.Group();wg.add(spin);part(spin,new T.TorusGeometry(.255,.115,14,28),M.rubber,0,0,0,0,Math.PI/2);part(spin,new T.CylinderGeometry(.22,.22,.19,24),M.steel,0,0,0,0,0,Math.PI/2);for(let k=0;k<5;k++)bx(spin,.21,.38,.045,rim,0,0,0,k*.628);part(spin,new T.CylinderGeometry(.06,.06,.23,12),M.chrome,0,0,0,0,0,Math.PI/2);wheels.push({g:wg,spin,front:z<0})}
  let bar=null;if(police){bar=[bx(g,.45,.11,.24,glow(0xff2020),-.28,1.63,-.3),bx(g,.45,.11,.24,glow(0x2050ff),.28,1.63,-.3)];for(const s of [-1,1])bx(g,.02,.3,1.2,M.white,s*.935,.72,-.02)}
  const neon=bx(g,1.5,.02,3.4,new T.MeshBasicMaterial({color:0x38d9ff,transparent:true,opacity:.75,toneMapped:false}),0,.1,0);neon.visible=false;
  const keep=new Set([neon,dr,...(bar||[]),...wheels.map(w=>w.g),...Object.values(panes)]);for(const m of mergeGroup(g,o=>keep.has(o))){m.castShadow=m.receiveShadow=true;m.userData.body=true}
  for(const w of wheels)for(const m of mergeGroup(w.spin))m.castShadow=true;mergeGroup(dr);dr.visible=false;g.userData.panes=panes;g.userData.driver=dr;return{g,wheels,bar,paint,glass,rim,neon}};

Car.prototype.shatter=function(n,quiet){const u=this.mesh.userData,m=u.panes&&u.panes[n];if(!m||!m.visible)return false;m.visible=false;m.updateWorldMatrix(true,false);const a=m.geometry.attributes.position,c=V3();
  for(let i=0;i<12;i++){const k=Math.random()*a.count|0,p=V3().fromBufferAttribute(a,k).lerp(V3().fromBufferAttribute(a,(k+2)%a.count),Math.random()).applyMatrix4(m.matrixWorld),s=new T.Mesh(FX.quad,M.glass);c.add(p);s.position.copy(p);s.scale.set(rnd(.03,.1),rnd(.03,.1),1);s.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));W.scene.add(s);debris(s,V3(rnd(-1.6,1.6),rnd(-.4,1.6),rnd(-1.6,1.6)),V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),5,.008)}
  if(!quiet){c.multiplyScalar(1/12);const v=clamp(8/(3+c.distanceTo(P.pos)),.05,.7),pan=panOf(c);A.glass(v,pan)}return true};
Car.prototype.shatterAll=function(){const u=this.mesh.userData;if(!u.panes)return;let q=false;for(const n in u.panes){this.shatter(n,q);q=true}};
/* a round arriving at the car: which pane it comes through, and whether it finds the driver */
Car.prototype.shot=function(pt,d){const u=this.mesh.userData;if(!u.panes||this.dead)return;this.mesh.updateWorldMatrix(true,false);const inv=new T.Matrix4().copy(this.mesh.matrixWorld).invert(),p=pt.clone().applyMatrix4(inv),v=d.clone().transformDirection(inv);let prev=p.clone().addScaledVector(v,-.25),inside=false;
  for(let i=0;i<34;i++){const q=p.clone().addScaledVector(v,i*.09-.1);
    if(!inside&&q.y>1&&q.y<1.5&&Math.abs(q.x)<.86&&q.z>-.92&&q.z<1.47){inside=true;const n=Math.abs(prev.x)>=.8?(prev.z<.42?'f':'b')+(prev.x<0?'l':'r'):prev.z<.2?'ws':'rear';if(prev.y<1.5)this.shatter(n)}
    if(inside&&u.driver.visible&&!this.driverDead&&P.car!==this){const hx=q.x+.38,hz=q.z-.12;if(Math.hypot(hx,q.y-1.385,hz)<.15||Math.hypot(hx,(q.y-1.05)*.8,hz)<.21){this.killDriver(q.applyMatrix4(this.mesh.matrixWorld),d);return}}
    if(inside&&(Math.abs(q.x)>.9||q.z<-1||q.z>1.55||q.y<.6||q.y>1.56)){/* out the far side */const n=Math.abs(q.x)>.86?(q.z<.42?'f':'b')+(q.x<0?'l':'r'):q.z<0?'ws':'rear';if(q.y>1&&q.y<1.5)this.shatter(n,true);return}prev=q}};
Car.prototype.killDriver=function(pt,d){this.driverDead=true;const dr=this.mesh.userData.driver;dr.rotation.x=-.55;dr.position.y-=.06;dr.position.z-=.1;if(FX.gore){blood(pt,d,18);for(let i=0;i<6;i++)particle(pt,V3(rnd(-1,1),rnd(0,1),rnd(-1,1)),{color:FX.bloodHex||0x7d0306,s:rnd(.06,.16),life:.5})}A.splat(.6);hitMark(true,true);
  if(this.kind==='traffic'||this.kind==='police'){const pol=this.kind==='police';this.kind='parked';addHeat(pol?1.2:.9);const run=G.run;A.tone({f:415,dur:2.2,gain:clamp(6/(4+this.mesh.position.distanceTo(P.pos)),.03,.2),type:'square'});A.tone({f:520,dur:2.2,gain:clamp(6/(4+this.mesh.position.distanceTo(P.pos)),.03,.2),type:'square'});void run}};
{const _b=bullet;bullet=function(o,d,s,mz){const wr=W.ray(o,d,s.range);if(wr&&wr.box.tag instanceof Car&&wr.box.tag.shot)wr.box.tag.shot(o.clone().addScaledVector(d,wr.t),d);_b(o,d,s,mz)}}

/* ---------- crash damage ---------- */
Car.prototype.crash=function(v,hit,f){const u=this.mesh.userData;if(!u.panes)return;const amt=clamp((v-7)/15,.08,1),front=this.speed>=0,p=this.mesh.position;let ix=rnd(-.5,.5),narrow=false;
  if(hit&&hit.x0!==undefined){const cx=(hit.x0+hit.x1)/2,cz=(hit.z0+hit.z1)/2;narrow=Math.max(hit.x1-hit.x0,hit.z1-hit.z0)<1.3;if(narrow)ix=clamp((cx-p.x)*Math.cos(this.yaw)-(cz-p.z)*Math.sin(this.yaw),-.8,.8)}
  const room=1.25-(this.crush||0);if(room<=0)return;const a=Math.min(amt,room);this.crush=(this.crush||0)+a;const sg=front?-1:1;
  for(const m of this.mesh.children){if(!m.userData.body)continue;const ps=m.geometry.attributes.position;if(!m.userData.orig)m.userData.orig=ps.array.slice();
    for(let i=0;i<ps.count;i++){const x=ps.getX(i),y=ps.getY(i),z=ps.getZ(i),t=clamp((z*sg-.95)/1.35,0,1);if(t<=0)continue;const wrap=narrow?Math.max(0,1-Math.abs(x-ix)/.75)*1.1:Math.max(0,1-Math.abs(x-ix)/1.4)*.35,n=Math.sin(i*12.9898+x*40)*.5+.5;
      ps.setXYZ(i,x+(x-ix)*t*a*.1*(narrow?1.6:.4),y+t*a*(y>.7?.16*n:-.03),z-sg*t*a*(.42+wrap*.55+n*.08))}
    ps.needsUpdate=true;m.geometry.computeVertexNormals()}
  for(const w of this.wheels)if(w.front===front){w.g.position.z-=sg*a*.2;w.g.rotation.z=(w.g.position.x>0?1:-1)*a*rnd(.1,.35)}
  if(v>10){this.shatter(front?'ws':'rear');if(v>15){for(const n of ['fl','fr'])if(Math.random()<.7)this.shatter(n,true)}}
  for(let i=0;i<8*a+2;i++)chunkOf(pick([this.paint,M.black,M.glass]),V3(p.x-f.x*2*sg,p.y+rnd(.4,1),p.z-f.z*2*sg).add(V3(rnd(-.6,.6),0,rnd(-.6,.6))),V3(rnd(-4,4),rnd(1,5),rnd(-4,4)),rnd(.12,.4));
  if(front&&this.crush>=.85&&!this.totaled){this.totaled=true;if(P.car===this){toast('Engine totaled. This car is not going anywhere.');A.tone({f:90,to:30,dur:.9,gain:.4,type:'sawtooth'})}}};
Car.prototype.repair=function(){for(const m of this.mesh.children)if(m.userData.orig){m.geometry.attributes.position.array.set(m.userData.orig);m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals();m.userData.orig=null}
  const u=this.mesh.userData;if(u.panes)for(const n in u.panes)u.panes[n].visible=true;for(const w of this.wheels){w.g.position.z=w.front?-1.4:1.38;w.g.rotation.z=0}this.crush=0;this.totaled=false;this.hp=Math.max(this.hp,300)};
{const _u=Car.prototype.update;Car.prototype.update=function(dt){const u=this.mesh.userData,mine=P.car===this;
   if(u.driver)u.driver.visible=!this.dead&&(mine||this.driverDead||this.kind==='traffic'||(this.kind==='police'&&!this.dropped)||!!this.crook);
   _u.call(this,dt);
   if(this.totaled&&!this.dead&&this.mesh.visible&&Math.random()<dt*9){const f=this.fwd(),p=this.mesh.position;particle(V3(p.x+f.x*1.5+rnd(-.3,.3),p.y+.95,p.z+f.z*1.5+rnd(-.3,.3)),V3(rnd(-.3,.3),rnd(.8,1.8),rnd(-.3,.3)),{color:pick([0x2a2826,0x6b6661,0xd8d4cc]),s:rnd(.3,.6),grow:1.2,life:rnd(1.2,2.6),g:-.3,op:.5})}}}
/* taking a car that somebody is driving puts them on the street; a dead driver is dragged out */
{const _tc=toggleCar;toggleCar=function(){const c=P.car?null:nearCar(),had=c&&!c.air&&!c.turret&&(c.kind==='traffic'||c.driverDead);_tc();if(!c||P.car!==c||!had)return;
   const side=V3(-Math.cos(c.yaw),0,Math.sin(c.yaw)),p=c.mesh.position,x=p.x+side.x*2.1,z=p.z+side.z*2.1,h=addHuman({kind:'ped',sleeves:Math.random()<.5},x,z,c.yaw);
   if(c.driverDead){c.driverDead=false;const dr=c.mesh.userData.driver;dr.rotation.x=0;dr.position.set(-.38,0,.12);h.noCrime=true;h.mute=true;h.damage(9999,side)}else{h.route=[V3(x+side.x*30,0,z+side.z*30),V3(x,0,z)];h.leg=0;panic(h,'flee',14)}}}
