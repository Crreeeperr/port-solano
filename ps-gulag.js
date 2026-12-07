/* Port Solano add-on, loaded before ps-fx.js.
   A. Corrective Colony No. 9: a Siberian prison camp that runs on a clock. Every guard and inmate has a
      name, a temperament, a job, a bunk, needs and a memory, and decides what to do a couple of times a second.
   B. Cutscene camera.
   C. Story mission "Permafrost".
   D. Easter eggs on every map. */
const GUL={cp:0};
const GUL_G=['Sgt. Petrov','Pvt. Sokolov','Cpl. Morozov','Pvt. Lebedev','Pvt. Kozlov','Sgt. Novikov','Pvt. Fedorov','Cpl. Zaitsev','Pvt. Orlov','Pvt. Baranov','Cpl. Denisov','Pvt. Gusev','Pvt. Titov','Sgt. Krylov','Pvt. Belov','Pvt. Yegorov','Pvt. Sidorov','Pvt. Mishin'];
const GUL_Z=['Grisha','Kostya','Vanya','Tolya','Misha the Bear','Lyosha','Pasha','Senya','Borya','Arkady','Fima','Gena','Yura','Zhenya','Kolya Nine-Fingers','Dima','Stas','Ruslan','Timur','Oleg','Vitya','Edik','Lev','Marat','Sava','Nikita','Rodion','Anton','Ilya','Matvei'];
const GUL_CHAT=['Soup was water again.','They say a transfer truck comes Friday.','My brother writes. The letters come half black.','Eleven years. I stopped counting, then I started again.','Keep your bread in your shirt, not your bunk.','Petrov takes cigarettes. Krylov takes teeth.','Minus forty tonight, they say.','Do not look at the towers. They look back.','Who has tea? I trade a needle.','The American does not talk much.','Spring is only a rumour here.'];
const GUL_DICE=['Six and five! Pay up!','Loaded dice, you rat!','Double or nothing.','That is my ration you are rolling for.','Ha! Snake eyes!','One more. One more and I stop.'];
const GUL_RAGE=['I will break your face, dog!','Come here, you pig!','Enough! I have had enough!','You think I am afraid of you?'];
const GUL_DOWN=['On the ground! Stay down!','Down, zek! Down!','Stop resisting!','You want the hole? You get the hole.'];
function gulMats(){if(GUL.m)return GUL.m;const m=GUL.m={};
  m.snow=std(surface('#e3e8ed',.05,(x,h,n)=>{speck(x,n,700,['rgba(170,188,205,.35)','rgba(255,255,255,.5)'],1,3)},1),{roughness:.96});
  m.pack=std(surface('#c4cace',.1,(x,h,n)=>{speck(x,n,1600,['rgba(120,125,128,.4)','rgba(90,84,76,.3)'],1,4)},1.5),{roughness:.95});
  const c=canvas(64),x=c.getContext('2d');x.strokeStyle='#aeb6bd';x.lineWidth=3;for(let i=-64;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();x.beginPath();x.moveTo(i+64,0);x.lineTo(i,64);x.stroke()}
  m.wire=new T.MeshStandardMaterial({map:texOf(c),alphaTest:.3,side:T.DoubleSide,metalness:.5,roughness:.5,transparent:false});
  m.coat=flat('#4a533f',.9);m.sheet=flat('#d9d6cc',.9);m.ember=glow(0xff7a22);return m}
const gulPhase=t=>t<6?'sleep':t<6.4?'wake':t<7.2?'count':t<8?'meal':t<12?'work':t<13?'meal':t<17?'work':t<20?'free':t<20.7?'count':t<21?'bed':'sleep';
const GUL_PH={wake:'Reveille',count:'Count: fall in on the yard',meal:'Mess hall',work:'Work detail',free:'Free time',bed:'Back to barracks',sleep:'Lights out'};
function gulRoom(x,z){return W.rooms&&W.rooms.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)}

/* ---------------------------------------------------------------------------------------------
   A1. The camp itself
   --------------------------------------------------------------------------------------------- */
MAPS.siberia=function(w,story){seed=77;const m=gulMats();
  lighting(w,{key:'siberia',sun:[.4,.42,.5],top:'#7f95ad',hor:'#dfe6ec',sunCol:0xe6eeff,sunI:1.5,hemiTop:0xdbe6f2,hemiBot:0x8a94a0,hemi:.85,fog:'#d5dde4',density:.0085});
  w.bound=150;w.skyLock={wx:'cloudy',t:.4};w.surf=x=>gulRoom(x,w._z)?'wood':'grass';
  w.floor(0,0,640,640,m.snow,0,6);w.floor(0,0,96,72,m.pack,.012,5);w.floor(0,60,7,48,m.pack,.013,5);w.floor(96,-62,112,6,m.pack,.013,5);
  const hut=(cx,cz,sx,sz,h,mat,doors,floor)=>{const g=s=>doors.filter(d=>d[0]===s).map(d=>[d[1],d[2]||1.5]);
    wallRun(w,cx,cz-sz/2,sx,h,'x',mat,g('n'));wallRun(w,cx,cz+sz/2,sx,h,'x',mat,g('s'));wallRun(w,cx-sx/2,cz,sz,h,'z',mat,g('w'));wallRun(w,cx+sx/2,cz,sz,h,'z',mat,g('e'));
    w.floor(cx,cz,sx,sz,floor||M.wood,.03,2);w.box(cx,h+.1,cz,sx+.8,.2,sz+.8,M.corrugated,{s:2});w.box(cx,h+.27,cz,sx+.6,.14,sz+.6,m.snow,{col:false});w.rooms.push({x0:cx-sx/2,x1:cx+sx/2,z0:cz-sz/2,z1:cz+sz/2})};
  const stove=(x,z)=>{w.cyl(x,.5,z,.32,.36,1,M.black,{col:true});w.cyl(x,2.1,z,.07,.07,2.3,M.black);w.box(x,.42,z+.34,.2,.16,.04,m.ember,{col:false})};
  /* fences */
  const fence=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>.1,cx=(x0+x1)/2,cz=(z0+z1)/2;w.box(cx,1.6,cz,ax?len:.04,3.2,ax?.04:len,m.wire,{s:.7,col:false,shadow:false});w.box(cx,3.25,cz,ax?len:.06,.06,ax?.06:len,M.steel,{col:false});
    const b=w.collide(cx,1.6,cz,ax?len:.3,3.2,ax?.3:len,true);b.fence=true;for(let d=0;d<=len+.01;d+=4)w.cyl(x0+(x1-x0)*d/len,1.7,z0+(z1-z0)*d/len,.05,.05,3.4,M.steel,{seg:6})};
  fence(-48,-36,12,-36);fence(16,-36,48,-36);fence(-48,36,-4,36);fence(4,36,48,36);fence(-48,-36,-48,36);fence(48,-36,48,36);
  for(const s of [-1,1]){w.box(s*4,2.4,36,.4,4.8,.4,M.darkwood);w.box(s*2,1.3,36,3.6,2.6,.1,m.wire,{s:.7,col:false});w.collide(s*2,1.3,36,3.6,2.6,.3,true).fence=true}w.box(0,4.9,36,9,.5,.3,M.darkwood,{col:false});
  /* towers */
  for(const[sx,sz]of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=sx*45,z=sz*33;for(const a of [-1.3,1.3])for(const b of [-1.3,1.3])w.box(x+a,4,z+b,.22,8,.22,M.darkwood);w.box(x,8,z,3.4,.2,3.4,M.wood);
    for(const[a,b,ww,dd]of [[0,-1.65,3.4,.08],[0,1.65,3.4,.08],[-1.65,0,.08,3.4],[1.65,0,.08,3.4]])w.box(x+a,8.6,z+b,ww,1,dd,M.darkwood,{col:false});for(const a of [-1.5,1.5])for(const b of [-1.5,1.5])w.box(x+a,9.4,z+b,.12,2.6,.12,M.darkwood,{col:false});
    w.geo(new T.ConeGeometry(2.9,1.2,4),M.corrugated,x,11.2,z,0,Math.PI/4,0);w.box(x-sx*1.55,4,z,.5,8,.06,M.wood,{col:false})}
  /* buildings */
  for(const[cz,door]of [[-18,['s',6]],[4,['e',0]]]){hut(-30,cz,22,10,3.2,M.darkwood,[door]);stove(-30,cz);
    for(const r of [-3.6,3.6])for(let i=0;i<8;i++){const x=-39.5+i*2.7;if(door[0]==='s'&&r>0&&Math.abs(x+24)<1.4)continue;w.box(x,.4,cz+r,.9,.2,2,M.fabric);w.box(x,1.5,cz+r,.9,.1,2,M.fabric,{col:false});for(const a of [-.42,.42])for(const b of [-.95,.95])w.box(x+a,.95,cz+r+b,.06,1.9,.06,M.darkwood,{col:false})}}
  hut(28,-20,24,12,3.4,M.darkwood,[['s',-6]]);for(const x of [20,25,30]){table(w,x,-20,1,6,M.wood);for(const s of [-.8,.8])w.box(x+s,.42,-20,.34,.07,5.8,M.wood,{col:false})}w.box(35,.55,-20,.6,1.1,8,M.wood);for(const z of [-22,-18])w.cyl(35,1.3,z,.3,.26,.4,M.steel);stove(38.6,-25);
  hut(32,6,16,12,3.4,M.brick,[['w',0]],M.concrete);table(w,27.5,1.3,3.4,1,M.wood,.9);table(w,32.5,1.3,3.4,1,M.wood,.9);w.box(30,.5,6,2.2,1,.9,M.steel);w.cyl(30,1.2,6,.45,.45,.06,M.steel,{rx:Math.PI/2});w.box(39.5,1.2,6,.5,2.4,6,M.metal);w.box(36,1.3,10.6,.08,2.6,2.8,m.wire,{s:.7});w.box(36,1.3,1.4,.08,2.6,2.8,m.wire,{s:.7});crate(w,38.6,2,1);crate(w,38.6,10.6,.9);
  hut(30,24,14,10,3.2,M.plaster,[['w',0]],M.tile);for(const x of [25.5,27.7,29.9])w.cyl(x,.6,20.1,.7,.7,1.2,M.steel,{col:true});for(const z of [23,25.6])w.box(29.5,1.35,z,7,1.8,.05,m.sheet,{s:3});w.box(36.6,1.5,24,.5,2,5,m.coat);w.box(36.4,2.6,24,.1,.08,5.4,M.steel,{col:false});
  hut(-30,24,18,10,3.2,M.brick,[['e',0]],M.wood);table(w,-35,21.3,2.2,1,M.darkwood);chair(w,-35,22.3,Math.PI);for(const x of [-27,-25.6,-24.2])w.box(x,1,28.5,1.2,2,.6,M.metal);stove(-38,27.5);w.box(-37.4,1.6,19.3,1.2,.9,.06,M.darkwood,{col:false});
  hut(0,-29,10,8,3.4,M.brick,[['s',0]],M.concrete);w.cyl(-2.5,1.2,-30.5,1,1,2.4,M.black,{col:true});w.box(-2.5,.7,-29.45,.6,.5,.06,m.ember,{col:false});w.cyl(-2.5,6.2,-32,.4,.45,5.6,M.brick);w.geo(new T.ConeGeometry(1.3,.9,9),M.black,3,.45,-27.2);crate(w,4.2,-32.2,.8);
  hut(33,-7,4,4,2.6,M.concrete,[['w',0,1.1]],M.concrete);
  hut(14,26,10,7,3,M.darkwood,[['n',0]]);stove(18,28.5);for(const x of [10.4,12.4,15.6,17.6])w.box(x,.4,28.6,.9,.2,1.6,M.fabric);
  w.box(7,1.2,34,2.2,2.4,2.2,M.darkwood);w.box(7,2.5,34,2.6,.14,2.6,m.snow,{col:false});
  /* yard furniture */
  for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)w.cyl(-12,.16+r*.28,-30.4+i*.34+r*.17,.15,.15,2.2,M.bark,{rz:Math.PI/2,seg:8});w.collide(-12,.45,-29.9,2.2,.9,1.5);w.cyl(-14.4,.3,-27.4,.3,.34,.6,M.bark,{col:true});w.cyl(-11,.3,-26.6,.3,.34,.6,M.bark,{col:true});
  for(const z of [22.5,25])w.box(-8,.42,z,2.6,.08,.4,M.wood,{col:false});w.cyl(0,4,22,.06,.08,8,M.steel,{col:true});w.box(.75,7.4,22,1.4,.8,.03,M.red,{col:false});
  w.cyl(0,3,-6,.07,.09,6,M.darkwood,{col:true});w.geo(new T.ConeGeometry(.3,.5,8),M.steel,.2,5.6,-6,0,0,Math.PI/2);
  for(const[x,z]of [[-18,-11],[18,-11],[0,30],[-20,14],[21,15]]){w.cyl(x,2.6,z,.06,.08,5.2,M.darkwood,{col:true});w.box(x,5.25,z,.3,.1,.3,M.lampWarm,{col:false})}
  for(const z of [30.8,31.6,32.4])w.cyl(38.6,.55,z,.34,.34,1.1,M.contR,{col:true});
  /* motor pool beyond the wire */
  for(const a of [-3,3])for(const b of [-2.4,2.4])w.box(40+a,1.5,-62+b,.2,3,.2,M.darkwood);w.box(40,3.1,-62,7,.16,5.8,M.corrugated,{col:false});for(const z of [-66,-66.8])w.cyl(36.6,.55,z,.34,.34,1.1,M.contB,{col:true});
  /* snow drifts and taiga */
  for(let i=0;i<70;i++){const s=srnd(.8,2.6),x=srnd(-140,140),z=srnd(-140,140);if(Math.abs(x)<50&&Math.abs(z)<38)continue;if(Math.abs(z+62)<5&&x>36)continue;const g=new T.SphereGeometry(s,10,6);g.scale(1,.3,1);w.geo(g,m.snow,x,-.05,z,0,0,0,false)}
  const seg=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)};
  for(let i=0;i<900;i++){const x=srnd(-175,175),z=srnd(-175,175);if(Math.abs(x)<55&&Math.abs(z)<43)continue;if(Math.abs(x)<5&&z>36)continue;if(Math.hypot(x-40,z+62)<9)continue;if(Math.abs(z+62)<5&&x>36)continue;if(seg(x,z,14,-36,38,-58)<3.2)continue;pine(w,x,z,srnd(8,19))}
  w.spawnAt.set(0,0,29);
  w.later.push(()=>{poster(w,'ИСПРАВИТЕЛЬНАЯ КОЛОНИЯ № 9',0,4.9,36.2,8.6,'#e8e0d0',0,'#3a2a20');poster(w,'ТРУД — ДОРОГА ДОМОЙ',0,4.9,35.8,8.6,'#e8e0d0',Math.PI,'#3a2a20');gulPopulate(story);postBuild(w)})};

