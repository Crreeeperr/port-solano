'use strict';
/* Port Solano — third expansion: weapon wheel, fists, gore, craters, oriented vehicle hitboxes,
   helicopter crashes, map borders, the surrounding sea and its birds, basketball, jail breaks,
   positional dialogue, the shared leaderboard. Loaded last. */

/* =====================================================================================
   1. Gun pictures (side-on renders of the real models) for the weapon wheel
   ===================================================================================== */
const GTH={cache:{}};
function gunThumb(id,cfg,w=384,h=160){const key=id+JSON.stringify(cfg||{});if(GTH.cache[key])return GTH.cache[key];
  if(!GTH.rt){GTH.rt=new T.WebGLRenderTarget(w,h,{samples:4});GTH.scene=new T.Scene();GTH.scene.add(new T.HemisphereLight(0xffffff,0x555a66,1.5));const d=new T.DirectionalLight(0xffffff,2.2);d.position.set(3,4,1);GTH.scene.add(d);const d2=new T.DirectionalLight(0x9db4ff,.9);d2.position.set(2,-1,-3);GTH.scene.add(d2);GTH.cam=new T.OrthographicCamera(-1,1,1,-1,.01,10)}
  const g=buildGun(id,cfg||defaultCfg(id)),box=new T.Box3().setFromObject(g),c=box.getCenter(V3()),s=box.getSize(V3()),half=Math.max(s.z/2*1.06,s.y/2*1.06*w/h);GTH.scene.add(g);
  const cam=GTH.cam;cam.left=-half;cam.right=half;cam.top=half*h/w;cam.bottom=-half*h/w;cam.updateProjectionMatrix();cam.position.set(c.x+3,c.y,c.z);cam.lookAt(c);
  GTH.scene.environment=W&&W.scene?W.scene.environment:null;const raw=(typeof BL!=='undefined'&&BL.raw)||renderer.render,old=renderer.getRenderTarget(),px=new Uint8Array(w*h*4);
  renderer.setRenderTarget(GTH.rt);renderer.setClearColor(0,0);renderer.clear();raw.call(renderer,GTH.scene,cam);renderer.readRenderTargetPixels(GTH.rt,0,0,w,h,px);renderer.setRenderTarget(old);GTH.scene.remove(g);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),im=x.createImageData(w,h),o=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((h-1-j)*w+i)*4,b=(j*w+i)*4;for(let k=0;k<3;k++){const v=px[a+k]/255;o[b+k]=Math.min(255,Math.pow(v/(1+v*.25),1/2.2)*285)}o[b+3]=px[a+3]}
  x.putImageData(im,0,0);return GTH.cache[key]=cv.toDataURL()}

/* =====================================================================================
   2. Gore. Up to eight separate holes through a chest, the rest of a head can follow the
      top of it, arteries pump, bellies spill, limbs come off screaming, and big animals
      are torn open instead of just leaking.
   ===================================================================================== */
decal=function(p,n,mat,s){const m=new T.Mesh(FX.quad,mat);m.position.copy(p).addScaledVector(n,.006+Math.random()*.004);m.quaternion.setFromUnitVectors(V3(0,0,1),n);m.rotateZ(rnd(0,6.3));m.scale.setScalar(s);m.receiveShadow=true;W.scene.add(m);FX.decals.push(m);if(FX.decals.length>420){const d=FX.decals.shift();d.parent&&d.parent.remove(d)}};
holeify=function(mesh){if(mesh.userData.holes)return mesh.userData.holes;const H=[];for(let i=0;i<8;i++)H.push(new T.Vector4(0,0,0,0));
  patchMat(mesh,'holes8',['varying vec3 vTP;uniform mat4 uM;','vTP=(uM*vec4(position,1.)).xyz;'],['varying vec3 vTP;uniform vec4 uH[8];','for(int i=0;i<8;i++){float d=distance(vTP,uH[i].xyz);if(uH[i].w>0.&&d<uH[i].w)discard;if(uH[i].w>0.&&d<uH[i].w*1.45)diffuseColor.rgb=mix(vec3(.2,.004,.008),diffuseColor.rgb,smoothstep(uH[i].w,uH[i].w*1.45,d));}'],{uM:{value:mesh.matrix},uH:{value:H}});mesh.userData.holes=H;return H};
const GUT=new T.MeshStandardMaterial({color:0xb4606c,roughness:.22}),BRAIN=new T.MeshStandardMaterial({color:0xd9a3a8,roughness:.3});
function hangGuts(t,lp){const pts=[lp.clone().add(V3(0,0,-.02))];let p=lp.clone().add(V3(0,-.01,.035));for(let i=0;i<7;i++){pts.push(p.clone());p=p.clone().add(V3(rnd(-.05,.05),-rnd(.03,.07),rnd(-.01,.03)))}
  const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.014,7),GUT);m.userData.wound=m.userData.cap=true;m.castShadow=true;t.add(m);
  const pts2=pts.slice(1,5).map(q=>q.clone().add(V3(rnd(-.03,.03),.01,.012))),m2=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts2),14,.011,6),GUT);m2.userData.wound=m2.userData.cap=true;t.add(m2)}
woundTorso=function(h,point,dir,r){const t=h.parts.torso;if(!t||t.userData.gone)return;t.updateMatrixWorld(true);const lp=t.worldToLocal(point.clone());
  /* pull the hit onto the rib cage: an ellipse about .17 wide and .1 deep between the belt and the collar */lp.y=clamp(lp.y,.12,.47);const a=Math.atan2(lp.x/.17,lp.z/.1);lp.x=Math.sin(a)*.15;lp.z=Math.cos(a)*.092;r=clamp(r,.036,.056);
  const wh=h.wh||(h.wh=[]),out=V3(Math.sin(a),0,Math.cos(a)*.75).normalize();let w=null;for(const q of wh)if(q.p.distanceTo(lp)<Math.max(q.r,r)*1.05)w=q;
  if(w)w.r=Math.min(.085,w.r+.013);else if(wh.length<8){w={p:lp.clone(),r,r0:r,i:wh.length};wh.push(w)}else{w=wh[Math.random()*8|0];w.r=Math.min(.085,w.r+.01)}
  for(const m of t.children)if(m.isMesh&&!m.userData.cap&&!m.userData.wound){const H=holeify(m);H[w.i].set(w.p.x,w.p.y,w.p.z,w.r)}
  h.holes=Math.min(3,wh.length);
  if(!w.cav){const c=w.p.clone().addScaledVector(out,-w.r*.8);c.x=clamp(c.x,-.12,.12);c.z=clamp(c.z,-.06,.06);const cav=w.cav=new T.Mesh(new T.SphereGeometry(w.r*1.15,14,10),new T.MeshStandardMaterial({map:capTexture(),color:0xcc7777,roughness:.3,side:T.BackSide}));cav.userData.wound=true;cav.position.copy(c);t.add(cav);
    for(let i=0;i<4;i++){const b=new T.Mesh(new T.CylinderGeometry(.006,.006,w.r*1.9,6),FX.bone);b.userData.wound=true;b.position.copy(c).add(V3(rnd(-.02,.02),(i-1.5)*.026,rnd(-.012,.012)));b.rotation.z=Math.PI/2+rnd(-.35,.35);b.rotation.y=a;t.add(b)}
    for(let i=0;i<2;i++){const g=new T.Mesh(new T.TorusGeometry(w.r*.38,.016,6,12),GUT);g.userData.wound=true;g.position.copy(c).add(V3(rnd(-.03,.03),rnd(-.03,.03),0));g.rotation.set(rnd(0,3),rnd(0,3),0);t.add(g)}
    if(FX.gore&&w.p.y<.3&&!h.guts&&(wh.length>1||w.r>.05)){h.guts=true;hangGuts(t,w.p)}}
  else w.cav.scale.setScalar(w.r/w.r0);
  (h.spurts||(h.spurts=[])).push({g:t,lp:w.p.clone(),n:out.clone(),t:rnd(4,8)});if(h.spurts.length>6)h.spurts.shift();
  const wp=t.localToWorld(w.p.clone()),on=out.clone().transformDirection(t.matrixWorld);blood(wp,on.clone().add(V3(0,.3,0)).normalize(),FX.gore?38:6);blood(wp.clone().addScaledVector(on,-.3),on.clone().negate(),FX.gore?26:0);gibs(wp,FX.gore?11:0);A.splat(1)};
function blowHead(h,dir){const head=h.parts.head;if(!head||head.userData.gone)return;const wp=head.localToWorld(V3(0,.05,0)),tor=h.parts.torso;head.userData.gone=true;head.traverse(o=>{if(o.userData.part)o.userData.gone=true});head.visible=false;
  const cap=new T.Mesh(new T.SphereGeometry(.058,12,10),FX.meat);cap.position.copy(head.position);cap.scale.y=.5;cap.userData.cap=true;tor.add(cap);const bone=new T.Mesh(new T.CylinderGeometry(.017,.015,.07,8),FX.bone);bone.position.copy(head.position);bone.position.y+=.03;bone.userData.cap=true;tor.add(bone);
  gibs(wp,20);for(let i=0;i<9;i++){const m=new T.Mesh(FX.chunk,i<6?BRAIN:FX.bone);m.position.copy(wp);m.scale.set(rnd(.015,.04),rnd(.012,.03),rnd(.015,.04));W.scene.add(m);debris(m,dir.clone().multiplyScalar(rnd(1,5)).add(V3(rnd(-2,2),rnd(1,5),rnd(-2,2))),V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),22,.02,true)}
  blood(wp,dir.clone().add(V3(0,.9,0)).normalize(),60);blood(wp,V3(rnd(-1,1),1,rnd(-1,1)).normalize(),30);for(let i=0;i<5;i++)particle(wp,dir.clone().multiplyScalar(rnd(1,4)).add(V3(rnd(-1,1),rnd(.5,3),rnd(-1,1))),{color:0xf2efe6,s:.014,life:.9});
  particle(wp,V3(0,.6,0),{color:FX.bloodHex||0x7d0306,s:.45,grow:2.2,life:.4,g:0,op:.6});A.splat(1.2);h.stump={o:cap,t:7};if(h.alive)h.damage(999,dir)}
{const HP=Human.prototype,_hit=HP.hit,_sev=HP.sever,_rest=HP.restBlood,_upd=HP.update;
 HP.hit=function(part,dmg,point,dir,o={}){const cutBefore=this.headCut,gone=this.parts.head.userData.gone;_hit.call(this,part,dmg,point,dir,o);if(!FX.gore)return;
   /* the top of the skull has already gone: a second heavy hit takes the rest */
   if(part==='head'&&cutBefore&&!gone&&!this.parts.head.userData.gone&&(o.wep==='awp'||o.wep==='pump'||dmg>30||this.php.head<=0))blowHead(this,dir);
   const heavy=o.wep==='awp'||o.wep==='pump',k=FX.goreLevel||1;
   if(o.wep&&o.wep!=='melee'){particle(point,dir.clone().multiplyScalar(.5),{color:FX.bloodHex||0x7d0306,s:heavy?.32:.2,grow:1.6,life:.32,g:0,op:.5});if(k>=1){gibs(point,o.wep==='awp'?5:o.wep==='pump'?3:o.wep==='m4'?2:1);blood(point,dir,heavy?14:6)}
     /* exit wound on the far side, bigger than the way in */const g=this.parts[part];if(g&&!g.userData.gone&&(o.wep==='m4'||o.wep==='awp')&&(this.nX=(this.nX||0)+1)<10){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),th=part==='torso'?.2:part==='head'?.19:.085,m=new T.Mesh(FX.woundGeo,FX.woundMat);m.userData.wound=m.userData.cap=true;
       m.position.copy(point.clone().addScaledVector(dir,th).applyMatrix4(inv));m.quaternion.setFromUnitVectors(V3(0,0,1),dir.clone().transformDirection(inv));m.scale.setScalar((o.wep==='awp'?.05:.028)/(this.root.scale.x||1));g.add(m);(this.bleed||(this.bleed=[])).push({g,lp:m.position.clone(),t:rnd(4,8),rate:14})}}};
 HP.sever=function(name,dir){const was=this.alive,fresh=was||(this.deadT||0)<.4,g=this.parts[name],j=g&&!g.userData.gone?g.getWorldPosition(V3()):null,ok=_sev.call(this,name,dir);if(!ok||!j)return ok;
   gibs(j,7);blood(j,V3(rnd(-.5,.5),1,rnd(-.5,.5)).normalize(),22);for(let i=0;i<3;i++){const b=new T.Mesh(new T.CylinderGeometry(.004,.007,rnd(.03,.07),5),FX.bone);b.position.copy(j);W.scene.add(b);debris(b,dir.clone().multiplyScalar(rnd(1,4)).add(V3(rnd(-2,2),rnd(1,4),rnd(-2,2))),V3(rnd(-12,12),rnd(-12,12),rnd(-12,12)),20,.01,false)}
   if(this.stump)this.stump.t=8;
   if(name!=='head'&&fresh){A.scream(this,1);if(this.alive){this.bleedOut=rnd(9,16);this.scrT=rnd(2.2,3.6);if(this.kind==='ped'||this.kind==='hostage')panic(this,'flee',25)}}return ok};
 HP.restBlood=function(){if(!FX.gore)return;const c=this.chest(),gy=W.ground(c.x,c.z,c.y+.4,.1)+.015,n=1+Math.min(3,(this.holes||0)+((this.nW||0)>4?1:0));
   for(let i=0;i<n;i++){decal(V3(c.x+(i?rnd(-.5,.5):0),gy+i*.001,c.z+(i?rnd(-.5,.5):0)),V3(0,1,0),FX.bloodDecal[i%3],.3);FX.pools.push({m:FX.decals[FX.decals.length-1],s:.3,t:clamp(1.4+(this.nW||0)*.22+(this.holes||0)*.5,1.4,4.2)*(i?.55:1)})}};
 HP.update=function(dt){_upd.call(this,dt);if(!FX.gore)return;
   if(this.spurts&&this.spurts.length){const beat=Math.sin(performance.now()/95)>.1;for(let i=this.spurts.length-1;i>=0;i--){const s=this.spurts[i];s.t-=dt;if(s.t<=0||!s.g.parent){this.spurts.splice(i,1);continue}
       if(beat&&Math.random()<dt*46*Math.min(1,s.t/3)){const w=s.g.localToWorld(s.lp.clone()),n=s.n.clone().transformDirection(s.g.matrixWorld);particle(w,n.multiplyScalar(rnd(1.2,3.2)*Math.min(1,s.t/3)).add(V3(rnd(-.2,.2),rnd(.4,1.3),rnd(-.2,.2))),{color:FX.bloodHex||0x7d0306,s:rnd(.03,.055),life:.8,hit:Math.random()<.35})}}}
   if(this.alive&&this.bleedOut>0){this.bleedOut-=dt;this.scrT-=dt;if(this.scrT<=0){this.scrT=rnd(6,11);A.scream(this,.5)}if(this.bleedOut<=0)this.damage(999,V3(0,0,1))}
   /* the wounded leave a trail */if(this.alive&&this.bleed&&this.bleed.length){const p=this.root.position,l=this.trailP||(this.trailP=p.clone());if(Math.hypot(p.x-l.x,p.z-l.z)>.55){l.copy(p);decal(V3(p.x+rnd(-.15,.15),W.ground(p.x,p.z,p.y+.3,.1)+.013,p.z+rnd(-.15,.15)),V3(0,1,0),pick(FX.bloodDecal),rnd(.08,.24))}}}}

