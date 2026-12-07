'use strict';
/* =====================================================================
   Port Solano expansion 3/3: vehicles (cars, tank, helicopter, plane),
   traffic, streetlights, underglow, forest + wildlife, city map and
   icons, robberies, stash bags, radio, hostage rescue, endings.
   ===================================================================== */

/* ---------- world hooks: light pooling, instanced streetlights ---------- */
/* Every lamp used to be its own point light, and each one is paid for by every pixel in the city.
   Lamps are now just positions; three real lights hop to whichever lamps are nearest the camera. */
{const _lamp=lamp;lamp=function(w,x,y,z,color,i,dist){if(w.name==='city')(w.lamps||(w.lamps=[])).push({x,y,z,color,i,dist});else _lamp(w,x,y,z,color,i,dist)}}
streetlight=function(w,x,z,ry){const o={x,z,ry,i:(w.sl||(w.sl=[])).length};o.box=w.collide(x,3,z,.22,6,.22,true,{sl:o});w.sl.push(o)};
const _slM=new T.Matrix4(),_slQ=new T.Quaternion(),_slQ2=new T.Quaternion();
function slMatrix(w,o){const t=o.fall?Math.min(1.5,o.fall.t*o.fall.t*1.7):0;_slQ.setFromAxisAngle(V3(0,1,0),o.ry);if(o.fall){_slQ2.setFromAxisAngle(V3(o.fall.dz,0,-o.fall.dx),t);_slQ.premultiply(_slQ2)}
  const sl=o.fall?Math.min(o.fall.t,1.2)*o.fall.v*.12:0;_slM.compose(V3(o.x+(o.fall?o.fall.dx*sl:0),(o.gy||0)+(t>1?.12:0),o.z+(o.fall?o.fall.dz*sl:0)),_slQ,V3(1,1,1));for(const m of w.slMesh)m.setMatrixAt(o.i,_slM)}
function postBuild(w){FX.pools&&(FX.pools.length=0);
  if(w.sl&&w.sl.length){const tmp=new T.Group();part(tmp,new T.CylinderGeometry(.07,.11,6,8),M.steel,0,3,0);bx(tmp,.1,.1,1.3,M.steel,0,5.95,.6);const lg=new T.BoxGeometry(.25,.1,.45);lg.translate(0,5.88,1.2);const steel=mergeGroup(tmp)[0].geometry;
    w.slMesh=[new T.InstancedMesh(steel,M.steel,w.sl.length),new T.InstancedMesh(lg,M.lampWarm,w.sl.length)];w.slMesh[0].castShadow=true;for(const m of w.slMesh){m.frustumCulled=false;w.scene.add(m)}
    for(const o of w.sl){o.gy=w.ground(o.x,o.z,.3,.1);slMatrix(w,o)}w.slFall=[];
    w.anim.push(dt=>{if(!w.slFall.length)return;for(let i=w.slFall.length-1;i>=0;i--){const o=w.slFall[i];o.fall.t+=dt;slMatrix(w,o);if(o.fall.t>1.3)w.slFall.splice(i,1)}for(const m of w.slMesh)m.instanceMatrix.needsUpdate=true})}
  if(w.lamps&&w.lamps.length){const pool=[0,1,2].map(()=>{const l=new T.PointLight(0xffffff,0,18,2);w.scene.add(l);return l});let t=0;
    w.anim.push(dt=>{t-=dt;if(t>0)return;t=.35;const c=camera.position,near=w.lamps.map(l=>[(l.x-c.x)**2+(l.z-c.z)**2,l]).filter(e=>e[0]<3600).sort((a,b)=>a[0]-b[0]);
      pool.forEach((l,i)=>{const e=near[i];if(!e){l.intensity=0;return}const s=e[1];l.position.set(s.x,s.y,s.z);l.color.set(s.color);l.distance=s.dist;l.intensity=s.i})})}}
function knockLight(o,f,v){if(o.fall)return;o.box.dead=true;o.fall={dx:f.x,dz:f.z,t:0,v};W.slFall.push(o);A.impact(true,1,0);A.tone({f:rnd(300,520),to:140,dur:.7,gain:.25,type:'triangle'});A.hiss({f:1400,dur:.3,gain:.5});
  for(let i=0;i<14;i++)particle(V3(o.x,.4,o.z),V3(rnd(-3,3)+f.x*4,rnd(1,5),rnd(-3,3)+f.z*4),{color:0xffd080,add:true,s:.05,life:rnd(.2,.6)})}

/* ---------- cars ---------- */
{const _bc=buildCar;buildCar=function(color,police){const c=_bc(color,police),keep=new Set([c.neon,...(c.bar||[]),...c.wheels.map(w=>w.g)]);
   for(const m of mergeGroup(c.g,o=>keep.has(o)))m.castShadow=m.receiveShadow=true;for(const w of c.wheels)for(const m of mergeGroup(w.spin))m.castShadow=true;return c}}
Car.prototype.sync=function(){const p=this.mesh.position,s=Math.abs(Math.sin(this.yaw)),c=Math.abs(Math.cos(this.yaw)),L=this.hl||2.2,Wd=this.hw||.95,hx=s*L+c*Wd,hz=c*L+s*Wd;Object.assign(this.box,{x0:p.x-hx,x1:p.x+hx,y0:p.y,y1:p.y+(this.hh||1.45),z0:p.z-hz,z1:p.z+hz});this.mesh.rotation.y=this.yaw};
Car.prototype.free=function(x,z,f){W.skip=this.box;let hit=null;const L=(this.hl||2.2)-.6,y=this.mesh.position.y;for(const k of [-L,0,L]){hit=W.blocked(x+f.x*k,z+f.z*k,y,1.4,this.hw||.95);if(hit)break}W.skip=null;return hit};
/* wheels sit on whatever is under the car: road, kerb, plaza or shop floor */
Car.prototype.settle=function(dt){const p=this.mesh.position;W.skip=this.box;const gy=W.ground(p.x,p.z,p.y+.05,.7);W.skip=null;p.y=Math.abs(gy-p.y)<.01?gy:lerp(p.y,gy,Math.min(1,dt*9))};
{const _g=World.prototype.ground;World.prototype.ground=function(x,z,feet,r){let y=0;const sk=this.skip;this.near(x,z,r,b=>{if(b!==sk&&x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&b.y1<=feet+.5&&b.y1>y)y=b.y1;return null});return y}}
/* a moving car is solid: it throws you, harder the faster it was going, and shoves you aside at a crawl */
Car.prototype.hitPlayer=function(f){const v=Math.abs(this.speed);if(v<.4||P.car||G.dead||CH.noclip)return;const p=this.mesh.position,dx=P.pos.x-p.x,dz=P.pos.z-p.z;if(P.pos.y>p.y+1.5||P.pos.y<p.y-1.9)return;
  const s=Math.sign(this.speed)||1,al=(dx*f.x+dz*f.z)*s,lat=dx*f.z-dz*f.x,L=(this.hl||2.2)+.4,Wd=(this.hw||.95)+.36;if(al<-L||al>L||Math.abs(lat)>Wd)return;
  if(v>3&&al>0){if(P.down>.5)return;const k=v*1.15,sd=lat>=0?1:-1;P.pos.x=p.x+f.x*s*(L+.3)+f.z*lat;P.pos.z=p.z+f.z*s*(L+.3)-f.x*lat;knockPlayer(f.x*s*k+f.z*sd*2.5,f.z*s*k-f.x*sd*2.5,2.4+v*.24,v<6?v*2.2:(v-3.5)*6)}
  else{const sd=lat>=0?1:-1,push=Wd-Math.abs(lat)+.05,nx=P.pos.x+f.z*sd*push,nz=P.pos.z-f.x*sd*push;if(!W.blocked(nx,nz,P.pos.y,1.7,.3)){P.pos.x=nx;P.pos.z=nz}}};