/* ---------------------------------------------------------------------------------------------
   A2. The people. Everything they do goes through gulGo(): walk somewhere, then take up a pose.
   --------------------------------------------------------------------------------------------- */
function gulGo(h,key,x,z,o={}){if(h.task===key)return false;h.task=key;if(h.onBed){const p=h.root.position;p.set(h.onBed[0],0,h.onBed[1]);h.baseY=0;h.onBed=null}
  h.act=null;h.wk=null;h.actFace=undefined;h.dest=Object.assign({x,z,t:0,done:false},o);h.goal={x,z,sp:o.sp||1.5,run:!!o.run,r:.5};h.path=null;if(o.th)(h.zk||h.gd).th=o.th;return true}
function gulDist(a,b){const p=a.root.position,q=b.root?b.root.position:b;return Math.hypot(p.x-q.x,p.z-q.z)}
/* can this person see that point: range, a cone in front of the face, then a ray that ignores chain-link */
function gulSees(h,pt,range=16,fov=.2){if(!h.alive||h.stun>0||(h.gd&&h.gd.asleep))return false;const p=h.root.position,dx=pt.x-p.x,dz=pt.z-p.z,d=Math.hypot(dx,dz);if(d>range||Math.abs(pt.y-p.y-1.4)>3.2)return false;const yaw=h.root.rotation.y;if(d>1.8&&(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d<fov)return false;
  const e=V3(p.x,p.y+1.55,p.z),v=V3(pt.x,pt.y,pt.z).sub(e);let l=v.length();v.normalize();for(let i=0;i<5;i++){const b=W.ray(e,v,l-.25);if(!b)return true;if(!(b.box&&b.box.fence))return false;e.addScaledVector(v,b.t+.4);l-=b.t+.4;if(l<.4)return true}return false}
function gulSeesP(h,range){return gulSees(h,P.eye(),range*(P.crouch>.5?.6:1))}
function gulWatched(h,g){const c=h.chest();for(const o of g.guards)if(o.alive&&o.gd.on&&!o.gd.tower&&gulSees(o,c,17))return o;return null}
function gulClaim(list,h){if(h.spot&&list.includes(h.spot))return h.spot;gulFree(h);const s=list.find(s=>!s.by||!s.by.alive||s.by.spot!==s);if(s){s.by=h;h.spot=s}return s}
function gulFree(h){if(h.spot){if(h.spot.by===h)h.spot.by=null;h.spot=null}}
function gulArc(a,b){const n=9,pts=[];for(let i=0;i<=n;i++){const p=a.clone().lerp(b,i/n);if(i&&i<n)p.add(V3(rnd(-.09,.09),rnd(-.09,.09),rnd(-.09,.09)));pts.push(p)}const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xbfe6ff,toneMapped:false}));W.scene.add(l);W.gul.arcs.push({l,t:.3})}

