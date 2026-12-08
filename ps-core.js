'use strict';
/* =====================================================================
   Port Solano expansion 1/3: collision + performance fixes, input and
   keybinds, movement (air strafe / bhop / fly), people, gore, tracers,
   sound. Loaded after the main script and before init().
   ===================================================================== */

/* ---------- raised floors (sidewalks, plazas, shop floors) are now walkable surfaces ----------
   Before this, sidewalks were drawn 18 cm above the collision ground, so bodies, feet, cars and
   pickups all sank into them. */
{const _box=World.prototype.box;World.prototype.box=function(x,y,z,w,h,d,mat,o={}){_box.call(this,x,y,z,w,h,d,mat,o);
   if(o.col===false&&!o.ry&&h<=.3&&w>=3&&d>=3&&y+h/2<.6&&y+h/2>.05)this.collide(x,y,z,w,h,d).pad=true};
 const _floor=World.prototype.floor;World.prototype.floor=function(x,z,w,d,mat,y=0,s=4){_floor.call(this,x,z,w,d,mat,y,s);
   if(y>=.05&&y<1&&mat!==M.glass)this.collide(x,y/2,z,w,y,d).pad=true}}

/* The city was built from hundreds of look-alike materials (every awning, sign light and painted prop made its own),
   and each one became a separate draw call per map tile. Identical materials now share one batch. */
{const _geo=World.prototype.geo,same=new Map(),id=t=>t?t.uuid:0;World.prototype.geo=function(g,mat,...rest){if(mat&&mat.color&&!mat.isShaderMaterial){
    const k=[mat.type,mat.color.getHex(),id(mat.map),id(mat.normalMap),id(mat.emissiveMap),id(mat.roughnessMap),mat.roughness,mat.metalness,mat.transparent,mat.opacity,mat.side,mat.alphaTest,mat.emissive?mat.emissive.getHex():0,mat.emissiveIntensity,mat.toneMapped,mat.depthWrite,mat.fog].join('|'),c=same.get(k);if(c)mat=c;else same.set(k,mat)}
  /* the city also batches over bigger tiles: a quarter as many meshes to submit */const[x,y,z,rx=0,ry=0,rz=0,shadow=true]=rest,m=new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V3(1,1,1)),ts=this.name==='city'?140:70;
  g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(m);const key=mat.uuid+'|'+Math.floor(x/ts)+','+Math.floor(z/ts)+'|'+shadow;let e=this.batch.get(key);if(!e)this.batch.set(key,e={mat,list:[],shadow});e.list.push(g);this._lastG=g}}

/* grid lookups skip removed boxes; rays walk the grid instead of testing every box in the city */
World.prototype.near=function(x,z,r,fn){const g=this.grid;for(let gx=Math.floor((x-r)/10);gx<=Math.floor((x+r)/10);gx++)for(let gz=Math.floor((z-r)/10);gz<=Math.floor((z+r)/10);gz++){const a=g.get((gx+400)*1000+(gz+400));if(a)for(const b of a){if(b.dead)continue;const v=fn(b);if(v)return v}}
  for(const b of this.dyn){if(b.dead)continue;const v=fn(b);if(v)return v}return null};
let _rayStamp=0;
World.prototype.ray=function(o,d,max){let best=max,hit=null,axis=1;const st=++_rayStamp,skip=P.car&&P.car.box;
  const see=this.seeThru,test=b=>{if(b.dead||b===skip||b._s===st||(see&&b.glass))return;b._s=st;let t0=0,t1=best,ax=0;
    for(let a=0;a<3;a++){const p=a===0?o.x:a===1?o.y:o.z,v=a===0?d.x:a===1?d.y:d.z,lo=a===0?b.x0:a===1?b.y0:b.z0,hi=a===0?b.x1:a===1?b.y1:b.z1;
      if(Math.abs(v)<1e-8){if(p<lo||p>hi)return;continue}let n=(lo-p)/v,f=(hi-p)/v;if(n>f){const s=n;n=f;f=s}if(n>t0){t0=n;ax=a}if(f<t1)t1=f;if(t0>t1)return}
    if(t0>0&&t0<best){best=t0;hit=b;axis=ax}};
  if(!this.grid){for(const b of this.col)test(b)}
  else{const hl=Math.hypot(d.x,d.z),n=Math.max(1,Math.ceil(max*hl/10));
    for(let i=0;i<=n;i++){const t=max*i/n;if(t>best+15)break;const cx=Math.floor((o.x+d.x*t)/10),cz=Math.floor((o.z+d.z*t)/10);
      for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const list=this.grid.get((cx+a+400)*1000+(cz+c+400));if(list)for(const b of list)test(b)}}
    for(const b of this.dyn)test(b)}
  if(d.y<0){const t=-o.y/d.y;if(t<best){best=t;hit={ground:true};axis=1}}
  if(!hit)return null;const n=V3();n.setComponent(axis,-Math.sign(d.getComponent(axis))||1);return{t:best,box:hit,n}};

/* ---------- nobody spawns inside a wall any more ---------- */
function freeSpot(x,z,y,r=.32){if(!W.blocked(x,z,y,1.7,r))return[x,z];
  for(let d=.6;d<16;d+=.6)for(let k=0;k<10;k++){const a=k*.628+d,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(Math.abs(px)<W.bound&&Math.abs(pz)<W.bound&&!W.blocked(px,pz,W.ground(px,pz,y+.5,.2),1.7,r))return[px,pz]}return[x,z]}
{const _add=addHuman;addHuman=function(o,x,z,yaw=0,y){if(y===undefined||y<1)[x,z]=freeSpot(x,z,y===undefined?W.ground(x,z,.5,.2):y);const h=_add(o,x,z,yaw,y);
  /* each limb is baked to one mesh per material: about a third fewer draw calls per person */for(const g of [h.pelvis,...Object.values(h.parts)])for(const m of mergeGroup(g,q=>q!==g&&q.isGroup))m.castShadow=m.receiveShadow=true;return h}}

