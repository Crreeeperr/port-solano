'use strict';
/* Port Solano — city add-on: stocked shops with staff and customers, a gas station you rob by keeping the clerk
   in your sights, a bank with a teller and a vault, a rebuilt gun store and range, a police station with a jail,
   street crime that the police answer, patrol officers, a working fountain and people enjoying the park. */

const faceYaw=s=>s.face>0?0:Math.PI;
const nearPt=(p,r)=>Math.hypot(p[0]-P.pos.x,p[1]-P.pos.z)<r;
function people(list){for(const p of list)W.later.push(()=>{const h=addHuman(Object.assign({kind:'ped',armed:false,sleeves:Math.random()<.5},p.o||{}),p.x,p.z,p.yaw||0);if(p.act){h.act=h.act0=p.act;h.actFace=p.yaw||0}if(p.route){h.route=p.route.map(q=>V3(q[0],0,q[1]));h.leg=1}if(p.then)p.then(h)})}
function lookingAt(h,cos=.8,max=12){if(!h||!h.alive||!P.cur)return false;const e=P.eye(),v=h.chest().sub(e),d=v.length();if(d>max)return false;v.normalize();if(v.dot(camera.getWorldDirection(V3()))<cos)return false;W.seeThru=true;const r=W.ray(e,v,d-.45);W.seeThru=false;return!r}
{const _c=crime;crime=function(h){if(h._npc)return;_c(h)}}

/* =====================================================================================
   1. Shops
   ===================================================================================== */
{const _c=counter;counter=function(w,x,z,len,ax,top){_c(w,x,z,len,ax,top);const X=ax==='x',o=len/2-.6,rx=X?x+o:x,rz=X?z:z+o;w.box(rx,1.22,rz,.4,.26,.36,M.black,{col:false});w.box(rx,1.44,rz,.32,.2,.03,glow(0x7bd88f),{col:false,shadow:false});w.cyl(X?x-o:x,1.17,X?z:z-o,.06,.06,.16,M.glass,{col:false})}}
function camTex(){if(FX.camTex)return FX.camTex;const c=canvas(256,160),x=c.getContext('2d');x.fillStyle='#05080a';x.fillRect(0,0,256,160);for(let i=0;i<4;i++){const ox=(i%2)*128+3,oy=(i>>1)*80+3;const g=x.createLinearGradient(ox,oy,ox+122,oy+74);g.addColorStop(0,'#27363a');g.addColorStop(1,'#111a1d');x.fillStyle=g;x.fillRect(ox,oy,122,74);x.fillStyle='#3d5257';for(let k=0;k<4;k++)x.fillRect(ox+8+k*28,oy+22+(k%2)*8,18,44);x.fillStyle='#19c37d';x.font='700 10px monospace';x.fillText('CAM '+(i+1),ox+5,oy+12);x.fillStyle='#e5484d';x.beginPath();x.arc(ox+112,oy+9,3,0,7);x.fill()}return FX.camTex=new T.MeshBasicMaterial({map:texOf(c),toneMapped:false})}
function poster(w,t,x,y,z,wd,col,ry=0,bg='#14171c'){const p=textPlane(t,wd,wd*.28,col,bg,false);p.position.set(x,y,z);p.rotation.y=ry;w.scene.add(p)}
function plant(w,x,z){w.cyl(x,.42,z,.24,.18,.45,M.concrete,{col:true});for(let k=0;k<4;k++)w.geo(new T.PlaneGeometry(.9,1.1),M.bush,x,1.1,z,0,k*.8,0,false)}

/* ---- convenience store: aisles, coolers, the register by the door and a back office with the camera screens ---- */
THEMES.grocery.fill=function(w,s){const wd=s.wd,dp=s.dp,ix=s.ix,iz=s.iz,bz=dp-3.1,ry=faceYaw(s);
  wallRun(w,ix(0),iz(bz),wd-.6,s.h,'x',M.plaster,[[-wd/2+2.1,1.25]],.15);poster(w,'STAFF ONLY',ix(-wd/2+2.1),2.75,iz(bz-.1),1.5,'#ffd166',ry);
  const al=bz-4.1,ac=iz(2.7+al/2);for(let u=-wd/2+3.5;u<wd/2-4.9;u+=2.7)shelf(w,ix(u),ac,al,'z');
  for(let v=1.5;v<bz-.9;v+=1.3){w.box(ix(-wd/2+.75),1.05,iz(v),.7,2.1,1.22,M.white);w.box(ix(-wd/2+1.12),1.1,iz(v),.04,1.8,1.1,M.glass,{col:false,shadow:false});for(let l=0;l<3;l++)for(const q of [-.3,0,.3])w.cyl(ix(-wd/2+.95),.42+l*.55,iz(v+q),.05,.05,.26,pick(CM),{col:false})}
  counter(w,ix(wd/2-2.3),iz(2.7),3.3,'z');w.box(ix(wd/2-.5),1.9,iz(2.7),.25,1.5,3.1,M.darkwood,{col:false});for(let l=0;l<4;l++)for(let q=-1.3;q<1.4;q+=.22)w.box(ix(wd/2-.66),1.35+l*.33,iz(2.7+q),.08,.2,.14,pick(CM),{col:false});
  w.box(ix(wd/2-3.2),.5,iz(4.9),.5,1,.9,M.red);for(let l=0;l<3;l++)w.box(ix(wd/2-3.2),.3+l*.3,iz(4.9),.54,.03,.94,M.steel,{col:false});w.box(ix(wd/2-.8),.95,iz(5.6),.7,1.9,.6,M.steel);w.box(ix(wd/2-1.16),1.3,iz(5.6),.03,.35,.4,glow(0x6ee7f7),{col:false,shadow:false});
  w.floor(ix(0),iz(.9),1.6,.9,M.rubber,.212,1);poster(w,'COLD DRINKS',ix(-wd/2+.45),2.6,iz(bz/2),3,'#6ee7f7',Math.PI/2);poster(w,'LOTTO · SNACKS · ATM',ix(0),2.9,iz(bz-.1),5,'#ffd166',ry);
  /* back office */w.box(ix(wd/2-2.6),.4,iz(dp-.95),2.8,.8,.8,M.darkwood);for(let k=0;k<3;k++){const m=new T.Mesh(new T.PlaneGeometry(.8,.5),camTex());m.position.set(ix(wd/2-3.5+k*.9),1.45,iz(dp-.72));m.rotation.y=ry;w.scene.add(m);w.box(ix(wd/2-3.5+k*.9),1.45,iz(dp-.68),.86,.56,.05,M.black,{col:false})}
  chair(w,ix(wd/2-2.6),iz(dp-1.8),ry+Math.PI,M.black);w.box(ix(wd/2-5.2),.5,iz(dp-.95),.8,1,.75,M.steel);for(let k=0;k<3;k++)w.box(ix(-wd/2+3.6+k*.62),1,iz(dp-.75),.56,2,.5,M.contB);crate(w,ix(0),iz(dp-1.2),.8);crate(w,ix(.9),iz(dp-1.1),.6);
  const m={s,post:[ix(wd/2-1.3),iz(2.7)],yaw:-Math.PI/2,hide:[ix(wd/2-2.6),iz(dp-1.9)],rob:[ix(wd/2-3.9),iz(2.9)]};w._mart=m;
  people([{x:m.post[0],z:m.post[1],yaw:m.yaw,act:'clerk',o:{shirt:'#b8232a',cap:'#b8232a'},then:h=>{h.clerk=true;m.clerk=h}},
    {x:ix(-wd/2+2.2),z:iz(3),route:[[ix(-wd/2+2.2),iz(2.6)],[ix(-wd/2+2.2),iz(bz-1.4)]]},{x:ix(wd/2-5.6),z:iz(bz-1.4),route:[[ix(wd/2-5.6),iz(bz-1.4)],[ix(wd/2-5.6),iz(2.4)]]}])};