function gulPopulate(story){const g=W.gul={all:[],zeks:[],guards:[],clock:story?6.6:16.5,hold:null,phase:null,arcs:[],sl:[],lamps:[],script:false,fire:null,t:0,night:false};
  const S=g.spots={count:[],seat:[],dice:[],talk:[],bench:[],stove:[],bunk:[],quart:[],shovel:[[-10,2],[10,-3],[-14,15],[14,20],[3,-13],[-4,28],[20,-9]],walk:[[-13,-4],[13,-4],[13,17],[-13,17]]};
  for(let r=0;r<3;r++)for(let i=0;i<10;i++)S.count.push({x:-9+i*2,z:10+r*2});
  for(const x of [20,25,30])for(const s of [-.8,.8])for(const z of [-22.4,-21.2,-20,-18.8,-17.6])S.seat.push({x:x+s,z,f:s<0?Math.PI/2:-Math.PI/2});
  for(let i=0;i<6;i++){const a=i/6*6.283;S.dice.push({x:8+Math.sin(a)*1.25,z:11+Math.cos(a)*1.25,f:a+Math.PI})}
  for(const[x,z]of [[-7,7],[4,-12],[20,15],[6,27],[22,-9]])for(let i=0;i<3;i++){const a=i/3*6.283+x;S.talk.push({x:x+Math.sin(a)*.9,z:z+Math.cos(a)*.9,f:a+Math.PI})}
  for(const[x,z]of [[-8.7,22.5],[-7.3,22.5],[-8.7,25],[-7.3,25]])S.bench.push({x,z,f:Math.PI});
  for(const cz of [-18,4])for(let i=0;i<5;i++){const a=i/5*6.283;S.stove.push({x:-30+Math.sin(a)*1.5,z:cz+Math.cos(a)*1.5,f:a+Math.PI})}
  for(const[cz,sd]of [[-18,1],[4,0]])for(const r of [-3.6,3.6])for(let i=0;i<8;i++){const x=-39.5+i*2.7;if(sd&&r>0&&Math.abs(x+24)<1.4)continue;S.bunk.push({x,z:cz+r,sx:x,sz:cz+r-Math.sign(r)*1.6})}
  for(const x of [10.4,12.4,15.6,17.6])S.quart.push({x,z:27.2,f:Math.PI});for(const x of [10.5,12.5,14,15.5,17.5])S.quart.push({x,z:24.4,f:0});
  /* inmates */
  const jobs=['stoke','carry','chop','chop','chop','carry','carry','shovel','shovel','shovel','shovel','shovel','bench','bench','bench','bench','bench','bench','wash','wash','wash','wash','cook','cook','shovel','shovel','sweep','sweep','sweep','sweep'];
  GUL_Z.forEach((name,i)=>{const b=S.bunk[i],h=addHuman({kind:'ped',armed:false,sleeves:true,name,shirt:pick(['#5a6166','#62685f','#555b63','#6a6a60']),pants:pick(['#474c50','#4f5348']),cap:Math.random()<.75?pick(['#3a3f42','#4a4038','#2e3236']):undefined},b.sx,b.sz,0);
    h.zk={i,name,num:590+i,job:jobs[i],bunk:b,temper:Math.random(),nerve:Math.random(),lazy:Math.random(),greed:Math.random(),social:Math.random(),snitch:Math.random()<.12,cold:rnd(0,.4),hunger:rnd(.2,.6),grudge:{},th:'',ph:null,re:0};
    h.tk=rnd(0,2);g.zeks.push(h);g.all.push(h)});
  g.zeks[0].zk.temper=.15;g.zeks[0].zk.lazy=.1;g.zeks[1].zk.temper=.1;g.zeks[1].zk.snitch=false;g.zeks[1].zk.job='bench';g.zeks[0].zk.snitch=false;
  /* guards: post, shift, patrol points */
  const GO={kind:'cop',gun:'ak',hp:120,accuracy:.3,dmg:6,shirt:'#4f5843',pants:'#3c4333',cap:'#5a4a36',vest:'#3a4131',sleeves:true,speed:2.4};
  const posts=[['yard','day',[[-15,-6],[15,-6],[15,18.5],[-15,18.5]]],['yard','day',[[15,18.5],[15,-6],[-15,-6],[-15,18.5]]],['perimeter','day',[[-43,-34.5],[43,-34.5],[43,31],[-43,31]]],['gate','day',[[-2.6,33.4,Math.PI]]],
    ['workshop','day',[[26,9],[35,9],[38.4,6],[35,3],[26,3]]],['laundry','day',[[25,27.4],[34.5,27.4],[34.5,21.6],[25,21.6]]],['boiler yard','day',[[0,-22],[-7,-14],[6,-14]]],['guardhouse door','day',[[-19.4,17],[-19.4,31]]],
    ['perimeter','night',[[43,31],[43,-34.5],[-43,-34.5],[-43,31]]],['perimeter','night',[[-43,-34.5],[43,-34.5],[43,31],[-43,31]]],['yard','night',[[-15,-6],[15,-6],[15,18.5],[-15,18.5]]],['gate','night',[[2.6,33.4,Math.PI]]],['boiler yard','night',[[0,-22],[-7,-14],[6,-14]]],['barracks watch','night',[[-17,-11],[-17,8]]]];
  let n=0;const mk=(o,x,z,yaw,D,y)=>{const h=addHuman(Object.assign({},GO,o,{name:D.name}),x,z,yaw||0,y);h.gd=Object.assign({id:n++,strict:Math.random(),lazy:Math.random(),cruel:Math.random(),warm:rnd(.5,1),leg:0,wait:0,th:'',on:true},D);h.tk=rnd(0,2);h.sight=22;g.guards.push(h);g.all.push(h);return h};
  posts.forEach((p,i)=>{const q=S.quart[i%S.quart.length];mk({},q.x,q.z,0,{name:GUL_G[i],post:p[0],shift:p[1],route:p[2],q})});
  for(const[sx,sz,i]of [[-1,-1,14],[1,-1,15],[-1,1,16],[1,1,17]])mk({},sx*45,sz*33,Math.atan2(-sx,-sz),{name:GUL_G[i],post:'tower',tower:true,shift:'both',strict:.9},8.1).hold=true;
  g.lt=mk({gun:'glock',cap:'#2f3530'},-35,22.3,Math.PI,{name:'Lt. Zharov',post:'duty officer',shift:'both',lt:true,lazy:.95,strict:.3});
  g.boss=mk({gun:'deagle',shirt:'#2f3530',pants:'#23282a',vest:undefined,cap:'#2a2f2c',scale:1.06,hp:160},14,25,0,{name:'Col. Volkov',post:'commandant',shift:'both',boss:true,strict:1,cruel:.8,lazy:0});
  addHuman({kind:'npc',shirt:'#d9d4c8',pants:'#474c50',name:'Cook'},37.6,-20,-Math.PI/2);
  /* a few men who already hate a particular guard */
  g.zeks.slice().sort((a,b)=>b.zk.temper-a.zk.temper).slice(0,4).forEach(h=>{h.zk.temper=Math.max(h.zk.temper,.8);h.zk.grudge[pick(g.guards.filter(o=>!o.gd.tower&&!o.gd.lt&&!o.gd.boss)).gd.id]=rnd(.25,.5)});
  /* the cut in the wire, searchlights, lamps, snow, dice */
  {const geo=new T.BoxGeometry(4,3.2,.04),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5.7,uv.getY(i)*4.6);const mesh=new T.Mesh(geo,GUL.m.wire);mesh.position.set(14,1.6,-36);W.scene.add(mesh);const box=W.collide(14,1.6,-36,4,3.2,.3,true);box.fence=true;g.cut={mesh,box,done:false}}
  for(const[sx,sz]of [[-1,-1],[1,-1],[-1,1],[1,1]]){const l=new T.SpotLight(0xdfeaff,0,95,.1,.5,1.2);l.position.set(sx*45,9.6,sz*33);const cone=new T.Mesh(new T.ConeGeometry(1,1,20,1,true),new T.MeshBasicMaterial({color:0x8fa4c8,transparent:true,opacity:.022,toneMapped:false,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));cone.geometry.translate(0,-.5,0);cone.geometry.rotateX(-Math.PI/2);cone.position.copy(l.position);W.scene.add(l,l.target,cone);g.sl.push({l,cone,sx,sz,ph:rnd(0,6),at:V3()})}
  for(const[x,z]of [[-18,-11],[18,-11],[0,30]]){const l=new T.PointLight(0xffd9a0,0,26,1.6);l.position.set(x,5,z);W.scene.add(l);g.lamps.push(l)}
  {const N=2600,pos=new Float32Array(N*3);for(let i=0;i<N*3;i++)pos[i]=Math.random()*44;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
    g.snowM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},cam:{value:V3()},a:{value:.8}},vertexShader:'uniform float t;uniform vec3 cam;void main(){vec3 q=position;q.y-=t*1.7;q.x+=sin(t*.7+position.z)*.6+t*.8;q.z+=cos(t*.5+position.x)*.4;q=mod(q-cam,vec3(44.))-vec3(22.)+cam;vec4 mv=viewMatrix*vec4(q,1.);gl_PointSize=clamp(46./-mv.z,1.,7.);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,1.,1.,a*(1.-d*1.6));}'});
    const o=new T.Points(geo,g.snowM);o.frustumCulled=false;W.scene.add(o)}
  g.dice=[0,1].map(i=>{const d=new T.Mesh(new T.BoxGeometry(.07,.07,.07),flat('#f2efe6',.5));d.position.set(8+i*.16-.08,.05,11);W.scene.add(d);return d});g.diceT=4;g.chatT=5;
  W.anim.push(gulTick)}

/* ----- what an inmate decides ----- */
function zekThink(h,g){const Z=h.zk,p=h.root.position,ph=g.phase,out=!gulRoom(p.x,p.z);if(h.busy)return;
  Z.cold=clamp(Z.cold+(out?.035:-.2),0,1);Z.hunger=clamp(Z.hunger+.006,0,1);
  /* misery turns into a grudge against whichever guard is closest */
  {let near=null,nd=30;for(const o of g.guards)if(o.alive&&!o.gd.tower){const d=gulDist(h,o);if(d<nd){nd=d;near=o}}if(near&&out)Z.grudge[near.gd.id]=(Z.grudge[near.gd.id]||0)+.004*(Z.cold+Z.hunger)*(.3+Z.temper)}
  if(ph!==Z.ph){Z.ph=ph;h.task=null;Z.slack=0;Z.re=0;gulFree(h)}
  if(ph!=='sleep'&&ph!=='bed'&&zekRage(h,g))return;
  /* a snitch who sees the American somewhere he should not be goes and tells a guard */
  if(Z.snitch&&g.tres&&G.mode==='story'&&gulSeesP(h,12)&&!g.tip){g.tip={x:P.pos.x,z:P.pos.z,t:14};Z.th='The American is where he should not be. That is worth a ration.';return}
  const S=g.spots;
  if(ph==='sleep'||ph==='bed'){const b=Z.bunk;gulGo(h,'bunk',b.sx,b.sz,{act:'prone',face:0,tp:[b.x,b.z,.52],th:pick(['Sleep. Tomorrow is the same day.','Count the days. Do not count the years.','Dreamed of bread again.'])});return}
  if(ph==='wake'){gulGo(h,'wake',Z.bunk.sx,Z.bunk.sz,{face:0,th:'Up. Before the boot finds me.'});return}
  if(ph==='count'){const s=S.count[Z.i];gulGo(h,'count',s.x,s.z,{face:Math.PI,sp:2.2,th:Z.cold>.6?'Count faster, I cannot feel my feet.':'Stand straight. Eyes front. Be nobody.'});return}
  if(ph==='meal'){const s=S.seat[Z.i];gulGo(h,'meal',s.x,s.z,{act:'sit',face:s.f,sp:1.9,th:'Soup. Eat slow, make it last.',fn:()=>{Z.hunger=0}});return}
  if(ph==='work'){
    if(Z.slack>0){Z.slack-=1.8;const w=gulWatched(h,g);if(w){Z.slack=0;h.task=null;Z.th=w.gd.name+' is looking. Back to it.'}else if(Z.slack<=0)h.task=null;else return}
    else if(h.dest&&h.dest.done&&Z.lazy>.35&&Math.random()<Z.lazy*.1&&!gulWatched(h,g)){Z.slack=rnd(9,18);h.wk=null;h.slacking=true;Z.th='Nobody is looking. Rest the hands.';return}
    h.slacking=false;const j=Z.job,k=Z.i;
    if(j==='chop'){const a=[[-13.6,-27.4,-1.2],[-10.2,-26.6,2],[-13,-25.6,.2]][k%3];gulGo(h,'job',a[0],a[1],{face:a[2],anim:'chop',th:'Swing. Split. Stack. Do not think.'})}
    else if(j==='carry'){Z.re-=1.8;if(Z.re<=0&&(!h.dest||h.dest.done)){Z.leg=!Z.leg;Z.re=5;h.task=null;gulGo(h,'job',Z.leg?-.6+k%3*.6:-11+k%3*.5,Z.leg?-23.6:-25.2,{th:Z.leg?'Wood to the boiler. At least it is warm there.':'Back for another armful.'})}}
    else if(j==='shovel'||j==='sweep'){Z.re-=1.8;if(Z.re<=0){Z.re=rnd(18,30);h.task=null;const s=j==='shovel'?pick(S.shovel):[Z.bunk.sx+rnd(-2,2),Z.bunk.sz];gulGo(h,'job',s[0]+rnd(-2,2),s[1]+rnd(-1,1),{anim:'shovel',face:rnd(0,6),th:j==='shovel'?'Shovel the snow so it can fall again.':'Sweep. Out of the wind, at least.'})}}
    else if(j==='bench')gulGo(h,'job',25.6+(k%6)*1.5,2.4,{face:Math.PI,anim:'hammer',th:'Crates for a factory none of us will see.'});
    else if(j==='wash')gulGo(h,'job',25.5+(k%4)*1.5,21.4,{face:Math.PI,anim:'stir',th:'Their coats. Their sheets. Our hands.'});
    else if(j==='stoke')gulGo(h,'job',-.9,-29.6,{face:-Math.PI/2,anim:'shovel',th:'Warmest job in the camp. Do not lose it.'});
    else if(j==='cook')gulGo(h,'job',37.6,k%2?-22.6:-17.4,{face:-Math.PI/2,anim:'stir',th:'One cabbage, thirty men.'});
    return}
  /* free time: weigh up what is worth doing, look again every so often */
  Z.re-=1.8;if(Z.re>0)return;Z.re=rnd(28,55);h.task=null;gulFree(h);
  const opt=[['warm',Z.cold*1.5],['dice',Z.greed*.9+rnd(0,.35)],['talk',Z.social*.85+rnd(0,.35)],['walk',.35+rnd(0,.35)],['bench',.25+rnd(0,.3)]].sort((a,b)=>b[1]-a[1]);
  for(const[o]of opt){if(o==='walk'){const i=Z.i%4,s=S.walk[i];Z.walk=i;gulGo(h,'walk',s[0],s[1],{th:'Walk. Blood moves, cold stays out.',fn:()=>{Z.re=0}});return}
    const s=gulClaim(S[o==='warm'?'stove':o],h);if(!s)continue;gulGo(h,o,s.x,s.z,{act:o==='dice'?'kneel':o==='talk'?'talk':o==='bench'?'sit':null,face:s.f,th:o==='warm'?'Stove first. Everything else after.':o==='dice'?'Two rations on the next roll.':o==='talk'?'News is the only thing they cannot ration.':'Sit. Watch. Remember who talks to whom.'});return}}