Car.prototype.update=function(dt){if(this.bar){const on=(performance.now()/180|0)%2,live=this.kind==='police'&&G.wanted>0;this.bar[0].visible=!live||!!on;this.bar[1].visible=!live||!on}
  if(this.dead)return;const p=this.mesh.position,mine=P.car===this,far=mine?0:Math.hypot(p.x-P.pos.x,p.z-P.pos.z);this.mesh.visible=far<280;if(this.cool>0)this.cool-=dt;
  if(mine){const k=G.keys,th=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),st=(k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0),top=this.top||34;
    this.speed+=th*(th*this.speed<0?28:k.ShiftLeft?16:11)*(this.accel||1)*(this.totaled?0:1)*dt;if(this.totaled)this.speed*=1-dt*1.2;this.speed*=1-dt*(k.Space?2.6:.34);this.speed=clamp(this.speed,-9,top);this.steer=lerp(this.steer,st*.55,1-Math.exp(-8*dt));this.yaw+=this.steer*clamp(this.speed/8,-1,1)*dt*(k.Space?2.6:1.65)*(this.turnK||1);
    if(this.turret)this.turret.rotation.y=G.orbit||0}
  else if(this.kind==='traffic'){const f=this.fwd(),cr=this.cruise||9;let stop=false;
    if(far<230){const look=5+this.speed*.85,chk=o=>{const dx=o.x-p.x,dz=o.z-p.z,al=dx*f.x+dz*f.z;return al>1&&al<look+2&&Math.abs(dx*f.z-dz*f.x)<1.6};
      if(!P.car&&P.pos.y<p.y+1.6&&chk(P.pos))stop=true;else for(const c of W.cars)if(c!==this&&!c.air&&chk(c.mesh.position)){stop=true;break}}
    /* drivers brake as hard as a real car can, which is not always hard enough */
    this.speed=stop?Math.max(0,this.speed-13*dt):this.speed+(cr-this.speed)*Math.min(1,dt*.7);p.addScaledVector(f,this.speed*dt);const e=W.bound-40;if(p.x>e)p.x=-e;if(p.x<-e)p.x=e;if(p.z>e)p.z=-e;if(p.z<-e)p.z=e;
    if(far<200){this.spinWheels(dt);this.settle(dt)}this.sync();this.hitPlayer(f);return}
  else if(this.kind==='police'&&G.wanted>0){const to=P.pos.clone().sub(p),d=Math.hypot(to.x,to.z);let want=Math.atan2(-to.x,-to.z);if(this.avoid>0){this.avoid-=dt;want+=this.turn}const diff=Math.atan2(Math.sin(want-this.yaw),Math.cos(want-this.yaw));this.yaw+=clamp(diff,-1,1)*dt*1.9;this.speed=lerp(this.speed,d>14?17:0,dt*1.4);
    if(d<18&&!this.dropped){this.dropped=true;for(const s of [-1,1]){const h=addHuman(COP,p.x+Math.cos(this.yaw)*s*2,p.z-Math.sin(this.yaw)*s*2);h.alert=true}}}
  else this.speed*=1-dt*2.5;
  if(Math.abs(this.speed)<.05){this.speed=0;if(far<120)this.settle(dt);this.sync();return}
  const f=this.fwd(),nx=p.x+f.x*this.speed*dt,nz=p.z+f.z*this.speed*dt,hit=this.free(nx,nz,f);
  if(hit){const v=Math.abs(this.speed);
    if(hit.tag&&hit.tag.sl&&v>9){knockLight(hit.tag.sl,f.clone().multiplyScalar(Math.sign(this.speed)),v);this.speed*=.72;this.damage(v*.5);if(mine)G.shake=Math.max(G.shake,v/50);p.x=nx;p.z=nz}  /* fast: the pole shears off. Slow: it stops you */
    else if(this.crush&&hit.tag instanceof Car&&hit.tag!==this){const o=hit.tag;if(!o.dead)o.damage(9999);o.box.dead=true;o.mesh.scale.y=.4;this.speed*=.8;p.x=nx;p.z=nz}
    else if(v>7){if(this.crash)this.crash(v,hit,f);A.crash(clamp(v/22,.15,1)*(mine?1:clamp(14/(4+far),.05,1)),mine?0:panOf(p));if(mine){G.shake=v/40;if(v>18)hurtPlayer((v-18)*1.2)}this.damage(v*1.5/(this.armor||1));if(hit.tag&&hit.tag.damage)hit.tag.damage(v*2);this.speed*=-.25;this.avoid=1.1;this.turn=pick([-1.5,1.5])}
    else{this.speed=mine?0:this.speed*-.25;this.avoid=1.1;this.turn=pick([-1.5,1.5])}}
  else{p.x=nx;p.z=nz}
  this.spinWheels(dt);this.settle(dt);this.sync();
  if(Math.abs(this.speed)>5&&mine)for(const h of W.humans)if(h.alive){const q=h.root.position;if(Math.hypot(q.x-p.x-f.x*1.5,q.z-p.z-f.z*1.5)<(this.hw||.95)+.4){h.hit('torso',Math.abs(this.speed)*10,h.chest(),f.clone().multiplyScalar(Math.sign(this.speed)));if(Math.abs(this.speed)>20&&Math.random()<.5)h.sever(pick(['legL','legR','armL']),f)}}
  if(!mine)this.hitPlayer(f)};

/* underglow: tubes along the sills, a pool of coloured light on the road, and a real light that picks out kerbs, walls and other cars */
function glowTex(){if(FX.glowTex)return FX.glowTex;const c=canvas(128,192),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,128,192);x.filter='blur(14px)';x.strokeStyle='#fff';x.lineWidth=14;x.strokeRect(34,36,60,120);x.filter='blur(26px)';x.fillStyle='rgba(255,255,255,.55)';x.fillRect(30,30,68,132);x.filter='blur(3px)';x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.9)';x.beginPath();x.moveTo(36,44);x.lineTo(36,150);x.moveTo(92,44);x.lineTo(92,150);x.stroke();return FX.glowTex=texOf(c)}
{const _ss=Car.prototype.setStyle;Car.prototype.setStyle=function(o){_ss.call(this,o);const c=this.cfg;if(!this.neon)return;
  if(c.neon&&!this.glowP){const m=new T.Mesh(new T.PlaneGeometry(5.6,8.4),new T.MeshBasicMaterial({map:glowTex(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));m.rotation.x=-Math.PI/2;m.position.y=.035;m.renderOrder=2;this.mesh.add(m);this.glowP=m;this.glowL=new T.PointLight(0xffffff,3.2,9,1.6);this.glowL.position.set(0,.22,0);this.mesh.add(this.glowL);this.neon.scale.set(1.06,1,1.02)}
  if(this.glowP){this.glowP.visible=this.glowL.visible=!!c.neon;if(c.neon){this.glowP.material.color.set(c.neon);this.glowL.color.set(c.neon);this.neon.material.opacity=1}}}}

/* ---------- tank, helicopter, plane ---------- */
const OLIVE=()=>flat('#4a5236',.8,.25);
function swapBody(car,g,o){W.scene.remove(car.mesh);g.position.copy(car.mesh.position);g.rotation.order='YXZ';g.rotation.y=car.yaw;car.mesh=g;W.scene.add(g);car.wheels=[];car.bar=null;car.neon=null;Object.assign(car,o);g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});car.sync()}
class Tank extends Car{constructor(x,z,yaw){super(x,z,yaw,'#4a5236');const{g,tu,m}=tankModel();
    swapBody(this,g,{turret:tu,paint:m,glass:m.clone(),rim:M.steel.clone(),hp:2600,armor:6,engine:'tank',top:13,accel:.8,turnK:.75,enterR:6,hl:3.5,hw:1.65,hh:2.3,crush:true,label:'Tank',help:'Tank · WASD drive · mouse aims the turret · left click fires the cannon'})}
  fireMain(){if(this.cool>0||this.dead)return;this.cool=2.4;const a=this.yaw+(G.orbit||0),d=V3(-Math.sin(a),-.012,-Math.cos(a)).normalize(),o=this.mesh.position.clone().add(V3(0,1.74,0)).addScaledVector(d,6.4);let best=600,r=W.ray(o,d,600);if(r)best=r.t;
    for(const h of W.humans){const v=h.chest().sub(o),t=v.dot(d);if(t>0&&t<best&&v.lengthSq()-t*t<1)best=t}const end=o.clone().addScaledVector(d,best);tracer(o,end);A.shot('tank');G.shake=1;this.speed-=2.5;
    particle(o,d.clone().multiplyScalar(3),{map:FX.flash,add:true,s:3.2,life:.09,g:0});for(let i=0;i<8;i++)particle(o,d.clone().multiplyScalar(rnd(2,9)).add(V3(rnd(-1,1),rnd(0,1.5),rnd(-1,1))),{color:0x777068,s:rnd(.6,1.3),grow:2,life:rnd(.8,1.8),g:-.4,op:.5});
    if(best<600)setTimeout(()=>explode(end.clone().addScaledVector(d,-.4).setY(Math.max(.4,end.y)),1.6),Math.min(400,best*2))}}
class Heli extends Car{constructor(x,z,yaw){super(x,z,yaw,'#22303c');const{g,rot,tail,pilot,disc,m}=heliModel();
    swapBody(this,g,{rotM:rot,tailM:tail,pilot,disc,paint:m,glass:M.carglass.clone(),rim:M.steel.clone(),hp:450,engine:'heli',rotor:0,vx:0,vz:0,vy:0,air:true,enterR:5,hl:2.4,hw:1.3,hh:2.9,label:'Helicopter',help:'Helicopter · Space climb · Ctrl descend · W/S forward and back · A/D turn'})}
  update(dt){const p=this.mesh.position,mine=P.car===this&&!this.dead,k=G.keys;this.rotor=clamp(this.rotor+(mine?dt*.45:-dt*.25),0,1);this.rotM.rotation.y+=dt*this.rotor*40;this.tailM.rotation.x+=dt*this.rotor*55;
    W.skip=this.box;const gy=W.ground(p.x,p.z,p.y+.3,1.2);W.skip=null;const air=p.y>gy+.05;let fw=0,st=0;
    if(mine&&this.rotor>.7){fw=(k.KeyW?1:0)-(k.KeyS?1:0);st=(k.KeyA?1:0)-(k.KeyD?1:0);this.vy=lerp(this.vy,((k.Space?1:0)-(k.ControlLeft?1:0))*10,dt*1.6);if(air){this.yaw+=st*dt*1.25;const f=this.fwd();this.vx=lerp(this.vx,f.x*fw*30,dt*.6);this.vz=lerp(this.vz,f.z*fw*30,dt*.6)}}
    else if(air)this.vy=Math.max(this.vy-7*dt,this.dead?-30:-5);
    if(!air){this.vx*=1-dt*4;this.vz*=1-dt*4}
    const nx=p.x+this.vx*dt,nz=p.z+this.vz*dt,lim=W.bound+500;W.skip=this.box;const hit=W.blocked(nx,nz,p.y,2.8,1.7);W.skip=null;
    if(hit){const v=Math.hypot(this.vx,this.vz);if(v>7&&!this.dead)this.damage(v*14);this.vx*=-.3;this.vz*=-.3}else{p.x=clamp(nx,-lim,lim);p.z=clamp(nz,-lim,lim)}
    p.y=Math.min(450,p.y+this.vy*dt);if(p.y<gy){if(this.vy<-8&&!this.dead)this.damage(-this.vy*30);p.y=gy;this.vy=Math.max(0,this.vy)}
    const f=this.fwd(),fs=this.vx*f.x+this.vz*f.z;this.mesh.rotation.x=lerp(this.mesh.rotation.x,air?-fs*.011:0,dt*3);this.mesh.rotation.z=lerp(this.mesh.rotation.z,air?st*.22:0,dt*3);this.speed=Math.hypot(this.vx,this.vz);this.sync();this.mesh.visible=true}}