/* ---- bank: teller line behind glass, a staff gap at the left, the vault in the back ---- */
THEMES.bank.fill=function(w,s){const wd=s.wd,dp=s.dp,ix=s.ix,iz=s.iz,cv=dp-6.4,vv=dp-3.7,cl=wd-3.6,cc=1,ry=faceYaw(s),f=s.face;
  counter(w,ix(cc),iz(cv),cl,'x',M.tile);for(let u=cc-cl/2+1.1;u<cc+cl/2-.4;u+=2.1)w.box(ix(u),1.78,iz(cv),1.85,1.3,.05,M.glass,{shadow:false});w.box(ix(cc),2.52,iz(cv),cl,.14,.22,M.darkwood,{col:false});poster(w,'TELLERS',ix(cc),2.95,iz(cv-.15),2.4,'#e9d9a8',ry);
  wallRun(w,ix(0),iz(vv),wd-.6,s.h,'x',M.concrete,[[0,1.7]],.35);
  /* the vault door swings on a hinge once the code is in */const g=new T.Group();g.position.set(ix(-.85),.2,iz(vv));const slab=new T.Mesh(new T.BoxGeometry(1.7,2.5,.2),M.steel);slab.position.set(.85,1.25,0);g.add(slab);const wh=new T.Mesh(new T.TorusGeometry(.3,.035,8,24),M.chrome);wh.position.set(.85,1.3,f*.13);g.add(wh);for(let k=0;k<3;k++){const sp=new T.Mesh(new T.BoxGeometry(.6,.04,.04),M.chrome);sp.position.copy(wh.position);sp.rotation.z=k*1.047;g.add(sp)}
  const kp=new T.Mesh(new T.BoxGeometry(.22,.3,.06),glow(0xe5484d));kp.position.set(ix(1.25),1.5,iz(vv)+f*.2);w.scene.add(kp);g.traverse(o=>{if(o.isMesh)o.castShadow=true});w.scene.add(g);const box=w.collide(ix(0),1.45,iz(vv),1.7,2.5,.3,true,{vault:true});
  for(const sd of [-1,1]){w.box(ix(sd*(wd/2-1)),1,iz(dp-1),.9,2,1.6,M.steel,{s:1});for(let l=0;l<3;l++)for(let k=0;k<3;k++)w.box(ix(sd*(wd/2-1.5)),.45+l*.6,iz(dp-1.5+k*.5),.12,.2,.36,l?M.yellow:M.contG,{col:false})}
  w.floor(ix(0),iz(cv/2-.2),2.6,cv-1.6,M.carpet,.213,2);for(const sd of [-1,1]){for(const v of [2.2,3.8,5.4])if(v<cv-1.6){w.cyl(ix(sd*1.5),.72,iz(v),.035,.035,1.05,M.chrome,{col:false});w.cyl(ix(sd*1.5),.22,iz(v),.16,.16,.04,M.chrome,{col:false})}w.box(ix(sd*1.5),1.15,iz(3.8),.04,.05,3.2,M.red,{col:false})}
  for(const sd of [-1,1]){const dx=sd*(wd/2-2.3);if(cv>7){table(w,ix(dx),iz(4.2),1.5,.9,M.darkwood);chair(w,ix(dx),iz(5.2),ry+Math.PI,M.black);chair(w,ix(dx),iz(3.2),ry,M.fabric);w.box(ix(dx-.3),.88,iz(4.2),.36,.24,.04,M.black,{col:false})}plant(w,ix(sd*(wd/2-1)),iz(cv-1.1))}
  w.box(ix(wd/2-.9),.95,iz(1.2),.75,1.9,.6,M.steel);w.box(ix(wd/2-.9),1.3,iz(1.2)-f*.31,.4,.32,.03,glow(0x6ee7f7),{col:false,shadow:false});w.cyl(ix(0),2.9,iz(vv-.2),.28,.28,.05,M.white,{rx:Math.PI/2,col:false});
  const b={s,post:[ix(cc),iz(cv+1.15)],pad:[ix(1.2),iz(vv-.9)],lobby:[ix(0),iz(3.2)],door:{g,box,kp},bags:[],face:f};w._bank=b;
  W.later.push(()=>{for(let k=0;k<3;k++){const m=moneyBag(),x=ix(-1.6+k*1.6),z=iz(dp-1.5);m.position.set(x,.2,z);m.rotation.y=k*2;W.scene.add(m);b.bags.push({m,x,z})}});
  people([{x:b.post[0],z:b.post[1],yaw:ry,act:'clerk',o:{shirt:'#e8e4da',pants:'#1b2a3f',sleeves:true},then:h=>{h.clerk=true;b.teller=h}},{x:ix(cc+3.2),z:b.post[1],yaw:ry,act:'clerk',o:{shirt:'#566a7d',sleeves:true},then:h=>h.clerk=true},
    {x:ix(0),z:iz(cv-1.4),yaw:ry+Math.PI,act:'wait'},{x:ix(0),z:iz(cv-2.6),yaw:ry+Math.PI,act:'phone'},{x:ix(-wd/2+2),z:iz(2.5),route:[[ix(-wd/2+2),iz(2.2)],[ix(-wd/2+2),iz(cv-1.6)]]}])};

{const _shop=shop;shop=function(w,x,z,wd,H,dp,face,key){w._mart=w._bank=null;const n=(w.robs||[]).length,s=_shop(w,x,z,wd,H,dp,face,key),r=w.robs&&w.robs.length>n?w.robs[w.robs.length-1]:null;
   if(w._bank){if(r){r.b=w._bank;r.x=w._bank.lobby[0];r.z=w._bank.lobby[1]}}
   else if(w._mart)w._lastMart=w._mart;
   else{/* every other shop: someone browsing, a plant, a bin, a mat at the door */const a=s.ix(-s.wd/2+1.6),v1=s.iz(1.8),v2=s.iz(Math.max(3,s.dp-5.5));if(Math.random()<.5)people([{x:a,z:v1,route:[[a,v1],[a,v2]]}]);if(Math.random()<.3)people([{x:s.ix(rnd(-2,2)),z:s.iz(2.2),yaw:faceYaw(s)+Math.PI,act:pick(['phone','wait','talk'])}]);
     plant(w,s.ix(s.wd/2-.9),s.iz(.9));w.cyl(s.ix(-s.wd/2+.8),.5,s.iz(.8),.22,.18,.6,M.metal,{col:true});w.floor(s.ix(0),s.iz(.9),1.6,.9,M.rubber,.212,1)}
   return s};
 const _gs=gasStation;gasStation=function(w,x,z,S){w._lastMart=null;_gs(w,x,z,S);const r=w.robs&&w.robs[w.robs.length-1];if(r&&r.type==='gas'&&w._lastMart){r.m=w._lastMart;r.x=r.m.rob[0];r.z=r.m.rob[1]}
   /* forecourt clutter */w.box(x-7,.6,z-6.3,1.6,1.2,.8,M.white);poster(w,'ICE',x-7,.75,z-5.88,1,'#6ee7f7');for(const k of [-9,9])w.cyl(x+k,.5,z+6,.25,.22,.7,M.contG,{col:true});w.box(x+10.5,.8,z-6.3,1.4,1.6,.9,M.steel);for(let k=0;k<3;k++)w.cyl(x+10.1+k*.4,.5,z-5.8,.15,.15,.6,M.white,{col:false});w.cyl(x-12,.7,z+2,.12,.12,1.4,M.red,{col:true});poster(w,'AIR · WATER',x-12,1.6,z+2.15,1.2,'#fff');
   people([{x:x-5.8,z:z+7.4,yaw:1.57,act:'wait'},{x:x+4.2,z:z+3.4,yaw:-1.57,act:'phone'}])};SPECIAL.gas=gasStation}

/* =====================================================================================
   2. Robberies
   ===================================================================================== */