/* ---------- textures for the new effects ---------- */
{const _init=initFX;initFX=function(){_init();
  /* tracer streak: hot core, orange skirt, fades toward the tail */
  let c=canvas(16,64),x=c.getContext('2d'),g=x.createLinearGradient(0,0,16,0);g.addColorStop(0,'rgba(255,120,20,0)');g.addColorStop(.35,'rgba(255,170,60,.7)');g.addColorStop(.5,'rgba(255,250,225,1)');g.addColorStop(.65,'rgba(255,170,60,.7)');g.addColorStop(1,'rgba(255,120,20,0)');x.fillStyle=g;x.fillRect(0,0,16,64);
  x.globalCompositeOperation='destination-in';g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.12,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,16,64);
  FX.trMat=new T.MeshBasicMaterial({map:texOf(c),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false});
  const pos=[],uv=[],w=.011;for(const[ax,ay]of [[1,0],[0,1]])for(const[s,z]of [[-1,-1],[1,-1],[1,0],[-1,-1],[1,0],[-1,0]]){pos.push(ax*s*w,ay*s*w,z);uv.push((s+1)/2,z+1)}
  FX.trGeo=new T.BufferGeometry();FX.trGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));FX.trGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  /* entry wound */
  c=canvas(64);x=c.getContext('2d');g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(12,0,1,1)');g.addColorStop(.32,'rgba(40,2,4,1)');g.addColorStop(.55,'rgba(110,8,10,.95)');g.addColorStop(.8,'rgba(125,10,12,.5)');g.addColorStop(1,'rgba(125,10,12,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  for(let i=0;i<26;i++){x.fillStyle=`rgba(${rnd(70,130)|0},4,8,${rnd(.4,.9)})`;const a=rnd(0,6.3),r=rnd(14,30);x.beginPath();x.arc(32+Math.cos(a)*r,32+Math.sin(a)*r,rnd(1,4),0,7);x.fill()}
  const dm=map=>new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.3,polygonOffset:true,polygonOffsetFactor:-4});
  FX.woundMat=dm(texOf(c));FX.woundGeo=new T.CircleGeometry(1,14);
  /* running drip for walls */
  c=canvas(16,64);x=c.getContext('2d');g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(100,4,6,.95)');g.addColorStop(.75,'rgba(90,3,5,.8)');g.addColorStop(1,'rgba(90,3,5,0)');x.fillStyle=g;x.beginPath();x.moveTo(3,0);x.lineTo(13,0);x.lineTo(10,56);x.arc(8,57,3,0,Math.PI);x.lineTo(6,56);x.fill();
  FX.dripMat=dm(texOf(c));FX.pools=[]}}

/* ---------- tracers: fast, thin, glowing streaks that keep a readable width at distance ---------- */
tracer=function(a,b){const d=b.clone().sub(a),len=d.length();if(len<2||!FX.trGeo)return;d.normalize();const m=new T.Mesh(FX.trGeo,FX.trMat);m.quaternion.setFromUnitVectors(V3(0,0,1),d);m.position.copy(a);m.scale.set(1,1,.01);m.frustumCulled=false;W.scene.add(m);
  FX.list.push({o:m,tr:{a:a.clone(),d,len,at:rnd(.5,2.5),L:Math.min(len*.7,rnd(7,12))},life:3,max:3})};

/* ---------- procedural gore: every hit leaves a wound where the round landed, bleeds from it,
   throws spray along the bullet's path, spatters and runs down whatever is behind the victim ---------- */
function splat(p,n,s){decal(p,n,pick(FX.bloodDecal),s);if(Math.abs(n.y)<.5&&Math.random()<.55){const len=rnd(.18,.7)*Math.min(1.5,s*2),m=new T.Mesh(FX.quad,FX.dripMat);m.position.copy(p).addScaledVector(n,.008);m.position.y-=len/2;m.quaternion.setFromUnitVectors(V3(0,0,1),n);m.scale.set(rnd(.03,.07),len,1);W.scene.add(m);FX.decals.push(m)}}
blood=function(p,dir,amount){if(!FX.gore){for(let i=0;i<5;i++)particle(p,V3(rnd(-1,1),rnd(0,1.5),rnd(-1,1)),{color:0xcbb28a,s:.07,life:.4});return}
  amount=Math.round(amount*(FX.goreLevel||1));const hex=FX.bloodHex||0x7d0306;
  for(let i=0;i<amount;i++)particle(p,dir.clone().multiplyScalar(rnd(.4,4.8)).add(V3(rnd(-1.2,1.2),rnd(-.4,1.9),rnd(-1.2,1.2))),{color:hex,s:rnd(.022,.08),life:rnd(.35,.9),grow:.08,hit:Math.random()<.3});
  particle(p,dir.clone().multiplyScalar(.8),{color:hex,s:.15,grow:1.3,life:.3,g:0,op:.7});
  const n=1+Math.min(4,amount/7|0);for(let k=0;k<n;k++){const d2=dir.clone().add(V3(rnd(-.4,.4),rnd(-.5,.15),rnd(-.4,.4))).normalize(),r=W.ray(p,d2,4.5);if(r&&!r.box.tag)splat(p.clone().addScaledVector(d2,r.t),r.n,rnd(.22,.8)*(1.25-r.t/6))}};
{const _hit=Human.prototype.hit;Human.prototype.hit=function(part,dmg,point,dir,o={}){const g=this.parts[part];
  if(FX.gore&&g&&!g.userData.gone){const big=o.wep==='awp'?1.9:o.wep==='pump'?.75:o.wep==='m4'?1.15:1;
    if((this.nW=(this.nW||0)+1)<=16){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),m=new T.Mesh(FX.woundGeo,FX.woundMat);m.userData.wound=m.userData.cap=true;
      const lp=point.clone().addScaledVector(dir,-.006).applyMatrix4(inv);m.position.copy(lp);m.quaternion.setFromUnitVectors(V3(0,0,1),dir.clone().negate().transformDirection(inv));m.rotateZ(rnd(0,6.3));m.scale.setScalar(rnd(.012,.017)*big/(this.root.scale.x||1));g.add(m);
      (this.bleed||(this.bleed=[])).push({g,lp,t:rnd(2.5,6)*big,rate:9*big})}
    /* through-and-through: rifles carry spray out of the far side */
    if(o.wep==='m4'||o.wep==='awp')blood(point.clone().addScaledVector(dir,.3),dir,o.wep==='awp'?20:7);
    /* sustained fire of any calibre eventually opens the torso up */
    if(part==='torso'&&o.wep&&o.wep!=='pump'&&o.wep!=='awp'){this.wAcc2=(this.wAcc2||0)+dmg;if(this.wAcc2>150&&this.holes<4){woundTorso(this,point,dir,.05+rnd(0,.02));this.wAcc2=0}}}
  return _hit.call(this,part,dmg,point,dir,o)}}