/* ----- animals: torn flesh, exposed ribs, legs and heads that come off, and a lot more blood ----- */
function fleshWound(an,g,point,dir,R,deep){if((an.nFW=(an.nFW||0)+1)>26)return;g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),lp=point.clone().addScaledVector(dir,-.012).applyMatrix4(inv),q=new T.Quaternion().setFromUnitVectors(V3(0,0,1),dir.clone().negate().transformDirection(inv)),grp=new T.Group();grp.position.copy(lp);grp.quaternion.copy(q);g.add(grp);
  /* the wound lies in the hide, facing out of the body rather than back along the shot, so nothing stands proud of the fur */
  const WM=FX.wm||(FX.wm={fur:new T.MeshStandardMaterial({color:0x140605,roughness:.7}),raw:new T.MeshStandardMaterial({color:0x7a0a0e,roughness:.62}),pit:new T.MeshStandardMaterial({color:0x180203,roughness:.15}),run:new T.MeshStandardMaterial({color:0x4d0608,roughness:.25}),fat:new T.MeshStandardMaterial({color:0xb98f7a,roughness:.5})});
  if(g===an.body){const hl=an.D.len/2,nz=lp.z>hl?lp.z-hl:lp.z<-hl?lp.z+hl:0,n=V3(lp.x,lp.y,nz);if(n.lengthSq()>1e-5){n.normalize();grp.quaternion.setFromUnitVectors(V3(0,0,1),n);const sr=an.D.r*(Math.abs(lp.z)>hl?1.06:1);grp.position.set(n.x*sr,n.y*sr,(nz?Math.sign(lp.z)*hl:lp.z)+n.z*sr)}}
  const disc=(r,mat,z,sy=1)=>{const m=new T.Mesh(new T.SphereGeometry(r,14,8),mat);m.scale.set(1,sy,.09);m.position.z=z;m.userData.cap=true;grp.add(m);return m},ov=rnd(.75,1.15);
  disc(R*1.7,WM.fur,-R*.05,ov);disc(R*1.05,WM.raw,-R*.01,ov);disc(R*(deep?.78:.5),WM.pit,R*.03,ov);
  /* torn skin lying back from the hole */for(let i=0;i<(deep?8:5);i++){const a=i*6.283/(deep?8:5)+rnd(-.3,.3),l=R*rnd(.35,.7),f=new T.Mesh(new T.ConeGeometry(R*.2,l,3),i%3?WM.raw:WM.fat);f.scale.z=.3;f.position.set(Math.cos(a)*(R*.95+l*.3),Math.sin(a)*(R*.95+l*.3)*ov,R*.04);f.rotation.set(0,0,a-Math.PI/2);f.rotateX(rnd(.1,.4));f.userData.cap=true;grp.add(f)}
  /* blood runs down the coat from it */{grp.updateMatrixWorld(true);const dn=V3(0,-1,0).transformDirection(new T.Matrix4().copy(grp.matrixWorld).invert());dn.z=0;if(dn.lengthSq()>.02){dn.normalize();const a=Math.atan2(dn.y,dn.x);for(let i=0;i<(deep?4:2);i++){const l=R*rnd(2,5),s=new T.Mesh(new T.SphereGeometry(1,8,6),WM.run),o=(i-(deep?1.5:.5))*R*.45;s.scale.set(l/2,R*rnd(.1,.2),R*.05);s.position.set(dn.x*(l/2+R*.3)-dn.y*o,dn.y*(l/2+R*.3)+dn.x*o,-R*.03);s.rotation.z=a;s.userData.cap=true;grp.add(s)}}}
  if(deep){/* ribs show across the cavity, something wet behind them */for(let i=0;i<4;i++){const b=new T.Mesh(new T.CylinderGeometry(R*.04,R*.04,R*1.25,5),FX.bone);b.position.set((i-1.5)*R*.32,0,R*.05);b.rotation.z=rnd(-.15,.15);b.scale.y=ov;grp.add(b)}const gt=new T.Mesh(new T.TorusGeometry(R*.28,R*.11,6,10),GUT);gt.position.set(rnd(-.2,.2)*R,-R*.25,R*.02);gt.scale.z=.4;grp.add(gt)}
  an.bleed.push({g,lp:grp.position.clone(),t:rnd(8,16),rate:deep?30:16})}
function severLeg(an,L,dir){if(L.off)return;L.off=true;const old=L.kn,j=old.getWorldPosition(V3()),R=an.D.r,nk=new T.Group();nk.position.copy(old.position);L.g.add(nk);L.kn=nk;W.scene.attach(old);debris(old,dir.clone().multiplyScalar(rnd(1.5,4)).add(V3(rnd(-1.5,1.5),rnd(1.5,4),rnd(-1.5,1.5))),V3(rnd(-8,8),rnd(-8,8),rnd(-8,8)),30,R*.2,true);
  const cap=new T.Mesh(new T.SphereGeometry(R*.24,10,8),FX.meat);cap.scale.y=.5;nk.add(cap);const bone=new T.Mesh(new T.CylinderGeometry(R*.05,R*.05,R*.3,6),FX.bone);bone.position.y=-R*.1;nk.add(bone);
  blood(j,dir,36);blood(j,V3(0,-1,0),18);gibs(j,8);A.splat(1);an.spurt=5;an.spurtAt=cap;an.lameK=(an.lameK||1)*.55;if(an.alive&&an.roar)an.roar()}
{const AP=Animal.prototype,_hit=AP.hit,_dmg=AP.damage,_upd=AP.update;
 AP.hit=function(part,dmg,point,dir,o={}){const was=this.alive,R=this.D.r,big=R>.3,heavy=o.wep==='awp'||o.wep==='m99'||(o.wep==='pump'&&(o.t||0)<12),g=part==='head'?this.neck:this.body;
   if(FX.gore&&!this.gone&&o.wep!=='melee'){const k=clamp(R*2.4,.45,1.5);blood(point,dir.clone().negate().add(V3(0,.5,0)).normalize(),14*k);blood(point.clone().addScaledVector(dir,R*1.2),dir,(heavy?30:12)*k);gibs(point,Math.round((heavy?8:o.wep==='m4'?3:1)*k));
     particle(point,dir.clone().multiplyScalar(-.6),{color:FX.bloodHex||0x7d0306,s:.3*k,grow:2,life:.4,g:0,op:.55});
     if(g.parent)fleshWound(this,g,point,dir,clamp(R*(heavy?.26:.12),.02,.16),heavy);
     if(heavy&&part!=='head'&&big)for(const L of this.legs){if(L.off)continue;if(L.kn.getWorldPosition(V3()).distanceTo(point)<R*.7+.15&&Math.random()<.65){severLeg(this,L,dir);break}}
     /* a heavy round takes a bear's head off once it is hurt, or outright with a clean rifle hit */
     if(part==='head'&&big&&!this.headOff&&(o.wep==='awp'||o.wep==='m99'||(heavy&&this.hp<this.D.hp*.6))){this.headOff=true;const j=this.neck.getWorldPosition(V3());W.scene.attach(this.neck);debris(this.neck,dir.clone().multiplyScalar(rnd(2,4)).add(V3(rnd(-1,1),rnd(2,4),rnd(-1,1))),V3(rnd(-7,7),rnd(-7,7),rnd(-7,7)),30,this.D.head,true);
       const cap=new T.Mesh(new T.SphereGeometry(R*.5,10,8),FX.meat);cap.position.copy(this.body.worldToLocal(j.clone()));cap.scale.z=.4;this.body.add(cap);blood(j,dir,50);blood(j,V3(0,1,0),30);gibs(j,16);this.spurt=6;this.spurtAt=cap;dmg=9999}}
   _hit.call(this,part,dmg,point,dir,o);
   if(was&&!this.alive&&FX.gore&&!this.gone){const p=this.root.position,gy=W.ground(p.x,p.z,p.y+.3,.1)+.015;for(let i=0;i<3;i++){decal(V3(p.x+rnd(-R,R)*1.5,gy+i*.001,p.z+rnd(-R,R)*1.5),V3(0,1,0),FX.bloodDecal[i],.3);FX.pools.push({m:FX.decals[FX.decals.length-1],s:.3,t:clamp(R*6,.8,3.6)})}
     if(heavy){gibs(point,10);blood(this.chest(),V3(0,1,0),30)}
     /* a big animal bleeds out where it falls: a wide pool, soaked ground, and with a heavy round what was inside it */
     if(big){for(let i=0;i<4;i++){decal(V3(p.x+rnd(-R,R)*2,gy+.004+i*.001,p.z+rnd(-R,R)*2),V3(0,1,0),pick(FX.bloodDecal),.4);FX.pools.push({m:FX.decals[FX.decals.length-1],s:.4,t:rnd(2.2,4.4)})}
       if(heavy){const sd=V3(dir.x,0,dir.z);if(sd.lengthSq()<.01)sd.set(1,0,0);sd.normalize();for(let i=0;i<5;i++){const m=new T.Mesh(new T.TorusGeometry(rnd(.07,.13),.035,6,10),GUT);m.rotation.set(Math.PI/2+rnd(-.2,.2),0,rnd(0,6));m.position.set(p.x+sd.x*(R+.25+i*.12)+rnd(-.15,.15),gy+.03,p.z+sd.z*(R+.25+i*.12)+rnd(-.15,.15));m.scale.y=rnd(.7,1.5);W.scene.add(m);(W.gutBits||(W.gutBits=[])).push(m)}}}if(!this.spurt||this.spurt<2){this.spurt=4;this.spurtAt=this.spurtAt||this.body}}};
 AP.update=function(dt){const hp0=this.D.run,lk=this.lameK||1;if(lk<1){this.D=Object.assign({},this.D,{run:(this.run0||(this.run0=hp0))*lk});this.lameK=1;this.run0=this.run0*lk}_upd.call(this,dt);
   if(FX.gore&&this.alive&&this.bleed&&this.bleed.length&&this.root.visible){const p=this.root.position,l=this.trailP||(this.trailP=p.clone());if(Math.hypot(p.x-l.x,p.z-l.z)>.5){l.copy(p);decal(V3(p.x+rnd(-.2,.2),W.ground(p.x,p.z,p.y+.3,.1)+.013,p.z+rnd(-.2,.2)),V3(0,1,0),pick(FX.bloodDecal),rnd(.12,.4)*clamp(this.D.r*2.5,.5,1.3))}}}}

/* =====================================================================================
   3. Vehicle hitboxes. Collision boxes are axis-aligned, so a car parked at an angle used
      to be wrapped in a box up to twice its size. Every vehicle now carries its true
      oriented footprint, and walking, driving and bullets are tested against that.
   ===================================================================================== */
{const _sync=Car.prototype.sync;Car.prototype.sync=function(){_sync.call(this);const p=this.mesh.position,o=this.box.obb||(this.box.obb={});o.x=p.x;o.z=p.z;o.hl=this.hl||2.28;o.hw=this.hw||.93;o.s=Math.sin(this.yaw);o.c=Math.cos(this.yaw)};
 const inObb=(o,x,z,r)=>{const dx=x-o.x,dz=z-o.z;return Math.abs(dx*o.c-dz*o.s)<o.hw+r&&Math.abs(dx*o.s+dz*o.c)<o.hl+r};
 const _near=World.prototype.near;World.prototype.near=function(x,z,r,fn){return _near.call(this,x,z,r,b=>b.obb&&!inObb(b.obb,x,z,r)?null:fn(b))};
 /* exact ray against the oriented box; a miss hides the box and looks again for whatever is behind it */
 const rayObb=(b,o,d,max)=>{const q=b.obb,dx=o.x-q.x,dz=o.z-q.z,lo=[dx*q.c-dz*q.s,o.y,-(dx*q.s+dz*q.c)],ld=[d.x*q.c-d.z*q.s,d.y,-(d.x*q.s+d.z*q.c)],mn=[-q.hw,b.y0,-q.hl],mx=[q.hw,b.y1,q.hl];let t0=0,t1=max,ax=-1,sg=1;
   for(let a=0;a<3;a++){if(Math.abs(ld[a])<1e-8){if(lo[a]<mn[a]||lo[a]>mx[a])return null;continue}let n=(mn[a]-lo[a])/ld[a],f=(mx[a]-lo[a])/ld[a],s=-1;if(n>f){const k=n;n=f;f=k;s=1}if(n>t0){t0=n;ax=a;sg=s}if(f<t1)t1=f;if(t0>t1)return null}
   if(ax<0||t0<=0)return null;const n=ax===1?V3(0,sg,0):ax===0?V3(q.c*sg,0,-q.s*sg):V3(-q.s*sg,0,-q.c*sg);return{t:t0,n}};
 const _ray=World.prototype.ray;World.prototype.ray=function(o,d,max){const hid=[];let r=null;for(let i=0;i<4;i++){r=_ray.call(this,o,d,max);if(!r||!r.box.obb)break;const e=rayObb(r.box,o,d,max);if(e){r.t=e.t;r.n=e.n;break}r.box.dead=true;hid.push(r.box);r=null}for(const b of hid)b.dead=false;return r}}