/* attack only when it can be got away with, unless the temper is past caring */
function zekRage(h,g){const Z=h.zk;let best=null,bv=0;for(const o of g.guards)if(o.alive&&!o.gd.tower&&!o.gd.fight){const v=Z.grudge[o.gd.id]||0;if(v>bv){bv=v;best=o}}
  if(!best||bv<1.1-Z.temper*.7||g.script==='calm')return false;if(gulDist(h,best)>18||!best.gd.on)return false;let n=0;for(const o of g.guards)if(o!==best&&o.alive&&o.gd.on&&!o.gd.tower&&gulDist(o,best)<11)n++;
  if(n>0&&Z.temper<.82){Z.th=`${best.gd.name}. Not with ${n>1?'that many':'another one'} standing by him. Later.`;return false}
  gulFight(h,best);return true}
function gulFight(h,o){const g=W.gul;if(h.busy||o.gd.fight||!h.alive||!o.alive)return;h.busy=true;h.onBed=null;gulFree(h);h.act=null;h.wk=null;h.dest=null;h.task=null;h.zk.th='Enough.';h.fight={o,st:'go',t:0};o.gd.fight=h;o.gd.th=h.zk.name+' is coming at me.';bark(h,pick(GUL_RAGE));
  for(const q of g.zeks)if(q!==h&&q.alive&&!q.busy&&gulDist(q,h)<16){q.zk.th=q.zk.nerve<.4?'Do not look. Do not be near it.':q.zk.temper>.6?'Hit him! Hit him for all of us!':h.zk.name+' has lost his mind.';if(q.zk.nerve<.4&&!q.onBed){const a=Math.atan2(q.root.position.x-h.root.position.x,q.root.position.z-h.root.position.z);q.task=null;gulGo(q,'away',q.root.position.x+Math.sin(a)*5,q.root.position.z+Math.cos(a)*5,{sp:2.6})}}}
function gulFightTick(h,dt,g){const F=h.fight,o=F.o,p=h.root.position,q=o.root.position;F.t+=dt;
  const end=()=>{h.fight=null;h.busy=false;h.pose=null;h.goal=null;h.task=null;if(o.gd.fight===h)o.gd.fight=null;o.gd.escort=null;o.task=null};
  if(!h.alive||!o.alive||o.prov>0){end();return}const face=Math.atan2(p.x-q.x,p.z-q.z);
  if(F.st==='go'){h.goal={x:q.x,z:q.z,sp:4.6,run:true,r:1.25};o.goal={x:q.x,z:q.z,r:9,face};if(gulDist(h,o)<1.5){F.st='swing';F.t=0;F.n=0;F.dur=1.1+(1-o.gd.strict)*1.3}else if(F.t>14)end()}
  else if(F.st==='swing'){h.goal={x:p.x,z:p.z,r:9,face:face+Math.PI};const c=(F.t*1.9)%1,pa=h.parts,e=Math.sin(c*Math.PI),sd=Math.floor(F.t*1.9)%2;
    if(!pa.armR.userData.gone){pa.armR.rotation.set(-1.15-(sd?0:e*.5),0,-.25);pa.foreR.rotation.x=-1.95+(sd?0:e*1.75)}if(!pa.armL.userData.gone){pa.armL.rotation.set(-1.15-(sd?e*.5:0),0,.25);pa.foreL.rotation.x=-1.95+(sd?e*1.75:0)}
    if(Math.floor(F.t*1.9)>F.n){F.n++;o.stun=.25;if(gulDist(h,P.pos)<26)try{A.punch(false)}catch(e){}}
    if(F.t>F.dur){F.st='tazed';F.t=0;gulArc(o.chest(),h.chest());taze(h,5.5);bark(o,pick(GUL_DOWN));o.gd.th='Stun gun. Every time. They never learn.';
      for(const z of g.zeks)if(z!==h&&z.alive&&gulDist(z,h)<20&&gulSees(z,h.chest(),20,-.2))z.zk.grudge[o.gd.id]=(z.zk.grudge[o.gd.id]||0)+.12+z.zk.social*.14}}
  else if(F.st==='tazed'){h.goal=null;o.goal={x:q.x,z:q.z,r:9,face};if(F.t>5.6){F.st='walk';F.t=0;h.pose='cuffed';o.gd.escort=h;o.gd.th='To the hole with him.';h.zk.th='The hole. Three days of dark.'}}
  else if(F.st==='walk'){h.goal={x:33.4,z:-7,sp:1.5,r:.6};o.goal={x:p.x,z:p.z,sp:1.9,r:1.8};if(Math.hypot(p.x-33.4,p.z+7)<1||F.t>70){if(F.t>70){p.x=33.4;p.z=-7}F.st='hole';F.t=0;h.pose=null;h.goal=null;h.act='sit';o.gd.fight=null;o.gd.escort=null;o.goal=null;o.task=null}}
  else if(F.st==='hole'){if(F.t>45){const Z=h.zk;Z.grudge[o.gd.id]=.15;if(Z.nerve<.5){Z.temper*=.8;Z.th='Never again. Not for anyone.'}else Z.th='Worth it. I would do it twice.';end()}}}

/* ----- what a guard decides ----- */
function grdThink(h,g){const D=h.gd,p=h.root.position,nt=g.night;D.on=D.shift==='both'||(nt?D.shift==='night':D.shift==='day');
  if(h.prov>0||h.alert){D.th='Contact! Weapons free!';h.goal=null;h.dest=null;h.task=null;return}if(D.fight||D.escort||D.tower&&(D.th=nt?'Sweep left. Sweep right. Nothing moves at night but us.':'Thirty heads in the yard. Keep counting.'))return;
  const out=!gulRoom(p.x,p.z);D.warm=clamp(D.warm+(out?-.012:.12),0,1);
  if(D.lt){const c=g.phase==='count';D.asleep=!c&&(nt||g.clock>=13&&g.clock<17);if(c)gulGo(h,'count',0,6.5,{face:0,sp:2,th:`Twenty-eight, twenty-nine... ${g.zeks.filter(z=>z.alive).length}. Close enough to write down.`});else gulGo(h,'desk',-35,22.3,{act:'sit',face:Math.PI,th:D.asleep?'Zzz...':'Forms in triplicate for a camp nobody admits exists.'});if(D.asleep)D.th='Zzz...';return}
  if(D.boss){const insp=g.clock>=9&&g.clock<9.8||g.clock>=15&&g.clock<15.8||g.phase==='count'&&g.clock<8;if(g.phase==='count'&&g.clock<8)gulGo(h,'count',2.5,6.5,{face:0,th:'Look at them. Not one would last a week outside the wire.'});else if(insp){if(!h.dest||h.dest.done){D.leg=(D.leg+1)%4;const s=g.spots.walk[D.leg];h.task=null;gulGo(h,'insp',s[0]*1.2,s[1],{sp:1.3,th:'An inspection keeps the guards honest and the prisoners quiet.'})}}else gulGo(h,'office',14,25,{face:Math.PI,th:nt?'Moscow wants numbers. I give them numbers.':'Whoever paid to lose the American paid well.'});return}
  /* things that override routine, most urgent first */
  if(g.fire&&D.on){if(D.post==='gate'){D.th='A fire is how you empty a gate. I stay.'}else if(D.post==='boiler yard'){D.th='The boiler does not guard itself. Let the others carry buckets.'}else{gulGo(h,'fire',g.fire.x+Math.sin(D.id)*4,g.fire.z-3-Math.cos(D.id)*2,{run:true,sp:4.4,face:0,th:'Fire! Buckets, sand, anything!'});return}}
  if(D.resp){const r=D.resp;r.t-=1.8;if(r.t<=0||!r.h.fight){D.resp=null;h.task=null}else{gulGo(h,'resp'+r.h.zk.i,r.h.root.position.x+2,r.h.root.position.z+1.5,{run:true,sp:4.2,th:'Backing up '+r.o.gd.name+'.'});return}}
  if(D.inv){const v=D.inv;v.t-=1.8;if(v.t<=0){D.inv=null;h.task=null;D.th='Nothing. Wind, or nerves.'}else{gulGo(h,'inv'+v.k,v.x,v.z,{sp:2.6,run:true,face:rnd(0,6),th:v.why});if(h.dest.done)h.goal={x:p.x,z:p.z,r:9,face:h.root.rotation.y+1.9};return}}
  if(!D.on){gulGo(h,'off',D.q.x,D.q.z,{act:D.q.z>26?'prone':'sit',face:D.q.f,tp:D.q.z>26?[D.q.x,D.q.z+1.4,.52]:null,th:pick(['Off shift. Tea, then sleep.','Six more months and I transfer out.','Wrote home. Said the food is fine.'])});D.warm=1;return}
  /* a fight nearby: go and back up the man in it */
  for(const z of g.zeks)if(z.fight&&z.fight.st!=='hole'&&z.fight.st!=='walk'&&z.fight.o!==h&&gulDist(h,z)<30&&D.post!=='gate'){D.resp={h:z,o:z.fight.o,t:14};return}
  if(g.tip&&!g.tip.taken&&gulDist(h,g.tip)<45){g.tip.taken=true;D.inv={x:g.tip.x,z:g.tip.z,t:g.tip.t,k:'t',why:'An inmate says the American is sneaking about. We shall see.'};return}
  /* the armed stranger */
  if(!g.script&&G.mode!=='story'&&!G.dead){if(P.cur&&P.cur!=='taser'&&gulSeesP(h,18)){D.warn=(D.warn||0)+1.8;D.th='Armed man inside the wire!';if(D.warn<2.5){bark(h,'Drop the weapon! Now!');toast(D.name+': “Drop the weapon! Now!” · put it away or they open fire')}h.goal={x:p.x,z:p.z,r:9,face:Math.atan2(P.pos.x-p.x,P.pos.z-p.z)};if(D.warn>5){h.prov=60;for(const o of g.guards)if(o.alive&&gulDist(o,h)<60)o.prov=60}return}D.warn=0}
  /* a slacker in plain sight */
  if(!D.scold&&D.strict>.35)for(const z of g.zeks)if(z.slacking&&z.alive&&!z.busy&&gulDist(h,z)<16&&gulSees(h,z.chest(),16)){D.scold={z,t:12};break}
  if(D.scold){const z=D.scold.z;D.scold.t-=1.8;if(!z.alive||z.busy||D.scold.t<=0){D.scold=null;h.task=null}else if(gulDist(h,z)<2.4){bark(h,pick(['Back to work!','You! Hands moving!','Did I say rest?']));z.zk.slack=0;z.slacking=false;z.task=null;z.zk.grudge[D.id]=(z.zk.grudge[D.id]||0)+.22;if(D.cruel>.65){z.stun=.7;z.zk.grudge[D.id]+=.3;D.th='A boot teaches faster than a word.'}else D.th='Lazy, the lot of them.';z.zk.th=D.cruel>.65?D.name+' will pay for that.':'Yes, citizen chief. Working.';D.scold=null;h.task=null}else{h.task=null;gulGo(h,'scold',z.root.position.x,z.root.position.z,{sp:2.6,th:z.zk.name+' is standing about. Not on my shift.'});return}}
  /* frozen through: take a break, but only if somebody else has eyes on the yard */
  if(D.brk>0){D.brk-=1.8;if(g.boss.alive&&gulDist(h,g.boss)<22&&!gulRoom(g.boss.root.position.x,g.boss.root.position.z)){D.brk=0;D.th='The Colonel. Look busy.'}else{gulGo(h,'brk',D.q.x,D.q.z-1,{face:D.q.f,th:'Ten minutes by the stove. '+(D.cover||'Somebody')+' has the yard.'});return}h.task=null}
  if(D.warm<.12&&D.post!=='gate'&&D.lazy>.3){const c=g.guards.find(o=>o!==h&&o.alive&&o.gd.on&&!o.gd.tower&&!(o.gd.brk>0)&&!o.gd.lt&&!o.gd.boss&&gulDist(o,h)<40);if(c){D.brk=rnd(18,28);D.cover=c.gd.name;return}D.th='Cannot feel my hands, and nobody to cover. Stay.'}
  /* routine: walk the post, stop and look about at each point */
  const R=D.route,pt=R[D.leg%R.length];if(gulGo(h,'p'+D.leg,pt[0],pt[1],{face:pt[2],sp:1.5})){D.wait=rnd(2,5)+D.lazy*5;D.th=({yard:['Thirty of them, eight of us. Never forget the arithmetic.','Watch the hands, not the faces.'],perimeter:['Wire is tight. Posts are sound. Again.','Tracks in the snow would show. There are none.'],gate:['Nothing in, nothing out.','Truck is due Friday.'],workshop:['Count the tools in, count the tools out.','A file is a key if you give them time.'],laundry:['Guarding wet sheets. Thirty years of training.','At least it is warm in here.'],'boiler yard':['Coal is low again.','The stoker is too comfortable in there.'],'guardhouse door':['The Lieutenant is asleep again. Somebody has to stand here.','Keys, rifles, vodka: all behind this door.'],'barracks watch':['Listen for the bunks. Quiet is good. Too quiet is not.','Doors shut. Stoves banked.']})[D.post]?.[D.id%2]||'On post.'}
  else if(h.dest.done){D.wait-=1.8;if(R.length>1&&D.wait<=0){D.leg=(D.leg+1)%R.length;h.task=null}else if(pt[2]===undefined&&Math.random()<.5)h.goal={x:p.x,z:p.z,r:9,face:h.root.rotation.y+rnd(-1.6,1.6)}}}