function bleedTick(h,dt){for(let i=h.bleed.length-1;i>=0;i--){const b=h.bleed[i];b.t-=dt;if(b.t<=0||!b.g.parent){h.bleed.splice(i,1);continue}
    if(Math.random()<dt*b.rate*Math.min(1,b.t/2))particle(b.g.localToWorld(b.lp.clone()),V3(rnd(-.15,.15),rnd(-.2,.3),rnd(-.15,.15)),{color:FX.bloodHex||0x7d0306,s:rnd(.02,.04),life:1.3,hit:Math.random()<.5})}}
/* the pool under a body starts small and spreads; more wounds, bigger pool */
Human.prototype.restBlood=function(){if(!FX.gore)return;const c=this.chest();decal(V3(c.x,W.ground(c.x,c.z,c.y+.4,.1)+.015,c.z),V3(0,1,0),FX.bloodDecal[0],.3);const m=FX.decals[FX.decals.length-1];FX.pools.push({m,s:.3,t:clamp(.9+(this.nW||0)*.16+(this.holes||0)*.3,.9,2.6)})};

updateFX=function(dt){for(let i=FX.list.length-1;i>=0;i--){const e=FX.list[i];e.life-=dt;let dead=e.life<=0;const o=e.o;
    if(e.tr){const t=e.tr;t.at+=dt*340;const head=Math.min(t.at,t.len),tail=Math.max(0,t.at-t.L);if(tail>=t.len)dead=true;else{o.position.copy(t.a).addScaledVector(t.d,head);const w=Math.max(1,camera.position.distanceTo(o.position)*.022);o.scale.set(w,w,Math.max(.01,head-tail))}}
    else if(e.light){o.intensity=e.light*e.life/e.max}
    else if(e.body){e.t+=dt;if(!e.rest){e.v.y-=e.g*dt;o.position.addScaledVector(e.v,dt);o.rotation.x+=e.spin.x*dt;o.rotation.y+=e.spin.y*dt;o.rotation.z+=e.spin.z*dt;const fl=W.ground(o.position.x,o.position.z,o.position.y,.05)+e.body;
        if(o.position.y<fl){o.position.y=fl;if(Math.abs(e.v.y)<1.2){e.rest=true;if(e.bleed&&FX.gore)decal(V3(o.position.x,fl-e.body+.012,o.position.z),V3(0,1,0),pick(FX.bloodDecal),rnd(.2,.7))}e.v.y*=-.32;e.v.x*=.6;e.v.z*=.6;e.spin.multiplyScalar(.55)}
        if(e.bleed&&e.t<2&&FX.gore&&Math.random()<dt*22)particle(o.position,V3(rnd(-.5,.5),rnd(0,1),rnd(-.5,.5)),{color:FX.bloodHex||0x7d0306,s:.05,life:.4})}}
    else{e.v.y-=e.g*dt;o.position.addScaledVector(e.v,dt);o.scale.addScalar(e.grow*dt);o.material.opacity=e.op*Math.min(1,e.life/e.max*1.6);
      if(e.g>0&&o.position.y<.6){const gy=W.ground(o.position.x,o.position.z,o.position.y+.3,.01);if(o.position.y<gy+.03){if(e.hit&&FX.gore)decal(V3(o.position.x,gy+.012,o.position.z),V3(0,1,0),pick(FX.bloodDecal),rnd(.08,.3));dead=true}}}
    if(dead){o.parent&&o.parent.remove(o);if(e.own){o.material.dispose()}FX.list.splice(i,1)}}
  for(let i=FX.pools.length-1;i>=0;i--){const p=FX.pools[i];p.s=Math.min(p.t,p.s+dt*p.t*.11);p.m.scale.setScalar(p.s);if(p.s>=p.t||!p.m.parent)FX.pools.splice(i,1)}};

/* ---------- ragdolls collide through the grid (was every box in the map, per joint, per step) ---------- */
Rag.prototype.collide=function(){const Ps=this.pos,Q=this.prev;for(let i=0;i<Ps.length;i++){const p=Ps[i],r=this.rad[i],gy=W.ground(p.x,p.z,p.y+.4,.02)+r;if(p.y<gy){p.y=gy;Q[i].x+=(p.x-Q[i].x)*.35;Q[i].z+=(p.z-Q[i].z)*.35;Q[i].y=p.y}
    W.near(p.x,p.z,r+.05,b=>{if(b.pad||p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r||p.y<b.y0-r||p.y>b.y1+r)return null;if(b.y1<gy-r+.06)return null;
      const o=[p.x+r-b.x0,b.x1-(p.x-r),p.y+r-b.y0,b.y1-(p.y-r),p.z+r-b.z0,b.z1-(p.z-r)];let m=0;for(let k=1;k<6;k++)if(o[k]<o[m])m=k;
      if(m===0)p.x-=o[0];else if(m===1)p.x+=o[1];else if(m===2)p.y-=o[2];else if(m===3){p.y+=o[3];Q[i].x+=(p.x-Q[i].x)*.3;Q[i].z+=(p.z-Q[i].z)*.3}else if(m===4)p.z-=o[4];else p.z+=o[5];return null})}};