class Plane extends Car{constructor(x,z,yaw){super(x,z,yaw,'#e8e4da');const g=new T.Group(),m=flat('#e8e4da',.3,.4),ac=flat('#a31f24',.35,.4),prop=new T.Group();
    part(g,new T.CylinderGeometry(.62,.3,5.6,14),m,0,1.5,1,-Math.PI/2);part(g,new T.CylinderGeometry(.42,.62,1.5,14),ac,0,1.5,-2.55,-Math.PI/2);part(g,new T.ConeGeometry(.2,.5,12),M.steel,0,1.5,-3.5,-Math.PI/2);
    bx(g,10.6,.14,1.55,m,0,2.2,-.7);for(const s of [-1,1]){bx(g,.9,.16,1.57,ac,s*4.9,2.2,-.7);part(g,new T.CylinderGeometry(.03,.03,1.9,6),M.steel,s*1.5,1.6,-.6,0,0,s*.95);part(g,new T.TorusGeometry(.2,.1,8,16),M.rubber,s*1.05,.3,-.9,0,Math.PI/2);part(g,new T.CylinderGeometry(.03,.03,1.3,6),M.steel,s*.8,.85,-.9,0,0,-s*.45)}
    part(g,new T.TorusGeometry(.14,.07,8,14),M.rubber,0,.21,3.4,0,Math.PI/2);bx(g,.04,1,.04,M.steel,0,.7,3.4);bx(g,3.4,.1,.9,m,0,1.6,3.45);bx(g,.1,1.25,1.1,ac,0,2.2,3.4,.25);bx(g,1.1,.6,1.5,M.carglass,0,1.82,-1.2);
    prop.position.set(0,1.5,-3.6);g.add(prop);bx(prop,.16,2.3,.05,M.black);mergeGroup(g,o=>o===prop);
    swapBody(this,g,{propM:prop,paint:m,glass:M.carglass.clone(),rim:M.steel.clone(),hp:350,engine:'plane',throttle:0,pitch:0,roll:0,v:0,air:true,enterR:5.5,hl:3.2,hw:1.3,hh:2.4,label:'Plane',help:'Plane · W/S throttle · A/D bank and steer · Space pull up · Ctrl nose down · needs ~80 km/h to lift off'})}
  update(dt){const p=this.mesh.position,k=G.keys,mine=P.car===this&&!this.dead;W.skip=this.box;const gy=W.ground(p.x,p.z,p.y+.3,1.5);W.skip=null;const onG=p.y<=gy+.06;let st=0;
    if(mine){this.throttle=clamp(this.throttle+((k.KeyW?1:0)-(k.KeyS?1:0))*dt*.55,0,1);st=(k.KeyA?1:0)-(k.KeyD?1:0);const pu=(k.Space?1:0)-(k.ControlLeft?1:0);this.roll=lerp(this.roll,onG?0:st*.85,dt*2.2);this.pitch=lerp(this.pitch,this.v>18?pu*.48:0,dt*1.8);this.yaw+=(onG?st*clamp(this.v/8,0,1)*.8:this.roll*1.05)*dt}
    else{this.throttle=Math.max(0,this.throttle-dt*.35);this.roll*=1-dt;if(!onG)this.pitch=lerp(this.pitch,-.3,dt*.6)}
    this.v=lerp(this.v,this.throttle*64,dt*(onG?.3:.22));if(onG&&this.throttle<.02)this.v*=1-dt*(mine&&k.Space?2.5:.7);this.propM.rotation.z+=dt*(8+this.throttle*70);
    const lift=clamp((this.v-21)/12,0,1),vy=Math.sin(this.pitch)*this.v*lift-(1-lift)*(onG?0:11),f=this.fwd(),hv=this.v*Math.cos(this.pitch),nx=p.x+f.x*hv*dt,nz=p.z+f.z*hv*dt,lim=W.bound+600;
    W.skip=this.box;const hit=W.blocked(nx,nz,p.y,2.4,2);W.skip=null;if(hit){if(this.v>9&&!this.dead)this.damage(9999);this.v=0}else{p.x=clamp(nx,-lim,lim);p.z=clamp(nz,-lim,lim)}
    p.y=Math.min(500,p.y+vy*dt);if(p.y<gy){if((vy<-10||(Math.abs(this.roll)>.5&&this.v>18))&&!this.dead)this.damage(9999);p.y=gy;this.pitch=Math.max(0,this.pitch)}
    this.mesh.rotation.x=this.pitch;this.mesh.rotation.z=this.roll;this.speed=this.v;this.sync();this.mesh.visible=true}}
nearCar=function(){return W.cars.find(c=>!c.dead&&c.mesh.position.distanceTo(P.pos)<(c.enterR||3.4))};
{const _tc=toggleCar;toggleCar=function(){const was=P.car;_tc();if(!was&&P.car&&P.car.help)toast(P.car.help)};
 const _ex=exitCar;exitCar=function(force){const c=P.car;_ex(force);if(c){P.vx=c.air?(c.vx||0):0;P.vz=c.air?(c.vz||0):0;P.vy=0;P.onGround=false}};
 const _h=hurtPlayer;hurtPlayer=function(d){_h(P.car&&P.car.armor?d/P.car.armor:d)}}

/* ---------- traffic with its own pace per driver, and busier pavements ---------- */
populateCity=function(story){const R=W.R,B=56,lim=W.bound-45,cols=['#a31f24','#1d4e89','#e8e4da','#17181b','#d99a1e','#2f6b4f','#8b8f96','#5b2c83','#d9531e'],tr=(x,z,yaw)=>{const c=new Car(x,z,yaw,pick(cols),'traffic');c.cruise=pick([rnd(5,7.5),rnd(8,11),rnd(8,11),rnd(12,15),rnd(15.5,19)]);c.speed=c.cruise};
  for(let i=-R+1;i<=R;i++){const c=(i-.5)*B,a=story?i%2===0:true,b=story?i%2!==0:true;if(a){tr(c+3.6,rnd(-lim,lim),0);tr(c-3.6,rnd(-lim,lim),Math.PI)}if(b||!story){tr(rnd(-lim,lim),c-3.6,-Math.PI/2);tr(rnd(-lim,lim),c+3.6,Math.PI/2)}if(story){if(a)tr(rnd(-lim,lim),c+3.6,Math.PI/2);else tr(c+3.6,rnd(-lim,lim),0)}}
  const n=Math.round((story?40:24)*(S.peds||1)),rr=Math.min(R,3);
  for(let k=0;k<n;k++){const i=Math.round(rnd(-rr,rr)),j=Math.round(rnd(-rr,rr)),s=19.2,x=i*B,z=j*B,route=[V3(x-s,0,z-s),V3(x+s,0,z-s),V3(x+s,0,z+s),V3(x-s,0,z+s)];if(Math.random()<.5)route.reverse();const q=k%4,t=Math.random(),a=route[q],b=route[(q+1)%4];
    const h=addHuman({kind:'ped',sleeves:Math.random()<.4},lerp(a.x,b.x,t),lerp(a.z,b.z,t));h.route=route;h.leg=(q+1)%4}
  if(story){const sp=W.special;if(sp.plaza)new Heli(sp.plaza.x,sp.plaza.z+4,0);if(sp.docks)new Tank(sp.docks.x-2,sp.docks.z+17.5,Math.PI/2);new Plane(-(W.bound-18),150,0)}
  /* an airliner crosses the sky now and then */
  const jet=new T.Group(),jm=flat('#e9edf0',.4,.3);part(jet,new T.CylinderGeometry(2,2,38,10),jm,0,0,0,Math.PI/2);bx(jet,36,.5,6,jm,0,-.4,2);bx(jet,13,.4,3.5,jm,0,.6,17);bx(jet,.5,6,5,jm,0,3,17);mergeGroup(jet);jet.visible=false;W.scene.add(jet);let jt=rnd(8,30),ja=0;
  W.anim.push(dt=>{jt-=dt;if(jet.visible){jet.position.x+=Math.sin(ja)*-95*dt;jet.position.z+=Math.cos(ja)*-95*dt;if(Math.hypot(jet.position.x,jet.position.z)>1100){jet.visible=false;jt=rnd(40,90)}}else if(jt<=0){ja=rnd(0,6.28);jet.position.set(Math.sin(ja)*1000,rnd(230,330),Math.cos(ja)*1000);jet.rotation.y=ja;jet.visible=true;A.hiss({f:400,to:150,dur:14,gain:.12,brown:true,attack:5})}})};