/* ----- every frame ----- */
function gulBell(ph){const g=W.gul;if(G.mode==='menu')return;try{for(let i=0;i<3;i++){A.tone({f:1180,to:1150,dur:.9,gain:.07,at:i*.5,type:'triangle'});A.tone({f:2710,dur:.5,gain:.03,at:i*.5})}}catch(e){}
  if(!g.script&&!G.cine&&G.mode!=='menu'){const hh=Math.floor(g.clock),mm=Math.floor((g.clock%1)*60);toast(`${hh<10?'0':''}${hh}:${mm<10?'0':''}${mm} · ${GUL_PH[ph]}`)}}
function gulAnim(h,t){const k=h.wk,p=h.parts;if(!k||h.stun>0||!h.alive)return;const s=Math.sin(t*(k==='hammer'?8:k==='chop'?3.4:2.6)+h.walk);let a=-1,f=-.5,tx=0;
  if(k==='chop'){a=-1.7+s*1.15;f=-.35;tx=.28-s*.25}else if(k==='shovel'){a=-.85+s*.45;f=-.7;tx=.5+s*.12}else if(k==='hammer'){a=-1.25+s*.4;f=-.9;tx=.15}else{a=-1.05;f=-.8+s*.25;tx=.2}
  for(const n of ['R','L']){if(k==='hammer'&&n==='L')continue;const arm=p['arm'+n],fo=p['fore'+n];if(arm.userData.gone||fo.userData.gone)continue;arm.rotation.set(a,0,(n==='L'?1:-1)*(k==='stir'?s*.3-.2:-.18));fo.rotation.x=f}if(!p.torso.userData.gone)p.torso.rotation.x=tx}
function gulTick(dt){const g=W.gul;if(!g)return;g.t+=dt;
  if(g.hold!=null)g.clock=g.hold;else g.clock=(g.clock+dt/42*(g.phase==='sleep'?3.5:1))%24;const ph=gulPhase(g.clock);if(ph!==g.phase){const first=g.phase===null;g.phase=ph;if(!first)gulBell(ph)}
  W.skyLock.t=((g.clock+1.5)/24)%1;g.night=g.clock>=19.3||g.clock<5.3;const dark=clamp((typeof SKY!=='undefined'&&SKY.dark)||0,0,1);
  for(const l of g.lamps)l.intensity=dark*2.4;g.snowM.uniforms.t.value+=dt;g.snowM.uniforms.cam.value.copy(camera.position);g.snowM.uniforms.a.value=.35+.5*(1-dark);
  for(const s of g.sl){const on=dark>.3;s.l.intensity=on?5:0;s.cone.visible=on;if(!on)continue;const t=g.t;s.at.set(s.sx*45-s.sx*(24+17*Math.sin(t*.21+s.ph)),0,s.sz*33-s.sz*(17+12*Math.sin(t*.33+s.ph*2)));s.l.target.position.copy(s.at);const d=s.cone.position.distanceTo(s.at);s.cone.lookAt(s.at);s.cone.scale.set(d*.11,d*.11,d)}
  if(g.fire&&Math.random()<dt*20)particle(V3(g.fire.x+rnd(-1,1),rnd(.6,1.8),g.fire.z+rnd(-.5,.5)),V3(rnd(-.3,.3),rnd(1,2.6),rnd(-.3,.3)),{color:pick([0xff7a18,0xffc040,0xff4a10]),add:true,s:rnd(.3,.8),life:rnd(.4,.9),g:-.5});
  if(Math.random()<dt*2.5)particle(V3(-2.5,9.2,-32),V3(rnd(.2,.8),rnd(.6,1.2),rnd(-.2,.2)),{color:0x8f8f92,s:.5,grow:.9,life:3.2,g:-.1,op:.3});
  if(g.tip){g.tip.t-=dt;if(g.tip.t<=0)g.tip=null}
  for(const h of g.all){if(!h.alive){if(h.fight)gulFightTick(h,dt,g);continue}
    if(h.mode==='flee'||h.mode==='freeze'){if(!h.fight){h.goal=null;h.dest=null;h.task=null;h.wk=null}}
    if(h.fight)gulFightTick(h,dt,g);
    const d=h.dest;if(d&&!d.done&&!h.fight){const p=h.root.position,dd=Math.hypot(d.x-p.x,d.z-p.z);d.t+=dt;if(dd<.8||d.t>32&&Math.hypot(P.pos.x-p.x,P.pos.z-p.z)>26&&!G.cine){d.done=true;h.goal=null;if(d.tp){p.set(d.tp[0],d.tp[2],d.tp[1]);h.baseY=d.tp[2];h.onBed=[d.x,d.z]}else if(dd>=.8){p.x=d.x;p.z=d.z}
        h.act=d.act||null;h.actFace=d.face;if(d.face!=null&&!d.act)h.goal={x:p.x,z:p.z,r:9,face:d.face};h.wk=d.anim||null;if(d.fn)d.fn()}}
    /* walkers keep walking the loop */
    if(h.zk&&h.task==='walk'&&d&&d.done&&g.phase==='free'){const Z=h.zk;Z.walk=(Z.walk+1)%4;const s=g.spots.walk[Z.walk];h.task=null;gulGo(h,'walk',s[0]+(Z.i%3-1),s[1]+(Z.i%2),{})}
    h.tk-=dt;if(h.tk<=0){h.tk=1.8+rnd(-.3,.3);if(h.zk)zekThink(h,g);else grdThink(h,g)}
    if(h.wk)gulAnim(h,g.t)}
  for(let i=g.arcs.length-1;i>=0;i--){const a=g.arcs[i];a.t-=dt;if(a.t<=0){W.scene.remove(a.l);a.l.geometry.dispose();g.arcs.splice(i,1)}}
  /* dice and talk */
  g.diceT-=dt;const players=g.spots.dice.filter(s=>s.by&&s.by.alive&&s.by.dest&&s.by.dest.done&&s.by.task==='dice');
  if(g.diceT<0&&players.length>1){g.diceT=rnd(4,7);g.roll=.6;if(Math.random()<.6)bark(pick(players).by,pick(GUL_DICE))}
  if(g.roll>0){g.roll-=dt;for(const d of g.dice){d.position.y=.05+Math.abs(Math.sin(g.roll*10))*.22*g.roll;d.rotation.x+=dt*14;d.rotation.z+=dt*11}}
  g.chatT-=dt;if(g.chatT<0){g.chatT=rnd(5,10);const t=g.zeks.filter(z=>z.alive&&z.task==='talk'&&z.dest&&z.dest.done&&gulDist(z,P.pos)<24);if(t.length)bark(pick(t),pick(GUL_CHAT))}
  gulLabel(g)}
/* look at anyone inside the wire and you can read who he is and what is on his mind */
function gulLabel(g){let e=GUL.lab;if(!e){e=GUL.lab=document.createElement('div');e.style.cssText='position:fixed;left:50%;top:58%;transform:translateX(-50%);text-align:center;font:13px system-ui,sans-serif;color:#e9eef3;text-shadow:0 1px 3px #000;pointer-events:none;max-width:60vw;z-index:4';document.body.appendChild(e)}
  if(G.cine||G.mode==='menu'||G.panel||G.paused||P.car){e.style.display='none';return}const f=camera.getWorldDirection(V3()),c=camera.position;let best=null,bd=.986;
  for(const h of g.all){if(!h.alive)continue;const v=h.chest().sub(c),d=v.length();if(d>15)continue;const k=v.normalize().dot(f);if(k>bd){bd=k;best=h}}
  if(!best){e.style.display='none';return}const Z=best.zk,D=best.gd;e.style.display='block';
  e.innerHTML=Z?`<b>${Z.name}</b> · No. ${Z.num} · ${best.fight?'in trouble':best.slacking?'slacking':best.task==='job'?Z.job+' detail':best.task||'idle'}<br><i>“${Z.th||'...'}”</i>`:`<b>${D.name}</b> · ${D.post}${D.on?'':' (off shift)'}<br><i>“${D.th||'...'}”</i>`}
{const _sa=skyApply;skyApply=function(dt,force){const L=W&&W.skyLock;if(!L)return _sa(dt,force);const t=S.time,w=S.weather;S.weather=L.wx;S.time='cycle';SKY.t=L.t;try{_sa(dt,force)}finally{S.time=t;S.weather=w}};
 const _sn=shotNoise;shotNoise=function(o,q){_sn(o,q);const g=W&&W.gul;if(!g||q)return;const near=g.guards.filter(h=>h.alive&&h.gd.on&&!h.gd.tower&&!h.gd.inv).map(h=>[gulDist(h,o),h]).filter(e=>e[0]<90).sort((a,b)=>a[0]-b[0]).slice(0,3);for(const[,h]of near)h.gd.inv={x:o.x,z:o.z,t:22,k:'s'+(g.t|0),why:'Gunfire. Find it.'};
   for(const z of g.zeks)if(z.alive&&!z.busy&&z.zk.temper>.85&&z.zk.nerve>.5&&gulDist(z,o)<50){const t=g.guards.find(h=>h.alive&&!h.gd.tower&&!h.gd.fight&&gulDist(h,z)<14);if(t){z.zk.th='Shooting. Now, while they look the other way!';gulFight(z,t)}}};
 const _am=A.ambience;A.ambience=function(n){if(n!=='siberia')return _am.call(this,n);if(!this.ctx)return;this.ambName=n;this.stopAmb();try{this.space(1.8,.22);this.loop(true,'lowpass',320,.24,.07);this.loop(false,'bandpass',760,.014,.11)}catch(e){}};
 const _bm=bindMenu;bindMenu=function(){_bm();const b=document.createElement('button');b.className='big';b.textContent='siberia';b.onclick=()=>{A.init();startSandbox('siberia')};$('maps').appendChild(b);const e=document.createElement('p');e.id='eggs';e.style.fontSize='13px';$('maps').parentNode.appendChild(e)};
 const _sm=showMenu;showMenu=function(){_sm();if(GUL.lab)GUL.lab.style.display='none';const e=$('eggs'),got=store.get('eggs',[]);if(e)e.textContent=got.length?`Secrets found: ${got.length}/8`:''}}