/* ---------- people: wall-aware movement, line-of-sight shooting, natural gaits ---------- */
Human.prototype.update=function(dt){const r=this.root,p=this.parts,pos=r.position,now=performance.now(),ok=n=>!p[n].userData.gone;
  if(this.stump&&this.stump.t>0){this.stump.t-=dt;if(Math.random()<dt*26*this.stump.t/4){const w=this.stump.o.getWorldPosition(V3());particle(w,V3(rnd(-.5,.5),rnd(.8,2.2),rnd(-.5,.5)),{color:FX.bloodHex||0x7d0306,s:.045,life:.55,hit:Math.random()<.2})}}
  if(this.bleed&&this.bleed.length)bleedTick(this,dt);
  if(!this.alive){this.deadT+=dt;this.rag&&this.rag.step(dt);if(this.respawn&&this.deadT>this.respawn){removeHuman(this);addHuman(this.respawnOpts,this.home.x,this.home.z,this.homeYaw)}return}
  const pd=Math.hypot(pos.x-P.pos.x,pos.z-P.pos.z);r.visible=pd<190;if(pd>170&&this.kind==='ped')return;
  let moving=0,run=false;
  if(this.kind==='enemy'||this.kind==='cop'){const to=V3(P.pos.x-pos.x,0,P.pos.z-pos.z),d=Math.hypot(to.x,to.z),eye=V3(pos.x,pos.y+1.5,pos.z),pe=P.eye(),dv=pe.clone().sub(eye),dl=dv.length();dv.normalize();
    /* no sight line through walls, and none at all while standing inside one */
    const sees=dl<75&&!W.ray(eye,dv,dl-.2)&&!W.blocked(pos.x,pos.z,pos.y,1.6,.02);if(sees&&d<(this.sight||28))this.alert=true;
    if(this.alert){r.rotation.y=Math.atan2(to.x,to.z);if(!this.hold&&(d>13||!sees)&&d>2){moving=this.speed*1.3;run=true}
      this.cool-=dt;if(sees&&this.cool<=0&&P.hp>0&&this.gun){this.cool=rnd(.55,1.4);const m=this.gun.localToWorld(this.gun.userData.muzzle.clone());let hitP=Math.random()<this.accuracy*clamp(1.4-d/45,.2,1)*(P.speed>5?.6:1)*(P.car?.5:1);
        const aim=pe.clone().add(hitP?V3(0,-.25,0):V3(rnd(-1.4,1.4),rnd(-.8,.8),rnd(-1.4,1.4))),md=aim.clone().sub(m),ml=md.length();md.normalize();const wr=W.ray(m,md,hitP?ml-.3:ml+25);
        if(wr){hitP=false;const e=m.clone().addScaledVector(md,wr.t);tracer(m,e);if(!wr.box.ground||wr.t<60){decal(e,wr.n,FX.hole,rnd(.09,.13));A.impact(wr.box.metal,clamp(4/(3+e.distanceTo(P.pos)),.05,.5),panOf(e))}}else tracer(m,hitP?aim:m.clone().addScaledVector(md,ml+25));
        particle(m,V3(),{map:FX.flash,add:true,s:.4,life:.05,g:0});A.shot(this.gunId,false,clamp(7/(5+d),.06,.45),panOf(pos));if(hitP)hurtPlayer(this.dmg)}}
    if(this.alert&&ok('armR')){p.armR.rotation.x=-1.25;if(ok('foreR'))p.foreR.rotation.x=-.3;if(ok('armL')&&this.gunId!=='glock'){p.armL.rotation.x=-1.15;p.armL.rotation.z=.45}}}
  else if(this.kind==='hostage'&&this.follow){const dx=P.pos.x-pos.x,dz=P.pos.z-pos.z,d=Math.hypot(dx,dz);r.rotation.y=Math.atan2(dx,dz);if(d>2.3){moving=Math.min(5.2,1.2+d);run=d>4.5}}
  else if(this.kind==='ped'&&this.route){if(this.modeT>0){this.modeT-=dt;if(this.modeT<=0)this.mode=null}
    if(this.mode==='flee'){const ax=pos.x-P.pos.x,az=pos.z-P.pos.z;r.rotation.y=Math.atan2(ax,az)+(this.veer||0);moving=5.2;run=true}
    else if(this.mode==='freeze'||this.idle)moving=0;
    else{const t=this.route[this.leg],dx=t.x-pos.x,dz=t.z-pos.z;if(Math.hypot(dx,dz)<.8)this.leg=(this.leg+1)%this.route.length;r.rotation.y=Math.atan2(dx,dz);moving=1.35}}
  else if(this.kind==='dummy'&&this.patrol){this.walkT=(this.walkT||0)+dt*.5;const off=Math.sin(this.walkT)*4;pos.x=this.home.x+Math.cos(this.homeYaw)*off;pos.z=this.home.z-Math.sin(this.homeYaw)*off;r.rotation.y=this.homeYaw+(Math.cos(this.walkT)>0?1.57:-1.57);moving=1.8;this.fake=true}
  /* every step is collision checked, including the sidestep around an obstacle */
  if(moving&&!this.fake){const b=this.baseY||0,yaw=r.rotation.y,sd=this.side||(this.side=pick([-1,1]));let done=false;
    for(const off of [0,.7,-.7,1.35,-1.35,2.1,-2.1]){const a=yaw+off*sd,sx=Math.sin(a),cz=Math.cos(a),nx=pos.x+sx*moving*dt,nz=pos.z+cz*moving*dt;
      if(!W.blocked(nx,nz,b,1.7,.3)&&!W.blocked(pos.x+sx*.7,pos.z+cz*.7,b,1.7,.3)){pos.x=nx;pos.z=nz;if(off&&this.kind!=='enemy'&&this.kind!=='cop')r.rotation.y=a;if(this.mode==='flee')this.veer=lerp(this.veer||0,off*sd,.2);done=true;break}}
    if(!done){moving=0;this.side=-sd}}
  if(!this.fake&&this.kind!=='dummy'){const gy=W.ground(pos.x,pos.z,(this.baseY||0)+.1,.2);this.baseY=gy;pos.y=Math.abs(pos.y-gy)<.6?lerp(pos.y,gy,Math.min(1,dt*14)):gy}
  /* gait: a walk swings from the hip; a run lifts the knees, pumps bent arms and leans in */
  const sprint=run&&moving>3;this.walk+=dt*moving*(sprint?2.05:3.4);const ph=this.walk,amp=moving?(sprint?.92:.52):0,armed=this.alert&&this.gunId;
  for(const[n,s]of [['L',1],['R',-1]]){const sw=Math.sin(ph)*s;
    if(ok('leg'+n))p['leg'+n].rotation.x=sw*amp-(sprint?.12:0);
    if(ok('shin'+n))p['shin'+n].rotation.x=moving?(sprint?.3:.06)+Math.max(0,-Math.cos(ph)*s)*(sprint?1.35:.75):0;
    if(ok('arm'+n)&&!(armed&&(n==='R'||this.gunId!=='glock'))){p['arm'+n].rotation.x=-sw*amp*(sprint?.95:.6);p['arm'+n].rotation.z=(n==='L'?-1:1)*.07;if(ok('fore'+n))p['fore'+n].rotation.x=sprint?-1.35:moving?-.2:0}}
  this.pelvis.position.y=.94+(moving?Math.abs(Math.cos(ph))*(sprint?.05:.03):Math.sin(now/700+this.walk)*.003);
  if(this.mode==='freeze'){/* crouched with hands over the head, feet flat on the floor */const tr=Math.sin(now/60+this.walk)*.03;this.pelvis.position.y=.61;
    for(const n of ['L','R']){if(ok('leg'+n))p['leg'+n].rotation.x=-1.35;if(ok('shin'+n))p['shin'+n].rotation.x=1.7;if(ok('arm'+n))p['arm'+n].rotation.set(-2.7+tr,0,(n==='L'?-1:1)*.35);if(ok('fore'+n))p['fore'+n].rotation.x=-1.3}p.head.rotation.x=.45;p.torso.rotation.x=.25}
  else{p.head.rotation.x=sprint?-.12:0;p.torso.rotation.x=sprint?.2:0}};