/* ---------- forest: four times the ground, a lake, and wildlife ---------- */
const ANIMALS={deer:{hp:70,h:.98,len:.95,r:.25,leg:.8,col:'#8a5a34',speed:1.1,run:10,shy:17,neck:.5,head:.15,antler:1},doe:{hp:60,h:.9,len:.88,r:.23,leg:.74,col:'#96683f',speed:1.1,run:10.5,shy:18,neck:.45,head:.14},
  bear:{hp:420,h:.86,len:1.25,r:.5,leg:.55,col:'#2c1f18',speed:.9,run:7.6,fierce:1,aggro:11,dmg:26,neck:.2,head:.3},rabbit:{hp:10,h:.17,len:.2,r:.085,leg:.1,col:'#9a8a78',speed:1.3,run:8,shy:9,neck:.05,head:.07,ears:1},fox:{hp:35,h:.38,len:.5,r:.125,leg:.3,col:'#b5562a',speed:1.5,run:9.5,shy:13,neck:.14,head:.1,tail:1}};
class Animal{constructor(type,x,z){const D=this.D=ANIMALS[type],m=cm(D.col,.95),dk=cm('#1a120d',.8),r=this.root=new T.Group();Object.assign(this,{kind:'animal',type,alive:true,hp:D.hp,parts:{},walk:rnd(0,6),mode:'idle',t:rnd(1,6),yaw:rnd(0,6.28),legs:[]});r.userData.part='torso';
    const mk=(g,geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o};
    mk(r,new T.CapsuleGeometry(D.r,D.len,5,12),m,0,D.h,0).rotation.x=Math.PI/2;if(D.fierce)mk(r,new T.SphereGeometry(D.r*1.05,12,10),m,0,D.h+D.r*.25,D.len*.35);
    for(const sx of [-1,1])for(const sz of [1,-1]){const g=new T.Group();g.position.set(sx*D.r*.62,D.h-D.r*.35,sz*D.len*.48);r.add(g);mk(g,new T.CylinderGeometry(D.r*.3,D.r*.2,D.leg,8),m,0,-D.leg/2,0);mk(g,new T.BoxGeometry(D.r*.42,D.r*.3,D.r*.6),dk,0,-D.leg+D.r*.1,D.r*.1);this.legs.push(g)}
    const nk=this.neck=new T.Group();nk.position.set(0,D.h+D.r*.4,D.len/2+D.r*.5);r.add(nk);nk.userData.part='head';const nl=D.neck;mk(nk,new T.CylinderGeometry(D.head*.75,D.r*.62,nl,10),m,0,nl*.4,nl*.25).rotation.x=.6;
    const hy=nl*.85,hz=nl*.55;mk(nk,new T.SphereGeometry(D.head,12,10),m,0,hy,hz,1,1,1.25);mk(nk,new T.BoxGeometry(D.head*.9,D.head*.75,D.head*1.3),m,0,hy-D.head*.25,hz+D.head*1.1);mk(nk,new T.SphereGeometry(D.head*.28,8,6),dk,0,hy-D.head*.2,hz+D.head*1.75);
    for(const sx of [-1,1]){mk(nk,new T.ConeGeometry(D.head*.32,D.head*(D.ears?2.6:.9),6),m,sx*D.head*.6,hy+D.head*(D.ears?1.6:.95),hz-D.head*.3);mk(nk,new T.SphereGeometry(D.head*.13,6,6),dk,sx*D.head*.75,hy+D.head*.25,hz+D.head*.75);
      if(D.antler)for(let k=0;k<3;k++){const a=mk(nk,new T.CylinderGeometry(.012,.02,.34-k*.07,5),cm('#d8cdb4',.7),sx*(.1+k*.07),hy+.3+k*.06,hz-.08-k*.03);a.rotation.z=-sx*(.5+k*.3);a.rotation.x=-.3}}
    mk(r,D.tail?new T.CapsuleGeometry(D.r*.45,D.len*.6,4,8):new T.SphereGeometry(D.r*.35,8,6),D.tail?m:cm(type==='bear'?D.col:'#efe9dc',.9),0,D.h+D.r*(D.tail?.1:.5),-D.len/2-D.r*(D.tail?1.6:.9)).rotation.x=D.tail?1.2:0;
    const gy=W.ground(x,z,.5,.2);r.position.set(x,gy,z);r.rotation.y=this.yaw;W.scene.add(r);W.humans.push(this)}
  chest(){return this.root.position.clone().add(V3(0,this.D.h,0))}sever(){return false}blast(dir,d){this.damage(d,dir)}remove(){W.scene.remove(this.root)}
  hit(part,dmg,point,dir){blood(point,dir,this.D.r>.2?10:5);A.splat(.3);this.damage(dmg*(part==='head'?2.5:1),dir)}
  damage(d){if(!this.alive)return;this.hp-=d;if(this.hp<=0){this.alive=false;this.deadT=0;this.fallDir=pick([-1,1]);if(FX.gore){const p=this.root.position;decal(V3(p.x,p.y+.015,p.z),V3(0,1,0),FX.bloodDecal[0],.3);FX.pools.push({m:FX.decals[FX.decals.length-1],s:.3,t:clamp(this.D.r*4.5,.5,2.2)})}}else if(this.D.fierce){this.mode='charge';this.roar()}else{this.mode='flee';this.t=9}}
  roar(){const d=this.root.position.distanceTo(P.pos),v=clamp(6/(4+d),.05,.7);A.tone({f:95,to:60,dur:.9,gain:v,type:'sawtooth',attack:.08});A.hiss({f:500,to:200,dur:.9,gain:v*.8,attack:.1})}
  update(dt){const r=this.root,pos=r.position,D=this.D;if(!this.alive){this.deadT+=dt;r.rotation.z=lerp(r.rotation.z,this.fallDir*1.45,Math.min(1,dt*5));pos.y=lerp(pos.y,W.ground(pos.x,pos.z,pos.y+.3,.1)-D.h+D.r*1.1+(D.leg>.3?.25:.05),Math.min(1,dt*5));return}
    const dx=P.pos.x-pos.x,dz=P.pos.z-pos.z,d=Math.hypot(dx,dz);r.visible=d<210;if(d>190)return;let sp=0;this.t-=dt;
    if(D.fierce){if(this.mode!=='charge'&&d<D.aggro&&!P.car&&!G.dead){this.mode='charge';this.roar()}
      if(this.mode==='charge'){if(d>55||G.dead)this.mode='idle';else{this.yaw=Math.atan2(dx,dz);sp=d>2?D.run:0;this.cd=(this.cd||0)-dt;if(d<2.6&&this.cd<=0&&Math.abs(P.pos.y-pos.y)<2&&!P.car){this.cd=1.15;this.roar();knockPlayer(dx/d*5,dz/d*5,2.6,D.dmg);this.swipe=.4}}}}
    else if(this.mode!=='flee'&&d<D.shy&&(P.speed>2.2||d<D.shy*.45||P.car)){this.mode='flee';this.t=rnd(4,7)}
    if(this.mode==='flee'){this.yaw=Math.atan2(-dx,-dz)+Math.sin(this.walk*.25)*.5+(this.veer||0);sp=D.run;if(this.t<=0&&d>D.shy*1.7){this.mode='idle';this.t=rnd(2,5)}}
    else if(this.mode==='idle'){if(this.t<=0){this.mode='wander';this.t=rnd(3,9);this.yaw+=rnd(-1.6,1.6)}}
    else if(this.mode==='wander'){sp=D.speed;if(this.t<=0){this.mode='idle';this.t=rnd(2,8)}}
    if(sp){const nx=pos.x+Math.sin(this.yaw)*sp*dt,nz=pos.z+Math.cos(this.yaw)*sp*dt,lim=W.bound-3;if(Math.abs(nx)<lim&&Math.abs(nz)<lim&&!W.blocked(nx,nz,pos.y,1,Math.max(.25,D.r))){pos.x=nx;pos.z=nz;this.veer=(this.veer||0)*.95}else{if(this.mode==='flee')this.veer=(this.veer||0)+pick([-1,1])*.9;else this.yaw+=rnd(1,2.5)}}
    let dy=this.yaw-r.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));r.rotation.y+=dy*Math.min(1,dt*7);pos.y=lerp(pos.y,W.ground(pos.x,pos.z,pos.y+.3,.2),Math.min(1,dt*12));
    const fast=sp>3;this.walk+=dt*sp*(fast?2.2:5)/Math.max(.25,D.leg);const amp=sp?(fast?.85:.42):0;
    this.legs.forEach((g,i)=>{const ph=fast?(i>1?Math.PI*.55:0)+(i%2)*.5:(i===0||i===3?0:Math.PI);g.rotation.x=Math.sin(this.walk+ph)*amp});
    if(this.swipe>0)this.swipe-=dt;this.neck.rotation.x=lerp(this.neck.rotation.x,this.swipe>0?-.5:this.mode==='idle'&&!D.fierce&&(this.t%5)>2?1.15:fast?.25:0,Math.min(1,dt*4));
    r.position.y+=fast?Math.abs(Math.sin(this.walk))*D.h*.08:0}}
{const _sn=shotNoise;shotNoise=function(o,q){_sn(o,q);for(const h of W.humans)if(h.kind==='animal'&&h.alive){const d=h.root.position.distanceTo(o);if(d<(q?22:90)){if(h.D.fierce){if(d<40&&h.mode!=='charge'){h.mode='charge';h.roar()}}else{h.mode='flee';h.t=rnd(6,10)}}}}}
MAPS.forest=function(w){seed=11;lighting(w,{key:'forest',sun:[.55,.62,.3],top:'#4f86bd',hor:'#cfd8cf',sunCol:0xfff0d0,sunI:2.1,hemiTop:0xbfd6ea,hemiBot:0x2c3a1c,hemi:.7,fog:'#9fb0a2',density:.0125});
  const path=z=>Math.sin(z/9)*4+Math.sin(z/41)*14,lake=[-78,-64,30],B=w.bound=150,inLake=(x,z,m=0)=>Math.hypot(x-lake[0],z-lake[1])<lake[2]+m;w.surf=x=>Math.abs(x-path(w._z))<2.2?'dirt':'grass';
  {/* the ground has a hole where the lake is, so you can wade in and dive */const sh=new T.Shape();sh.moveTo(-280,-280);sh.lineTo(280,-280);sh.lineTo(280,280);sh.lineTo(-280,280);sh.lineTo(-280,-280);const ho=new T.Path();ho.absarc(lake[0],-lake[1],lake[2],0,Math.PI*2,false);sh.holes.push(ho);
    const g=new T.ShapeGeometry(sh,56),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3.5,uv.getY(i)/3.5);w.geo(g,M.grass,0,0,0,-Math.PI/2,0,0,false)}
  for(let z=-B;z<B;z+=2)w.floor(path(z),z,3.6+srnd(0,.8),2.3,M.dirt,.012+(z&2)*.001,2.5);
  makeLake(w,lake[0],lake[1],lake[2]);w.geo(new T.RingGeometry(lake[2],lake[2]+4,56),M.sand,lake[0],.02,lake[1],-Math.PI/2,0,0,false);
  const clear=(x,z)=>Math.abs(x-path(z))<4||Math.hypot(x,z-12)<11||Math.hypot(x-15,z+4)<8||inLake(x,z,5)||Math.hypot(x-60,z-70)<14;
  for(let i=0;i<1250;i++){const x=srnd(-B-25,B+25),z=srnd(-B-25,B+25);if(!clear(x,z))pine(w,x,z,srnd(7,18))}
  for(let i=0;i<1100;i++){const x=srnd(-B,B),z=srnd(-B,B);if(Math.abs(x-path(z))>2.6&&!inLake(x,z,1))bush(w,x,z,srnd(.5,1.6))}
  for(let i=0;i<2600;i++){const x=srnd(-60,60),z=srnd(-60,70);if(Math.abs(x-path(z))>2.2&&!inLake(x,z))w.geo(new T.PlaneGeometry(.55,.38),M.bush,x,.14,z,0,srnd(0,3),0,false)}
  for(let i=0;i<130;i++){const x=srnd(-B,B),z=srnd(-B,B);if(!clear(x,z))rock(w,x,z,srnd(.35,2.2))}
  for(let i=0;i<40;i++){const x=srnd(-B+10,B-10),z=srnd(-B+10,B-10);if(clear(x,z))continue;w.cyl(x,.28,z,.26,.3,srnd(3,5),M.bark,{rz:Math.PI/2});w.collide(x,.28,z,3,.55,.55)}
  const cx=15,cz=-4;w.floor(cx,cz,6,5,M.wood,.03,2);wallRun(w,cx,cz-2.5,6,3,'x',M.darkwood);wallRun(w,cx,cz+2.5,6,3,'x',M.darkwood);wallRun(w,cx+3,cz,5,3,'z',M.darkwood);wallRun(w,cx-3,cz,5,3,'z',M.darkwood,[[0,1.3]]);
  for(const s of [-1,1])w.geo(new T.BoxGeometry(7,.14,3.5),M.roof,cx,3.75,cz+s*1.45,s*.5);table(w,cx+1.5,cz,1,1.8,M.wood);lamp(w,cx,2.4,cz,0xffb060,1.4,9);
  w.cyl(6,.12,6,.7,.75,.2,M.rock);w.geo(new T.ConeGeometry(.28,.65,7),glow(0xff8a22),6,.45,6);lamp(w,6,.9,6,0xff7a20,1.8,10);w.fire=V3(6,.5,6);
  /* a hunters' clearing with tents */for(const[tx,tz,ry]of [[57,68,.4],[64,73,-.7]]){const sh=new T.Shape([new T.Vector2(-1.3,0),new T.Vector2(1.3,0),new T.Vector2(0,1.5)]),g=new T.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false});g.translate(0,0,-1.3);w.geo(g,M.fabric,tx,0,tz,0,ry,0);w.collide(tx,.7,tz,2.3,1.4,2.3)}crate(w,61,66,.8);
  w.spawnAt.set(0,0,18);
  w.later.push(()=>{const put=(t,n,herd)=>{for(let k=0;k<n;k++){let x,z,g=0;do{x=srnd(-B+12,B-12);z=srnd(-B+12,B-12)}while((Math.hypot(x,z-18)<(t==='bear'?55:28)||inLake(x,z,3)||W.blocked(x,z,0,1,.6))&&g++<30);for(let j=0;j<herd;j++){const[ax,az]=freeSpot(x+rnd(-5,5)*(j?1:0),z+rnd(-5,5)*(j?1:0),0,.5);new Animal(j&&t==='deer'?'doe':t,ax,az)}}};put('deer',5,3);put('bear',4,1);put('rabbit',14,1);put('fox',5,1)})};