/* =====================================================================================
   4. Weapon wheel: hold Tab, push the mouse toward a slot, let go. Time runs slow while it is open.
   ===================================================================================== */
{const st=document.createElement('style');st.textContent='#wheel{position:absolute;inset:0;z-index:30;pointer-events:none;background:radial-gradient(circle at center,rgba(0,0,0,.25) 0,rgba(0,0,0,.72) 70%)}#wheel .ring{position:absolute;left:50%;top:50%;width:0;height:0}'+
  '#wheel .sl{position:absolute;width:23vmin;height:14.5vmin;margin:-7.25vmin 0 0 -11.5vmin;border-radius:1.4vmin;background:rgba(18,20,24,.82);border:2px solid rgba(255,255,255,.14);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#cfd3d8;font:600 1.7vmin system-ui,sans-serif;transition:transform .08s,border-color .08s,background .08s}'+
  '#wheel .sl img{width:20vmin;height:8.3vmin;object-fit:contain;filter:drop-shadow(0 2px 3px #000)}#wheel .sl small{font-weight:500;color:#9aa0a8;font-size:1.45vmin}#wheel .sl.on{border-color:#ffb04a;background:rgba(60,42,16,.9);transform:scale(1.1);color:#fff}#wheel .sl.none{opacity:.35}'+
  '#wheel .mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;color:#fff;font:700 2.4vmin system-ui,sans-serif;text-shadow:0 2px 6px #000}#wheel .mid small{display:block;font-weight:500;font-size:1.5vmin;color:#c9ced4;margin-top:.5vmin}';document.head.appendChild(st);
 const el=document.createElement('div');el.id='wheel';el.hidden=true;$('game').appendChild(el);
 const fistSVG='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><g fill="#c9966f" stroke="#2a1c12" stroke-width="3" stroke-linejoin="round"><path d="M70 30h78a18 18 0 0 1 18 18v14a22 22 0 0 1-22 22H86a22 22 0 0 1-22-22V40a8 8 0 0 1 6-10z"/><path d="M92 30v22M114 30v24M136 30v22" fill="none"/><path d="M64 52h36a11 11 0 0 1 0 22H70" fill="#d3a27c"/></g><rect x="166" y="40" width="46" height="36" rx="8" fill="#31363b" stroke="#16181b" stroke-width="3"/></svg>');
 const slots=()=>[null,...P.order.filter(id=>P.inv[id])];
 function draw(){const w=G.wheel,L=slots(),n=L.length,R=n>8?36:31,k=Math.min(1,7.2/n);let h='<div class="ring">';
   L.forEach((id,i)=>{const a=-Math.PI/2+i*2*Math.PI/n,x=Math.cos(a)*R,y=Math.sin(a)*R*.86,it=id&&P.inv[id];let img=fistSVG;if(id){try{img=gunThumb(id,it.cfg||defaultCfg(id))}catch(e){img=''}}
     h+=`<div class="sl${i===w.sel?' on':''}" style="left:${x}vmin;top:${y}vmin;width:${23*k}vmin;height:${14.5*k}vmin;margin:${-7.25*k}vmin 0 0 ${-11.5*k}vmin;font-size:${1.7*Math.max(k,.8)}vmin">${img?`<img src="${img}" style="width:${20*k}vmin;height:${8.3*k}vmin">`:''}<div>${id?GUNS[id].name:'Fists'}</div><small>${id?it.ammo+' / '+it.reserve:'unarmed'}</small></div>`});
   const cur=L[w.sel];el.innerHTML=h+`</div><div class="mid">${cur?GUNS[cur].name:'Fists'}<small>release Tab to select</small></div>`}
 function openWheel(){if(G.wheel||G.mode==='menu'||G.paused||G.panel||G.dead||G.cine||P.car||BB.held)return;const L=slots();G.wheel={sel:Math.max(0,L.indexOf(P.cur)),x:0,y:0,n:L.length};el.hidden=false;draw();A.click(0,1900,.08)}
 function closeWheel(pickIt){const w=G.wheel;if(!w)return;G.wheel=null;el.hidden=true;if(pickIt){const id=slots()[w.sel]||null;if(id!==P.cur)equip(id)}}
 addEventListener('keydown',e=>{if(e.code!=='Tab')return;e.preventDefault();if(G.mode==='menu'||REBIND)return;e.stopImmediatePropagation();if(!e.repeat)openWheel()},true);
 addEventListener('keyup',e=>{if(e.code==='Tab')closeWheel(true)},true);addEventListener('blur',()=>closeWheel(false));
 const _look=look;look=function(dx,dy){const w=G.wheel;if(!w)return _look(dx,dy);w.x=clamp(w.x+dx,-160,160);w.y=clamp(w.y+dy,-160,160);const m=Math.hypot(w.x,w.y);if(m>160){w.x*=160/m;w.y*=160/m}
   if(m>34){let a=Math.atan2(w.y,w.x)+Math.PI/2;a=(a%(2*Math.PI)+2*Math.PI)%(2*Math.PI);const s=Math.round(a/(2*Math.PI/w.n))%w.n;if(s!==w.sel){w.sel=s;A.click(0,2600,.05);draw()}}};
 const _tick=tick;tick=function(dt){if(G.wheel){if(G.paused||G.panel||G.dead||P.car)closeWheel(false);else{G.mouse.l=false;dt*=.22}}_tick(dt)}}

/* =====================================================================================
   5. Fists that ball up to punch
   ===================================================================================== */
function fistHand(side){const g=new T.Group(),Q=(x,y,z)=>V3(x*side,y,z);
  for(const y of [.02,-.016])limb(g,Q(.026,y,.05),Q(.02,y,-.012),.026,.025,GM.glove);                                           /* back of the hand */
  for(let i=0;i<4;i++){const y=.036-i*.0215,r=.0112-(i===3?.0012:0);chain(g,[Q(.028,y,-.006),Q(.024,y,-.04),Q(-.012,y,-.046),Q(-.016,y,-.014)],r,[GM.glove,GM.skin,GM.skin])} /* four fingers rolled into the palm */
  chain(g,[Q(.004,.05,.026),Q(-.012,.046,-.012),Q(-.02,.03,-.042)],.0135,[GM.glove,GM.skin]);                                    /* thumb locked across the front */
  forearm(g,Q(.022,-.004,.05),Q(.036,-.024,.092),Q(.14,-.17,.38));return g}
buildFists=function(){const g=new T.Group();for(const s of [1,-1]){const h=new T.Group(),open=buildHand(s,false),fist=fistHand(s);fist.visible=false;h.add(open,fist);h.userData={open,fist};h.position.set(s*.17,-.2,-.34);h.rotation.set(.25,s*.1,-s*.3);g.add(h)}g.userData={};return g};
{const _vm=updateViewModel;updateViewModel=function(dt){_vm(dt);if(P.cur||!vModel)return;if(VM.melee>0)VM.fistT=1.6;else if(VM.fistT>0)VM.fistT-=dt;const up=VM.fistT>0;
   vModel.children.forEach((k,i)=>{const u=k.userData;if(!u||!u.fist)return;u.fist.visible=up;u.open.visible=!up;if(up&&!(VM.melee>0)){/* guard: both fists up in front of the face */const s=i?-1:1;k.position.set(s*.13,-.13,-.36);k.rotation.set(.75,s*.25,-s*.5)}})}}

/* =====================================================================================
   6. People: some stand and fight when hit, most run; gunmen hold their weapons properly
   ===================================================================================== */
const FIGHT_LINES=['You want some?!','Big mistake, pal!','Come on then!','Wrong guy, buddy!','I will knock you out!'],FLEE_LINES=['Help! He is crazy!','Somebody call the cops!','Get away from me!','Leave me alone!'];
/* two-bone IK in the torso's space: put the hand of this arm on the target, elbow down and out */
function ikArm(arm,fore,t){const s=arm.position,v=t.clone().sub(s),l1=.29,l2=.27,sx=Math.sign(s.x)||1;let d=v.length();if(d<.05)return;if(d>(l1+l2)*.995){v.multiplyScalar((l1+l2)*.995/d);d=(l1+l2)*.995}
  const vn=v.clone().multiplyScalar(1/d),ca=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),sa=Math.sqrt(1-ca*ca),pole=V3(sx*.7,-1,-.25),pp=pole.addScaledVector(vn,-pole.dot(vn)).normalize(),u=vn.clone().multiplyScalar(ca).addScaledVector(pp,sa),w=v.clone().addScaledVector(u,-l1).normalize();
  const ce=clamp(w.dot(u),-1,1),th=-Math.acos(ce);let Z=w.clone().addScaledVector(u,-ce);if(Z.lengthSq()<1e-6)Z=V3(0,0,1).addScaledVector(u,-u.z);Z.normalize();const Y=u.clone().negate(),X=Y.clone().cross(Z);
  arm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));fore.rotation.set(th,0,0)}
const HOLD={rifle:{2:[.13,.5,.07],3:[.15,.45,.05],1:[.14,.34,.1]},pistol:{2:[.04,.5,.5],3:[.07,.27,.36],1:[.1,.36,.26]}},BUTT={m4:[0,.0,.34],awp:[0,-.03,.41],pump:[0,-.045,.425]};
function holdGun(h,dt){const m=h._gunM||(h._gunM=h.gun),p=h.parts;if(!m)return;const tor=p.torso,fr=p.foreR;
  if(!h.alive||fr.userData.gone||p.armR.userData.gone){if(m.parent===tor){W.scene.attach(m);debris(m,V3(rnd(-1,1),rnd(.5,2),rnd(-1,1)),V3(rnd(-5,5),rnd(-5,5),rnd(-5,5)),40,.04,false);h.gun=null;h._gunM=null}return}
  const mode=m.visible?h._pz||0:0;
  if(!mode){if(m.parent===tor){fr.add(m);m.position.set(.02,-.33,.06);m.rotation.set(Math.PI/2,Math.PI,0,'XYZ')}return}
  if(m.parent!==tor){tor.add(m);m.rotation.set(0,Math.PI,0,'YXZ');m.position.set(.13,.45,.1);m.userData.pa=0}
  const u=m.userData,pist=!!(GUNS[h.gunId]&&GUNS[h.gunId].pistol),k=Math.min(1,dt*12),pt=clamp(h._pt||0,-.6,.6),a=mode===2?pt:mode===3?-.62:.55,H=HOLD[pist?'pistol':'rifle'][mode];u.pa=lerp(u.pa||0,a,k);m.rotation.set(u.pa,Math.PI,0,'YXZ');
  let tx,ty,tz;if(pist){tx=H[0];ty=H[1]+(mode===2?Math.sin(pt)*.4:0);tz=H[2]}else{/* keep the butt in the shoulder pocket whatever the muzzle is doing */const b=BUTT[h.gunId]||BUTT.m4,o=V3(b[0],b[1],b[2]).applyEuler(m.rotation);tx=H[0]-o.x;ty=H[1]-o.y;tz=H[2]-o.z}
  m.position.x=lerp(m.position.x,tx,k);m.position.y=lerp(m.position.y,ty,k);m.position.z=lerp(m.position.z,tz,k);m.updateMatrix();
  const R=u.right||[0,-.06,.05],Lf=u.left||[0,.03,-.24],rt=V3(R[0],R[1]-.012,R[2]-.01).applyMatrix4(m.matrix),lt=(pist?V3(R[0]+.03,R[1]-.03,R[2]-.012):V3(Lf[0],Lf[1]-(u.leftR||.03),Lf[2])).applyMatrix4(m.matrix);
  ikArm(p.armR,fr,rt);if(!p.armL.userData.gone&&!p.foreL.userData.gone)ikArm(p.armL,p.foreL,lt)}
{const HP=Human.prototype,_upd=HP.update,_hit=HP.hit,_sev=HP.sever;
 HP.update=function(dt){
   if(this.brawl>0&&this.alive){this.brawl-=dt;const pos=this.root.position,dx=P.pos.x-pos.x,dz=P.pos.z-pos.z,d=Math.hypot(dx,dz);
     if(P.car||G.dead||d>26||this.brawl<=0||this.parts.armR.userData.gone&&this.parts.armL.userData.gone){this.brawl=0;this.goal=null;if(d>26||this.hp<45)panic(this,'flee',12)}
     else{this.mode=null;this.act=null;this.goal={x:P.pos.x,z:P.pos.z,sp:4.4,run:d>3,r:1.3,face:Math.atan2(dx,dz)};this.pcd=(this.pcd||.5)-dt;
       if(d<1.75&&Math.abs(P.pos.y-pos.y)<1.4&&this.pcd<=0&&!(this.stun>0)){this.pcd=rnd(.75,1.2);this.punchT=.34;this.pSide=-(this.pSide||1);this.pHit=false}}}
   _upd.call(this,dt);if(!this.alive){if(this._gunM)holdGun(this,dt);return}
   if(this.brawl>0&&!(this.stun>0)){const p=this.parts,g=Math.sin(performance.now()/160+this.walk)*.06;let aR=-1.15+g,aL=-1.15-g,fR=-1.95,fL=-1.95;
     if(this.punchT>0){this.punchT-=dt;const t=1-this.punchT/.34,e=Math.sin(Math.min(1,t)*Math.PI);if(this.pSide>0){aR=-1.15-e*.5;fR=-1.95+e*1.75}else{aL=-1.15-e*.5;fL=-1.95+e*1.75}
       if(!this.pHit&&t>.42){this.pHit=true;const pos=this.root.position,d=Math.hypot(P.pos.x-pos.x,P.pos.z-pos.z);if(d<2&&!P.car&&!G.dead){hurtPlayer(rnd(6,11));A.punch(false);G.shake=Math.max(G.shake,.3);P.vx+=(P.pos.x-pos.x)/Math.max(d,.3)*2.2;P.vz+=(P.pos.z-pos.z)/Math.max(d,.3)*2.2}}}
     if(!p.armR.userData.gone){p.armR.rotation.set(aR,0,-.25);p.foreR.rotation.x=fR}if(!p.armL.userData.gone){p.armL.rotation.set(aL,0,.25);p.foreL.rotation.x=fL}}
   if(this.gun||this._gunM)holdGun(this,dt)};
 HP.hit=function(part,dmg,point,dir,o={}){const was=this.alive;_hit.call(this,part,dmg,point,dir,o);
   if(o.wep==='melee'&&was&&this.alive&&this.kind==='ped'&&!this.armedNow&&!this._npc){if(this.temper===undefined)this.temper=Math.random()<.34?'fight':'flee';
     if(this.temper==='fight'&&!this.brawl){this.brawl=rnd(14,24);this.mode=null;this.modeT=0;this.stun=Math.min(this.stun||0,.35);bark(this,pick(FIGHT_LINES))}
     else if(this.temper==='flee'){this.mode=null;panic(this,'flee',16);this.fleeFrom=null;if(Math.random()<.6)bark(this,pick(FLEE_LINES));else A.scream(this,.6)}}};
 const _panic=panic;panic=function(h,mode,sec){if(h.brawl>0)return;_panic(h,mode,sec)}}

/* =====================================================================================
   7. Craters that are really dug out. Ground materials drop their pixels inside a crater's
      circle, a bowl is fitted underneath, and the walkable height follows the bowl.
   ===================================================================================== */