/* ---------- sound: layered gunshots, deep explosions, a geared engine ---------- */
A.shot=function(kind,quiet,vol=1,pan=0){const q={glock:{c:5200,b:1500,bd:.1,low:165,ld:.09,tail:.5,g:.85},m4:{c:6500,b:1900,bd:.085,low:135,ld:.08,tail:.75,g:.95},pump:{c:3000,b:800,bd:.2,low:85,ld:.2,tail:1.1,g:1.25},awp:{c:4200,b:1000,bd:.24,low:62,ld:.32,tail:1.9,g:1.4},tank:{c:2500,b:500,bd:.4,low:45,ld:.6,tail:3,g:1.6}}[kind]||{c:5000,b:1500,bd:.1,low:150,ld:.1,tail:.6,g:.9};
  if(quiet){this.hiss({f:2400,q:1.2,type:'bandpass',dur:.07,gain:.3*vol,pan});this.hiss({f:700,dur:.12,gain:.22*vol,pan,brown:true});this.tone({f:q.low*1.4,to:60,dur:.06,gain:.15*vol,pan});this.click(.02,3000,.07*vol);return}
  const g=q.g*vol;
  this.hiss({f:q.c,type:'highpass',dur:.018,gain:g*1.1,pan,attack:.0005,wet:false});               /* supersonic crack */
  this.hiss({f:q.b,to:q.b*.35,q:.8,type:'bandpass',dur:q.bd,gain:g*1.25,pan,attack:.001});           /* muzzle blast */
  this.tone({f:q.low*1.6,to:q.low*.35,dur:q.ld,gain:g*.9,pan,attack:.001});                           /* chest thump */
  this.tone({f:q.low*3.1,to:q.low,dur:q.ld*.5,gain:g*.3,pan,type:'square',attack:.001});
  this.hiss({f:1800,to:250,dur:q.tail,gain:g*.3,at:.03,pan,attack:.02});                              /* tail rolling away */
  this.hiss({f:500,to:90,dur:q.tail*1.4,gain:g*.3,at:.05,brown:true,pan,attack:.03});
  if(vol>.5&&!G.inside){this.hiss({f:1200,to:300,dur:.25,gain:g*.12,at:.16+Math.random()*.05,pan:-.4});this.hiss({f:900,to:250,dur:.32,gain:g*.08,at:.31,pan:.45})}  /* slap-back off buildings */
  if(kind==='m4'||kind==='glock')this.click(.03,kind==='m4'?2100:2800,.05*vol)};
A.boom=function(v=1){this.hiss({f:8000,type:'highpass',dur:.03,gain:1.2*v,attack:.0005});this.hiss({f:2200,to:120,dur:.5,gain:1.3*v});this.tone({f:75,to:22,dur:1.7,gain:1.1*v,attack:.002});this.tone({f:140,to:40,dur:.5,gain:.7*v,type:'triangle'});
  this.hiss({f:700,to:40,dur:3,gain:1.1*v,brown:true,at:.02});this.hiss({f:300,to:80,dur:2.2,gain:.4*v,at:.45,brown:true,pan:rnd(-.6,.6)});
  for(let i=0;i<14;i++)this.hiss({f:rnd(1500,5000),q:4,type:'bandpass',dur:rnd(.03,.09),gain:rnd(.05,.2)*v,at:rnd(.25,1.9),pan:rnd(-1,1)})};
/* engine: firing-frequency saws through a soft clipper, intake noise, road roar; gears drop the revs */
const ENG={n:null};
function engineStart(){const c=A.ctx,n={};n.o1=c.createOscillator();n.o2=c.createOscillator();n.o1.type=n.o2.type='sawtooth';n.sh=c.createWaveShaper();const cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*3)}n.sh.curve=cv;
  n.ns=c.createBufferSource();n.ns.buffer=A.noise;n.ns.loop=true;n.nf=c.createBiquadFilter();n.nf.type='bandpass';n.nf.frequency.value=900;n.ng=c.createGain();n.ng.gain.value=0;
  n.rd=c.createBufferSource();n.rd.buffer=A.brown;n.rd.loop=true;n.rf=c.createBiquadFilter();n.rf.type='lowpass';n.rf.frequency.value=500;n.rg=c.createGain();n.rg.gain.value=0;
  n.am=c.createGain();n.lfo=c.createOscillator();n.lfo.type='square';n.lg=c.createGain();n.lg.gain.value=0;n.lfo.connect(n.lg);n.lg.connect(n.am.gain);
  n.lp=c.createBiquadFilter();n.lp.type='lowpass';n.lp.frequency.value=600;n.out=c.createGain();n.out.gain.value=0;const g2=c.createGain();g2.gain.value=.6;
  n.o1.connect(n.sh);n.o2.connect(g2);g2.connect(n.sh);n.sh.connect(n.am);n.ns.connect(n.nf);n.nf.connect(n.ng);n.ng.connect(n.am);n.am.connect(n.lp);n.lp.connect(n.out);n.rd.connect(n.rf);n.rf.connect(n.rg);n.rg.connect(n.out);n.out.connect(A.master);
  for(const s of [n.o1,n.o2,n.ns,n.rd,n.lfo])s.start();ENG.n=n;ENG.rpm=900;
  /* the main script only needs something it can .stop() */const dud={frequency:{value:0}};return{o:{frequency:{value:0},stop(){engineStop()}},o2:{frequency:{value:0},stop(){}},f:dud,g:{disconnect(){}}}}