startRob=function(r){if(!P.cur)return toast('You need a gun in your hands to rob the place');if(r.cool>performance.now())return toast('This place was just cleaned out. Come back later.');return r.type==='gas'?robMart(r):robBank(r)};
function robMart(r){const m=r.m,c=m&&m.clerk;if(!c||!c.alive)return toast('Nobody is at the register');if(c.hiding)return toast('The clerk has locked himself in the back office');
  const a=beginAct({name:'Robbery'}),need=9;let prog=0,away=0;shotNoise(P.pos,false);addHeat(1);c.mode=null;c.modeT=0;c.pose='handsup';bark(c,pick(['Okay, okay! Take it easy!','Do not shoot, I am opening it!','Just take the money, man!']));toast('Keep your gun on the clerk while he empties the register. Look away and he runs.');
  const bolt=()=>{c.pose=null;c.mode=null;c.act=null;c.hiding=true;c.hideT=100;c.goal={x:m.hide[0],z:m.hide[1],run:true,sp:5.4,r:.7};bark(c,'I am calling the police!');r.cool=performance.now()+120000;endAct('The clerk ran for the back office',false);if(prog/need>.25)earn(Math.round(prog/need*600),'Grabbed from the open till');addHeat(1.8)};
  a.prompt=()=>'';a.tick=dt=>{if(!c.alive){endAct('The clerk is dead · the till is jammed',false);return}if(!nearPt(m.rob,9))return bolt();const see=lookingAt(c,.72,11);away=see?0:away+dt;if(see){prog+=dt;if(Math.random()<dt*3)A.click(0,rnd(1500,2600),.07)}
    sideHud(`Robbery · ${Math.ceil(need-prog)} s · `+(see?'keep your gun on the clerk':'EYES ON THE CLERK!'));if(away>1.6)return bolt();
    if(prog>=need){r.cool=performance.now()+240000;c.pose=null;panic(c,'freeze',25);endAct('Robbery complete',true);earn(Math.round(rnd(700,1600)),'Register cash');addHeat(.6)}}}
function openVault(b){b.open=true;b.door.box.dead=true;const i=W.col.indexOf(b.door.box);if(i>=0)W.col.splice(i,1);b.door.kp.material=glow(0x7bd88f);A.click(0,700,.3);A.click(.25,500,.3);A.tone({f:90,to:60,dur:1.2,gain:.12});W.anim.push(dt=>{b.door.g.rotation.y=lerp(b.door.g.rotation.y,-1.85*b.face,Math.min(1,dt*1.6))})}
function robBank(r){const b=r.b;if(!b)return toast('This branch is closed');if(b.open)return toast('The vault here is already empty');const t=b.teller,a=beginAct({name:'Bank job'});let ph=0,aim=0,called=false;shotNoise(P.pos,false);addHeat(1.4);
  for(const h of W.humans)if(h.kind==='ped'&&h.alive&&!h.clerk&&Math.hypot(h.root.position.x-b.lobby[0],h.root.position.z-b.lobby[1])<15){h.mode=null;h.act=null;if(Math.random()<.45){panic(h,'flee',25);h.caller=true}else panic(h,'freeze',45)}
  for(const dx of [-4,4]){const g=addHuman(Object.assign({},GUARD,{hp:90}),b.lobby[0]+dx,b.lobby[1]);alertH(g,P.pos)}
  toast('Everybody down! Put your gun on the teller to get the vault code');const code=()=>String(1000+Math.floor(Math.random()*9000));
  a.prompt=()=>ph===1&&nearPt(b.pad,1.9)?'E · Enter vault code '+b.code:'';a.press=()=>{if(ph===1&&nearPt(b.pad,1.9)){openVault(b);ph=2;toast('Vault open. Grab the bags');return true}return false};
  a.tick=dt=>{if(!nearPt(b.lobby,34))return endAct('Bank job abandoned',false);if(!called&&a.t>6){called=true;if(W.humans.some(h=>h.caller&&h.alive)){addHeat(1.6);toast('A customer made it outside and called the police')}}
    if(ph===0){if(!t||!t.alive){ph=1;b.code=code();toast('The teller is down. The code is taped under the counter: '+b.code);setMarker({x:b.pad[0],z:b.pad[1]},'Vault keypad');return}
      const see=lookingAt(t,.86,11);aim=see?aim+dt:Math.max(0,aim-dt*.5);if(see&&!t.scared){t.scared=true;t.mode=null;t.pose='handsup';bark(t,pick(['Please! I will tell you anything!','Do not hurt me, I have the code!']))}
      sideHud('Bank job · intimidate the teller '+Math.round(aim/3.5*100)+'%');if(aim>=3.5){ph=1;b.code=code();bark(t,'The code is '+b.code.split('').join(' ')+'!');setMarker({x:b.pad[0],z:b.pad[1]},'Vault keypad');toast('Vault code '+b.code+'. The keypad is behind the counter, through the gap on the left')}}
    else if(ph===1)sideHud('Bank job · vault code '+b.code+' · keypad behind the counter');
    else{let left=0;for(const g of b.bags){if(g.got)continue;if(Math.hypot(g.x-P.pos.x,g.z-P.pos.z)<1.3){g.got=true;W.scene.remove(g.m);earn(Math.round(rnd(3000,5500)),'Vault cash')}else left++}sideHud(`Bank job · ${left} bag${left===1?'':'s'} left in the vault`);if(!left){r.cool=performance.now()+1e9;endAct('Vault cleaned out',true);addHeat(1.3)}}};
  a.cleanup=()=>{if(t&&t.alive){t.pose=null;t.scared=false;panic(t,'freeze',30)}}}

/* =====================================================================================
   3. Gun store and range
   ===================================================================================== */