for(const n in MAPS){const _m=MAPS[n];MAPS[n]=function(w,story){_m(w,story);w.later.push(()=>postBuild(w))}}

/* ---------- map: baked once, drawn as an image. Icons mark what matters ---------- */
function bakeMap(){const B=W.bound+6,n=1024,c=canvas(n),x=c.getContext('2d'),k=n/(2*B);x.fillStyle='#161b21';x.fillRect(0,0,n,n);x.fillStyle='#55606d';
  for(const b of W.col)if(b.y1>1&&b.y0<2.5&&!b.tag&&!b.pad&&b.x1-b.x0<2*B-20)x.fillRect((b.x0+B)*k,(b.z0+B)*k,Math.max(1,(b.x1-b.x0)*k),Math.max(1,(b.z1-b.z0)*k));W.mapC=c;W.mapB=B}
const LABELS={home:'Vega residence',garage:"Nina's Motor Works",pier:'Solano Pier',alley:'Fifth Street alley',docks:'Pier 9 Freight',tower:'Meridian Tower',sniper:'Hotel Arden',plaza:'Granite Plaza',safe:'Safehouse',mansion:'Sterling Estate',square:'Town square',park:'Park',church:'Church',gas:'Gas station',roof:'Rooftop'};
/* icon glyph, colour, label */
function pois(){const o=[],seen=new Set();for(const s of W.shops||[]){if(s.type==='gun')o.push([s.x,s.z,'gun','#ffb060','Solano Arms · gun store']);if(s.type==='car')o.push([s.x,s.z,'wrench','#6ee7f7','Mirror Finish Auto · mechanic']);if(s.type==='range')o.push([s.x,s.z,'?','#ffe14d','Shooting range'])}
  for(const a of ACT.list){const n=a.name;o.push([a.x,a.z,n==='Street race'?'car':n==='Courier job'?'cash':n==='Bounty board'?'x':n==='Fishing'?'rod':a.rob?(a.rob.type==='bank'?'bank':'gas'):'?',n==='Bounty board'?'#ff3b30':a.rob?'#7bd88f':'#ffe14d',n])}
  if(G.rescue&&G.mode==='rescue')o.push([G.rescue.exfil.x,G.rescue.exfil.z,'?','#7bd88f','Extraction']);return o}