function engineStop(){const n=ENG.n;if(!n)return;ENG.n=null;try{n.out.gain.setTargetAtTime(0,A.ctx.currentTime,.05);setTimeout(()=>{for(const s of [n.o1,n.o2,n.ns,n.rd,n.lfo])try{s.stop()}catch(e){}n.out.disconnect()},300)}catch(e){}}
function engineTick(dt){const n=ENG.n,c=P.car;if(!n||!c)return;const t=A.ctx.currentTime,v=Math.abs(c.speed),k=G.keys,thr=k.KeyW||k.ArrowUp?1:k.KeyS||k.ArrowDown?.6:0,set=(p,val)=>p.setTargetAtTime(val,t,.05);
  let f,lf=0,ld=0,noise=.05+thr*.12,cut=500,gain=.11;const kind=c.engine||'car';
  if(kind==='car'){const G_=[0,7,13,20,27,36];let g=0;while(g<4&&v>G_[g+1])g++;const r=(v-G_[g])/(G_[g+1]-G_[g]),want=(g?1700:850)+r*(g?3600:4400)+thr*350;ENG.rpm=lerp(ENG.rpm,want,1-Math.exp(-(want<ENG.rpm?14:5)*dt));f=ENG.rpm/30;cut=350+ENG.rpm*.28+thr*900;gain=.07+thr*.07+v*.0012}
  else if(kind==='tank'){f=26+v*3+thr*8;lf=8+v*.6;ld=.35;noise=.3;cut=420+v*30;gain=.2}
  else if(kind==='heli'){const rs=c.rotor||0;f=48+rs*14;lf=4+rs*10;ld=.75*rs;noise=.5*rs;cut=500+rs*900;gain=.05+rs*.2}
  else{const th=c.throttle||0;f=62+th*70;lf=24+th*30;ld=.3;noise=.2+th*.3;cut=500+th*1400;gain=.06+th*.18}
  set(n.o1.frequency,f);set(n.o2.frequency,f*.5);set(n.lfo.frequency,lf||1);set(n.lg.gain,ld*.5);set(n.am.gain,1-ld*.5);set(n.ng.gain,noise);set(n.nf.frequency,700+f*6);set(n.lp.frequency,cut);set(n.out.gain,gain);set(n.rg.gain,kind==='car'?Math.min(.35,v*.011):0);set(n.rf.frequency,300+v*28)}

/* ---------- player movement: velocity based. Air strafing gains speed, held jump bunny-hops ---------- */
P.vx=0;P.vz=0;P.down=0;const CH={fly:false,noclip:false,god:false};
function knockPlayer(vx,vz,up,dmg){if(P.car||G.dead||(CH.god&&G.mode==='sandbox'))return;P.vx=vx;P.vz=vz;P.vy=up;P.onGround=false;P.down=P.downMax=clamp(1.2+Math.hypot(vx,vz)*.08,1.3,2.8);G.shake=Math.max(G.shake,.8);A.hiss({f:400,to:90,dur:.3,gain:.6,brown:true});A.tone({f:90,to:45,dur:.2,gain:.5});hurtPlayer(dmg)}
movePlayer=function(dt){const k=G.keys,f=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),r=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),duck=k.ControlLeft||k.KeyZ,fly=CH.fly&&G.mode==='sandbox',downed=P.down>0;
  if(downed)P.down-=dt;P.crouch=clamp(P.crouch+((duck&&!fly)?dt:-dt)*6,0,1);
  const run=(k.ShiftLeft||k.ShiftRight)&&f>0&&VM.ads<.3&&!duck;let sp=run?7.2:duck?2:4.3;if(VM.ads>.5)sp*=.6;if(G.panel||downed)sp=0;
  let wx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r,wz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r;const l=Math.hypot(wx,wz);if(l){wx/=l;wz/=l}const wish=l?sp:0,h=1.75-P.crouch*.6;
  if(fly){const s=k.ShiftLeft?34:14,a=1-Math.exp(-8*dt),up=(k.Space?1:0)-(duck?1:0);P.vx=lerp(P.vx,wx*(l?s:0),a);P.vz=lerp(P.vz,wz*(l?s:0),a);P.vy=lerp(P.vy,up*s*.7,a);
    const nx=P.pos.x+P.vx*dt,nz=P.pos.z+P.vz*dt;let ny=Math.max(0,P.pos.y+P.vy*dt);
    if(CH.noclip)P.pos.set(nx,ny,nz);else{if(!W.blocked(nx,P.pos.z,P.pos.y,h,.34))P.pos.x=nx;else P.vx=0;if(!W.blocked(P.pos.x,nz,P.pos.y,h,.34))P.pos.z=nz;else P.vz=0;
      ny=Math.max(ny,W.ground(P.pos.x,P.pos.z,P.pos.y,.3));if(P.vy>0&&W.blocked(P.pos.x,P.pos.z,ny,h,.3))P.vy=0;else P.pos.y=ny}
    P.onGround=false;P.speed=Math.hypot(P.vx,P.vz);return}
  const add=(ws,ac,cap)=>{const cur=P.vx*wx+P.vz*wz,room=Math.min(ws,cap)-cur;if(room<=0)return;const a=Math.min(ac*dt*ws,room);P.vx+=wx*a;P.vz+=wz*a};
  const gy=W.ground(P.pos.x,P.pos.z,P.pos.y,.3);
  if(P.onGround){if(k.Space&&!G.panel&&!downed){P.vy=5.1;P.onGround=false;A.hiss({f:500,dur:.12,gain:.12})}       /* jumping on the landing frame skips friction: bhop */
    else{const s=Math.hypot(P.vx,P.vz);if(s>0){const ns=Math.max(0,s-Math.max(s,2.2)*(downed?2.5:9)*dt)/s;P.vx*=ns;P.vz*=ns}}}
  if(wish){if(P.onGround)add(wish,12,1e9);else add(wish,70,.8)}                                                      /* tiny air cap + big air accel = strafe gains */
  const hs=Math.hypot(P.vx,P.vz);if(hs>55.56){P.vx*=55.56/hs;P.vz*=55.56/hs}                                        /* 200 km/h */
  /* at these speeds one frame can cover a metre, so the move is taken in short steps and never skips through a thin wall */
  for(let n=Math.max(1,Math.ceil(hs*dt/.3)),i=0,st=dt/n;i<n;i++){const nx=P.pos.x+P.vx*st;if(!W.blocked(nx,P.pos.z,P.pos.y,h,.34))P.pos.x=nx;else P.vx=0;const nz=P.pos.z+P.vz*st;if(!W.blocked(P.pos.x,nz,P.pos.y,h,.34))P.pos.z=nz;else P.vz=0;if(!P.vx&&!P.vz)break}
  /* no invisible wall at the map edge: fences, cliffs and water are the boundary */{const pb=W.bound+900;P.pos.x=clamp(P.pos.x,-pb,pb);P.pos.z=clamp(P.pos.z,-pb,pb)}
  P.vy-=15*dt;P.pos.y+=P.vy*dt;if(P.pos.y<=gy){if(P.vy<-5){A.step(surfaceAt(),true);G.shake=Math.max(G.shake,.08)}if(P.vy<-13)hurtPlayer((-P.vy-13)*9);P.pos.y=P.onGround&&gy>P.pos.y?lerp(P.pos.y,gy,.5):gy;P.vy=0;P.onGround=true}else if(P.pos.y>gy+.08)P.onGround=false;
  P.speed=Math.hypot(P.vx,P.vz);if(P.speed<.3)P.speed=0;
  if(P.speed&&P.onGround){const prev=VM.bob;VM.bob+=dt*Math.min(P.speed,9)*1.75;if(Math.floor(prev/Math.PI)!==Math.floor(VM.bob/Math.PI))A.step(surfaceAt(),P.speed>6)}};
{const _hurt=hurtPlayer;hurtPlayer=function(d){if(CH.god&&G.mode==='sandbox')return;_hurt(d)};
 const _cam=updateCamera;updateCamera=function(dt){_cam(dt);if(P.down>0&&!P.car){const k=clamp(Math.min(P.down*2.2,(P.downMax-P.down)*7),0,1),e=k*k*(3-2*k);camera.position.y-=1.2*e;camera.rotation.z+=.95*e;camera.rotation.x-=.25*e;VM.swap=Math.max(VM.swap,e)}};
 const _upd=update;update=function(dt){if(P.car&&!G.engine&&A.ctx)G.engine=engineStart();_upd(dt);engineTick(dt)}}