/* ---------------------------------------------------------------------------------------------
   B. Cutscene camera: cam(from, lookAt, to, lookAt2, seconds) glides, letterbox bars slide in
   --------------------------------------------------------------------------------------------- */
const CINE={on:false,s:null,v:new T.Vector3()};
function cineBars(on){if(!CINE.b){CINE.b=[0,1].map(i=>{const d=document.createElement('div');d.style.cssText=`position:fixed;left:0;right:0;${i?'bottom':'top'}:0;height:0;background:#000;z-index:3;transition:height .6s;pointer-events:none`;document.body.appendChild(d);return d})}for(const d of CINE.b)d.style.height=on?'10vh':'0'}
function cineOn(){CINE.on=true;G.cine=true;cineBars(true)}
function cineOff(){CINE.on=false;CINE.s=null;G.cine=false;cineBars(false)}
function cam(p0,a0,p1,a1,T_=6,fov=48){CINE.s={p0:V3(...p0),a0:V3(...a0),p1:V3(...(p1||p0)),a1:V3(...(a1||a0)),T:T_,t:0,fov}}
/* frame a person: camera `d` metres in front of his face, a little to one side */
function camOn(h,d=2.3,side=.7,T_=8,up=1.62){const p=h.root.position,y=h.root.rotation.y,fx=Math.sin(y),fz=Math.cos(y);cam([p.x+fx*d+fz*side,p.y+up,p.z+fz*d-fx*side],[p.x,p.y+1.5,p.z],[p.x+fx*(d-.35)+fz*side*.7,p.y+up,p.z+fz*(d-.35)-fx*side*.7],null,T_,40)}
{const _uc=updateCamera;updateCamera=function(dt){const s=CINE.s;if(!CINE.on||!s)return _uc(dt);s.t=Math.min(s.T,s.t+dt);const k=s.t/s.T,e=k*k*(3-2*k);camera.position.lerpVectors(s.p0,s.p1,e);camera.rotation.set(0,0,0);camera.lookAt(CINE.v.lerpVectors(s.a0,s.a1,e));camera.fov=lerp(camera.fov,s.fov,Math.min(1,dt*5));camera.updateProjectionMatrix();follow(camera.position);if(typeof torch!=='undefined'&&torch)torch.intensity=0};
 const _rr=resetRun;resetRun=function(){_rr();CINE.on=false;CINE.s=null;if(CINE.b)cineBars(false)};
 const _ss=startStory;startStory=function(fromSave){if(!fromSave)GUL.cp=0;return _ss(fromSave)}}

/* ---------------------------------------------------------------------------------------------
   C. Story mission: Permafrost
   --------------------------------------------------------------------------------------------- */
Object.assign(VOICES,{'Col. Volkov':['m',.5,.85],Kostya:['m',.92,1],Grisha:['m',.62,.9],'Captain Brandt':['m',.7,1],'Lt. Zharov':['m',.85,1.05],Mack2:['m',.78,.95]});
const gwait=s=>until((()=>{let t=s;return dt=>(t-=dt)<0})());
function gulEnter(hour){loadWorld('siberia',true);const g=W.gul;g.hold=hour;g.script=true;g.clock=hour;g.phase=gulPhase(hour);W.skyLock.t=((hour+1.5)/24)%1;try{skyApply(0,true)}catch(e){}P.inv={};P.order=[];equip(null);P.armor=0;
  /* put everyone where the hour says they should already be */
  for(let i=0;i<3;i++)for(const h of g.all){if(h.zk)zekThink(h,g);else grdThink(h,g);const d=h.dest;if(d&&!d.done){const p=h.root.position;d.done=true;h.goal=null;if(d.tp){p.set(d.tp[0],d.tp[2],d.tp[1]);h.baseY=d.tp[2];h.onBed=[d.x,d.z]}else{p.x=d.x;p.z=d.z}h.act=d.act||null;h.actFace=d.face;if(d.face!=null){h.root.rotation.y=d.face;if(!d.act)h.goal={x:p.x,z:p.z,r:9,face:d.face}}h.wk=d.anim||null}}return g}