function icon(c,kind,col,s){c.save();c.scale(s,s);c.fillStyle='rgba(8,10,13,.88)';c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();c.arc(0,0,10,0,7);c.fill();c.stroke();c.fillStyle=c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
  if(kind==='?'||kind==='x'){c.font='700 15px Oswald,Arial';c.textAlign='center';c.textBaseline='middle';if(kind==='?')c.fillText('?',0,1);else{c.lineWidth=3.2;c.beginPath();c.moveTo(-5,-5);c.lineTo(5,5);c.moveTo(5,-5);c.lineTo(-5,5);c.stroke()}}
  else if(kind==='gun'){c.fillRect(-7,-4,13,3.6);c.fillRect(-7,-1,3.6,6);c.fillRect(-2,-.6,3,2.4);c.fillRect(5,-5,1.4,1.4)}
  else if(kind==='wrench'){c.lineWidth=3;c.beginPath();c.moveTo(-5,5);c.lineTo(3,-3);c.stroke();c.lineWidth=2.2;c.beginPath();c.arc(4.4,-4.4,3.2,.2,4.5);c.stroke()}
  else if(kind==='rod'){c.lineWidth=1.8;c.beginPath();c.moveTo(-6,6);c.lineTo(5,-6);c.stroke();c.lineWidth=1;c.beginPath();c.moveTo(5,-6);c.lineTo(5,3);c.stroke();c.beginPath();c.arc(3.6,3,1.5,0,3.2);c.stroke();c.beginPath();c.arc(-3.2,3.2,1.9,0,7);c.fill()}
  else if(kind==='car'){c.beginPath();c.moveTo(-7,2);c.lineTo(-6,-1);c.lineTo(-3,-1);c.lineTo(-1.5,-4);c.lineTo(3,-4);c.lineTo(5,-1);c.lineTo(7,-.5);c.lineTo(7,2);c.closePath();c.fill();c.fillStyle='#0a0c0f';for(const q of [-4,4]){c.beginPath();c.arc(q,2.4,2,0,7);c.fill()}c.fillStyle=col;for(const q of [-4,4]){c.beginPath();c.arc(q,2.4,1,0,7);c.fill()}}
  else if(kind==='cash'){for(let i=2;i>=0;i--){c.fillStyle=i%2?'#0a0c0f':col;c.fillRect(-7+i*.8,-1.5-i*2.6+2,12.5,4.6);c.fillStyle=i%2?col:'#0a0c0f';c.beginPath();c.arc(-.7+i*.8,.8-i*2.6+2,1.5,0,7);c.fill()}}
  else if(kind==='bank'){c.beginPath();c.moveTo(-7,-2);c.lineTo(0,-7);c.lineTo(7,-2);c.closePath();c.fill();for(const q of [-5,-1,3])c.fillRect(q,-1,2,5);c.fillRect(-7,4.5,14,2)}
  else if(kind==='gas'){c.fillRect(-5,-6,7,12);c.fillStyle='#0a0c0f';c.fillRect(-3.6,-4.4,4.2,3.4);c.strokeStyle=col;c.lineWidth=1.4;c.beginPath();c.moveTo(2,-1);c.lineTo(5.5,-1);c.lineTo(5.5,4);c.stroke()}
  c.restore()}
drawMap=function(){const c=mctx,Sz=352,sc=W.story?1.9:W.bound>100?2.2:3.4,yaw=P.car?P.car.yaw:P.yaw;if(!W.mapC)bakeMap();c.save();c.clearRect(0,0,Sz,Sz);c.beginPath();c.arc(Sz/2,Sz/2,Sz/2,0,7);c.clip();c.fillStyle='#161b21';c.fillRect(0,0,Sz,Sz);c.translate(Sz/2,Sz/2);c.rotate(yaw);c.scale(sc,sc);c.translate(-P.pos.x,-P.pos.z);
  c.drawImage(W.mapC,-W.mapB,-W.mapB,2*W.mapB,2*W.mapB);const R=Sz/sc,nr=p=>Math.abs(p.x-P.pos.x)<R&&Math.abs(p.z-P.pos.z)<R,dot=(p,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(p.x,p.z,r/sc,0,7);c.fill()};
  for(const car of W.cars)if(nr(car.mesh.position))dot(car.mesh.position,car.kind==='police'?'#4d7dff':car.kind==='player'?'#fff':car.label?'#ffb060':'#8d97a5',car.label?8:6);
  for(const h of W.humans)if(h.alive&&h.kind!=='ped'&&nr(h.root.position))dot(h.root.position,h.kind==='cop'?'#4d7dff':h.kind==='dummy'?'#d8b080':h.kind==='animal'?(h.D.fierce?'#c0603a':'#8a7a55'):h.kind==='hostage'?'#7bd88f':h.kind==='npc'?'#e8e4da':'#e5484d',h.kind==='animal'?4:6);
  for(const p of W.pickups)dot(p.mesh.position,'#ffd34d',5);for(const s of ACT.stash)if(!s.got&&nr(s))dot(s,'#7bd88f',5);
  for(const[x,z,k,col]of pois()){if(Math.abs(x-P.pos.x)>R||Math.abs(z-P.pos.z)>R)continue;c.save();c.translate(x,z);c.rotate(-yaw);icon(c,k,col,1.5/sc);c.restore()}
  if(G.marker){const dx=G.marker.x-P.pos.x,dz=G.marker.z-P.pos.z,d=Math.hypot(dx,dz),m=(Sz/2-16)/sc,k=d>m?m/d:1;dot({x:P.pos.x+dx*k,z:P.pos.z+dz*k},'#ff8a3d',11)}
  c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(Sz/2,Sz/2-13);c.lineTo(Sz/2+9,Sz/2+10);c.lineTo(Sz/2-9,Sz/2+10);c.fill()};
function openMap(){let e=$('bigmap');if(!e){e=document.createElement('div');e.id='bigmap';e.className='panel';e.style.cssText='width:min(96vmin,calc(100% - 24px));z-index:6;padding:12px';e.innerHTML='<div class="head"><h2></h2><button class="on">Close (M)</button></div><canvas width="1000" height="1000" style="width:100%;display:block;margin-top:10px;background:#161b21"></canvas><div class="note" style="margin-top:8px;font-size:12px;color:var(--dim)"></div>';$('game').appendChild(e);e.querySelector('button').onclick=()=>{closePanels();lock()}}
  if(!W.mapC)bakeMap();const cv=e.querySelector('canvas'),c=cv.getContext('2d'),B=W.mapB,k=1000/(2*B),tx=v=>(v+B)*k;e.querySelector('h2').textContent=W.name==='city'?'Port Solano':W.name[0].toUpperCase()+W.name.slice(1)+' map';c.clearRect(0,0,1000,1000);c.drawImage(W.mapC,0,0,1000,1000);
  c.font='600 15px Oswald,Arial Narrow,sans-serif';c.textAlign='center';c.textBaseline='middle';const tag=(t,x,y,col)=>{const w2=c.measureText(t).width/2+5;c.fillStyle='rgba(8,10,13,.8)';c.fillRect(x-w2,y-10,w2*2,20);c.fillStyle=col;c.fillText(t.toUpperCase(),x,y+1)};
  for(const n in W.special||{})if(LABELS[n])tag(LABELS[n],tx(W.special[n].x),tx(W.special[n].z),'#cfd6de');
  const legend=new Map();for(const[x,z,kd,col,name]of pois()){c.save();c.translate(tx(x),tx(z));icon(c,kd,col,1.45);c.restore();if(kd==='gun'||kd==='wrench')tag(name.split(' · ')[0],tx(x),tx(z)-26,col);legend.set(kd,[col,name.includes(' · ')?name.split(' · ')[1]:kd==='bank'?'Bank (robbable)':kd==='gas'?'Gas station (robbable)':kd==='?'?'Side mission':name])}
  for(const s of ACT.stash)if(!s.got){c.fillStyle='#7bd88f';c.beginPath();c.arc(tx(s.x),tx(s.z),4,0,7);c.fill()}
  if(G.marker){c.strokeStyle='#ff8a3d';c.lineWidth=4;c.beginPath();c.arc(tx(G.marker.x),tx(G.marker.z),13,0,7);c.stroke()}
  c.save();c.translate(tx(P.pos.x),tx(P.pos.z));c.rotate(-(P.car?P.car.yaw:P.yaw));c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-15);c.lineTo(10,11);c.lineTo(0,5);c.lineTo(-10,11);c.closePath();c.fill();c.stroke();c.restore();
  const names={gun:'Gun store',wrench:'Mechanic',rod:'Fishing',car:'Street race',cash:'Courier job',x:'Bounty crew','?':'Side mission',bank:'Bank',gas:'Gas station'};e.querySelector('.note').textContent='White arrow: you · Orange ring: objective · Green dots: stash bags · '+[...legend.keys()].map(q=>names[q]).join(' · ');
  e.hidden=false;G.panel='map';G.mouse.l=G.mouse.r=false;unlock()}

/* ---------- robberies, side-mission rings, stash bags ---------- */
{const _shop=shop;shop=function(w,x,z,wd,H,dp,face,key){key=key||pick(THEME_KEYS);const r=_shop(w,x,z,wd,H,dp,face,key);if(key==='bank')(w.robs||(w.robs=[])).push({type:'bank',x,z:z-face*(dp/2-3.2)});return r};
 const _gs=gasStation;gasStation=function(w,x,z,Sz){_gs(w,x,z,Sz);(w.robs||(w.robs=[])).push({type:'gas',x,z:z-14})};SPECIAL.gas=gasStation}