/* ---------- pausing silences everything: synth, speech and radio ---------- */
{const _tick=tick;tick=function(dt){const p=G.paused&&G.mode!=='menu';if(A.ctx){if(p&&A.ctx.state==='running')A.ctx.suspend();else if(!p&&A.ctx.state==='suspended'&&G.mode!=='menu')A.ctx.resume()}
   if(p!==G._wasPaused){G._wasPaused=p;try{p?speechSynthesis.pause():speechSynthesis.resume()}catch(e){}if(window.MUSIC)MUSIC.hold(p)}_tick(dt)}}

/* ---------- keybinds ---------- */
const BINDS={fwd:['Move forward / accelerate','KeyW'],back:['Move back / reverse','KeyS'],left:['Strafe / steer left','KeyA'],right:['Strafe / steer right','KeyD'],sprint:['Sprint','ShiftLeft'],jump:['Jump / handbrake / climb','Space'],crouch:['Crouch / descend','ControlLeft'],
  reload:['Reload','KeyR'],use:['Interact','KeyE'],car:['Enter / exit vehicle','KeyF'],drop:['Drop gun','KeyG'],bench:['Customize gun','KeyC'],torch:['Flashlight','KeyV'],skip:['Skip dialogue','KeyX'],map:['City map','KeyM'],radio:['Radio station','KeyN'],track:['Radio: next track','KeyB'],
  pause:['Pause','KeyP'],spawn:['Spawn menu (sandbox)','KeyQ'],fly:['Fly (sandbox)','KeyH'],noclip:['No clip (sandbox)','KeyJ'],god:['God mode (sandbox)','KeyK']};
for(const a in BINDS){SDEF['k_'+a]=BINDS[a][1];if(S['k_'+a]===undefined)S['k_'+a]=BINDS[a][1]}
/* a pressed key is translated to the default key of whatever action it is bound to, so the rest of the game needs no changes */
function canon(code){for(const a in BINDS)if(S['k_'+a]===code)return BINDS[a][1];for(const a in BINDS)if(BINDS[a][1]===code)return'Unbound_'+code;return code}
const keyName=c=>(c||'—').replace(/^Key|^Digit/,'').replace('Left',' L').replace('Right',' R').replace('Arrow','Arrow ');
let REBIND=null;
SPEC.splice(2,0,['Keybinds',[]]);
{const _rs=renderSettings;renderSettings=function(){_rs();const e=$('settings'),box=e.querySelector('.set');
   if(SPEC[setTab][0]==='Controls')box.insertAdjacentHTML('beforeend','<div class="note">Mouse sensitivity applies to looking from the hip; aim sensitivity multiplies it while aiming down sights or through a scope. Rebind keys on the Keybinds tab.</div>');
   if(SPEC[setTab][0]==='Audio'&&window.MUSIC)MUSIC.settings(box);
   if(SPEC[setTab][0]!=='Keybinds')return;
   for(const a in BINDS){const lab=document.createElement('label');lab.textContent=BINDS[a][0];const b=document.createElement('button');b.textContent=REBIND===a?'Press a key… (Esc cancels)':keyName(S['k_'+a]);if(REBIND===a)b.className='on';b.style.justifySelf='start';b.style.minWidth='150px';b.onclick=()=>{REBIND=a;renderSettings()};box.append(lab,b)}
   box.insertAdjacentHTML('beforeend','<div class="note">Click a binding, then press the new key. If two actions share a key, the first one in this list wins. Mouse buttons (fire, aim), Tab (weapon wheel) and Esc are fixed. “Reset all” restores the defaults.</div>')}}