function gunStore2(w,x,z){const wd=34,dp=30,h=4.6,z0=z-3,sh=shell(w,{x,z:z0,wd,dp,h,face:1,mat:M.brick,floor:M.darkwood,door:[-9,1.9],wins:[[-3.5,4.5],[9,5]],sill:.9,wh:1.9});sh.sign('SOLANO ARMS','#ff8a3d',10);const ix=sh.ix,iz=sh.iz,GW=13.8;
  wallRun(w,ix(1),z0,dp-.6,h,'z',M.brick,[[iz(3.4)-z0,1.7]],.3);wallRun(w,ix(-8),iz(GW+.25),17.6,h,'x',M.brick,[],.3);
  /* the wall of guns: every piece lies flat against the board, muzzle to the right */w.box(ix(-8),2.15,iz(GW),15,2.5,.08,M.darkwood,{col:false});
  const rowsG=[[2.95,['awp','m4','awp','m4']],[2.35,['m4','pump','m4','pump']],[1.75,['pump','m4','pump','awp']]];for(const[y,ids]of rowsG)ids.forEach((id,k)=>{const gx=ix(-13.6+k*3.75);displayGun(w,id,gx,y,iz(GW-.14),Math.PI/2);for(const q of [-.45,.45])w.box(gx+q,y-.1,iz(GW-.1),.04,.04,.16,M.steel,{col:false})});
  for(let k=0;k<9;k++)displayGun(w,'glock',ix(-14.4+k*1.6),1.22,iz(GW-.12),Math.PI/2);
  /* counter in front of the wall, till and a tray of pistols under glass */counter(w,ix(-8.6),iz(11.2),12.4,'x',M.glass);for(let k=-13.6;k<-4;k+=1.5){const g=displayGun(w,'glock',ix(k),1.13,iz(11.2),0);g.rotation.set(0,Math.PI/2,Math.PI/2)}
  w.box(ix(-1.3),1.15,iz(12.4),1.3,2.3,1,M.steel);w.box(ix(-1.3),1.2,iz(11.88),.9,1.6,.03,M.black,{col:false});w.cyl(ix(-1.3),1.3,iz(11.85),.14,.14,.05,M.chrome,{rx:Math.PI/2,col:false});
  /* floor: ammunition wall, racks, a mannequin in armour, posters */shelf(w,ix(-16.2),iz(6.5),8,'z',4);for(let k=0;k<5;k++)w.box(ix(-15.7),.25+(k%2)*.3,iz(11.6+k*.42),.5,.26,.34,GM.green||M.contG,{col:false});
  for(const[u,v]of [[-11.5,5.2],[-6,5.2]]){w.box(ix(u),.5,iz(v),2.6,1,.9,M.darkwood);w.box(ix(u),1.02,iz(v),2.7,.05,1,M.glass,{col:false,shadow:false});for(let k=-1;k<=1;k++){const g=displayGun(w,k?'glock':'pump',ix(u+k*.8),1.1,iz(v),0);g.rotation.set(0,Math.PI/2,Math.PI/2);g.scale.setScalar(k?1.1:.8)}}
  w.floor(ix(-8.5),iz(7.6),9,3.2,M.carpet,.213,2);w.cyl(ix(-.6),.95,iz(8.6),.2,.24,1.5,M.fabric,{col:true});w.geo(new T.SphereGeometry(.13,10,8),M.paper,ix(-.6),1.86,iz(8.6));w.box(ix(-.6),1.3,iz(8.6),.5,.6,.34,cm('#2d3238',.85),{col:false});
  poster(w,'AMMO 20% OFF',ix(-16.5),3.2,iz(6.5),3.6,'#ffd166',Math.PI/2);poster(w,'BACKGROUND CHECK REQUIRED',ix(.82),3.1,iz(9),4.6,'#e5484d',-Math.PI/2);poster(w,'RANGE THIS WAY  →',ix(.82),2.2,iz(6.2),3,'#6ee7f7',-Math.PI/2);poster(w,'OPEN',ix(-3.5),3.3,sh.zf-.2,1.4,'#7bd88f',Math.PI);
  for(const u of [-15.8,-14.6])crate(w,ix(u),iz(1.2),.8);plant(w,ix(.2),iz(1));w.box(ix(-5),.45,iz(1),2,.5,.55,M.wood,{col:false});
  ringMark(w,ix(-8.6),iz(9.6),0xff8a3d,1.5);W.shops.push({type:'gun',x:ix(-8.6),z:iz(9.6),r:2.6,name:'Solano Arms'});
  people([{x:ix(-8.6),z:iz(12.5),yaw:0,act:'clerk',o:{shirt:'#33452f',cap:'#2b2b2b',sleeves:true,gun:'glock',armed:true,accuracy:.3,dmg:7}},{x:ix(-11.5),z:iz(3.7),yaw:Math.PI,act:'wait',o:{gun:'glock',armed:true}},{x:ix(-14.6),z:iz(4.5),o:{gun:'glock',armed:true},route:[[ix(-14.6),iz(3)],[ix(-14.6),iz(9.5)]]},{x:ix(-3),z:iz(8),yaw:1.57,act:'phone'}]);
  /* ---- the range: five lanes in brick, booths that stand on the floor, targets that face the shooter ---- */
  const lanes=[];for(let k=0;k<5;k++){const u=2.72+k*3.14;lanes.push(ix(u));w.box(ix(u),.52,iz(6),2.95,1.04,.5,M.darkwood,{s:1.5});w.box(ix(u),1.07,iz(6),3,.05,.6,M.rubber,{col:false});w.box(ix(u),.207,iz(17),.06,.012,21,M.yellow,{col:false,shadow:false});w.box(ix(u),h-.5,iz(16.5),.05,.05,21,M.steel,{col:false,shadow:false});
    poster(w,'LANE '+(k+1),ix(u),3.3,iz(6.4),1.2,'#ffd166',0);W.later.push(()=>addProp('target',ix(u),iz(dp-3.2),0))}
  for(let k=1;k<5;k++)w.box(ix(1.15+k*3.14),1.15,iz(5.6),.1,2.3,2.4,M.metal,{s:1.5});
  w.box(ix(9.4),1.3,iz(dp-1.2),15.8,2.6,1.4,M.sand,{s:2});w.box(ix(9.4),3.3,iz(dp-1.6),15.8,.12,2.4,M.metal,{col:false,rx:.5});for(const v of [10,15,20,25])for(const sd of [-1,1])poster(w,v-6+' m',ix(sd>0?16.5:1.5),1.2,iz(v),.9,'#cfd6de',sd>0?-Math.PI/2:Math.PI/2);
  w.box(ix(15.6),.45,iz(1.2),1.6,.5,.55,M.wood,{col:false});w.box(ix(3),1,iz(1.1),.9,2,.6,M.contR);poster(w,'EYES AND EARS ON',ix(9.4),3.4,iz(.25),5,'#ffd166',Math.PI);
  const rl=textPlane('SHOOTING RANGE',5,.7,'#6ee7f7','#14171c');rl.position.set(ix(9),3.6,sh.zf+.19);w.scene.add(rl);ringMark(w,ix(9.4),iz(3),0x6ee7f7,1.4);
  W.shops.push({type:'range',x:ix(9.4),z:iz(3),r:2.2,name:'Range drill',act:rangeDrill});w.rangeD={lanes,iz,face:1}}
SPECIAL.gunstore=gunStore2;
{const _si=sideInit;sideInit=function(){_si();const r=W.shops&&W.shops.find(s=>s.type==='range');if(r)r.act=rangeDrill}}

/* ---- range drill: pop-up, moving and no-shoot targets, scored on where each round lands ---- */
const DR={on:false,tg:[]};
function drillTarget(){const R_=W.rangeD,civ=DR.hits>4&&Math.random()<.2,k=(Math.random()*R_.lanes.length)|0,v=rnd(10,25),g=new T.Group();
  if(civ){const m=cm('#3d7fd9',.7);part(g,new T.CircleGeometry(.17,20),m,0,.42,0);part(g,new T.PlaneGeometry(.62,.72),m,0,-.1,0);part(g,new T.PlaneGeometry(.5,.1),M.white,0,-.05,.004)}
  else{for(let i=5;i>0;i--)part(g,new T.CircleGeometry(i*.084,36),i===1?M.yellow:i%2?M.red:M.white,0,0,(5-i)*.003)}
  part(g,new T.BoxGeometry(.03,1.6,.03),M.steel,0,1.2,-.03);g.position.set(R_.lanes[k],1.5,R_.iz(v));W.scene.add(g);
  DR.tg.push({g,civ,x0:g.position.x,t:0,mv:DR.hits>6&&!civ&&Math.random()<.5?rnd(.6,1.2)*pick([-1,1]):0,life:civ?2.4:Math.max(1.7,3.8-DR.hits*.07),a:0})}
function rangeDrill(){if(DR.on)return;if(!P.cur)return toast('Bring a gun to the line');const w=P.inv[P.cur];w.reserve+=gunStats(P.cur,w.cfg).mag*4;Object.assign(DR,{on:true,t:0,score:0,hits:0,shots:0,streak:0,spawn:.6,world:W,best:store.get('rangeBest',0)});DR.tg=[];banner('Range drill',1.6);toast('60 seconds. Centre hits score most, fast hits score more. Do not shoot the blue ones.')}
function drillEnd(){DR.on=false;for(const t of DR.tg)W.scene.remove(t.g);DR.tg=[];sideHud('');const acc=DR.shots?Math.round(DR.hits/DR.shots*100):0,best=Math.max(DR.best,DR.score);store.set('rangeBest',best);banner('Range drill · '+DR.score+' pts',3);toast(`${DR.hits} hits · ${acc}% accuracy · best ${best}`+(DR.score>DR.best&&DR.best?' · NEW BEST':''));toastT=5;if(G.mode==='story'&&DR.score>0)earn(DR.score*3,'Range prize')}
function drillTick(dt){if(!DR.on)return;if(DR.world!==W||G.mode==='menu'){DR.on=false;DR.tg=[];return}DR.t+=dt;const live=DR.tg.filter(t=>!t.down).length;DR.spawn-=dt;if(DR.spawn<=0&&live<(DR.hits>11?2:1)){drillTarget();DR.spawn=rnd(.25,.6)}
  for(let i=DR.tg.length-1;i>=0;i--){const t=DR.tg[i];t.t+=dt;if(t.down){t.a+=dt;t.g.rotation.x=-Math.min(1.5,t.a*9);if(t.a>.45){W.scene.remove(t.g);DR.tg.splice(i,1)}continue}
    if(t.mv)t.g.position.x=t.x0+Math.sin(t.t*t.mv*2.2)*.95;t.g.scale.setScalar(Math.min(1,t.t*8));if(t.t>t.life){t.down=true;if(!t.civ)DR.streak=0}}
  sideHud(`Range drill · ${Math.max(0,Math.ceil(60-DR.t))} s · ${DR.score} pts · streak ${DR.streak} · ${DR.shots?Math.round(DR.hits/DR.shots*100):0}%`);if(DR.t>=60||!nearPt([W.shops.find(s=>s.type==='range').x,W.shops.find(s=>s.type==='range').z],9))drillEnd()}
{const _b=bullet;bullet=function(o,d,s,mz){if(DR.on&&Math.abs(d.z)>.05){DR.shots++;const wr=W.ray(o,d,s.range),lim=wr?wr.t:s.range;let best=null,bt=1e9;for(const t of DR.tg){if(t.down)continue;const tt=(t.g.position.z-o.z)/d.z;if(tt<0||tt>lim||tt>bt)continue;const hx=o.x+d.x*tt-t.g.position.x,hy=o.y+d.y*tt-t.g.position.y,r=Math.hypot(hx,hy+(t.civ?-.1:0));if(r<(t.civ?.42:.43)){best=t;bt=tt;t.r=r}}
     if(best){best.down=true;const p=o.clone().addScaledVector(d,bt);for(let i=0;i<6;i++)particle(p,V3(rnd(-1,1),rnd(0,2),rnd(.5,2)),{color:0xd8c9a8,s:.04,life:.3});A.impact(true,.5,0);
       if(best.civ){DR.score=Math.max(0,DR.score-15);DR.streak=0;toast('No-shoot target hit  −15');A.tone({f:180,dur:.25,gain:.12,wet:false})}
       else{const ring=best.r<.085?10:best.r<.17?8:best.r<.25?6:best.r<.34?4:2,quick=Math.max(0,Math.round(4-best.t*3)),pts=ring+quick+Math.min(5,DR.streak);DR.hits++;DR.streak++;DR.score+=pts;toast((ring===10?'Bullseye':'Ring '+ring)+'  +'+pts);A.tone({f:ring===10?1320:880,dur:.07,gain:.08,wet:false})}}}
   _b(o,d,s,mz)}}