function ring(x,z,col,r=1.8){const y=W.ground(x,z,.6,.1)+.04,a=new T.Mesh(new T.RingGeometry(r*.82,r,40),glow(col)),b=new T.Mesh(new T.CircleGeometry(r*.82,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.16,toneMapped:false,depthWrite:false}));for(const m of [a,b]){m.rotation.x=-Math.PI/2;m.position.set(x,y,z);W.scene.add(m)}}
function moneyBag(){const g=new T.Group(),sack=cm('#8f7d52',.95);part(g,new T.LatheGeometry([[0,0],[.2,.01],[.27,.1],[.28,.22],[.22,.36],[.1,.45],[.075,.5],[.13,.6],[.15,.62],[0,.6]].map(p=>new T.Vector2(p[0],p[1])),18),sack);part(g,new T.TorusGeometry(.085,.016,6,16),cm('#3b2a18',.9),0,.49,0,Math.PI/2);
  const s=textPlane('$',.3,.3,'#1f4d2a',null,false);s.position.set(0,.24,.275);s.rotation.x=-.12;g.add(s);bx(g,.16,.02,.09,cm('#3f7d4b',.8),.09,.6,.02,0,.5,.3);g.rotation.z=.06;g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
{const _si=sideInit;sideInit=function(){_si();for(const s of ACT.stash){W.scene.remove(s.m);[s.x,s.z]=freeSpot(s.x,s.z,0,.5);s.m=moneyBag();s.m.position.set(s.x,W.ground(s.x,s.z,.6,.25),s.z);s.m.rotation.y=s.n*1.7;W.scene.add(s.m)}
   if(!W.story||W.name!=='city'||G.mode!=='story')return;for(const a of ACT.list)ring(a.x,a.z,{'Street race':0xff4f9a,'Courier job':0xffd166,'Bounty board':0xff3b30,'Fishing':0x6ee7f7}[a.name]||0xffffff);
   /* one gas station and at most three banks, spread across town */const picked=[];for(const r of W.robs||[])if(r.type==='gas'||(picked.filter(q=>q.type==='bank').length<3&&picked.every(q=>q.type!=='bank'||Math.hypot(q.x-r.x,q.z-r.z)>150)))picked.push(r);
   for(const r of picked){const bank=r.type==='bank';ACT.list.push({x:r.x,z:r.z,r:2.3,name:bank?'Rob the bank':'Rob the register',rob:r,start:()=>startRob(r)});ring(r.x,r.z,0x7bd88f,1.5)}}}
sideTick=function(dt){if(G.mode!=='story'||W.name!=='city')return;ACT.t+=dt;
  for(const s of ACT.stash){if(s.got)continue;if(Math.hypot(s.x-P.pos.x,s.z-P.pos.z)<1.5&&Math.abs(P.pos.y-s.m.position.y)<2){s.got=true;W.scene.remove(s.m);G.prog.coll.push(s.n);earn(250,'Stash bag '+G.prog.coll.length+'/'+(G.prog.coll.length+ACT.stash.filter(q=>!q.got).length))}}
  const a=G.act;if(a){a.t+=dt;if(a.limit){if(a.limit-a.t<=0)return endAct(a.name+' failed',false)}if(a.tick)a.tick(dt)}};
function startRob(r){if(!P.cur)return toast('You need a gun in your hands to rob the place');if(r.cool>performance.now())return toast('This place was just cleaned out. Come back later.');const bank=r.type==='bank',need=bank?15:7,a=beginAct({name:'Robbery'});let prog=0;
  toast(bank?'Everybody down! Hold the lobby while the vault is emptied':'Hold your ground while the clerk empties the register');shotNoise(P.pos,false);addHeat(bank?2.2:1.2);
  if(bank)for(const dx of [-4,4]){const h=addHuman(Object.assign({},GUARD,{hp:90}),r.x+dx,r.z+3);h.alert=true;h.sight=30}
  a.prompt=()=>'';a.tick=dt=>{if(Math.hypot(r.x-P.pos.x,r.z-P.pos.z)>8)return endAct('Robbery abandoned',false);prog+=dt;sideHud(`Robbery · ${Math.ceil(need-prog)} s · stay close`);if(Math.random()<dt*3)A.click(0,rnd(1500,2600),.07);
    if(prog>=need){r.cool=performance.now()+240000;endAct('Robbery complete',true);earn(Math.round(bank?rnd(9000,16000):rnd(700,1600)),bank?'Vault cash':'Register cash');addHeat(bank?1.3:.6)}}}

/* ---------- radio: three synth stations plus one that plays your own music files ---------- */
window.MUSIC={el:null,i:-1,on:false,miss:0,list:[['NOSTYLIST','Destroy Lonely'],['NOTICED YA','LUCKI'],['out da window','Summrs'],['Vampire Hour','Ken Carson'],['Overtime','Ken Carson']].map(([t,a])=>({t,a,file:t})),EXT:['mp3','m4a','ogg','wav','flac'],
  play(){this.on=true;this.miss=0;if(!this.el){this.el=new Audio();this.el.onended=()=>this.next();this.el.onerror=()=>this.fail()}toast('📻 SLNO 99.1 · your tracks');this.next()},
  load(){const tr=this.list[this.i];this.el.src=tr.url||'music/'+encodeURIComponent(tr.file)+'.'+this.EXT[this.x];this.el.volume=clamp(S.vol*.75,0,1);const p=this.el.play();p&&p.catch&&p.catch(()=>{})},
  next(manual){if(!this.on)return;if(manual)this.miss=0;this.i=(this.i+1)%this.list.length;this.x=0;this.load();const tr=this.list[this.i];this.el.onplaying=()=>{this.miss=0;tr.ok=true;if(this.on)toast('📻 '+tr.t+(tr.a?' — '+tr.a:''))}},
  fail(){if(!this.on)return;const tr=this.list[this.i];if(!tr.url&&++this.x<this.EXT.length)return this.load();tr.ok=false;if(++this.miss>=this.list.length){this.stop();RADIO.on=0;toast('No song files found. Put MP3s in the “music” folder next to the game, or add them in Settings › Audio.');return}this.next()},
  stop(){this.on=false;if(this.el){this.el.pause();this.el.removeAttribute('src')}},hold(p){if(!this.el||!this.on)return;if(p)this.el.pause();else{const q=this.el.play();q&&q.catch&&q.catch(()=>{})}},
  settings(box){const lab=document.createElement('label');lab.textContent='Radio: your music (SLNO 99.1)';const d=document.createElement('div'),b=document.createElement('button'),inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.multiple=true;inp.hidden=true;b.textContent='Add song files…';b.onclick=()=>inp.click();
    inp.onchange=()=>{for(const f of inp.files){const name=f.name.replace(/\.[^.]+$/,''),hit=this.list.find(t=>!t.url&&name.toLowerCase().includes(t.t.toLowerCase()));if(hit)hit.url=URL.createObjectURL(f);else this.list.push({t:name,a:'',url:URL.createObjectURL(f)})}renderSettings()};d.append(b,inp);box.append(lab,d);
    box.insertAdjacentHTML('beforeend','<div class="note">Playlist: '+this.list.map(t=>(t.url||t.ok?'✔ ':'○ ')+t.t+(t.a?' ('+t.a+')':'')).join(' · ')+'<br>The game cannot ship commercial recordings. Drop your own copies into the <b>music</b> folder beside the game, named exactly like the titles above (for example <b>NOSTYLIST.mp3</b>), or pick the files here. In a vehicle press the radio key until you reach SLNO 99.1; the next-track key skips.</div>')}};
{const _rk=radioKey;radioKey=function(){if(!P.car)return;if(RADIO.on===3){clearInterval(RADIO.timer);RADIO.on=4;MUSIC.play();return}if(RADIO.on===4){MUSIC.stop();RADIO.on=0;toast('📻 Off');return}_rk()};
 const _rs=radioStop;radioStop=function(){_rs();MUSIC.stop()}}

/* ---------- hostage rescue ---------- */
const RESCUE={house:{name:'Suburban standoff',sight:13,foes:[[-5,2.8],[-4.5,-2.5],[3.5,-3.6],[5.5,2.2],[.5,1],[1.5,9.5,1],[-13,-12,1],[14,-10]],hos:[[-6.6,-1.6],[6.6,4.4],[6.4,-1.2]]},
  office:{name:'Meridian floor 31',sight:13,foes:[[-16,-13,1],[-10,0],[3,-7,1],[14,-3],[18,-12,1],[-18,6],[-5,-9],[11,-9,1],[-11,10]],hos:[[15,-6.6],[17.5,-9.6],[-13,-11.5],[-19.5,-4]]},
  warehouse:{name:'Loading bay 4',sight:22,foes:[[-12,-12,1],[12,-12,1],[0,0],[-20,5],[20,-5,1],[6,-20,1],[-6,-22],[0,-11],[13,8],[-13,12,1]],hos:[[8.5,-21],[-9.5,-22.5],[19.5,-21],[-20,-24]]}};
function startRescue(name){resetRun();G.mode='rescue';G.mapName=name;P.inv={};P.order=[];P.hp=100;P.armor=100;enterGame();loadWorld(name,false);const D=RESCUE[name];
  giveGun('glock');giveGun('m4',{sight:'holo',grip:'vertical',muzzle:'suppressor',mag:'standard',finish:'black'});
  const foes=D.foes.map(([x,z,rifle])=>{const h=addHuman(Object.assign({},rifle?GUARD:THUG,{cap:'#0b0b0d',shirt:'#23262b',pants:'#1a1c20',sleeves:true,accuracy:.2,hp:rifle?100:80}),x,z,rnd(0,6.28));h.sight=D.sight;h.hold=Math.random()<.45;return h});
  const hos=D.hos.map(([x,z])=>{const h=addHuman({kind:'hostage',shirt:pick(['#d9d4c8','#b8862f','#566a7d','#7a2e2a']),sleeves:true,speed:3},x,z,rnd(0,6.28));h.mode='freeze';return h});
  const ex=W.spawnAt.clone();ring(ex.x,ex.z,0x7bd88f,3);setMarker(V3(ex.x,0,ex.z),'Extraction point');G.rescue={foes,hos,saved:0,lost:0,t:0,exfil:ex,run:G.run};
  objective('Hostage rescue · '+D.name,'');banner('Hostage rescue',2.2);toast('Take down the cell, free each hostage with E, and walk them back to the green ring. C customizes your rifle.')}
function hostageNear(){const R_=G.rescue;if(!R_||G.mode!=='rescue')return null;return R_.hos.find(h=>h.alive&&!h.safe&&h.root.position.distanceTo(P.pos)<2.4)}
function rescueTick(dt){const R_=G.rescue;if(!R_||G.mode!=='rescue'||R_.done||R_.run!==G.run)return;R_.t+=dt;
  for(const h of R_.hos){if(!h.alive&&!h.counted){h.counted=true;R_.lost++;toast('A hostage is down')}if(h.alive&&h.follow&&Math.hypot(h.root.position.x-R_.exfil.x,h.root.position.z-R_.exfil.z)<4.5){h.safe=true;h.follow=false;R_.saved++;toast(`Hostage secured ${R_.saved}/${R_.hos.length}`);A.tone({f:660,dur:.2,gain:.1,wet:false});A.tone({f:880,dur:.3,gain:.1,at:.15,wet:false})}}
  const foes=R_.foes.filter(h=>h.alive).length,left=R_.hos.filter(h=>h.alive&&!h.safe).length;$('objD').textContent=`Terrorists left ${foes} · Hostages secured ${R_.saved}/${R_.hos.length}`+(R_.lost?` · lost ${R_.lost}`:'')+(R_.hos.some(h=>h.follow)?' · lead them to the green ring':'');
  if(!left&&!G.dead){R_.done=true;const m=Math.floor(R_.t/60),s=Math.floor(R_.t%60),run=G.run;setMarker(null);banner(R_.saved===R_.hos.length?'All hostages rescued':R_.saved?'Mission complete':'Mission failed',5);
    toast(`${R_.saved}/${R_.hos.length} rescued · ${R_.foes.length-foes}/${R_.foes.length} terrorists down · ${typeof fmtT==='function'?fmtT(R_.t):m+':'+String(s).padStart(2,'0')}`);toastT=6;if(R_.saved){A.tone({f:523,dur:.5,gain:.1});A.tone({f:659,dur:.5,gain:.1,at:.14});A.tone({f:784,dur:.9,gain:.1,at:.28})}
    setTimeout(()=>{if(run===G.run&&G.mode==='rescue'){showMenu();loadWorld('city',false)}},6500)}}
{const _ia=interactAny;interactAny=function(){if(G.panel)return;const h=hostageNear();if(h){h.follow=!h.follow;h.mode=h.follow?null:'freeze';toast(h.follow?'Hostage: “Right behind you.”':'Hostage: “I\'ll stay down.”');A.click(0,1400);return}_ia()};
 const _pt=promptText;promptText=function(){if(!G.panel){const h=hostageNear();if(h)return h.follow?'E · Tell hostage to stay':'E · Free hostage';if(P.car&&P.car.label)return P.car.label+' · F exit'}return _pt()};
 const _die=die;die=function(){if(G.mode!=='rescue')return _die();G.dead=true;banner('Mission failed',2.5);G.mouse.l=false;const run=G.run,map=G.mapName;setTimeout(()=>{if(run===G.run)startRescue(map)},2800)};
 const _u=update;update=function(dt){_u(dt);rescueTick(dt)};
 const _bm=bindMenu;bindMenu=function(){_bm();const m=$('menu'),h=document.createElement('h3'),row=document.createElement('div');h.textContent='Hostage rescue: pick a map';row.className='row';for(const n in RESCUE){const b=document.createElement('button');b.className='big';b.textContent=RESCUE[n].name;b.onclick=()=>{A.init();startRescue(n)};row.appendChild(b)}
   const maps=$('maps');maps.after(h,row);const e=document.createElement('p');e.id='endings';e.style.fontSize='13px';row.after(e);
   m.querySelector('.keys').insertAdjacentHTML('beforeend','<span><b>M</b>city map</span><span><b>N / B</b>radio / next track</span><span><b>H J K</b>fly / no clip / god (sandbox)</span><span><b>Space (held)</b>bunny hop</span><span><b>A/D + mouse</b>air strafe</span><span><b>L-click</b>tank cannon</span>');
   m.querySelector('p').textContent='A first-person crime story set in a sun-baked coastal city, a hostage rescue mode, and a sandbox with five maps, tanks, aircraft and a gunsmith bench. Every key can be rebound in Settings. Headphones recommended.'};
 const _sm=showMenu;showMenu=function(){_sm();const e=$('endings'),got=store.get('endings',[]);if(e)e.textContent=got.length?`Story endings found: ${got.length}/5 (${got.join(', ')})`:''}}

/* ---------- sandbox spawn menu additions ---------- */
SPAWNS.push(['Vehicles',[['Tank','veh','tank'],['Helicopter','veh','heli'],['Plane','veh','plane']]],['Wildlife',[['Stag','animal','deer'],['Doe','animal','doe'],['Bear','animal','bear'],['Fox','animal','fox'],['Rabbit','animal','rabbit']]]);
{const _st=spawnThing;spawnThing=function(kind,arg){if(kind!=='veh'&&kind!=='animal')return _st(kind,arg);const f=V3(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),d=kind==='veh'?11:6,x=clamp(P.pos.x+f.x*d,-W.bound,W.bound),z=clamp(P.pos.z+f.z*d,-W.bound,W.bound);
   if(kind==='animal'){const[ax,az]=freeSpot(x,z,0,.5);new Animal(arg,ax,az)}else{if(W.blocked(x,z,0,1.6,arg==='tank'?3.2:2.6))return toast('Not enough room here');const yaw=P.yaw;arg==='tank'?new Tank(x,z,yaw):arg==='heli'?new Heli(x,z,yaw):new Plane(x,z,yaw)}A.tone({f:520,to:880,dur:.12,gain:.07,wet:false})}}

/* ---------- story: five endings ---------- */
const ENDINGS=['The Witness','The New Boss','The Partner','The Ghost','Scorched Earth'];
MISSIONS[7].run=async function(){
  await goTo(168,-192,'Drive to the Sterling estate in the northeast hills',{r:10});if(P.car)exitCar();P.armor=100;for(const d of [-3,3])addPickup('ammo',168+d,-195);addPickup('med',171,-197);
  const x=168,z=-224,foes=squad(GUARD,[[x-6,z+14],[x+7,z+15],[x-15,z+2],[x+14,z],[x-3,z-1],[x+4,z+7],[x+17,z+12],[x-16,z+14]],{sight:24,accuracy:.18});await clearOut(foes,'Break through Sterling\'s guards');
  const boss=addHuman({kind:'enemy',gun:'pump',hp:340,accuracy:.4,dmg:9,shirt:'#e8e4da',pants:'#23262e',vest:'#3a2f22',sleeves:true,scale:1.07},x,z-5,0);boss.sight=40;
  await say([['Sterling','Do you know what your brother cost me? Come on, then!']]);G.missionFight=true;await until(()=>{$('objD').textContent=`Bring Sterling down (${Math.max(0,Math.round(boss.hp-60))})`;return boss.hp<=60||!boss.alive});G.missionFight=false;
  let end=4;if(boss.alive){boss.kind='npc';boss.gun&&(boss.gun.visible=false);boss.parts.armR.userData.gone||(boss.parts.armR.rotation.x=-3);boss.parts.armL.userData.gone||(boss.parts.armL.rotation.x=-3);
    await say([['Sterling','Wait. Wait! He\'s in the pool house. Take the money. Take all of it.'],['Sterling','Or think bigger. Half of everything I own. Partners. You\'ve earned the chair next to mine.']]);
    end=await choose('Sterling is on his last legs.',['Hand him and the ledger to Detective Ruiz','Finish it yourself','Take his offer: partners','Empty the safe and vanish with Eddie']);
    if(end===1){A.shot(P.cur||'glock');boss.hit('head',500,boss.root.localToWorld(V3(0,1.75,0)),camera.getWorldDirection(V3()))}}
  addHuman({kind:'npc',shirt:'#33452f'},x-10,z-4,.8);
  await say([[['Eddie','You didn\'t kill him? You?'],['Mack','Dead men don\'t testify. He gets to watch everything he built get auctioned.'],['Ruiz (phone)','Ledger checks out. Forty-one arrests by morning.']],
    [['Eddie','Mack... what did you do?'],['Mack','What he would have done to you.'],['Nina (phone)','Sterling\'s gone. Somebody is going to want that empty chair. I hope it isn\'t you.']],
    [['Sterling','Smart. Smarter than your brother ever was.'],['Eddie','You shook his hand. After nine days in that pool house, you shook his hand.'],['Mack','I bought us a seat at the table, Eddie.'],['Nina (phone)','Don\'t call the garage again, Mack. Either of you.']],
    [['Mack','Keys. Safe combination. Then you sit there and count to a thousand.'],['Eddie','Where are we going?'],['Mack','Somewhere with no towers and nobody who knows our name.'],['Nina (phone)','There\'s a boat fuelled at Pier 9. I\'ll leave the lights off. Don\'t come back, Vega.']],
    [['Eddie','He never even got to beg.'],['Mack','He wasn\'t going to say anything worth hearing.'],['Ruiz (phone)','No witness, no ledger trail, no case. You burned the only road to the rest of them, Vega.'],['Nina (phone)','Then the rest of them know your face. Sleep light.']]][end]);
  pay([25000,40000,60000,80000,30000][end]);G.ending=ENDINGS[end];const got=store.get('endings',[]);if(!got.includes(G.ending)){got.push(G.ending);store.set('endings',got)}};

window.__game=Object.assign(window.__game||{},{startRescue,Tank,Heli,Plane,Animal,CH,openMap,MUSIC,knockPlayer});