function gulHour(h){const g=W.gul;g.hold=h;g.clock=h;W.skyLock.t=((h+1.5)/24)%1;try{skyApply(0,true)}catch(e){}}
function gulZap(by){G.shake=1;P.hurtT=.6;try{A.shot('taser',false,.9,0)}catch(e){}if(by)gulArc(by.chest(),P.eye().add(V3(0,-.4,0)))}
const GUL_ZONES=[{n:'the tool cage',x0:34,x1:40,z0:0,z1:12},{n:'the laundry store',x0:31.5,x1:37,z0:19,z1:29},{n:'the guardhouse',x0:-39,x1:-21,z0:19,z1:29},{n:'the boiler house',x0:-5,x1:5,z0:-33,z1:-25}];
const GUL_GEAR=[{k:'cut',n:'Wire cutters',x:38.9,z:9.4,zone:0,got:'Wire cutters, still oiled.'},{k:'coat',n:'Guard greatcoat',x:35.6,z:24.3,zone:1,got:'A greatcoat. From a tower you are just another guard.'},{k:'keys',n:'Truck keys and a stun gun',x:-33.4,z:21.2,zone:2,got:'Keys. And the Lieutenant\'s stun gun was right beside them.'},{k:'oil',n:'Kerosene',x:3.3,z:-31,zone:3,got:'A can of kerosene. Heavy enough.'}];
MISSIONS.splice(6,0,{name:'Permafrost',at:[168,176,0],async run(){
  const stash={inv:JSON.parse(JSON.stringify(P.inv)),cur:P.cur};let g;
  if(GUL.cp<1){
    await say([['Nina','Kade can wait one night. You have been awake for two days. Sleep.'],['Mack','Wake me if the scanners so much as cough.']]);
    await fadeTo('3:40 am',()=>{for(const[a,b]of [[-2,-3],[0,-3.6],[2,-3]])addHuman({kind:'npc',shirt:'#1d2c4a',pants:'#141c2e',cap:'#101a30',sleeves:true},P.pos.x+a,P.pos.z+b,0)});G.shake=.8;try{A.boom(.5)}catch(e){}
    await say([['Nina','Mack! Mack, they are coming through the—'],['Captain Brandt','Police! Nobody move! ...Evening, Vega.'],['Captain Brandt','Mister Sterling does not want you dead. Dead men get funerals, and funerals get questions. He wants you gone.'],['Captain Brandt','His partners own a place where the snow keeps every secret. Bag him.']]);GUL.cp=1}
  if(GUL.cp<2){
    await fadeTo('Eleven days later · Corrective Colony No. 9 · Kolyma, Siberia',()=>{g=gulEnter(6.7);g.script='calm';place(0,17,0)});
    /* arrival: the whole camp is on the yard for the morning count */
    cineOn();const me=addHuman({kind:'npc',name:'Mack',shirt:'#5a6166',pants:'#474c50',sleeves:true,skin:'#b98a62'},0,31,Math.PI),e1=g.guards[3],boss=g.boss;me.goal={x:0,z:17.5,sp:1.3,r:.4,face:Math.PI};
    cam([64,36,74],[0,2,0],[34,15,52],[0,2,6],11,46);
    await say([['Mack','Eleven days in a box. Two planes, one truck, and nobody said a word in English.'],['Mack','Then the truck stopped, and I understood why Sterling paid for the ticket. You cannot hear a man scream from here. You cannot hear anything from anywhere.']]);
    cam([3.5,1.3,24],[0,1.5,30],[4,1.5,21],[0,1.5,18],7,44);await gwait(5.5);
    boss.task=null;gulGo(boss,'speech',0,14.6,{face:0,sp:1.4});await gwait(2.5);cam([1.6,1.9,19.4],[0,1.6,14.6],[1.2,1.85,18.8],null,16,38);
    await say([['Col. Volkov','American. Here you are not a name. You are six one seven.'],['Col. Volkov','You work. You eat. You sleep. You are counted twice a day, and the count is always right, because I am the one who writes it down.'],['Col. Volkov','The wire will not stop you. The towers may not stop you. But there are four hundred kilometres of nothing in every direction, and the nothing has never missed.']]);
    /* a demonstration, unplanned */
    {const hot=g.zeks.filter(z=>z.zk.i>1).sort((a,b)=>b.zk.temper-a.zk.temper)[0],o=g.guards[0];o.root.position.set(-11.5,0,8.5);o.task='x';o.dest=null;o.goal=null;hot.root.position.set(-9,0,12);g.script=true;gulFight(hot,o);
      cam([-6.5,1.5,6.5],[-10.6,1.2,9.6],[-7.4,1.4,7],null,9,42);await gwait(1.2);await say([['Col. Volkov','Ah. Number six oh four has an opinion.']]);await until(()=>!hot.fight||hot.fight.st==='tazed'||hot.fight.st==='walk');await gwait(1.6);
      cam([1.4,1.8,18.6],[0,1.62,14.6],null,null,6,34);await say([['Col. Volkov','That was the stun gun. It is the gentlest thing we own. Welcome to Colony Nine.']]);g.script='calm'}
    removeHuman(me);boss.task=null;cineOff();place(0,17,0);
    /* day one */
    objective('Permafrost','Day 1 · the morning count');await goTo(11,12,'Fall in: stand on your mark at the end of the rank',{r:1.5});
    await say([['Lt. Zharov','Six one five. Six one six. Six one seven, the American. Thirty-one. Count is good.'],['Lt. Zharov','Work details! Six one seven, firewood. Woodpile to boiler house until I am warm.']]);gulHour(9);g.script=true;
    for(let i=0;i<3;i++){const it=addPickup('item',-11.2,-27.2,null,0);setMarker(V3(-11.2,0,-27.2),`Work detail: fetch firewood from the woodpile (${i}/3)`);await until(()=>it.taken);toast('An armful of split larch');await goTo(0,-23.2,`Carry it to the boiler house door (${i}/3)`,{r:1.8});
      if(i===1)await say([['Grisha','New one. You carry like a man with somewhere to be. Slow down. The day is the same length either way.']])}
    gulHour(12.3);g.script='calm';await goTo(22,-15.4,'The rail rings: midday soup in the mess hall',{r:1.8});
    await fadeTo('The mess hall',()=>place(22.6,-20,-1.57));cineOn();{const gr=g.zeks[0];camOn(gr,2.1,.8,22);
      await say([['Grisha','Balanda. Fish-head water. Eat it hot, it is the only thing here that ever is.'],['Mack','How long have you been in?'],['Grisha','Since before the guards were born. Listen. Three rules.'],['Grisha','Never be first, never be last. Never owe Krylov. And never, ever, let Volkov learn your name. He already knows yours. So you start one rule down.']])}cineOff();
    await fadeTo('Evening',()=>{gulHour(20.2);place(0,22,0)});await goTo(11,12,'Evening count: back on your mark',{r:1.5});await say([['Lt. Zharov','...thirty-one. Barracks. Lights out in ten.']]);gulHour(20.9);
    await goTo(-39.5,-20,'Lights out: find your bunk in Barracks A',{r:1.6});
    await fadeTo('Night',()=>gulHour(23.5));cineOn();cam([-20,26,-6],[10,0,-10],[-4,22,6],[14,0,-14],10,50);
    await say([['Mack','The lights never stop. Two in the north, two in the south, crossing all night like they are stitching the place shut.'],['Mack','I started counting them. I did not know yet that somebody else already had.']]);cineOff();
    for(const[t,l]of [['Day 9','Nine days. I learned to chew slowly and to stand where the wind does not find you.'],['Day 23','Twenty-three. Tolya went to the hole for a look. He came back quieter. Everybody does, or louder.']]){await fadeTo(t,()=>gulHour(t==='Day 9'?10:16));await say([['Mack',l]])}
    GUL.cp=2}
  if(GUL.cp<3){
    await fadeTo('Day 31 · free time',()=>{g=gulEnter(18);g.script='calm';place(4,16,0)});
    /* the man with the plan walks up to you */
    const ko=g.zeks[1];ko.busy=true;gulFree(ko);ko.onBed=null;ko.act=null;ko.dest=null;ko.task='x';ko.root.position.set(-14,0,5);ko.zk.th='Four years I have counted. Tonight I need hands.';
    objective('Permafrost','Day 31 · the yard');setMarker(null);G.objText='Free time. Walk the yard';
    await until(()=>{const p=ko.root.position;ko.goal={x:P.pos.x,z:P.pos.z,sp:1.7,r:1.9,face:Math.atan2(P.pos.x-p.x,P.pos.z-p.z)};return gulDist(ko,P.pos)<2.3});
    cineOn();const kp=ko.root.position;ko.goal={x:kp.x,z:kp.z,r:9,face:Math.atan2(P.pos.x-kp.x,P.pos.z-kp.z)};ko.root.rotation.y=ko.goal.face;camOn(ko,2.2,.9,40);
    await say([['Kostya','Do not turn around. Watch the dice. You are a man watching dice.'],['Kostya','Kostya. Eleven years a mining engineer, four years a number. I built the wire you are looking at.'],['Mack','Then you know it holds.'],
      ['Kostya','North side, behind the boiler house. The two north towers cross their lights short of the fence. Neither one ever touches it. I have counted for four years.'],['Kostya','I need four things, and hands the guards do not know yet.'],
      ['Kostya','Wire cutters from the workshop cage. A greatcoat from the laundry, so from a tower you are a guard. Kerosene from the boiler store, for a fire that needs watching.'],['Kostya','And the keys to the supply truck, from the duty officer\'s desk. Zharov sleeps after soup. He always sleeps. Crouch, and he keeps sleeping.'],
      ['Mack','Why me?'],['Kostya','Because Volkov was paid to forget you. Nobody is forgotten by accident. Whoever you made that angry, I want to be standing on the other side of him.']]);
    cineOff();ko.busy=false;ko.task=null;
    await fadeTo('Day 32 · work detail',()=>{gulHour(14.3);g.script=true;place(0,16,0)});
    /* gather the four things without being seen inside a restricted room */
    const gear=GUL_GEAR.map(o=>Object.assign({},o,{it:null,have:false}));const put=o=>{o.it=addPickup('item',o.x,o.z,null,0)};gear.forEach(put);
    while(gear.some(o=>!o.have)){let sus=0,wake=0,last=null,who=null;const res=await new Promise(res=>{until(dt=>{const z=GUL_ZONES.findIndex(q=>P.pos.x>q.x0&&P.pos.x<q.x1&&P.pos.z>q.z0&&P.pos.z<q.z1);g.tres=z>=0;
        for(const o of gear)if(!o.have&&o.it.taken){o.have=true;last=o;toast(o.got);A.click(0,1700);if(o.k==='keys')giveGun('taser')}
        const left=gear.filter(o=>!o.have);if(!left.length){res('ok');return true}const nx=left.slice().sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z))[0];if(!G.marker||G.marker.x!==nx.x){setMarker(V3(nx.x,0,nx.z),'Take: '+nx.n+' (E)')}
        let seen=null;if(z>=0)for(const o of g.guards)if(o.alive&&o.gd.on&&!o.gd.tower&&gulSeesP(o,15)){seen=o;break}
        sus=clamp(sus+(seen?dt*1.25:-dt*.45),0,1);if(seen)who=seen;
        if(z===2&&g.lt.alive&&gulDist(g.lt,P.pos)<8){wake=clamp(wake+(P.crouch>.5?-dt*.2:P.speed>.2?dt*.75:dt*.05),0,1)}else wake=Math.max(0,wake-dt*.3);
        const bar=v=>'▮'.repeat(Math.round(v*8))+'▯'.repeat(8-Math.round(v*8));
        $('objD').textContent=`Gear ${gear.filter(o=>o.have).length}/4 · ${z>=0?'RESTRICTED: '+GUL_ZONES[z].n:'you may be here'}${sus>.02?' · seen '+bar(sus):''}${z===2?' · Zharov stirring '+bar(wake)+(P.crouch>.5?'':' (crouch!)'):''}`;
        if(sus>=1){res(who);return true}if(wake>=1){g.lt.gd.asleep=false;res(g.lt);return true}return false})});
      g.tres=false;setMarker(null);if(res==='ok')break;
      /* caught: stun gun, then the hole; whatever was just lifted goes back */
      const o=res;bark(o,'Six one seven! What are you doing in there?');gulZap(o);await say([[o.gd.lt?'Lt. Zharov':'Guard',pick(['Thief! On the floor!','Restricted means restricted, American.','Hands off! Down!'])]]);
      const z=GUL_ZONES.findIndex(q=>P.pos.x>q.x0&&P.pos.x<q.x1&&P.pos.z>q.z0&&P.pos.z<q.z1);
      await fadeTo('The hole · three days',()=>{place(33.6,-7,1.57);if(last&&last.zone===z){last.have=false;put(last);if(last.k==='keys'){delete P.inv.taser;P.order=[];equip(null)}}g.lt.gd.asleep=true});
      await say([['Mack',last&&!last.have?'Three days in the dark, and they took back what I was holding. Slower this time.':'Three days in the dark. They did not find the rest. Slower this time.']])}
    await say([['Kostya','All four. Then it is tonight. Go to your bunk and lie down like a man with no plans.']]);gulHour(20.9);g.script='calm';
    await goTo(-39.5,-20,'Hide the gear and get to your bunk in Barracks A',{r:1.6});GUL.cp=3}
  /* the night of the escape */
  for(;;){await fadeTo('Night · minus forty-one',()=>{g=gulEnter(23.6);place(-38.6,-20,-1.57);giveGun('taser')});
    const ko=g.zeks[1];ko.busy=true;ko.onBed=null;ko.act=null;ko.dest=null;ko.task='x';ko.goal=null;ko.baseY=0;ko.root.position.set(-36.6,0,-19.4);ko.root.rotation.y=-Math.PI/2;ko.zk.th='Forty steps to the wire. I have walked them in my head a thousand times.';
    cineOn();camOn(ko,1.9,.6,12);await say([['Kostya','Now. Grisha lit the drums behind the laundry ten minutes ago. He says he is too old to run and too old to care.']]);
    g.fire={x:38.6,z:31.6};{const l=new T.PointLight(0xff7a20,3,30,2);l.position.set(38.6,2,31.6);W.scene.add(l);W.fire=V3(38.6,1.2,31.6)}for(const o of g.guards)o.tk=0;
    cam([24,5,18],[38,1,31],[27,4,22],null,7,46);await say([['Guard','Fire! Fire at the laundry! Every man, buckets!']]);cineOff();
    ko.kind='hostage';ko.follow=true;ko.safe=false;ko.pose=null;
    objective('Permafrost','Night · stay out of the searchlights and out of sight');setMarker(V3(14,0,-34.6),'Reach the north wire behind the boiler house');
    let lit=0,sus=0,cutT=0,cutting=false,stage=0,fail=null;G.act={prompt:()=>stage===0&&!cutting&&Math.hypot(P.pos.x-14,P.pos.z+34.8)<2.4?'E · Cut the wire':'',press:()=>{if(stage===0&&!cutting&&Math.hypot(P.pos.x-14,P.pos.z+34.8)<2.4){cutting=true;return true}return false}};
    const ok=await new Promise(res=>{until(dt=>{let inL=false;for(const s of g.sl)if(Math.hypot(P.pos.x-s.at.x,P.pos.z-s.at.z)<4.3&&P.pos.z>-36)inL=true;lit=clamp(lit+(inL?dt*1.8:-dt*.8),0,1);
        let seen=null;for(const o of g.guards)if(o.alive&&o.gd.on&&!o.gd.tower&&gulSeesP(o,stage?16:9)){seen=o;break}sus=clamp(sus+(seen?dt*1.1:-dt*.4),0,1);
        const bar=v=>'▮'.repeat(Math.round(v*8))+'▯'.repeat(8-Math.round(v*8));$('objD').textContent=`${inL?'IN THE LIGHT ':'Dark '}${bar(lit)} · ${seen?'A guard is looking ':'Unseen '}${bar(sus)}${cutting?' · cutting '+Math.round(cutT/3.6*100)+'%':''}`;
        if(lit>=1){fail='A searchlight stopped on you, and then all four did.';res(false);return true}if(sus>=1){fail='“Halt!” One whistle, then every whistle in the camp.';res(false);return true}
        if(cutting&&stage===0){if(Math.hypot(P.pos.x-14,P.pos.z+34.8)>2.8){cutting=false;cutT=0}else{const k=Math.floor(cutT/.45);cutT+=dt;if(Math.floor(cutT/.45)>k)A.click(0,rnd(2400,3200),.3);if(cutT>3.6){stage=1;const c=g.cut;c.done=true;c.mesh.visible=false;c.box.dead=true;const i=W.col.indexOf(c.box);if(i>=0)W.col.splice(i,1);toast('The wire parts. Go.');setMarker(V3(38,0,-58),'Through the trees to the motor pool')}}}
        if(stage===1&&Math.hypot(P.pos.x-38,P.pos.z+58)<5){res(true);return true}return false})});
    G.act=null;setMarker(null);if(ok)break;gulZap();await say([['Mack',fail]]);await fadeTo('They dragged you back before the fire was out',()=>{})}
  /* the motor pool: who Kostya really is, then the alarm */
  {const ko=g.zeks[1];ko.follow=false;ko.kind='npc';ko.root.position.set(37.4,0,-59.4);ko.baseY=0;ko.goal=null;ko.root.rotation.y=Math.atan2(P.pos.x-37.4,P.pos.z+59.4);const truck=new Car(40,-62,-Math.PI/2,'#3f4a35');
    cineOn();camOn(ko,2.1,.8,26);await say([['Kostya','There. The count is in nine minutes, so we have eight.'],['Mack','You never said why you were in.'],['Kostya','I surveyed a mine for a company called Meridian Holdings. Then I told them it would kill forty men a year. So they sent me here to stop me saying it twice.'],['Mack','Meridian. Sterling.'],['Kostya','You see? I picked the right hands.']]);
    cineOff();for(let i=0;i<8;i++)A.tone({f:520,to:940,dur:.9,gain:.07,at:i*.9,type:'sawtooth'});banner('The count is short',2.4);for(const o of g.guards)if(o.alive&&!o.gd.tower)o.gd.inv={x:14,z:-40,t:60,k:'esc',why:'The count is short! The wire is cut!'};
    const foes=squad(GUARD,[[13,-38],[15,-39],[17,-38]],{gun:'ak',accuracy:.1,sight:60,shirt:'#4f5843',pants:'#3c4333',cap:'#5a4a36'});foes.forEach(f=>alertH(f,P.pos));
    setMarker(V3(40,0,-62),'Get in the supply truck (F)');await until(()=>P.car===truck);removeHuman(ko);toast('Kostya dives into the back');
    await goTo(138,-62,'Drive! East along the logging road',{car:true,r:9});
    cineOn();const c=truck.mesh.position;cam([c.x-6,3,c.z+9],[c.x,1,c.z],[c.x-2,7,c.z+16],[c.x+20,1,c.z],9,46);
    await say([['Kostya','There is an airstrip at Seymchan, and a cargo pilot who owes me his life.'],['Mack','Then he owes you two seats. I am going home. Somebody there owes me, too.']]);cineOff()}
  await fadeTo('Port Solano · three weeks later',()=>{loadWorld('city',true);place(168,176,0);P.inv=stash.inv;P.order=Object.keys(GUNS).filter(k=>P.inv[k]);equip(stash.cur)});GUL.cp=0;
  await say([['Nina','Mack?! Brandt told everyone you jumped bail. I had a funeral half planned.'],['Mack','Cancel the flowers. I met a man who used to work for Meridian. Sterling does not just bury ledgers. He buries people, forty a year.'],['Nina','Then here is your welcome home: Kade\'s meeting slipped. It is tonight. And I kept your rifle warm.']]);pay(8000)}});