/* =====================================================================================
   4. Police station and jail
   ===================================================================================== */
LABELS.police='Police station';
function cellDoor(w,x,z,face){const g=new T.Group();g.position.set(x-.6,.2,z);for(let k=0;k<6;k++){const b=new T.Mesh(new T.CylinderGeometry(.022,.022,2.5,6),M.steel);b.position.set(.1+k*.2,1.25,0);g.add(b)}for(const y of [.06,1.25,2.46]){const r=new T.Mesh(new T.BoxGeometry(1.2,.06,.06),M.steel);r.position.set(.6,y,0);g.add(r)}const lk=new T.Mesh(new T.BoxGeometry(.14,.2,.1),M.black);lk.position.set(1.12,1.2,0);g.add(lk);w.scene.add(g);return{g,box:w.collide(x,1.45,z,1.2,2.5,.12,true,{cell:true}),face}}
SPECIAL.police=function(w,x,z,S){const wd=30,dp=26,h=4.2,z0=z-3,zf=z0+dp/2-.15,zb=z0-dp/2+.15,ix=u=>x+u,iz=v=>z0+(dp/2-.4-v),CV=13.5;
  frontWall(w,x,zf,wd,h,M.concrete,[0,2.2],[[-9,5],[9,5]],.9,1.8);frontWall(w,x,zb,wd,h,M.concrete,[11,1.4],[]);for(const s of [-1,1])w.box(x+s*(wd/2-.15),h/2,z0,.3,h,dp-.6,M.concrete,{s:3});
  w.floor(x,z0,wd-.6,dp-.6,M.tile,.2,2.5);w.box(x,h+.15,z0,wd,.3,dp,M.concrete,{s:3});w.box(x,h+.6,z0,wd+.4,.6,dp+.4,M.wallblue,{col:false});for(let k=0;k<6;k++)for(let m=0;m<4;m++)w.box(x-wd/2+(k+.5)*wd/6,h-.04,z0-dp/2+(m+.5)*dp/4,1.6,.05,.5,M.lampCool,{col:false,shadow:false});
  (W.rooms||(W.rooms=[])).push({x0:x-wd/2,x1:x+wd/2,z0:z0-dp/2,z1:z0+dp/2});const sg=textPlane('PORT SOLANO POLICE',10,1,'#9cc4ff','#14171c');sg.position.set(x,3.45,zf+.19);w.scene.add(sg);w.geo(new T.BoxGeometry(wd*.5,.1,1.6),M.wallblue,x,3,zf+.9,.12);
  /* lobby */counter(w,ix(-6),iz(5.2),7,'x');w.box(ix(-6),1.8,iz(5.2),7,1.3,.05,M.glass,{shadow:false});for(const u of [6,9.5])w.box(ix(u),.62,iz(1.2),2.6,.1,.55,M.wood,{col:false});poster(w,'WANTED',ix(13.4),2.4,iz(4.5),2.2,'#e5484d',-Math.PI/2);poster(w,'REPORT · RECORDS · PERMITS',ix(-6),3.2,iz(8.8),5.5,'#9cc4ff',0);plant(w,ix(13.4),iz(8));w.box(ix(13.6),1,iz(6.2),.7,2,1,M.contB);
  wallRun(w,ix(0),iz(9),wd-.6,h,'x',M.plaster,[[8,1.4]],.22);poster(w,'AUTHORIZED PERSONNEL ONLY',ix(8),2.9,iz(8.85),3.2,'#e5484d',0);
  /* cell block */wallRun(w,ix(5.3),iz((CV+dp-.4)/2),dp-.4-CV,h,'z',M.concrete,[],.25);const cells=[];
  for(let k=0;k<4;k++){const cu=-12.2+k*5;if(k)wallRun(w,ix(cu-2.5),iz((CV+dp-.4)/2),dp-.4-CV,h,'z',M.concrete,[],.2);
    for(const sd of [-1,1]){w.collide(ix(cu+sd*1.55),h/2,iz(CV),1.9,h,.12,true);for(let q=.7;q<2.5;q+=.2)w.cyl(ix(cu+sd*q),h/2+.1,iz(CV),.022,.022,h-.2,M.steel,{col:false,seg:6})}for(const y of [.28,2.75,h-.1])w.box(ix(cu),y,iz(CV),5,.07,.07,M.steel,{col:false});w.box(ix(cu),3.4,iz(CV),1.3,1.3,.06,M.steel,{col:false});
    w.box(ix(cu-1.5),.5,iz(dp-1.5),1.9,.25,.9,M.steel);w.box(ix(cu-1.5),.68,iz(dp-1.5),1.8,.12,.8,M.fabric,{col:false});w.cyl(ix(cu+1.8),.45,iz(dp-1),.2,.17,.5,M.steel,{col:true});poster(w,'CELL '+(k+1),ix(cu),3.4,iz(CV-.08),1.1,'#cfd6de',0);
    cells.push({x:ix(cu),z:iz(CV),inn:[ix(cu),iz(CV+4)],door:cellDoor(w,ix(cu),iz(CV),1),inm:[]})}
  /* back hall and the alley door */for(let k=0;k<4;k++)w.box(ix(13.9),1,iz(CV+2+k*1.1),.9,2,1,M.metal);w.box(ix(7),.5,iz(dp-1.2),1.6,1,.8,M.steel);poster(w,'EVIDENCE',ix(14.3),3.1,iz(CV+3.6),2,'#ffd166',-Math.PI/2);
  w.box(x+6,.75,zb-1.6,2.4,1.5,1.3,M.contG);w.box(x+14.5,.5,zb-1.2,1,1,1,M.crate);poster(w,'STAFF ONLY',x+11,2.75,zb-.2,1.5,'#e5484d',Math.PI);w.box(x+11,3.3,zb-.5,.3,.12,.5,M.lampWarm,{col:false,shadow:false});
  const J=w.jail={cells,out:[x+11,zb-4.5],zone:{x0:x-wd/2,x1:x+wd/2,z0:z0-dp/2,z1:iz(9)},cops:[]};
  people([{x:ix(-6),z:iz(6.4),yaw:0,o:Object.assign({},COP),then:h=>{h.station=true;h.sight=16;J.cops.push(h)}},{x:ix(-10),z:iz(11.2),o:Object.assign({},COP),route:[[ix(-12.5),iz(11.2)],[ix(3.5),iz(11.2)]],then:h=>{h.station=h.beat=true;h.sight=14;J.cops.push(h)}},{x:ix(9),z:iz(3),yaw:3.14,act:'wait'}]);
  W.later.push(()=>{for(const k of [0,2,3])jailAdd(k);for(const[a,b]of [[-9,17.5],[-3,17.5]])new Car(x+a,z+b,Math.PI/2,'#101216','police')})};