/* ---------- input ---------- */
lock=function(){G.lockTry=Date.now();const el=$('view');if(!el.requestPointerLock)return;const plain=()=>{try{const q=el.requestPointerLock();q&&q.catch&&q.catch(()=>{})}catch(e){}};
  /* raw input: Windows pointer acceleration is what makes the view lurch on some mice */try{const r=el.requestPointerLock({unadjustedMovement:true});if(r&&r.catch)r.catch(plain)}catch(e){plain()}};
{const _cp=closePanels;closePanels=function(){_cp();const m=$('bigmap');if(m)m.hidden=true}}
let mAvg=0,mSkip=0;
bindInput=function(){const v=$('view');
  addEventListener('keydown',e=>{if(REBIND){e.preventDefault();if(e.code!=='Escape'){S['k_'+REBIND]=e.code;saveS()}REBIND=null;renderSettings();return}
    if(G.mode==='menu')return;const c=canon(e.code);if(['Space','Tab','ArrowUp','ArrowDown','ControlLeft'].includes(e.code)||(e.ctrlKey&&e.code!=='F5'))e.preventDefault();G.keys[c]=true;if(e.repeat)return;
    if(!document.pointerLockElement&&!G.panel&&!G.paused&&Date.now()-(G.lockTry||0)>1500)lock();
    if(e.code==='Escape'||c==='KeyP'){if(G.panel==='choice')return;if(G.panel){closePanels();lock()}else pause();return}
    if(c==='KeyM'){if(G.panel==='map'){closePanels();lock()}else if(!G.panel&&!G.paused&&window.openMap)openMap();return}
    if(c==='KeyQ'){if(G.panel==='spawn'){closePanels();lock()}else if(G.mode==='sandbox'&&!G.paused){closePanels();openSpawn()}else if(c==='KeyQ')toast('The spawn menu is sandbox only')}
    if(c==='KeyC'){if(G.panel==='bench'){closePanels();lock()}else if(!G.panel)openBench()}
    if(G.panel||G.dead||G.cine)return;
    if(c==='KeyR'&&!P.car)reload();if(c==='KeyE')interactAny();if(c==='KeyN')radioKey();if(c==='KeyB'&&window.MUSIC)MUSIC.next(true);if(c==='KeyF')toggleCar();if(c==='KeyG'&&!P.car)dropGun();if(c==='KeyV')G.torch=!G.torch;if(c==='KeyX'&&G.talk){stopSpeech();nextLine()}
    if(c==='KeyH'||c==='KeyJ'||c==='KeyK'){if(G.mode!=='sandbox')toast('Fly, no clip and god mode are sandbox only');
      else if(c==='KeyH'){CH.fly=!CH.fly;CH.noclip=false;P.vy=0;toast('Fly '+(CH.fly?'ON · Space up, Ctrl down, Shift fast':'OFF'))}
      else if(c==='KeyJ'){CH.noclip=!CH.noclip;CH.fly=CH.noclip;P.vy=0;toast('No clip '+(CH.noclip?'ON':'OFF'))}
      else{CH.god=!CH.god;if(CH.god)P.hp=100;toast('God mode '+(CH.god?'ON':'OFF'))}}
    /* weapons are picked from the wheel (hold Tab) or the mouse wheel */});
  addEventListener('keyup',e=>{G.keys[canon(e.code)]=false;G.keys[e.code]=false});
  addEventListener('blur',()=>{G.keys={};G.mouse.l=G.mouse.r=false});
  v.addEventListener('mousedown',e=>{if(G.mode==='menu'||G.paused)return;if(G.panel){if(G.panel!=='choice'){closePanels();lock()}return}if(!document.pointerLockElement){lock();G.drag=true}
    if(e.button===0){if(P.car&&P.car.fireMain){P.car.fireMain();return}G.mouse.l=true;G.fired=false}if(e.button===2)G.mouse.r=true});
  addEventListener('mouseup',e=>{if(e.button===0){G.mouse.l=false;G.fired=false}if(e.button===2)G.mouse.r=false;G.drag=false});
  addEventListener('mousemove',e=>{const r=$('game').getBoundingClientRect();G.cx=e.clientX-r.left;G.cy=e.clientY-r.top;if(G.mode==='menu')return;const dx=e.movementX||0,dy=e.movementY||0,m=Math.hypot(dx,dy);
    /* browsers occasionally report one huge bogus delta (lock acquired, cursor warp, focus change). Drop it instead of snapping the view. */
    if(mSkip>0){mSkip--;return}if(m>70&&m>mAvg*5+40){mAvg=mAvg*.5+20;return}mAvg=mAvg*.85+m*.15;look(clamp(dx,-140,140),clamp(dy,-140,140))});
  document.addEventListener('pointerlockerror',()=>{if(G.mode!=='menu'&&!G.panel)toast('Mouse capture was blocked. Click the game to try again.')});
  addEventListener('wheel',e=>{if(G.mode==='menu'||G.panel||!P.order.length||P.car)return;const i=P.order.indexOf(P.cur);equip(P.order[(i+(e.deltaY>0?1:-1)+P.order.length)%P.order.length])},{passive:true});
  addEventListener('contextmenu',e=>{if(G.mode!=='menu')e.preventDefault()});
  document.addEventListener('pointerlockchange',()=>{mSkip=2;if(document.pointerLockElement){G.drag=false;return}if(G.expectUnlock){G.expectUnlock=false;return}if(G.mode!=='menu'&&!G.panel)pause()})};
/* the unlocked "push the cursor to the edge" turning fought with real mouse look and made the view jump; it now only runs while the mouse truly is not captured and no button is held */
{const _edge=edgeTurn;edgeTurn=function(dt){if(G.drag||Date.now()-(G.lockTry||0)<2500)return;_edge(dt)}}