const CRA={u:{value:[]},n:{value:0},list:[]};for(let i=0;i<8;i++)CRA.u.value.push(new T.Vector4());
function groundMat(m){if(!m||m.userData.gnd||m.isShaderMaterial||m.isMeshBasicMaterial)return;m.userData.gnd=true;const old=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){old&&old.call(this,sh,r);sh.uniforms.uCr=CRA.u;sh.uniforms.uCrN=CRA.n;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCrW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCrW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCrW;uniform vec4 uCr[8];uniform int uCrN;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int i=0;i<8;i++){if(i<uCrN){vec4 c=uCr[i];if(vCrW.y<c.y+.3&&vCrW.y>c.y-.25&&distance(vCrW.xz,c.xz)<c.w)discard;}}')};
  m.customProgramCacheKey=function(){return'gnd'+(key&&old?key.call(this):'')};m.needsUpdate=true}
function craterSync(){CRA.n.value=CRA.list.length;CRA.list.forEach((c,i)=>CRA.u.value[i].set(c.x,c.y,c.z,c.R*.985))}
function craterAt(x,z){for(const c of CRA.list){const d=Math.hypot(x-c.x,z-c.z);if(d<c.R)return{c,d}}return null}
{const _fl=World.prototype.floor;World.prototype.floor=function(x,z,w,d,mat,y,s){groundMat(mat);return _fl.call(this,x,z,w,d,mat,y,s)};
 const _g=World.prototype.ground;World.prototype.ground=function(x,z,feet,r){const y=_g.call(this,x,z,feet,r);if(CRA.list.length){const h=craterAt(x,z);if(h&&y<h.c.y+.3&&y>h.c.y-.25){const t=h.d/h.c.R;return h.c.y-h.c.D*(1-t*t)}}return y};
 const _ray=World.prototype.ray;World.prototype.ray=function(o,d,max){const r=_ray.call(this,o,d,max);if(r&&r.box.ground&&CRA.list.length&&d.y<-.02){const h=craterAt(o.x+d.x*r.t,o.z+d.z*r.t);if(h&&Math.abs(h.c.y)<.3){const t=h.d/h.c.R;r.t=Math.min(max,r.t+h.c.D*(1-t*t)/-d.y*.8)}}return r};
 const _lw=loadWorld;loadWorld=function(n,s){CRA.list.length=0;craterSync();for(const k of ['grass','sidewalk','asphalt','dirt','sand','concrete','yellow','white','wood','tile','carpet'])groundMat(M[k]);if(FX.scorch){groundMat(FX.scorch);groundMat(FX.hole);FX.bloodDecal.forEach(groundMat)}_lw(n,s)}}
crater=function(p,R){R=Math.max(1.1,R);let gy,merged=false;
  /* craters never overlap: a blast that would cut into an existing hole swallows it and digs one bigger hole instead */
  for(let it=0;it<8;it++){const c=CRA.list.find(c=>Math.hypot(p.x-c.x,p.z-c.z)<(R+c.R)*1.3);if(!c)break;const d=Math.hypot(p.x-c.x,p.z-c.z);merged=true;gy=c.y;p=V3((p.x*R+c.x*c.R)/(R+c.R),c.y,(p.z*R+c.z*c.R)/(R+c.R));R=Math.min(6.5,Math.max(R,c.R)*1.1+d*.3);W.scene.remove(c.m);c.m.geometry.dispose();for(const k of c.kids)W.scene.remove(k);CRA.list.splice(CRA.list.indexOf(c),1)}
  if(!merged){const save=CRA.list;CRA.list=[];gy=W.ground(p.x,p.z,p.y+.6,.3);CRA.list=save;if(p.y-gy>2.4||(W.lake&&gy<-.01))return}
  R=Math.max(1.1,R);const D=R*.58;if(!FX.crM)FX.crM=new T.MeshStandardMaterial({map:craterTex(),roughness:1,side:T.DoubleSide});
  const pts=[[.001,-1],[.14,-.985],[.28,-.93],[.42,-.83],[.56,-.69],[.7,-.51],[.82,-.33],[.92,-.15],[.985,-.02],[1.03,.07],[1.12,.11],[1.24,.07],[1.38,.02],[1.5,-.01]].map(q=>new T.Vector2(q[0]*R,q[1]<0?q[1]*D:q[1]*R)),g=new T.LatheGeometry(pts,30),uv=g.attributes.uv,ps=g.attributes.position;
  for(let i=0;i<ps.count;i++){const X=ps.getX(i),Z=ps.getZ(i),rr=Math.hypot(X,Z)/R,k=rr>1.02?1+Math.sin(Math.atan2(Z,X)*6+p.x)*.07+rnd(-.03,.03):1,yj=rr<.9?1+rnd(-.05,.05):1;ps.setXYZ(i,X*k,ps.getY(i)*yj,Z*k);uv.setXY(i,.5+X/(R*3),.5+Z/(R*3))}g.computeVertexNormals();
  const m=new T.Mesh(g,FX.crM);m.position.set(p.x,gy+.012,p.z);m.rotation.y=rnd(0,6);m.receiveShadow=true;W.scene.add(m);const c={x:p.x,y:gy,z:p.z,R,D,m,kids:[]};CRA.list.push(c);
  if(CRA.list.length>8){const o=CRA.list.shift();W.scene.remove(o.m);o.m.geometry.dispose();for(const k of o.kids)W.scene.remove(k)}craterSync();
  /* spoil thrown out round the rim, and a column of dirt going up */
  for(let i=0;i<12;i++){const a=rnd(0,6.3),d=R*rnd(1.05,2.1),s=rnd(.05,.17)*Math.min(1.7,R/1.6),k=new T.Mesh(FX.chunk,pick([M.rock,M.dirt,M.concrete]));k.position.set(p.x+Math.cos(a)*d,gy+s*.25,p.z+Math.sin(a)*d);k.scale.set(s,s*.6,s);k.rotation.set(rnd(0,3),rnd(0,6),rnd(0,3));k.castShadow=true;W.scene.add(k);c.kids.push(k)}
  for(let i=0;i<16;i++)particle(V3(p.x+rnd(-R,R)*.5,gy+.2,p.z+rnd(-R,R)*.5),V3(rnd(-2.5,2.5),rnd(4,11)*Math.min(1.5,R/1.8),rnd(-2.5,2.5)),{color:pick([0x4a3a29,0x33261a,0x5b4732]),s:rnd(.5,1.2),grow:1.6,life:rnd(.9,1.9),g:7,op:.85});
  for(let i=0;i<10;i++)chunkOf(pick([M.dirt,M.rock]),V3(p.x+rnd(-.5,.5),gy+.3,p.z+rnd(-.5,.5)),V3(rnd(-6,6),rnd(5,12),rnd(-6,6)),rnd(.12,.4));
  /* anybody standing there drops into it */for(const h of W.humans)if(h.rag&&Math.hypot(h.root.position.x-p.x,h.root.position.z-p.z)<R)h.baseY=undefined};

/* =====================================================================================
   8. Edges of the world. The city is an island in open sea with a sea wall and gulls;
      the forest ends at a cliff line; the house sits inside its fence with the road closed.
   ===================================================================================== */
function cliffRing(w,B){for(let s=0;s<4;s++)for(let t=-B-6;t<=B+6;t+=5.2){const off=B+4+srnd(0,2.5),x=s<2?t:(s===2?-off:off),z=s<2?(s?off:-off):t,sz=srnd(3.6,6.8),g=new T.IcosahedronGeometry(sz,1),p=g.attributes.position,o=srnd(0,9);
    for(let i=0;i<p.count;i++){const v=V3().fromBufferAttribute(p,i),k=1+.2*Math.sin(v.x*2.2/sz+o)*Math.cos(v.z*2.6/sz+v.y*3/sz);p.setXYZ(i,v.x*k,v.y*k*srnd(1.25,1.9),v.z*k)}g.computeVertexNormals();w.geo(g,M.rock,x,sz*.45,z,0,srnd(0,3),0)}
  for(const s of [-1,1]){w.collide(0,5,s*(B+3.5),2*B+16,10,4);w.collide(s*(B+3.5),5,0,4,10,2*B+16)}}
function fenceRun(w,x0,z0,x1,z1,h=1.9){const len=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>Math.abs(z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;w.box(cx,h/2+.06,cz,ax?len:.05,h,ax?.05:len,M.darkwood,{s:1.2});w.box(cx,h*.3,cz+(ax?.05:0),ax?len:.09,.09,ax?.09:len,M.wood,{col:false});w.box(cx,h*.8,cz,ax?len:.09,.09,ax?.09:len,M.wood,{col:false});
  for(let t=0;t<=len+.01;t+=2.4){const k=t/len;w.box(lerp(x0,x1,k),h/2+.14,lerp(z0,z1,k),.13,h+.28,.13,M.wood,{col:false})}}
function roadBlock(w,x,z,ry){for(const k of [-2.6,0,2.6]){const dx=Math.cos(ry)*k,dz=-Math.sin(ry)*k,sh=new T.Shape([[-.32,0],[.32,0],[.2,.24],[.1,.82],[-.1,.82],[-.2,.24]].map(q=>new T.Vector2(q[0],q[1]))),g=new T.ExtrudeGeometry(sh,{depth:2.3,bevelEnabled:false});g.translate(0,0,-1.15);w.geo(g,M.concrete,x+dx,0,z+dz,0,ry+Math.PI/2,0);w.collide(x+dx,.4,z+dz,Math.abs(Math.cos(ry))*2.3+.6,.82,Math.abs(Math.sin(ry))*2.3+.6)}
  const s=textPlane('ROAD CLOSED',2.6,.5,'#111','#f08a1c',false);s.position.set(x,1.25,z);s.rotation.y=ry;w.scene.add(s);const s2=s.clone();s2.rotation.y=ry+Math.PI;w.scene.add(s2);for(const k of [-1.1,1.1])w.box(x+Math.cos(ry)*k,.6,z-Math.sin(ry)*k,.06,1.2,.06,M.steel,{col:false})}
/* birds: two instanced wings each, circling on their own tracks, flapping and gliding */
function flock(w,n,cx,cz,R,lo,hi,col){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.2,0,0,.26,1.15,.03,.1, 0,0,.26,0,0,-.2,.5,.02,-.12],3));geo.computeVertexNormals();
  const mat=new T.MeshBasicMaterial({color:col,side:T.DoubleSide,fog:true}),L=new T.InstancedMesh(geo,mat,n),Rr=new T.InstancedMesh(geo,mat,n),B=[];L.frustumCulled=Rr.frustumCulled=false;w.scene.add(L,Rr);
  for(let i=0;i<n;i++)B.push({cx:cx+rnd(-R,R)*.6,cz:cz+rnd(-R,R)*.6,r:rnd(18,R*.6),h:rnd(lo,hi),sp:rnd(7,12)*(Math.random()<.5?1:-1),a:rnd(0,6.28),fl:rnd(5,8),ph:rnd(0,6),s:rnd(.75,1.25),bob:rnd(.5,2)});
  const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=V3(),sc=V3(),rz=new T.Matrix4(),mir=new T.Matrix4().makeScale(-1,1,1);let t=0;(w.flocks||(w.flocks=[])).push({B,col});
  w.anim.push(dt=>{t+=dt;if(Math.hypot(camera.position.x-cx,camera.position.z-cz)>R*3+400){L.visible=Rr.visible=false;return}L.visible=Rr.visible=true;
    for(let i=0;i<n;i++){const b=B[i];b.a+=b.sp/b.r*dt;const x=b.cx+Math.cos(b.a)*b.r,z=b.cz+Math.sin(b.a)*b.r*.8,y=b.h+Math.sin(t*.3+b.ph)*b.bob*3,dir=Math.sign(b.sp),glide=Math.sin(t*.23+b.ph)>.55,f=glide?.12:Math.sin(t*b.fl+b.ph)*.75;
      e.set(0,Math.atan2(-Math.sin(b.a)*dir,Math.cos(b.a)*.8*dir),-dir*.3,'YXZ');q.setFromEuler(e);p.set(x,y,z);sc.setScalar(b.s);b.x=x;b.y=y;b.z=z;if(b.dead)sc.setScalar(1e-4);rz.makeRotationZ(f);
      m.compose(p,q,sc).multiply(rz);L.setMatrixAt(i,m);m.compose(p,q,sc).multiply(mir).multiply(rz);Rr.setMatrixAt(i,m)}
    L.instanceMatrix.needsUpdate=Rr.instanceMatrix.needsUpdate=true})}
{const _c=MAPS.city;MAPS.city=function(w,story){_c(w,story);const E=w.R*56+28;
   /* the hills, the dirt plains and the hill sign go; the land now ends at the water on every side */
   for(const[k,e]of [...w.batch]){e.list=e.list.filter(g=>{g.computeBoundingBox();const c=g.boundingBox.getCenter(V3());return!(Math.max(Math.abs(c.x),Math.abs(c.z))>E+45&&c.x>-E-45)});if(!e.list.length)w.batch.delete(k)}
   for(const o of w.scene.children.slice()){if(o.isMesh&&o.position.y>40&&Math.abs(o.position.z+E+52)<2)w.scene.remove(o);if(o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width===700&&o.geometry.parameters.height===1600){o.position.y=-.5;o.scale.set(1,3,1)}}
   const sea=(x,z,wd,dp)=>{const m=new T.Mesh(new T.PlaneGeometry(wd,dp),waterMat({amp:1.7,deep:'#0d4a60',shal:'#1f7f95'}));m.rotation.x=-Math.PI/2;m.position.set(x,-.5,z);addWater(w,m)};
   {const x0=-E-36,x1=E+2400;sea((x0+x1)/2,-E-1200,x1-x0,2400);sea((x0+x1)/2,E+1200,x1-x0,2400);sea(E+1200,0,2400,2*E)}
   /* sea wall with a railing on three sides, a rock breakwater at the end of the beach */
   for(const s of [-1,1]){w.box(-18,.05,s*(E+.6),2*E+38,1.5,1.2,M.concrete,{s:3,col:false});w.box(-18,1.75,s*(E+.6),2*E+38,.07,.07,M.steel,{col:false,shadow:false});w.box(-18,1.3,s*(E+.6),2*E+38,.05,.05,M.steel,{col:false,shadow:false});for(let t=-E-36;t<=E;t+=3)w.box(t,1.3,s*(E+.6),.07,1,.07,M.steel,{col:false,shadow:false})}
   w.box(E+.6,.05,0,1.2,1.5,2*E+2.4,M.concrete,{s:3,col:false});w.box(E+.6,1.75,0,.07,.07,2*E+2,M.steel,{col:false,shadow:false});w.box(E+.6,1.3,0,.05,.05,2*E+2,M.steel,{col:false,shadow:false});for(let t=-E;t<=E;t+=3)w.box(E+.6,1.3,t,.07,1,.07,M.steel,{col:false,shadow:false});
   for(let t=-E-1;t<=E+1;t+=3.4){const sz=srnd(1.5,2.7),g=new T.IcosahedronGeometry(sz,1),p=g.attributes.position,o=srnd(0,9);for(let i=0;i<p.count;i++){const v=V3().fromBufferAttribute(p,i),k=1+.22*Math.sin(v.x*3/sz+o)*Math.cos(v.z*3/sz+v.y*4/sz);p.setXYZ(i,v.x*k,v.y*k*.7,v.z*k)}g.computeVertexNormals();w.geo(g,M.rock,-E-36.5+srnd(-1,1),sz*.1,t,0,srnd(0,3),0)}
   flock(w,story?34:20,0,0,E*1.2,26,75,0xe9ecef);flock(w,12,-E-60,0,E*.7,10,30,0xf4f6f7)};
 const _f=MAPS.forest;MAPS.forest=function(w,s){_f(w,s);cliffRing(w,w.bound);flock(w,16,0,0,w.bound,28,60,0x1b1d20)};
 const _h=MAPS.house;MAPS.house=function(w,s){_h(w,s);const b=35.4;fenceRun(w,-b,-b,b,-b);fenceRun(w,-b,-b,-b,27.6);fenceRun(w,b,-b,b,27.6);fenceRun(w,-b,36.6,b,36.6);roadBlock(w,-b,32,Math.PI/2);roadBlock(w,b,32,Math.PI/2);
   for(let t=-b+2;t<b;t+=3.1)for(const[x,z]of [[t,-b-1.4],[-b-1.4,Math.min(t,26)],[b+1.4,Math.min(t,26)],[t,38]])bush(w,x,z,srnd(2.2,3.2));flock(w,8,0,0,60,24,45,0x1b1d20)}}