function jailAdd(k){const J=W.jail;if(!J)return;let c=k===undefined?null:J.cells[k];if(!c)c=J.cells.filter(q=>!q.open&&q.inm.filter(h=>h.alive).length<2).sort((a,b)=>a.inm.length-b.inm.length)[0];if(!c||c.open)return;
  const h=addHuman({kind:'ped',armed:false,shirt:'#d9661e',pants:'#d9661e',sleeves:true},c.inn[0]+rnd(-1.4,1.4),c.inn[1]+rnd(-2,2),rnd(0,6.28));h.jailed=true;h.act=h.act0=pick(['wait','lean','wait']);h.actFace=0;c.inm.push(h)}
function cellNear(){const J=W.jail;if(!J)return null;return J.cells.find(c=>!c.open&&Math.hypot(c.x-P.pos.x,c.z-P.pos.z)<1.9)}
function freeCell(c){const J=W.jail;c.open=true;c.door.box.dead=true;const i=W.col.indexOf(c.door.box);if(i>=0)W.col.splice(i,1);A.click(0,900,.3);A.click(.12,500,.3);W.anim.push(dt=>{c.door.g.rotation.y=lerp(c.door.g.rotation.y,1.75,Math.min(1,dt*3))});
  const n=c.inm.filter(h=>h.alive).length;for(const h of c.inm)if(h.alive){h.jailed=false;h.freed=true;h.act=h.act0=null;h.mode=null;h.goal={x:J.out[0],z:J.out[1],run:true,sp:5.3,r:1.6}}
  if(n){bark(c.inm.find(h=>h.alive),pick(['I owe you one!','Go, go, go!','About time!']));toast(n+' prisoner'+(n>1?'s':'')+' freed');if(G.mode==='story'){earn(200*n,'Slipped to you on the way out');addHeat(1.5)}}else toast('The cell is empty');J.hot=30}
function jailTick(dt){const J=W.jail;if(!J)return;if(J.hot>0)J.hot-=dt;const z=J.zone,inside=P.pos.x>z.x0&&P.pos.x<z.x1&&P.pos.z>z.z0&&P.pos.z<z.z1;
  for(const c of J.cells)for(const h of c.inm)if(h.freed&&h.goal&&Math.hypot(h.goal.x-h.root.position.x,h.goal.z-h.root.position.z)<2.2){h.goal=null;h.mode='flee';h.modeT=60}
  if(!inside&&!(J.hot>0))return;J.seeT=(J.seeT||0)-dt;if(J.seeT>0)return;J.seeT=.25;
  for(const h of J.cops){if(!h.alive||h.prov>0)continue;const p=h.root.position,dx=P.pos.x-p.x,dz=P.pos.z-p.z,d=Math.hypot(dx,dz);if(d>(P.crouch>.5?9:15))continue;const yaw=h.root.rotation.y;if((dx*Math.sin(yaw)+dz*Math.cos(yaw))/d<.2&&d>3)continue;
    const e=V3(p.x,p.y+1.5,p.z),v=P.eye().sub(e),l=v.length();v.normalize();W.seeThru=true;const blocked=W.ray(e,v,l-.3);W.seeThru=false;if(blocked)continue;
    for(const o of J.cops)if(o.alive){o.prov=70;alertH(o,P.pos,o!==h)}bark(h,pick(['Hey! You cannot be back here!','Intruder in the cell block!']));if(G.mode==='story')addHeat(1.3);toast('You were seen in the cell block');break}}
{const _pt=promptText;promptText=function(){if(!G.panel&&!P.car&&W.jail){const c=cellNear();if(c)return'E · Unlock cell'}return _pt()};
 const _ia=interactAny;interactAny=function(){if(!G.panel&&!P.car&&W.jail&&!(typeof aiming==='function'&&aiming())){const c=cellNear();if(c)return freeCell(c)}_ia()};
 const _p=pois;pois=function(){const o=_p();if(W.special&&W.special.police)o.push([W.special.police.x,W.special.police.z+6,'x','#4d7dff','Police station']);return o}}

/* =====================================================================================
   5. Street crime, arrests and patrol officers
   ===================================================================================== */
const CR={t:28,ev:null,beatT:5};
const roadNear=v=>(Math.round(v/56+.5)-.5)*56;
function mkCrook(x,z){const h=addHuman(Object.assign({},THUG,{kind:'crook',hp:110,accuracy:.2,shirt:pick(['#1d1d20','#33452f','#3a2414']),sleeves:true}),x,z,rnd(0,6.28));h.crookT=0;return h}
function drop(h){if(h&&W.humans.includes(h))removeHuman(h)}
function crimeEnd(ev,hard){CR.ev=null;CR.t=rnd(50,90);if(hard){drop(ev.crook);for(const c of ev.cops)drop(c)}else for(const c of ev.cops)if(c.alive){c.ev=false;c.tgt=null;c.beat=true;c.goal=null;const p=c.root.position,i=Math.round(p.x/56)*56,j=Math.round(p.z/56)*56,s=19.2;c.route=[V3(i-s,0,j-s),V3(i+s,0,j-s),V3(i+s,0,j+s),V3(i-s,0,j+s)];c.leg=0;c.alert=false;c.st=null}
  if(ev.pc&&!ev.pc.dead){ev.pc.kind='traffic';ev.pc.cruise=12;ev.pc.speed=6;const f=ev.pc.fwd();ev.pc.yaw=Math.abs(f.x)>Math.abs(f.z)?(f.x>0?-Math.PI/2:Math.PI/2):(f.z>0?Math.PI:0)}}
function crimeStart(){const vert=Math.random()<.5,c=roadNear(vert?P.pos.x:P.pos.z),pa=vert?P.pos.z:P.pos.x,sg=pick([-1,1]),al=pa+sg*rnd(46,74),lim=W.bound-70;if(Math.abs(al)>lim||Math.abs(c)>lim)return;
  const pt=(off,a)=>vert?[c+off,a]:[a,c+off],lane=(a,dir)=>{const dx=vert?0:dir,dz=vert?dir:0;return{p:pt(-3.6*dir,a),yaw:Math.atan2(-dx,-dz),dx,dz}};
  const ev={type:Math.random()<.45?'getaway':'holdup',vert,c,al,sg,t:0,ph:0,cops:[],fight:0,pt,lane};
  if(ev.type==='holdup'){const[x,z]=freeSpot(...pt(pick([-1,1])*9.6,al),0);ev.crook=mkCrook(x,z);ev.crook.alert=true;bark(ev.crook,pick(['Wallet! Now!','Nobody move! This is a robbery!','Hand it over!']));ev.crook.act='rob';shotNoise(ev.crook.root.position,true);A.shot('glock',false,clamp(6/(5+ev.crook.root.position.distanceTo(P.pos)),.03,.3),0)}
  else{const L=lane(al+sg*30,-sg);if(W.blocked(L.p[0],L.p[1],0,1.4,2.4))return;const car=new Car(L.p[0],L.p[1],L.yaw,pick(['#3a3a3a','#5b2c83','#7a1616']),'parked');car.crook=true;car.speed=20;ev.car=car;ev.veer=rnd(1.6,3.4);ev.side=pick([-1,1])}
  CR.ev=ev}