/* ---------------------------------------------------------------------------------------------
   D. Easter eggs: eight secrets, one tally on the main menu
   --------------------------------------------------------------------------------------------- */
function eggFound(id,text){const got=store.get('eggs',[]);const fresh=!got.includes(id);if(fresh){got.push(id);store.set('eggs',got)}toast(`${text}${fresh?`  ·  Secret ${got.length}/8`:''}`);toastT=5;try{A.tone({f:880,dur:.12,gain:.08});A.tone({f:1320,dur:.3,gain:.08,at:.11})}catch(e){}}
function eggAt(id,x,z,build,text,y){const g=new T.Group();build(g);const gy=y===undefined?W.ground(x,z,1,.2):y;g.position.set(x,gy,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});W.scene.add(g);let got=false;W.anim.push(()=>{if(!got&&G.mode!=='menu'&&Math.hypot(P.pos.x-x,P.pos.z-z)<1.8&&Math.abs(P.pos.y-gy)<2.4){got=true;eggFound(id,text)}});return g}
function eggPart(g,geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m}
function eggDuck(g){const y=flat('#f5c518',.4),o=flat('#e8721a',.5),k=flat('#0d0d0f',.3);eggPart(g,new T.SphereGeometry(.16,14,10),y,0,.14,0).scale.set(1,.8,1.25);eggPart(g,new T.SphereGeometry(.1,14,10),y,0,.33,.12);eggPart(g,new T.ConeGeometry(.045,.1,8),o,0,.31,.24).rotation.x=Math.PI/2;eggPart(g,new T.BoxGeometry(.17,.035,.03),k,0,.36,.2);eggPart(g,new T.ConeGeometry(.06,.12,6),y,0,.2,-.2).rotation.x=-1}
function eggGnome(g){const r=flat('#b3261e',.6),b=flat('#2d4f8a',.7),s=flat('#e2b592',.7),w=flat('#f1efe8',.8);eggPart(g,new T.CylinderGeometry(.12,.15,.3,10),b,0,.15,0);eggPart(g,new T.SphereGeometry(.1,12,10),s,0,.38,0);eggPart(g,new T.ConeGeometry(.11,.2,10),w,0,.3,.06).rotation.x=Math.PI;eggPart(g,new T.ConeGeometry(.11,.32,10),r,0,.6,0);const rod=eggPart(g,new T.CylinderGeometry(.008,.008,.9,5),flat('#5a3d22',.8),.1,.45,.35);rod.rotation.x=1.1}
function eggSnowman(g){const w=flat('#eef2f6',.9),k=flat('#141414',.5);eggPart(g,new T.SphereGeometry(.5,14,10),w,0,.42,0);eggPart(g,new T.SphereGeometry(.36,14,10),w,0,1.1,0);eggPart(g,new T.SphereGeometry(.25,14,10),w,0,1.6,0);eggPart(g,new T.ConeGeometry(.04,.22,8),flat('#e8721a',.5),0,1.6,.3).rotation.x=Math.PI/2;for(const s of [-1,1])eggPart(g,new T.SphereGeometry(.03,8,6),k,s*.09,1.68,.22);eggPart(g,new T.SphereGeometry(.27,14,8,0,6.3,0,1.3),flat('#5a4a36',.8),0,1.68,0);const gun=eggPart(g,new T.BoxGeometry(.05,.05,.9),k,.4,1.1,.1);gun.rotation.x=-.5}
function eggFar(){const s=W.spawnAt,B=W.bound-1.5,st=1.5,seen=new Set(['0,0']),q=[[s.x,s.z,0]];let best=q[0];for(let i=0;i<q.length&&i<5000;i++){const[x,z,d]=q[i];if(d>best[2])best=q[i];for(const[a,b]of [[st,0],[-st,0],[0,st],[0,-st]]){const nx=x+a,nz=z+b,k=Math.round((nx-s.x)/st)+','+Math.round((nz-s.z)/st);if(seen.has(k)||Math.abs(nx)>B||Math.abs(nz)>B||W.blocked(nx,nz,s.y,1.7,.45))continue;seen.add(k);q.push([nx,nz,d+1])}}return best}
{const add=(n,fn)=>{const _m=MAPS[n];MAPS[n]=function(w,story){_m(w,story);w.later.push(()=>{try{fn(story)}catch(e){console.warn('egg',n,e)}})}};
 add('forest',()=>{eggAt('gnome',-45.6,-64,eggGnome,'A gnome, fishing. He has caught nothing since 1987.').rotation.y=-1.57;
   /* something tall in the trees that is never there when you arrive */
   const spots=[[112,-108],[-118,96],[104,118],[-110,-112]];let k=0,seen=false;const bf=addHuman({kind:'npc',skin:'#2a1c12',shirt:'#2a1c12',pants:'#2a1c12',scale:1.38},spots[0][0],spots[0][1],0);bf.mute=true;
   W.anim.push(()=>{if(!bf.alive)return;const p=bf.root.position,d=Math.hypot(P.pos.x-p.x,P.pos.z-p.z);bf.root.rotation.y=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);if(d<30&&G.mode!=='menu'){for(let i=0;i<14;i++)particle(V3(p.x+rnd(-.5,.5),rnd(.3,2.4),p.z+rnd(-.5,.5)),V3(rnd(-1,1),rnd(0,1.5),rnd(-1,1)),{color:0x3b2f25,s:.5,grow:1.2,life:1.2,op:.5});k=(k+1)%spots.length;p.x=spots[k][0];p.z=spots[k][1];if(!seen){seen=true;eggFound('bigfoot','...did you see that? Something tall, and then just leaves.')}}})});
 for(const n of ['warehouse','office','house'])add(n,()=>{const s=eggFar();eggAt('duck-'+n,s[0],s[1],eggDuck,({warehouse:'A rubber duck in sunglasses. Inventory lists it as “management”.',office:'A rubber duck in sunglasses. It has a better office than you.',house:'A rubber duck in sunglasses. It was here before the furniture.'})[n],W.spawnAt.y)});
 add('city',()=>{const[x,z]=freeSpot(-244,3,0,.4);eggAt('duck-city',x,z,g=>{eggDuck(g);g.traverse(o=>{if(o.isMesh&&o.material.color.getHex()!==0x000000&&o.position.y<.34)o.material=M.gold||o.material})},'The golden duck of Solano Pier. Rico swears it is real gold.');
   /* a visitor, very high up, only after dark */
   const u=new T.Group();eggPart(u,new T.SphereGeometry(5,20,8),flat('#8d949c',.3,.8),0,0,0).scale.y=.22;eggPart(u,new T.SphereGeometry(2,16,10,0,6.3,0,1.6),flat('#bfe9ff',.1,.2),0,.5,0);for(let i=0;i<8;i++)eggPart(u,new T.SphereGeometry(.3,8,6),glow(i%2?0x66ffcc:0xff66aa),Math.sin(i*.785)*4.2,-.3,Math.cos(i*.785)*4.2);u.position.set(0,170,0);W.scene.add(u);let t=0;W.anim.push(dt=>{t+=dt;const dark=(typeof SKY!=='undefined'&&SKY.dark)||0;u.visible=dark>.6;u.position.set(Math.sin(t*.07)*190,165+Math.sin(t*.5)*6,Math.cos(t*.09)*190);u.rotation.y=t*.8})});
 add('siberia',()=>{eggAt('snowman',-78,-66,eggSnowman,'Private Snegov. On duty since 1974 and never once asked for leave.').rotation.y=.9;
   eggAt('egg',34.4,-5.5,g=>{const e=eggPart(g,new T.SphereGeometry(.09,14,12),flat('#c0392b',.4),0,.11,0);e.scale.y=1.3;eggPart(g,new T.TorusGeometry(.085,.012,6,18),M.gold||flat('#d4af37',.3,.8),0,.11,0).rotation.x=Math.PI/2},'Scratched under it: “a literal Easter egg. Somebody in the hole had a sense of humour.”')})}