/* =====================================================================================
   9. Helicopter crashes, radio off at the menu, no craters from car wrecks
   ===================================================================================== */
let NOCR=0;
{const _cr=crater;crater=function(p,R){if(NOCR>0)return;_cr(p,R)};
 /* a car that blows up because it was rammed or shot burns where it stands; only bombs and things falling out of the sky dig holes */
 const _cd=Car.prototype.damage;Car.prototype.damage=function(d){if(this.air)return _cd.call(this,d);NOCR++;try{return _cd.call(this,d)}finally{NOCR--}};
 const _hu=Heli.prototype.update;Heli.prototype.update=function(dt){const p=this.mesh.position,v0=Math.hypot(this.vx,this.vz),vy0=this.vy,y0=p.y,wasDead=this.dead,mine=P.car===this;
   _hu.call(this,dt);W.skip=this.box;const gy=W.ground(p.x,p.z,p.y+.3,1.2);W.skip=null;const v1=Math.hypot(this.vx,this.vz),landed=vy0<-.5&&this.vy>=0&&p.y<=gy+.03;
   if(!mine&&p.y>gy+.3)this.fallen=(this.fallen||0)+Math.max(0,y0-p.y);const wall=v0>8&&v1<v0*.6,hard=landed&&(vy0<-6.2||v0>11||this.fallen>7);if(mine||landed)this.fallen=0;
   if(!this.dead&&(wall||hard)){this.crashed=true;A.crash&&A.crash(1,0);_cd.call(this,99999);if(mine)hurtPlayer(999);
     for(let i=0;i<14;i++)debris&&chunkOf(pick([M.steel,M.black,this.paint||M.steel]),p.clone().add(V3(rnd(-1,1),rnd(.5,2),rnd(-1,1))),V3(rnd(-9,9),rnd(4,12),rnd(-9,9)),rnd(.12,.4));
     if(this.rotM)this.rotM.visible=false;this.mesh.rotation.z=rnd(-.5,.5);this.mesh.rotation.x=rnd(-.3,.3)}
   else if(wasDead&&!this.crashed&&landed&&vy0<-5){/* shot down: second blast when the wreck meets the ground */this.crashed=true;A.crash&&A.crash(1,0);explode(p.clone().add(V3(0,.6,0)),1.1);if(this.rotM)this.rotM.visible=false;this.mesh.rotation.z=rnd(-.6,.6)}
   if(this.dead){this.rotor=Math.max(0,this.rotor-dt*.6);if(p.y>y0-.001&&this.crashed){this.vx=this.vz=0}}};
 const _sm=showMenu;showMenu=function(){try{radioStop()}catch(e){}try{if(typeof MUSIC!=='undefined')MUSIC.stop()}catch(e){}try{stopSpeech()}catch(e){}_sm()}}

/* =====================================================================================
   10. Cell block: nobody saw it, nobody is wanted, and the inmates creep out the back
   ===================================================================================== */