function callCops(ev){const cp=ev.crook.root.position,a0=ev.vert?cp.z:cp.x,dir=-ev.sg,L=ev.lane(a0+ev.sg*52,dir);let p=L.p;if(W.blocked(p[0],p[1],0,1.4,2.4))p=freeSpot(p[0],p[1],0,2.4);const pc=new Car(p[0],p[1],L.yaw,'#101216','police');pc.evCar=true;ev.pc=pc;ev.pcT=0}
function crimeTick(dt){CR.beatT-=dt;if(CR.beatT<=0){CR.beatT=4;beat()}const ev=CR.ev;if(!ev){CR.t-=dt;if(CR.t<=0){CR.t=6;if(!G.cine&&!G.act&&!G.missionFight)crimeStart()}return}
  ev.t+=dt;const k=ev.crook,far=(k?k.root.position:ev.car.mesh.position).distanceTo(P.pos);if(far>210||ev.t>150)return crimeEnd(ev,true);
  if(ev.ph===0){if(ev.car){const c=ev.car;if(ev.t<12&&!c.dead&&!c.totaled&&!ev.hit){if(ev.t>ev.veer)c.yaw+=dt*.6*ev.side;if(ev.t>.5&&Math.abs(c.speed)<9)ev.hit=true;else c.speed=21}
        else{c.crook=false;c.speed=0;const p=c.mesh.position,[x,z]=freeSpot(p.x+2.4,p.z+1,0);ev.crook=mkCrook(x,z);ev.crook.alert=true;bark(ev.crook,pick(['Stay back!','Out of my way!']));panicNear(ev.crook);ev.ph=1;ev.t1=ev.t+1.5}}
    else if(ev.t>7){ev.ph=1;ev.t1=ev.t}return}
  if(!k.alive){if(!ev.endT){ev.endT=ev.t+7;for(const c of ev.cops){c.tgt=null;c.st=null;c.alert=false}}if(ev.t>ev.endT)crimeEnd(ev,false);return}
  if(ev.ph===1){if(!ev.pc){if(ev.t>=ev.t1)callCops(ev);return}const pc=ev.pc,d=pc.mesh.position.distanceTo(k.root.position);ev.pcT+=dt;
    if(far<90){G.sirenT2=(G.sirenT2||0)-dt;if(G.sirenT2<=0){G.sirenT2=1.3;const v=clamp(1/(8+pc.mesh.position.distanceTo(P.pos)),.006,.05);A.tone({f:700,to:1450,dur:.65,gain:v,type:'sawtooth',attack:.1});A.tone({f:1450,to:700,dur:.65,gain:v,type:'sawtooth',at:.65,attack:.1})}}
    if(d>17&&ev.pcT<9&&!pc.dead)pc.speed=16;else{pc.speed=0;const p=pc.mesh.position;for(const s of [-1,1]){const[x,z]=freeSpot(p.x+Math.cos(pc.yaw)*s*2.1,p.z-Math.sin(pc.yaw)*s*2.1,0),c=addHuman(COP,x,z);c.ev=true;c.tgt=k;c.role='rush';alertH(c,k.root.position,s<0);ev.cops.push(c)}
      k.act=null;k.tgt=ev.cops[0];alertH(k,ev.cops[0].root.position);ev.ph=2;ev.give=rnd(5,13);ev.hp0=k.hp;ev.brave=Math.random()<.3}return}
  const cops=ev.cops.filter(c=>c.alive&&!(c.prov>0));
  if(ev.ph===2){ev.fight+=dt;if(!cops.length){k.tgt=null;k.st=null;k.alert=false;k.goal={x:k.root.position.x+ev.sg*90*(ev.vert?0:1),z:k.root.position.z+ev.sg*90*(ev.vert?1:0),run:true,sp:5.2};ev.ph=6;ev.endT=ev.t+25;return}
    if(!k.tgt||!k.tgt.alive)k.tgt=cops[0];for(const c of cops)if(!(c.prov>0))c.tgt=k;
    if(!ev.brave&&(k.hp<ev.hp0*.62||ev.fight>ev.give)){k.gaveUp=true;k.pose='handsup';k.tgt=null;k.st=null;k.alert=false;if(k.gun)k.gun.visible=false;bark(k,pick(['I give up! Do not shoot!','Okay! Okay! I am done!']));for(const c of cops){c.tgt=null;c.st=null;c.alert=false}ev.ph=3;ev.t3=0}return}
  if(ev.ph===3){ev.t3+=dt;if(!cops.length){k.gaveUp=false;k.pose=null;k.goal={x:k.root.position.x+ev.sg*90,z:k.root.position.z,run:true,sp:5.2};ev.ph=6;ev.endT=ev.t+25;return}const c=cops[0],kp=k.root.position;
    if(!k.cuffed){c.goal={x:kp.x,z:kp.z,sp:2.8,r:1.25};if(c.root.position.distanceTo(kp)<1.6||ev.t3>14){k.cuffed=true;k.pose='cuffed';bark(c,pick(['You are under arrest.','Hands behind your back.']));A.click(0,2200,.2);A.click(.15,2600,.2);ev.t3=0}}
    else{const cp=ev.pc.mesh.position;k.goal={x:cp.x,z:cp.z,sp:1.7,r:2.7};for(const o of cops)o.goal={x:cp.x,z:cp.z,sp:1.9,r:3.3};if(kp.distanceTo(cp)<3.4||ev.t3>32){drop(k);for(const o of cops)drop(o);ev.cops=[];jailAdd();if(far<60)toast('The police drive the suspect off to the station');crimeEnd(ev,false)}}return}
  if(ev.ph===6&&ev.t>ev.endT)crimeEnd(ev,true)}
function beat(){const mine=W.humans.filter(h=>h.kind==='cop'&&h.beat&&!h.station);for(const h of mine)if((!h.alive&&h.deadT>30)||h.root.position.distanceTo(P.pos)>200)removeHuman(h);if(mine.filter(h=>h.alive).length>=3)return;
  const B=56,R=W.R,i=clamp(Math.round(P.pos.x/B)+pick([-1,0,1]),-R,R),j=clamp(Math.round(P.pos.z/B)+pick([-1,0,1]),-R,R),s=19.2,x=i*B,z=j*B,route=[V3(x-s,0,z-s),V3(x+s,0,z-s),V3(x+s,0,z+s),V3(x-s,0,z+s)];if(Math.random()<.5)route.reverse();
  const q=route.map((p,n)=>[Math.hypot(p.x-P.pos.x,p.z-P.pos.z),n]).sort((a,b)=>b[0]-a[0])[0];if(q[0]<38)return;const h=addHuman(COP,route[q[1]].x,route[q[1]].z);h.beat=true;h.route=route;h.leg=(q[1]+1)%4;h.sight=24}
{const keepers=()=>W.humans.filter(h=>h.kind==='cop'&&(h.beat||h.station||h.ev));
 const _cw=clearWanted;clearWanted=function(){const k=keepers();for(const h of k)h.kind='cop_';_cw();for(const h of k){h.kind='cop';if(!h.tgt){h.alert=false;h.st=null}h.prov=0}};
 const _uw=updateWanted;updateWanted=function(dt){const k=keepers();for(const h of k)h.kind='cop_';const cars=W.cars.filter(c=>c.evCar&&c.kind==='police');for(const c of cars)c.kind='parked';_uw(dt);for(const h of k)h.kind='cop';for(const c of cars)c.kind='police'};
 const _pc=populateCity;populateCity=function(story){_pc(story);if(!story)return;const R=W.R,B=56,n=Math.round(34*(S.peds||1));for(let k=0;k<n;k++){const i=Math.round(rnd(-R,R)),j=Math.round(rnd(-R,R)),s=19.2,x=i*B,z=j*B,route=[V3(x-s,0,z-s),V3(x+s,0,z-s),V3(x+s,0,z+s),V3(x-s,0,z+s)];if(Math.random()<.5)route.reverse();const q=k%4,t=Math.random(),a=route[q],b=route[(q+1)%4],h=addHuman({kind:'ped',sleeves:Math.random()<.4},lerp(a.x,b.x,t),lerp(a.z,b.z,t));h.route=route;h.leg=(q+1)%4}}}

/* =====================================================================================
   6. Fountains, puddles, the pond, and people using the park
   ===================================================================================== */
function bench(w,x,z,ry=0,y0=.2){const s=Math.sin(ry),c=Math.cos(ry);w.box(x,y0+.43,z,1.9,.07,.5,M.wood,{ry,col:false});w.box(x-s*.27,y0+.8,z-c*.27,1.9,.45,.06,M.wood,{ry,col:false});for(const k of [-.8,.8])w.box(x+c*k,y0+.2,z-s*k,.07,.42,.46,M.steel,{ry,col:false})}
function fountain(w,x,z,y,R,top){const wm=waterMat({x,z,r:0,amp:.45,deep:'#1c6a80',shal:'#6fc4d4'}),disc=new T.Mesh(new T.CircleGeometry(R,36),wm);disc.rotation.x=-Math.PI/2;disc.position.set(x,y,z);addWater(w,disc);
  const n=130,im=new T.InstancedMesh(new T.SphereGeometry(.05,6,5),new T.MeshStandardMaterial({color:0xdff4fb,roughness:.08,transparent:true,opacity:.78,emissive:0x2c4750}),n),m4=new T.Matrix4(),sc=V3(),ph=[];im.frustumCulled=false;w.scene.add(im);for(let i=0;i<n;i++)ph.push([Math.random(),Math.random()*6.283,rnd(.5,1),i<46]);let t=0,sp=0;
  w.anim.push(dt=>{const d=Math.hypot(camera.position.x-x,camera.position.z-z);if(d>120){im.visible=false;return}im.visible=true;t+=dt;
    for(let i=0;i<n;i++){const[p0,a,k,up]=ph[i];let px,py,pz,u;if(up){const T_=1.18;u=(t/T_+p0)%1;const tt=u*T_;py=top+5.8*tt-4.9*tt*tt;px=x+Math.cos(a)*k*.55*tt;pz=z+Math.sin(a)*k*.55*tt}else{const T_=.9;u=(t/T_+p0)%1;const tt=u*T_,rr=R*(.82-.62*u);py=y+4.4*tt-4.9*tt*tt;px=x+Math.cos(a)*rr;pz=z+Math.sin(a)*rr}
      sc.setScalar(.7+u*1.1);m4.makeScale(sc.x,sc.y*1.5,sc.z);m4.setPosition(px,Math.max(py,y),pz);im.setMatrixAt(i,m4)}im.instanceMatrix.needsUpdate=true;
    sp-=dt;if(!fountainSound(x,y,z,Math.hypot(P.pos.x-x,P.pos.z-z))&&sp<=0&&d<26&&A.ctx&&!G.paused){sp=.33;A.hiss({f:rnd(2400,3800),type:'bandpass',q:.8,dur:.4,gain:clamp(.5/(4+d),.004,.05)})}});
  /* spray drifts over the rim and pools on the paving */const pm=new T.MeshStandardMaterial({color:0x16242b,roughness:.03,metalness:.2,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  for(let k=0;k<9;k++){const a=k*.7+rnd(0,.5),rr=R+rnd(1.1,4.2),m=new T.Mesh(new T.CircleGeometry(1,18),pm);m.rotation.x=-Math.PI/2;m.rotation.z=rnd(0,3);m.scale.set(rnd(.45,1.3),rnd(.3,.9),1);const px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;m.position.set(px,.215,pz);m.receiveShadow=true;w.scene.add(m)}}
{const _sq=SPECIAL.square;SPECIAL.square=function(w,x,z,S){_sq(w,x,z,S);fountain(w,x,z-6,.86,3.55,2.95);
   const B=[[x-7,z+3,2.2],[x+7,z+3,-2.2],[x-11,z-6,1.57],[x+11,z-6,-1.57],[x,z+9,3.14]];for(const[a,b,r]of B)bench(w,a,b,r);
   people([{x:B[0][0],z:B[0][1],yaw:B[0][2],act:'sit'},{x:B[1][0]-.4,z:B[1][1],yaw:B[1][2],act:'sit'},{x:B[1][0]+.5,z:B[1][1]-.3,yaw:B[1][2],act:'sit',o:{}},{x:B[3][0],z:B[3][1],yaw:B[3][2],act:'sit'},{x:B[4][0],z:B[4][1],yaw:B[4][2],act:'phone'},
     {x:x-4,z:z+1,yaw:1.57,act:'talk'},{x:x-2.8,z:z+1,yaw:-1.57,act:'talk'},{x:x+5,z:z-12,yaw:.4,act:'talk'},{x:x+5.5,z:z-10.9,yaw:3.5,act:'talk'},{x:x-8,z:z-11,yaw:.8,act:'wait'}])};
 const _pk=SPECIAL.park;SPECIAL.park=function(w,x,z,S){_pk(w,x,z,S);fountain(w,x,z,.92,2.55,2.8);
   {const wm=waterMat({x:x+11,z:z-11,r:0,amp:.5,deep:'#1d5a6e',shal:'#4fa3b0'}),p=new T.Mesh(new T.PlaneGeometry(10,7),wm);p.rotation.x=-Math.PI/2;p.position.set(x+11,.262,z-11);addWater(w,p)}
   const B=[[x-6,z-3,1.57],[x+6,z+3,-1.57],[x+3,z-6,0],[x-3,z+6,3.14],[x+11,z-5.6,3.14],[x+4.6,z-11,1.57]];for(const[a,b,r]of B)bench(w,a,b,r);
   w.box(x-12,.6,z-4,1.9,.08,1,M.wood,{col:false});for(const sd of [-1,1])w.box(x-12,.42,z-4+sd*.9,1.9,.06,.4,M.wood,{col:false});
   const ball=new T.Mesh(new T.SphereGeometry(.13,12,10),cm('#e8e4da',.6));ball.castShadow=true;w.scene.add(ball);const pl=[];let bt=0;
   people([{x:B[0][0],z:B[0][1],yaw:B[0][2],act:'sit'},{x:B[1][0],z:B[1][1],yaw:B[1][2],act:'sit'},{x:B[2][0]-.4,z:B[2][1],yaw:0,act:'sit'},{x:B[2][0]+.45,z:B[2][1],yaw:0,act:'sit'},{x:B[4][0],z:B[4][1],yaw:3.14,act:'sit'},{x:B[5][0],z:B[5][1],yaw:1.57,act:'phone'},
     {x:x-9,z:z-9,yaw:.9,act:'talk'},{x:x-8.1,z:z-8.1,yaw:.9+3.14,act:'talk'},{x:x+14,z:z+15,yaw:2.4,act:'talk'},{x:x+13.2,z:z+16,yaw:-.7,act:'talk'},
     {x:x-14,z:z+10,yaw:1.57,act:'play',then:h=>pl[0]=h},{x:x-8,z:z+10,yaw:-1.57,act:'play',then:h=>pl[1]=h},{x:x-15,z:z-2,yaw:1.57,act:'play',then:h=>pl[2]=h},{x:x-10,z:z-1,yaw:-1.57,act:'play',then:h=>pl[3]=h}]);
   w.anim.push(dt=>{const a=pl[0],b=pl[1];if(!a||!b||!a.alive||!b.alive||a.mode||b.mode){ball.position.y=lerp(ball.position.y,.33,Math.min(1,dt*6));return}bt+=dt;const T_=1.5,u=(bt%T_)/T_,fw=Math.floor(bt/T_)%2,A_=(fw?b:a).root.position,B_=(fw?a:b).root.position;ball.position.set(lerp(A_.x,B_.x,u),.2+1.55+Math.sin(u*Math.PI)*1.9,lerp(A_.z,B_.z,u));ball.rotation.x+=dt*5})}}
/* open sea */{const _c=MAPS.city;MAPS.city=function(w,story){_c(w,story);const sea=w.scene.children.find(o=>o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width===700&&o.geometry.parameters.height===1600);if(sea){sea.material=waterMat({amp:1.7,deep:'#0d4a60',shal:'#1f7f95'});(w.waters||(w.waters=[])).push(sea.material)}}}

/* =====================================================================================
   7. Tick
   ===================================================================================== */
{const _u=update;update=function(dt){_u(dt);drillTick(dt);if(!W||W.name!=='city')return;crimeTick(dt);jailTick(dt);
   for(const r of W.robs||[]){const c=r.m&&r.m.clerk;if(!c||!c.alive)continue;if(c.hiding){c.hideT-=dt;if(c.hideT<=0){c.hiding=false;c.back=true;c.goal={x:r.m.post[0],z:r.m.post[1],sp:1.5,r:.5}}}else if(c.back&&Math.hypot(c.root.position.x-r.m.post[0],c.root.position.z-r.m.post[1])<.8){c.back=false;c.goal=null;c.act=c.act0='clerk';c.actFace=r.m.yaw}}}}