function copSeesPlayer(){const J=W.jail;if(!J)return null;for(const h of J.cops){if(!h.alive)continue;const p=h.root.position,dx=P.pos.x-p.x,dz=P.pos.z-p.z,d=Math.hypot(dx,dz);if(d>(P.crouch>.5?10:17))continue;const yaw=h.root.rotation.y;if(d>2.5&&(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d<.15)continue;
    const e=V3(p.x,p.y+1.5,p.z),v=P.eye().sub(e),l=v.length();v.normalize();W.seeThru=true;const b=W.ray(e,v,l-.3);W.seeThru=false;if(!b)return h}return null}
freeCell=function(c){const J=W.jail;c.open=true;c.door.box.dead=true;const i=W.col.indexOf(c.door.box);if(i>=0)W.col.splice(i,1);A.door?A.door(.5):A.click(0,900,.3);W.anim.push(dt=>{c.door.g.rotation.y=lerp(c.door.g.rotation.y,1.75,Math.min(1,dt*3))});
  const live=c.inm.filter(h=>h.alive),n=live.length,seen=copSeesPlayer();
  for(const h of live){h.jailed=false;h.freed=true;h.act=h.act0=null;h.mode=null;h.sneak=!seen;h.goal=seen?{x:J.out[0],z:J.out[1],run:true,sp:5.3,r:1.6}:{x:J.out[0],z:J.out[1],run:false,sp:1.5,r:1.4}}
  if(!n){toast('The cell is empty');return}
  if(G.mode==='story')earn(200*n,'Slipped to you on the way out');
  if(seen){bark(live[0],pick(['Go, go, go!','Run for it!','About time!']));toast(n+' prisoner'+(n>1?'s':'')+' freed · an officer saw you');for(const o of J.cops)if(o.alive){o.prov=70;alertH(o,P.pos,o!==seen)}bark(seen,pick(['Hey! Step away from that cell!','Jailbreak! Jailbreak!']));if(G.mode==='story')addHeat(1.5);J.hot=30}
  else{toast(n+' prisoner'+(n>1?'s':'')+' freed · nobody saw a thing');const sub=$('sub');if(sub&&!G.talking){sub.innerHTML='<b>Inmate:</b> <i>(whispering)</i> '+pick(['I owe you one. Out the back, quiet.','Shh. Back door. Thank you.','Not a sound. I was never here.']);setTimeout(()=>{if(!G.talking)sub.innerHTML=''},3200)}}};
{const _hu=Human.prototype.update;Human.prototype.update=function(dt){_hu.call(this,dt);if(!this.sneak)return;const r=this.root;
   if(!this.alive||!this.goal||this.mode==='flee'){this.sneak=false;r.scale.y=1;return}
   /* if a cop spots the creeping inmate the game is up */
   r.scale.y=lerp(r.scale.y,.8,Math.min(1,dt*5));const t=this.parts.torso;if(t&&!t.userData.gone)t.rotation.x=.42;const hd=this.parts.head;if(hd)hd.rotation.x=-.3;
   this.snT=(this.snT||0)-dt;if(this.snT<0){this.snT=.4;const J=W.jail;if(J)for(const o of J.cops){if(!o.alive)continue;const p=o.root.position,dx=r.position.x-p.x,dz=r.position.z-p.z,d=Math.hypot(dx,dz);if(d>9)continue;const yaw=o.root.rotation.y;if(d>2&&(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d<.3)continue;
       const e=V3(p.x,p.y+1.5,p.z),v=V3(r.position.x,r.position.y+1.1,r.position.z).sub(e),l=v.length();v.normalize();W.seeThru=true;const b=W.ray(e,v,l-.4);W.seeThru=false;if(b)continue;
       this.sneak=false;r.scale.y=1;this.goal.run=true;this.goal.sp=5.3;bark(o,pick(['Prisoner loose!','Stop right there!']));for(const q of J.cops)if(q.alive)q.prov=40;J.hot=20;break}}}}

/* =====================================================================================
   11. Basketball: pick the ball up with E, hold E to charge, let go in the green
   ===================================================================================== */
const BB={ball:null,held:false,charge:0,dir:1,ready:false,vel:null,hoops:[],score:0,idle:0,home:null,last:0,spin:0};
{const st=document.createElement('style');st.textContent='#bbm{position:absolute;left:calc(50% + 9vmin);top:50%;width:2.2vmin;height:26vmin;margin-top:-13vmin;border:2px solid rgba(255,255,255,.85);border-radius:1.1vmin;background:rgba(10,12,16,.72);overflow:hidden;z-index:6;display:none;box-shadow:0 2px 10px #000}#bbm .g{position:absolute;left:0;right:0;top:4%;height:11%;background:#35d267;box-shadow:0 0 8px #35d267}#bbm .f{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(#ffd166,#ff8a3c);opacity:.92}#bbm .l{position:absolute;left:-.4vmin;right:-.4vmin;height:3px;background:#fff;bottom:0}#bbs{position:absolute;left:50%;top:22%;transform:translateX(-50%);font:800 5vmin "Barlow Condensed","Oswald",system-ui,sans-serif;letter-spacing:.06em;text-shadow:0 3px 12px #000;z-index:6;opacity:0;transition:opacity .25s;pointer-events:none}';document.head.appendChild(st);
 const m=document.createElement('div');m.id='bbm';m.innerHTML='<div class="g"></div><div class="f"></div><div class="l"></div>';$('game').appendChild(m);const s=document.createElement('div');s.id='bbs';$('game').appendChild(s)}
const BBG=[.85,.96];/* the green window on the meter */
function bbMsg(t,col){const e=$('bbs');e.textContent=t;e.style.color=col||'#fff';e.style.opacity=1;clearTimeout(BB.msgT);BB.msgT=setTimeout(()=>{e.style.opacity=0},1500)}
function bbTex(){const c=canvas(256),x=c.getContext('2d');x.fillStyle='#d2691e';x.fillRect(0,0,256,256);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${Math.random()<.5?90:255},${Math.random()<.5?40:150},20,.09)`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}
  x.strokeStyle='#1a1410';x.lineWidth=5;x.beginPath();x.moveTo(0,128);x.lineTo(256,128);x.stroke();for(const u of [0,128,256]){x.beginPath();x.moveTo(u,0);x.lineTo(u,256);x.stroke()}for(const u of [64,192]){x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u-34,90,u-34,166,u,256);x.stroke();x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+34,90,u+34,166,u,256);x.stroke()}return texOf(c)}
function bbThump(v,p){if(v<.04)return;try{const d=p.distanceTo(P.pos),g=clamp(v,0,1)*.5/(1+d*d/60);if(g<.004)return;A.tone({f:92,f2:58,dur:.09,gain:g,type:'sine',wet:false});A.tone({f:340,dur:.03,gain:g*.35,type:'triangle',wet:false})}catch(e){}}
function bbSpawn(w,x,z){BB.held=false;BB.charge=0;BB.hoops=[];BB.score=0;
  const b=new T.Mesh(new T.SphereGeometry(.122,20,14),new T.MeshStandardMaterial({map:bbTex(),roughness:.85}));b.castShadow=true;b.position.set(x-11,.36,z+10);w.scene.add(b);BB.ball=b;BB.vel=V3();BB.home=V3(x-11,.36,z+10);BB.idle=0;
  const netM=new T.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.75});
  for(const sd of [-1,1]){const hx=x-11+sd*6.0,hz=z+10;BB.hoops.push({x:hx,y:2.7,z:hz,sd,bx:x-11+sd*6.25});const n=new T.Mesh(new T.CylinderGeometry(.23,.13,.42,12,3,true),netM);n.position.set(hx,2.49,hz);w.scene.add(n);BB.hoops[BB.hoops.length-1].net=n}
  /* painted lines so it reads as a court */const ln=flat('#f2f2f2',.7);w.floor(x-11,z+10,.12,8,ln,.236,1);for(const sd of [-1,1]){w.floor(x-11+sd*4.6,z+10,.1,3.6,ln,.236,1);for(const k of [-1,1])w.floor(x-11+sd*5.8,z+10+k*1.8,2.4,.1,ln,.236,1)}}
{const _pk=SPECIAL.park;SPECIAL.park=function(w,x,z,S){_pk(w,x,z,S);bbSpawn(w,x,z)};
 const _lw=loadWorld;loadWorld=function(n,s){BB.ball=null;BB.held=false;BB.hoops=[];$('bbm').style.display='none';return _lw(n,s)};
 const near=()=>BB.ball&&!BB.held&&!P.car&&W&&BB.ball.parent&&BB.ball.position.distanceTo(P.eye())<2.6;
 const _ia=interactAny;interactAny=function(){if(G.panel)return;if(BB.held)return;if(near()){BB.held=true;BB.ready=false;BB.charge=0;BB.dir=1;BB.vel.set(0,0,0);if(P.cur)equip(null);bbThump(.3,P.pos);toast('Hold E to charge the shot · let go in the green');return}_ia()};
 const _pt=promptText;promptText=function(){if(!G.panel){if(BB.held)return BB.charge>0?'':'Hold E · charge the shot, release in the green · tap E to drop';if(near())return'E · Pick up basketball'}return _pt()};
 function aimDir(){const cp=Math.cos(P.pitch);return V3(-Math.sin(P.yaw)*cp,Math.sin(P.pitch),-Math.cos(P.yaw)*cp)}
 function release(){const b=BB.ball,c=BB.charge,d=aimDir();BB.held=false;$('bbm').style.display='none';BB.charge=0;BB.idle=0;BB.shot=null;
   if(c<.1){/* a tap just drops it */BB.vel.set(d.x*1.2,.6,d.z*1.2);return}
   const s=b.position;let best=null,bd=1e9;for(const h of BB.hoops){const dx=h.x-s.x,dz=h.z-s.z,dd=Math.hypot(dx,dz);if(dd<1||dd>20)continue;if((dx*d.x+dz*d.z)/dd<.55)continue;if(dd<bd){bd=dd;best=h}}
   const green=c>=BBG[0]&&c<=BBG[1],mid=(BBG[0]+BBG[1])/2,off=c-mid;
   if(!best){const p=5+c*9;BB.vel.set(d.x*p,d.y*p+3.5,d.z*p);bbThump(.25,s);return}
   /* a clean arc through the middle of the rim; anything outside the green drifts short, long or wide */
   const t=clamp(.82+bd*.062,.85,1.9),tg=V3(best.x,best.y+.02,best.z);let v=V3((tg.x-s.x)/t,(tg.y-s.y)/t+4.9*t,(tg.z-s.z)/t);
   if(!green){const e=Math.abs(off)-(BBG[1]-BBG[0])/2,k=1+Math.sign(off)*clamp(.035+e*.5,0,.4),side=rnd(-1,1)*clamp(.12+e*1.6,0,1.1);v.x*=k;v.z*=k;v.y*=1+(k-1)*.35;const px=-(tg.z-s.z)/bd,pz=(tg.x-s.x)/bd;v.x+=px*side;v.z+=pz*side}
   BB.vel.copy(v);BB.shot={h:best,green,d:bd};BB.spin=-9;bbThump(.2,s);bbMsg(green?'PERFECT RELEASE':off<0?'EARLY':'LATE',green?'#35d267':'#ffb04a')}
 function score(h){const sh=BB.shot;BB.score++;BB.shot=null;BB.vel.x*=.18;BB.vel.z*=.18;BB.vel.y=Math.min(BB.vel.y,-2.2)*.7;h.netT=.5;const far=sh&&sh.d>7.2;bbMsg((sh&&sh.green?'SWISH! ':'BUCKET! ')+(far?'+3':'+2'),'#35d267');toast('Basket! Made shots: '+BB.score);
   try{A.tone({f:1800,f2:500,dur:.16,gain:.05,type:'triangle',wet:false});if(SND&&SND.has('switch'))SND.play('switch',{vol:.5,rate:1.4})}catch(e){}}
 function physics(dt){const b=BB.ball,p=b.position,v=BB.vel,r=.122,py=p.y;v.y-=9.8*dt;const nx=p.x+v.x*dt,nz=p.z+v.z*dt;let ny=p.y+v.y*dt;
   /* backboards and rims */
   for(const h of BB.hoops){const bx=h.bx;if(Math.abs(nz-h.z)<.85&&ny>2.4&&ny<3.6&&((p.x-bx)*h.sd<-r*.2)&&((nx-bx)*h.sd>-r)){v.x*=-.55;v.z*=.8;bbThump(Math.abs(v.x)*.12,p);BB.shot&&(BB.shot.green=false);p.z=nz;p.y=ny;return}
     const dx=nx-h.x,dz=nz-h.z,dd=Math.hypot(dx,dz);
     if(py>=h.y&&ny<h.y&&v.y<0){if(dd<.23-r*.42){score(h)}else if(dd<.23+r){const k=dd||1,ox=dx/k,oz=dz/k,inw=dd<.23;v.y=Math.abs(v.y)*.42;const sp=1.2+Math.random()*1.3;v.x=v.x*.35+ox*sp*(inw?-.5:1);v.z=v.z*.35+oz*sp*(inw?-.5:1);ny=h.y+.02;bbThump(.3,p);try{A.tone({f:520,f2:300,dur:.12,gain:.06,type:'square',wet:true})}catch(e){}}}
     if(h.netT>0){h.netT-=dt;h.net.scale.set(1+Math.sin(h.netT*30)*.12,1+Math.sin(h.netT*24)*.1,1+Math.cos(h.netT*30)*.12)}else h.net.scale.set(1,1,1)}
   /* world */
   let hit=false;try{hit=W.blocked(nx,nz,ny-r,r*2,r)}catch(e){}
   if(hit){let hx=false,hz=false;try{hx=W.blocked(nx,p.z,ny-r,r*2,r);hz=W.blocked(p.x,nz,ny-r,r*2,r)}catch(e){}if(hx||!hz)v.x*=-.55;if(hz||!hx)v.z*=-.55;bbThump(Math.hypot(v.x,v.z)*.08,p)}else{p.x=nx;p.z=nz}
   let gy=0;try{gy=W.ground(p.x,p.z,Math.max(py,ny)+.25,r)}catch(e){}
   if(ny-r<gy){ny=gy+r;if(v.y<-1.1){bbThump(-v.y*.1,p);v.y=-v.y*.74;v.x*=.86;v.z*=.86}else{v.y=0;const f=Math.max(0,1-dt*1.6);v.x*=f;v.z*=f}if(BB.shot&&v.y<=0)BB.shot=null}
   p.y=ny;const sp=Math.hypot(v.x,v.z);if(sp>.02){b.rotation.x+=v.z/r*dt*.6;b.rotation.z-=v.x/r*dt*.6}
   /* kicked along if you walk into it */
   if(!P.car){const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz);if(d<.42&&p.y-P.pos.y<1&&performance.now()-BB.last>500){const k=d||1;v.x+=dx/k*2.2;v.z+=dz/k*2.2;v.y=Math.max(v.y,1.2)}}
   for(const c of W.cars){if(c.dead&&!c.speed)continue;const q=c.mesh.position;if(Math.abs(p.x-q.x)<2.4&&Math.abs(p.z-q.z)<2.4&&p.y-q.y<1.6&&Math.abs(c.speed||0)>2){const f=c.fwd?c.fwd():V3(0,0,-1);v.x=f.x*c.speed*1.2+rnd(-2,2);v.z=f.z*c.speed*1.2+rnd(-2,2);v.y=4+Math.abs(c.speed)*.25}}
   /* lost balls come back to the court */
   const far=Math.hypot(p.x-BB.home.x,p.z-BB.home.z)>70||p.y<-3;if(far||(sp<.05&&Math.abs(v.y)<.05)){BB.idle+=dt;if(far&&BB.idle>4){p.copy(BB.home);v.set(0,0,0);BB.idle=0}}else BB.idle=0}
 const _tick=tick;tick=function(dt){_tick(dt);const b=BB.ball;if(!b||!W||!b.parent||G.mode==='menu')return;if(G.paused)return;const m=$('bbm');
   if(BB.held){if(P.car||G.dead||P.cur){BB.held=false;m.style.display='none';BB.vel.set(0,0,0);return}
     const d=aimDir(),e=P.eye(),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw),down=G.keys[(S.binds&&S.binds.use)||'KeyE']||G.keys.KeyE,lift=BB.charge*.22;
     b.position.set(e.x+d.x*.5+rx*.17,e.y+d.y*.5-.3+lift,e.z+d.z*.5+rz*.17);b.rotation.x+=dt*(down?3:.6);
     if(!down)BB.ready||(BB.ready=true);
     if(down&&BB.ready&&!G.panel){BB.charging=true;BB.charge+=BB.dir*dt/.95;if(BB.charge>=1){BB.charge=1;BB.dir=-1}else if(BB.charge<=0){BB.charge=0;BB.dir=1}m.style.display='block';m.children[1].style.height=BB.charge*100+'%';m.children[2].style.bottom=BB.charge*100+'%';m.style.borderColor=BB.charge>=BBG[0]&&BB.charge<=BBG[1]?'#35d267':'rgba(255,255,255,.85)'}
     else if(BB.charging){BB.charging=false;BB.last=performance.now();release()}
     return}
   m.style.display='none';const n=Math.min(4,Math.ceil(dt/.012));for(let i=0;i<n;i++)physics(dt/n)}}

/* =====================================================================================
   12. Voices: the best ones the browser has, coming from whoever is talking, fading with distance
   ===================================================================================== */
{const QUAL=v=>(/natural|neural/i.test(v.name)?6:0)+(/online/i.test(v.name)?3:0)+(/google/i.test(v.name)?2:0)+(/en-US|en_US/i.test(v.lang)?1:0)-(/desktop/i.test(v.name)?1:0);
 const FEMX=/female|zira|samantha|susan|hazel|karen|moira|tessa|victoria|fiona|allison|ava|serena|aria|jenny|michelle|sonia|libby|natasha|clara|emma|ana|sara|nancy|amber|ashley|cora|elizabeth|jane|monica|maisie|molly|neerja|leah|luna|yan|mia|olivia|abbi|hollie|bella|annette|carly|freya|joanna|kimberly|salli|ivy|kendra/i;
 const pools=()=>{const all=voiceList.slice().sort((a,b)=>QUAL(b)-QUAL(a)),top=all.length?QUAL(all[0]):0,good=all.filter(v=>QUAL(v)>=Math.min(top,6)-2);const src=good.length>=2?good:all;return{f:src.filter(v=>FEMX.test(v.name)),m:src.filter(v=>!FEMX.test(v.name)),all:src}};
 voiceFor=function(g,i){const P_=pools(),pool=P_[g==='f'?'f':'m'],any=pool.length?pool:P_.all;return any.length?any[((i%any.length)+any.length)%any.length]:null};
 const fade=d=>d<=5?1:d>=26?0:Math.pow(1-(d-5)/21,1.6);
 const CAST={};let castRun=-1;
 /* who is speaking: remembered per run, otherwise the nearest person who could plausibly be this character */
 function speakerOf(who){if(/phone|radio/i.test(who)||/^(mack|you|me)\b/i.test(who))return null;/* Mack is the player: his lines come from behind the camera, never from a bystander */if(castRun!==G.run){castRun=G.run;for(const k in CAST)delete CAST[k]}let h=CAST[who];if(h&&h.alive&&W.humans.includes(h))return h;
   const used=new Set(Object.values(CAST));let best=null,bd=45;for(const o of W.humans){if(!o.alive||used.has(o)||o.kind==='dummy'||o.kind==='hostage'||o.jailed)continue;if(o.name&&o.name!==who)continue;let d=o.root.position.distanceTo(P.pos);if(o.name===who)d-=100;else if(o.kind==='ped'&&!o._npc)d+=14;if(d<bd){bd=d;best=o}}
   if(best)CAST[who]=best;return best}
 speak=function(who,text,done){if(!S.voice||!window.speechSynthesis||!S.voiceVol)return false;try{speechSynthesis.cancel();const h=speakerOf(who),d=h?h.root.position.distanceTo(P.pos):0,k=h?fade(d):1,tok=++speakTok;
     if(h){h.talkT=2+text.length*.07;h._who=who}
     if(k<.04){/* too far to make out a word */const sub=$('sub');if(sub)sub.innerHTML='<i style="opacity:.6">'+who.replace(/[<>&]/g,'')+' is saying something, but you are too far away to hear it.</i>';return true}
     const v=VOICES[who]||['m',.9,1],u=new SpeechSynthesisUtterance(text.replace(/\$/g,''));u.pitch=v[1];u.rate=v[2];u.volume=clamp(S.voiceVol*k,0,1);const vc=voiceFor(v[0],Math.max(0,Object.keys(VOICES).indexOf(who)));if(vc){u.voice=vc;u.lang=vc.lang}
     u.onend=()=>{if(tok===speakTok&&done)done()};u.onerror=()=>{if(tok===speakTok&&done)done()};speechSynthesis.speak(u);return true}catch(e){return false}};
 let bT=0;bark=function(h,text){if(!h||!h.root||!S.voice||!window.speechSynthesis||!S.voiceVol||G.talking)return;const now=performance.now(),d=h.root.position.distanceTo(P.pos),k=fade(d*1.15);if(k<.05||now-bT<1800)return;bT=now;
   try{if(h.vcI===undefined){h.vcI=(Math.random()*997)|0;h.vcG=h.fem?'f':Math.random()<.5&&!h.armed?'f':'m';h.vcP=h.vcG==='f'?rnd(1,1.35):rnd(.7,1.05)}
     if(speechSynthesis.speaking&&speechSynthesis.pending)return;const u=new SpeechSynthesisUtterance(text),vc=voiceFor(h.vcG,h.vcI);u.pitch=h.vcP;u.rate=1.12;u.volume=clamp(S.voiceVol*k,0,1);if(vc){u.voice=vc;u.lang=vc.lang}h.talkT=1.5+text.length*.06;speechSynthesis.speak(u)}catch(e){}};
 /* a talking head nods along so you can tell who it is */
 const _hu=Human.prototype.update;Human.prototype.update=function(dt){_hu.call(this,dt);if(this.talkT>0&&this.alive){this.talkT-=dt;const hd=this.parts.head;if(hd&&!hd.userData.gone)hd.rotation.x+=Math.sin(performance.now()*.017)*.05}}}

/* =====================================================================================
   13. One leaderboard for everybody, times to the millisecond, restart from the pause menu
   ===================================================================================== */
{const LBDEF='https://textdb.dev/api/data/ps-lb-67543044b0ed4d089365b786dbec4d2b';let own=store.get('lbUrl','');
 Object.defineProperty(LB,'url',{get:()=>own||LBDEF,set:v=>{own=String(v||'').trim();if(own===LBDEF)own=''},configurable:true});
 const whole=()=>/textdb\.dev\/api\/data\//.test(LB.url),clean=a=>(Array.isArray(a)?a:[]).filter(e=>e&&typeof e.t==='number'&&isFinite(e.t)&&e.t>=5&&e.t<36000&&typeof e.name==='string').map(e=>({name:e.name.replace(/[<>&"']/g,'').slice(0,16)||'?',t:Math.round(e.t*1000)/1000,d:+e.d||0}));
 /* one spot per player: only a name's best time counts */const best=a=>{const m=new Map();for(const e of a){const k=String(e.name).toLowerCase(),o=m.get(k);if(!o||e.t<o.t)m.set(k,e)}return[...m.values()].sort((x,y)=>x.t-y.t)};LB.best=best;
 const getAll=()=>fetch(LB.url,{cache:'no-store'}).then(r=>r.text()).then(t=>{let o={};try{o=JSON.parse(t||'{}')||{}}catch(e){}const out={};for(const m of Object.keys(RESCUE).concat(['surf','bhop']))out[m]=clean(o[m]).sort((a,b)=>a.t-b.t).slice(0,200);return out});
 const mineOnce=(a,name)=>{const k=name.toLowerCase(),me=a.filter(e=>e.name.toLowerCase()===k).sort((x,y)=>x.t-y.t)[0];return a.filter(e=>e.name.toLowerCase()!==k).concat(me?[me]:[]).sort((x,y)=>x.t-y.t).slice(0,100)};
 {const L=LB.local||{};let ch=false;for(const m in L){const me=L[m].filter(e=>e.me).sort((a,b)=>a.t-b.t)[0],r=L[m].filter(e=>!e.me).concat(me?[me]:[]).sort((a,b)=>a.t-b.t);if(r.length!==L[m].length){L[m]=r;ch=true}}if(ch)store.set('lbLocal',L)}
 /* once per browser: collapse this player's old rows on the shared board down to their best */
 LB.tidy=function(){if(!whole()||!this.name||store.get('lbTidy',0))return;getAll().then(o=>{let ch=false;for(const m in o){const r=mineOnce(o[m],this.name);if(r.length!==o[m].length){o[m]=r;ch=true}}Object.assign(this.remote,o);store.set('lbTidy',1);if(ch)return fetch(this.url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(o)})}).catch(()=>{})};setTimeout(()=>LB.tidy(),4000);
 /* a changed name takes its runs with it: the old name's rows leave the shared board, the best of them comes back under the new name */
 LB.rename=function(old){const k=old.toLowerCase(),nw=this.name;for(const m in this.local)for(const r of this.local[m])if(r.me)r.name=nw;store.set('lbLocal',this.local);if(!whole())return Promise.resolve();this._p=null;return getAll().then(o=>{let ch=false;for(const m in o){const mine=o[m].filter(r=>r.name.toLowerCase()===k);if(!mine.length)continue;ch=true;const b=mine.sort((x,y)=>x.t-y.t)[0];o[m]=mineOnce(o[m].filter(r=>r.name.toLowerCase()!==k).concat([{name:nw,t:b.t,d:b.d}]),nw)}Object.assign(this.remote,o);if(ch)return fetch(this.url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(o)})}).catch(()=>{})};
 const _pull=LB.pull,_rows=LB.rows;LB.status='';
 LB.pull=function(map){if(!whole())return _pull.call(this,map);if(this._p&&performance.now()-this._pt<1500)return this._p;this._pt=performance.now();return this._p=getAll().then(o=>{Object.assign(this.remote,o);this.status='online'}).catch(()=>{this.status='offline'})};
 LB.submit=function(map,t){if(!this.name){this.name='Player'+(100+Math.random()*900|0);store.set('lbName',this.name)}const name=this.name,e={name,t:Math.round(t*1000)/1000,d:Date.now(),me:true};{const L=this.local[map]||(this.local[map]=[]);L.push(e);const me=L.filter(x=>x.me).sort((a,b)=>a.t-b.t)[0];this.local[map]=L.filter(x=>!x.me).concat([me]).sort((a,b)=>a.t-b.t).slice(0,20);store.set('lbLocal',this.local)}
   if(!whole()){fetch(this.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({map,name,t:e.t})}).then(()=>this.pull(map)).catch(()=>{});return}
   /* read the newest board, add this run, write it back */
   return getAll().then(o=>{const a=o[map]||(o[map]=[]);a.push({name,t:e.t,d:e.d});for(const m in o)o[m]=mineOnce(o[m],name);Object.assign(this.remote,o);return fetch(this.url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(o)})}).then(()=>{this.status='online';const pos=best(this.remote[map]||[]).findIndex(r=>r.name===name&&r.t===e.t);if(pos>=0&&pos<10)toast('World leaderboard: #'+(pos+1)+' on '+(RESCUE[map]?RESCUE[map].name:map))}).catch(()=>{this.status='offline'})};
 LB.rows=function(map){const mine=new Set((this.local[map]||[]).filter(e=>e.me).map(e=>e.name+'|'+e.t));return best(_rows.call(this,map).map(r=>Object.assign({},r,{me:r.me||mine.has(r.name+'|'+r.t)})))};
 /* pause menu: restart the scenario */
 const rb=document.createElement('button');rb.className='big';rb.id='bRestart';rb.textContent='Restart';rb.hidden=true;const q=$('bQuit');q.parentNode.insertBefore(rb,q);
 rb.onclick=()=>{const map=G.mapName;closePanels();G.paused=false;startRescue(map);lock()};
 const _pa=pause;pause=function(){_pa();rb.hidden=!(G.mode==='rescue'&&RESCUE[G.mapName])}}

/* =====================================================================================
   14. Gunsmith: more sights, grips, muzzle devices, magazines, stocks, ammunition and finishes
   ===================================================================================== */
Object.assign(ATT.sight,{reflex:'Mini reflex (open)',ghost:'Ghost ring sights'});
Object.assign(ATT.grip,{stubby:'Stubby foregrip',light:'Weapon light'});
Object.assign(ATT.muzzle,{longsuppressor:'Full-size suppressor'});
Object.assign(ATT.mag,{dual:'Coupled magazines',saddle:'Side saddle (6 shells)'});
ATT.stock={standard:'Factory stock',fixed:'A2 fixed stock',pdw:'PDW sliding stock',pistolgrip:'Pistol grip only',wood:'Walnut furniture'};
ATT.ammo={fmj:'Full metal jacket',hp:'Hollow point',match:'Match grade',subsonic:'Subsonic',buck:'00 buckshot',slug:'Rifled slug',bird:'Birdshot',flechette:'Flechette'};
const FINS={black:'Factory',tan:'Desert tan',olive:'Olive',arctic:'Arctic white',crimson:'Crimson',navy:'Navy blue',pink:'Hot pink',urban:'Urban grey',woodland:'Woodland camo',chrome:'Chrome mirror',gold:'Gold camo'};
Object.assign(GUNS.glock.slots,{sight:['iron','reflex','reddot'],grip:['none','laser','light'],muzzle:['none','suppressor','longsuppressor','compensator','brake'],mag:['standard','extended','drum'],ammo:['fmj','hp','match','subsonic']});
Object.assign(GUNS.m4.slots,{sight:['iron','reflex','reddot','holo','acog','scope'],grip:['none','vertical','stubby','angled','laser','light','bipod'],muzzle:['flashhider','suppressor','longsuppressor','compensator','brake'],mag:['standard','extended','dual','drum'],stock:['standard','fixed','pdw'],ammo:['fmj','hp','match','subsonic']});
Object.assign(GUNS.pump.slots,{sight:['iron','ghost','reflex','reddot','holo'],grip:['none','laser','light','stubby'],muzzle:['none','suppressor','choke','compensator','brake'],mag:['standard','extended','saddle'],stock:['standard','wood','pistolgrip'],ammo:['buck','slug','bird','flechette']});
Object.assign(GUNS.awp.slots,{sight:['scope','longscope','acog','holo','reddot','iron'],grip:['none','bipod','laser','light'],muzzle:['brake','suppressor','longsuppressor','compensator'],mag:['standard','extended'],ammo:['fmj','hp','match','subsonic']});
FREE.stock=['standard'];FREE.ammo=['fmj','buck'];
Object.assign(PRICE,{reflex:250,ghost:150,scope:900,stubby:200,light:200,longsuppressor:1100,brake:300,dual:350,saddle:250,fixed:300,pdw:450,pistolgrip:200,wood:250,hp:300,match:500,subsonic:300,slug:400,bird:100,flechette:500,arctic:200,crimson:200,navy:200,pink:200,urban:300});
{const _gs=gunStats;gunStats=function(id,c){const mg=c.mag==='dual'||c.mag==='saddle'?'standard':c.mag,s=_gs(id,Object.assign({},c,{mag:mg}));
   if(c.sight==='reflex')s.zoom=1.3;if(c.sight==='ghost')s.zoom=1.28;if(!s.zoom)s.zoom=1.25;if(c.sight==='scope'&&id==='m4')s.zoom=6;
   if(c.grip==='stubby')s.recoil*=.8;if(c.grip==='light')s.light=true;
   if(c.muzzle==='longsuppressor'){s.quiet=true;s.recoil*=.8;s.dmg*=.9;s.spread*=.9}
   if(c.mag==='dual')s.reload*=.68;if(c.mag==='saddle'){s.reload*=.72;s.reserve+=12}
   if(c.stock==='fixed'){s.recoil*=.82;s.spread*=.9}if(c.stock==='pdw'){s.recoil*=1.18;s.hip*=.75}if(c.stock==='pistolgrip'){s.recoil*=1.35;s.hip*=.7;s.spread*=1.1}
   const a=c.ammo;if(a==='hp'){s.dmg*=1.25;s.range*=.7}if(a==='match'){s.spread*=.55;s.dmg*=1.05}if(a==='subsonic'){s.dmg*=.85;s.recoil*=.75;s.range*=.7;s.flashScale=(s.flashScale||1)*.6}
   if(a==='slug'){s.pellets=1;s.dmg=135;s.spread*=.16;s.range=150;s.recoil*=1.15}if(a==='bird'){s.pellets=24;s.dmg=6.5;s.spread*=1.5;s.range=40;s.recoil*=.8}if(a==='flechette'){s.pellets=14;s.dmg=11;s.spread*=.7;s.range=110}
   return s};
 /* solid-colour and camo finishes recolour the furniture and leave the steel alone */
 const _af=applyFinish,FM={};applyFinish=function(g,f){const col={arctic:['#e9ecef',.55,.1],crimson:['#8e1420',.45,.25],navy:['#1b2f55',.45,.25],pink:['#e2408c',.45,.2],urban:['#7b8087',.6,.15]}[f];if(!col)return _af(g,f);
   let m=FM[f];if(!m){m=FM[f]=flat(col[0],col[1],col[2]);if(f==='urban'){const cv=canvas(128),x=cv.getContext('2d');x.fillStyle='#7b8087';x.fillRect(0,0,128,128);for(let i=0;i<46;i++){x.fillStyle=pick(['#4d5258','#a3a8ae','#2f3338','#8d9298']);x.beginPath();x.ellipse(Math.random()*128,Math.random()*128,rnd(6,20),rnd(4,12),rnd(0,3),0,6.3);x.fill()}const t=texOf(cv);t.wrapS=t.wrapT=T.RepeatWrapping;m.map=t;m.color.set(0xffffff)}}
   const sw=[GM.poly,GM.fde,GM.green,GM.rtf,GM.slide,GM.alu];g.traverse(o=>{if(o.isMesh&&sw.includes(o.material))o.material=m})};
 openBench=function(){if(!P.cur){toast('Pick up a gun first');return}const e=$('bench'),id=P.cur,w=P.inv[id],def=GUNS[id];e.innerHTML=`<div class="head"><h2>${def.name}</h2><button data-x>Done (C)</button></div>`;
   const group=(title,slot,keys,names)=>{if(!keys||!keys.length)return;const cur=w.cfg[slot]||keys[0];e.insertAdjacentHTML('beforeend',`<h3>${title}</h3>`);const r=document.createElement('div');r.className='row';for(const k of keys){const b=document.createElement('button'),lk=!unlocked(slot,k);b.textContent=(names[k]||k)+(lk?' 🔒 $'+PRICE[k]:'');if(cur===k)b.className='on';if(lk){b.disabled=true;b.title='Buy at Solano Arms';b.style.opacity=.5}
       b.onclick=()=>{w.cfg[slot]=k;const s=gunStats(id,w.cfg);if(slot==='mag'||slot==='ammo'){const extra=w.ammo-s.mag;if(extra>0){w.reserve+=extra;w.ammo=s.mag}if(G.mode==='sandbox')w.ammo=s.mag}try{delete GTH.cache[id+JSON.stringify(w.cfg)]}catch(x){}refreshView();A.click(0,1400,.25);A.click(.09,2600,.18);const sc=e.scrollTop;openBench();$('bench').scrollTop=sc};r.appendChild(b)}e.appendChild(r)};
   group('Sight','sight',def.slots.sight,ATT.sight);group('Underbarrel','grip',def.slots.grip,ATT.grip);group('Muzzle','muzzle',def.slots.muzzle,ATT.muzzle);group('Magazine','mag',def.slots.mag,ATT.mag);group('Stock and furniture','stock',def.slots.stock,ATT.stock);group('Ammunition','ammo',def.slots.ammo,ATT.ammo);group('Finish','finish',Object.keys(FINS),FINS);
   const s=gunStats(id,w.cfg);e.insertAdjacentHTML('beforeend',`<h3>Handling</h3><div style="font-size:13px;color:var(--dim)">Damage ${Math.round(s.dmg)}${s.pellets>1?' × '+s.pellets:''} · Capacity ${s.mag} · Recoil ${Math.round(s.recoil*1000)} · Spread ${Math.round(s.spread*1000)} · Range ${Math.round(s.range)} m · Reload ${s.reload.toFixed(1)} s · Zoom ${s.zoom}×${s.quiet?' · Suppressed':''}</div>`);
   e.querySelector('[data-x]').onclick=()=>{closePanels();lock()};e.hidden=false;G.panel='bench';G.mouse.l=G.mouse.r=false;unlock()};
 /* the gun shop sells the new parts too */
 const _shop=openGunShop;openGunShop=function(tab=0){_shop(tab);if(tab<2)return;const g=$('shop').querySelector('.shopgrid');if(!g)return;const add=(sl,k,nm,label)=>{if(FREE[sl]&&FREE[sl].includes(k))return;const own=G.unl[sl+':'+k];item(g,nm,label,own?null:PRICE[k],()=>{if(!own&&spend(PRICE[k])){G.unl[sl+':'+k]=1;toast(nm+' unlocked. Press C to fit it.');saveProgress()}openGunShop(tab)},!!own);if(own)g.lastChild.querySelector('small').textContent='Unlocked'};
   if(tab===2)for(const sl of ['stock','ammo']){const keys=new Set();for(const id in GUNS)for(const k of GUNS[id].slots[sl]||[])keys.add(k);for(const k of keys)add(sl,k,ATT[sl][k],sl==='ammo'?'Ammunition':'Stock')}
   else for(const k of ['arctic','crimson','navy','pink','urban'])add('finish',k,FINS[k],'Finish')};
 /* a weapon light throws a much stronger beam than the pocket torch */
 const _cam=updateCamera;updateCamera=function(dt){_cam(dt);if(G.torch&&!P.car&&P.cur&&P.inv[P.cur]&&P.inv[P.cur].cfg.grip==='light'&&typeof torch!=='undefined')torch.intensity=4.2}}

/* =====================================================================================
   15. Speed read-out while bunny hopping, and a marker for whoever is talking
   ===================================================================================== */
{const st=document.createElement('style');st.textContent='#spd{position:absolute;left:50%;bottom:9vmin;transform:translateX(-50%);font:800 4.2vmin "Barlow Condensed","Oswald",system-ui,sans-serif;letter-spacing:.05em;color:#fff;text-shadow:0 2px 10px #000;z-index:5;opacity:0;transition:opacity .25s;pointer-events:none;text-align:center}#spd small{display:block;font:600 1.5vmin system-ui,sans-serif;letter-spacing:.12em;opacity:.75}#spd i{display:block;width:22vmin;height:.6vmin;background:rgba(255,255,255,.2);border-radius:1vmin;margin:.6vmin auto 0;overflow:hidden}#spd i b{display:block;height:100%;background:#fff}#spk{position:absolute;z-index:6;pointer-events:none;transform:translate(-50%,-100%);font:700 1.9vmin system-ui,sans-serif;color:#fff;background:rgba(10,12,16,.78);border:1px solid rgba(255,255,255,.35);border-radius:1.2vmin;padding:.5vmin 1.2vmin;white-space:nowrap;display:none;text-shadow:0 1px 3px #000}';document.head.appendChild(st);
 const sp=document.createElement('div');sp.id='spd';$('game').appendChild(sp);const sk=document.createElement('div');sk.id='spk';$('game').appendChild(sk);
 let show=0,airT=0,sm=0;const KILL=130;
 const _tick=tick;tick=function(dt){_tick(dt);if(G.mode==='menu'||!W){sp.style.opacity=0;sk.style.display='none';return}
   /* speed: shown once you are moving faster than a sprint on foot (in other words, hopping) */
   const v=Math.hypot(P.vx||0,P.vz||0)*3.6;sm=lerp(sm,v,Math.min(1,dt*10));const hop=!P.car&&!G.dead&&!P.swim&&v>27;show=hop?1.2:show-dt;
   if(show>0&&!P.car&&!G.paused){const k=clamp(sm/KILL,0,1),c=sm>=KILL?'#ff4b3e':sm>=KILL*.8?'#ffb04a':'#fff';sp.style.opacity=1;sp.style.color=c;sp.innerHTML=Math.round(sm)+' <span style="font-size:.5em">km/h</span><i><b style="width:'+k*100+'%;background:'+c+'"></b></i><small>'+(sm>=KILL?'HITTING A WALL NOW IS FATAL':'FATAL AT '+KILL+' KM/H')+'</small>'}else sp.style.opacity=0;
   /* who is talking: a tag over their head, or an arrow at the screen edge when they are off screen */
   let h=null,best=0;for(const o of W.humans)if(o.alive&&o.talkT>0&&o.talkT>best){best=o.talkT;h=o}
   if(!h||G.paused){sk.style.display='none';return}const p=h.root.position,wp=V3(p.x,p.y+2.05,p.z),d=p.distanceTo(P.pos),q=wp.clone().project(camera),w=innerWidth,hh=innerHeight,behind=q.z>1;
   let x=(q.x*.5+.5)*w,y=(-q.y*.5+.5)*hh,tag='🗨 '+(h._who||'')+' '+Math.round(d)+' m';
   if(behind||x<40||x>w-40||y<40||y>hh-40){/* off screen: pin to the edge on the side they are on */const dx=p.x-P.pos.x,dz=p.z-P.pos.z,a=Math.atan2(dx,-dz)+P.yaw,s=Math.sin(a),cs=Math.cos(a);tag=(s<-.3?'◀ ':'')+(cs<-.5&&Math.abs(s)<=.3?'▼ behind you · ':'')+tag+(s>.3?' ▶':'');x=clamp(w/2+s*w*.42,90,w-90);y=cs<-.5?hh*.8:hh*.45}
   sk.style.display='block';sk.style.left=x+'px';sk.style.top=y+'px';sk.textContent=tag}}

/* =====================================================================================
   16. More firearms: Desert Eagle, MP5, AK-47, M1014, M249, RPG-7 and a stun gun
   ===================================================================================== */
GUNS.glock.pistol=true;
Object.assign(GUNS,{
 deagle:{name:'Desert Eagle',mag:7,reserve:49,dmg:78,rpm:210,auto:false,recoil:.07,kick:.095,spread:.012,reload:1.8,range:170,pellets:1,pistol:true,cls:'m4',snd:['awp',1.55,.75],ext:10,
   slots:{sight:['iron','reflex','reddot'],grip:['none','laser','light'],muzzle:['none','compensator','brake'],mag:['standard','extended'],ammo:['fmj','hp','match']}},
 mp5:{name:'MP5',mag:30,reserve:240,dmg:24,rpm:800,auto:true,recoil:.013,kick:.022,spread:.012,reload:2,range:110,pellets:1,cls:'glock',snd:['glock',1.12,.9],ext:40,drum:50,
   slots:{sight:['iron','reflex','reddot','holo'],grip:['none','vertical','stubby','laser','light'],muzzle:['none','suppressor','longsuppressor','compensator'],mag:['standard','extended','drum'],ammo:['fmj','hp','match','subsonic']}},
 ak:{name:'AK-47',mag:30,reserve:210,dmg:39,rpm:600,auto:true,recoil:.027,kick:.042,spread:.012,reload:2.6,range:230,pellets:1,cls:'m4',snd:['m4',.84,1.12],ext:40,drum:75,
   slots:{sight:['iron','reddot','holo','acog'],grip:['none','vertical','stubby','laser','light'],muzzle:['flashhider','suppressor','longsuppressor','compensator','brake'],mag:['standard','extended','drum'],ammo:['fmj','hp','match','subsonic']}},
 m1014:{name:'M1014 auto shotgun',mag:7,reserve:42,dmg:17,rpm:230,auto:false,recoil:.085,kick:.1,spread:.06,reload:2.9,range:65,pellets:9,cls:'pump',snd:['pump',1.08,1],ext:10,
   slots:{sight:['iron','reflex','reddot','holo'],grip:['none','laser','light','stubby'],muzzle:['none','choke','compensator','brake'],mag:['standard','extended'],ammo:['buck','slug','bird','flechette']}},
 m249:{name:'M249 SAW',mag:100,reserve:300,dmg:30,rpm:780,auto:true,recoil:.016,kick:.03,spread:.017,reload:5.2,range:240,pellets:1,cls:'m4',snd:['m4',.93,1.05],ext:200,
   slots:{sight:['iron','reddot','holo','acog'],grip:['none','vertical','stubby','laser','light'],muzzle:['flashhider','suppressor','compensator','brake'],mag:['standard','extended'],ammo:['fmj','hp','match']}},
 rpg:{name:'RPG-7',mag:1,reserve:6,dmg:0,rpm:30,auto:false,recoil:.09,kick:.17,spread:.004,reload:3.4,range:400,pellets:1,rocket:true,cls:'awp',
   slots:{sight:['iron'],grip:['none'],muzzle:['none'],mag:['standard']}},
 taser:{name:'Stun gun',mag:2,reserve:12,dmg:1,rpm:70,auto:false,recoil:.01,kick:.02,spread:.02,reload:2.2,range:11,pellets:1,pistol:true,taser:true,cls:'glock',
   slots:{sight:['iron'],grip:['none'],muzzle:['none'],mag:['standard']}}});
Object.assign(GPRICE,{deagle:1600,mp5:1900,ak:2600,m1014:2400,m249:5200,rpg:9000,taser:400});
SPAWNS[0][1].push(['Desert Eagle','gun','deagle'],['MP5','gun','mp5'],['AK-47','gun','ak'],['M1014 auto shotgun','gun','m1014'],['M249 SAW','gun','m249'],['RPG-7','gun','rpg'],['Stun gun','gun','taser']);
if(typeof BUTT!=='undefined')Object.assign(BUTT,{ak:[0,-.03,.352],mp5:[0,0,.355],m1014:[0,-.026,.38],m249:[0,.012,.39],rpg:[0,.04,.2]});
const ROCKETS=[];
function fireRocket(from,d){const m=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.045,.02,.3,10),flat('#3d4a2c',.6,.3)),n=new T.Mesh(new T.ConeGeometry(.045,.16,10),flat('#3d4a2c',.6,.3));b.rotation.x=-Math.PI/2;n.rotation.x=-Math.PI/2;n.position.z=-.23;m.add(b,n);m.position.copy(from);m.lookAt(from.clone().add(d));W.scene.add(m);
  const l=new T.PointLight(0xffa040,2.2,14,2);m.add(l);ROCKETS.push({m,d:d.clone().normalize(),v:28,t:0,w:W});for(let i=0;i<10;i++)particle(from,d.clone().multiplyScalar(-rnd(2,9)).add(V3(rnd(-1.5,1.5),rnd(-.3,1.5),rnd(-1.5,1.5))),{color:0xbdb6ac,s:rnd(.4,.9),grow:2.2,life:rnd(.6,1.4),g:-.3,op:.5})}
function rocketTick(dt){for(let i=ROCKETS.length-1;i>=0;i--){const r=ROCKETS[i];if(r.w!==W){ROCKETS.splice(i,1);continue}r.t+=dt;r.v=Math.min(95,r.v+130*dt);const p=r.m.position,step=r.v*dt;let hit=null;const wr=W.ray(p,r.d,step+.25);if(wr)hit=p.clone().addScaledVector(r.d,Math.max(0,wr.t-.15));
    if(!hit)for(const h of W.humans){if(!h.alive)continue;const c=h.chest(),v=c.clone().sub(p),pr=v.dot(r.d);if(pr>-.5&&pr<step+.6&&v.lengthSq()-pr*pr<.7&&r.t>.04){hit=c;break}}
    if(!hit)for(const c of W.cars){if(c===P.car)continue;const q=c.mesh.position;if(Math.abs(q.x-p.x)<2.2&&Math.abs(q.z-p.z)<2.2&&Math.abs(q.y+1-p.y)<1.6&&r.t>.05){hit=p.clone();break}}
    if(hit||r.t>7){W.scene.remove(r.m);ROCKETS.splice(i,1);(typeof rocketBoom==='function'?rocketBoom:explode)((hit||p).clone().setY(Math.max(.3,(hit||p).y)),1.3);continue}
    p.addScaledVector(r.d,step);r.d.y-=dt*.012;r.d.normalize();r.m.rotation.z+=dt*9;particle(p.clone().addScaledVector(r.d,-.3),V3(rnd(-.4,.4),rnd(0,.6),rnd(-.4,.4)),{color:0xcfc8be,s:rnd(.25,.5),grow:1.8,life:rnd(.7,1.5),g:-.25,op:.45});
    particle(p.clone().addScaledVector(r.d,-.22),r.d.clone().multiplyScalar(-3),{map:FX.flash,add:true,s:.5,life:.05,g:0})}}
/* a stun: the body locks up and shakes, sparks crawl over it, and it does no real harm */
function taze(h,sec=5.5){if(!h.alive)return;h.stun=Math.max(h.stun||0,sec);h.tazed=sec;h.brawl=0;h.punchT=0;if(h.gun&&h.kind!=='cop'&&Math.random()<.5&&h.gun.parent){/* drops what it was holding */}
  const c=h.chest();for(let i=0;i<14;i++)particle(c.clone().add(V3(rnd(-.3,.3),rnd(-.5,.5),rnd(-.3,.3))),V3(rnd(-2,2),rnd(0,3),rnd(-2,2)),{color:0x9fd8ff,add:true,s:.05,grow:0,life:rnd(.1,.35),g:6,op:1});
  try{const pan=panOf(c),d=c.distanceTo(P.pos),v=clamp(7/(5+d),.03,.7);for(let k=0;k<9;k++)A.tone({f:rnd(1900,3200),dur:.03,gain:.09*v,type:'square',at:k*.055,pan,wet:false});A.hiss({f:4200,type:'highpass',dur:.55,gain:.16*v,pan})}catch(e){}
  if(!h.mute&&h.kind!=='dummy')bark(h,pick(['Aaagh!','Gnnnh!','Stop! Stop!']))}
{const _b=bullet;bullet=function(o,d,s,mz){if(s.rocket){fireRocket((mz||o).clone(),d);return}_b(o,d,s,mz)};
 const _t=tick;tick=function(dt){_t(dt);if(ROCKETS.length&&!G.paused)rocketTick(dt)};
 const _gs=gunStats;gunStats=function(id,c){const s=_gs(id,c),D=GUNS[id];if(D.ext&&c.mag==='extended')s.mag=D.ext;if(D.drum&&c.mag==='drum')s.mag=D.drum;if(D.ext||D.drum)s.reserve=Math.max(D.reserve,s.mag*(id==='m249'?2:4));if(D.rocket||D.taser)s.reserve=D.reserve;return s};
 const _sh=A.shot;A.shot=function(kind,quiet,vol=1,pan=0){const D=GUNS[kind];
   if(kind==='rpg'){this.hiss({f:900,to:240,dur:.9,gain:.75*vol,pan,attack:.01});this.hiss({f:3600,type:'highpass',dur:.35,gain:.3*vol,pan});this.tone({f:90,to:38,dur:.35,gain:.7*vol,pan,attack:.002});return}
   if(kind==='taser'){for(let k=0;k<7;k++)this.tone({f:rnd(2000,3400),dur:.03,gain:.1*vol,type:'square',at:k*.05,pan,wet:false});this.hiss({f:5000,type:'highpass',dur:.4,gain:.15*vol,pan});this.click(0,1800,.3*vol);return}
   if(!D||!D.snd)return _sh.call(this,kind,quiet,vol,pan);SND.rk=D.snd[1];try{_sh.call(this,D.snd[0],quiet,vol*D.snd[2],pan)}finally{SND.rk=1}if(kind==='deagle'&&!quiet)this.tone({f:95,to:38,dur:.2,gain:.45*vol,pan,attack:.001})};
 /* gore and wound code only knows the four original classes, so new guns report their nearest class */
 for(const C of [Human,Animal]){const _hit=C.prototype.hit;C.prototype.hit=function(part,dmg,point,dir,o){if(o&&o.wep==='taser'){if(C===Human){taze(this);if(this.kind==='ped'&&!this.jailed)panic(this,'flee',10)}else this.stun=3;return}
     const D=o&&GUNS[o.wep];if(D&&D.cls)o=Object.assign({},o,{wep:D.cls});return _hit.call(this,part,dmg,point,dir,o)}}
 const _hu=Human.prototype.update;Human.prototype.update=function(dt){_hu.call(this,dt);if(this.tazed>0&&this.alive){this.tazed-=dt;const p=this.parts,j=()=>rnd(-.22,.22);for(const n of ['armL','armR','foreL','foreR','head'])if(p[n]&&!p[n].userData.gone){p[n].rotation.x+=j();p[n].rotation.z+=j()*.6}
     if(Math.random()<dt*9)particle(this.chest().add(V3(rnd(-.3,.3),rnd(-.6,.5),rnd(-.3,.3))),V3(rnd(-1,1),rnd(0,2),rnd(-1,1)),{color:0x9fd8ff,add:true,s:.04,grow:0,life:.2,g:5,op:1})}};
 /* solid colours and camo now cover the metal as well as the furniture, on every gun */
 const _af=applyFinish;applyFinish=function(g,f){_af(g,f);if(f==='woodland'){g.traverse(o=>{if(o.isMesh&&(o.material===GM.slide||o.material===GM.rtf))o.material=GM.camo})}}}

init();
