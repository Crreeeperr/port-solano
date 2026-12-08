/* Port Solano add-on, loaded before ps-fx.js.
   A. Corrective Colony No. 9: one big prison block (cell hall with two-man cells, lunch room, kitchen, library,
      infirmary, laundry, workshop, ready room, card-locked armory) and a courtyard with a basketball court and
      a workout area, inside a fence with a watch tower on every corner. Everybody in it is an individual:
      an archetype, a job or post, a cell, needs, grudges and opinions, and they decide for themselves.
   B. Cutscene camera.
   C. Story mission "Permafrost".
   D. Easter eggs on every map. */
const GUL={cp:0};
const GUL_G=['Sgt. Petrov','Pvt. Sokolov','Cpl. Morozov','Pvt. Lebedev','Pvt. Kozlov','Sgt. Novikov','Pvt. Fedorov','Cpl. Zaitsev','Pvt. Orlov','Pvt. Baranov','Cpl. Denisov','Pvt. Gusev','Pvt. Titov','Sgt. Krylov','Pvt. Belov','Pvt. Yegorov','Pvt. Sidorov','Pvt. Mishin'];
const GUL_Z=['Grisha','Kostya','Vanya','Tolya','Misha the Bear','Lyosha','Pasha','Senya','Borya','Arkady','Fima','Gena','Yura','Zhenya','Kolya Nine-Fingers','Dima','Stas','Ruslan','Timur','Oleg','Vitya','Edik','Lev','Marat','Sava','Nikita','Rodion','Anton','Ilya','Matvei'];
/* inmate archetypes: [temper, nerve, lazy, greed, social] and the things only that sort of man thinks */
const ZARCH={
 elder:{t:[.1,.8,.2,.1,.7],th:['Forty winters. This one is not special.','Watch the young ones. They burn fast.'],free:['bench','library','talk']},
 engineer:{t:[.1,.9,.1,.2,.4],th:['Count the lights. Count the steps. Count again.','A fence is only a drawing somebody built.'],free:['walk','library','bench']},
 hothead:{t:[.92,.8,.4,.4,.5],th:['One more shove. Just one more.','I did not come here to bow.'],free:['weights','bag','hoops']},
 coward:{t:[.05,.08,.05,.3,.4],th:['Head down. Mouth shut. Head down.','Please, nobody look at me today.'],free:['cell','library','bench']},
 gambler:{t:[.4,.5,.75,.98,.7],th:['Three rations says the next roll is mine.','Luck turns. It has to turn.'],free:['dice','dice','talk']},
 athlete:{t:[.5,.7,.1,.2,.5],th:['Fifty more. Then fifty more.','A strong back gets the easy details.'],free:['weights','pullup','hoops','pushup']},
 scholar:{t:[.15,.4,.3,.1,.5],th:['Chapter nine again. There is no chapter ten.','They ration bread. They forgot to ration books.'],free:['library','library','bench']},
 snitch:{t:[.2,.3,.5,.8,.8],th:['Everybody says something useful sooner or later.','An extra ration is an extra ration.'],free:['talk','walk','bench']},
 joker:{t:[.35,.6,.6,.4,.98],th:['Volkov walks like his boots are full of soup.','If I stop laughing I will start screaming.'],free:['talk','talk','hoops']},
 loner:{t:[.45,.6,.3,.1,.03],th:['Leave me be.','Walls on four sides. Good. Fewer people.'],free:['walk','cell','pushup']},
 bully:{t:[.7,.55,.6,.7,.4],th:['That one has bread he does not need.','Somebody always has to be at the bottom.'],free:['weights','walk','dice']}};
const ZORDER=['elder','engineer','hothead','coward','gambler','athlete','scholar','snitch','joker','loner','bully','hothead','coward','gambler','athlete','scholar','snitch','joker','loner','bully','hothead','coward','gambler','athlete','scholar','snitch','hothead','coward','gambler','athlete'];
/* guard archetypes: [strict, lazy, cruel], seconds of warning before shooting an armed stranger, seconds before using the stun gun */
const GARCH={
 veteran:{t:[.8,.2,.4],warn:2.5,taz:1.1,th:['Seen every trick. They are all the same trick.','Watch the hands, not the faces.']},
 rookie:{t:[.5,.3,.1],warn:7,taz:3.2,th:['Is my safety on? It is on. Is it?','Do not let them see you are scared.']},
 sadist:{t:[.9,.2,.98],warn:1.5,taz:.8,th:['Somebody give me a reason. Anybody.','They are not men. They are numbers that bleed.']},
 bythebook:{t:[.98,.05,.3],warn:5,taz:1.6,th:['Regulation forty-one: no loitering within three metres of the wire.','Procedure exists so I do not have to think.']},
 lazy:{t:[.2,.98,.2],warn:6,taz:2.6,th:['Four more hours. Three hours fifty-nine.','If I did not see it, it did not happen.']},
 corrupt:{t:[.4,.5,.4],warn:5,taz:1.8,th:['Two packs of cigarettes and I saw nothing.','Everything in here has a price. Mine is low.']},
 kind:{t:[.3,.3,.02],warn:8,taz:3,th:['Half of them should not be here at all.','I have a son that age.']},
 drunk:{t:[.3,.8,.5],warn:4,taz:2.2,th:['Flask is light. Shift is long.','Cold is good. Cold hides the shaking.']}};
const GORDER=['veteran','rookie','sadist','bythebook','lazy','corrupt','kind','drunk','veteran','bythebook','rookie','sadist','kind','corrupt'];
const GUL_CHAT=['Soup was water again.','They say a transfer truck comes Friday.','My brother writes. The letters come half black.','Eleven years. I stopped counting, then I started again.','Keep your bread in your shirt, not your bunk.','Petrov takes cigarettes. Krylov takes teeth.','Minus forty tonight, they say.','Do not look at the towers. They look back.','Who has tea? I trade a needle.','The American does not talk much.','Spring is only a rumour here.'];
const GUL_DICE=['Six and five! Pay up!','Loaded dice, you rat!','Double or nothing.','That is my ration you are rolling for.','Ha! Snake eyes!','One more. One more and I stop.'];
const GUL_RAGE=['I will break your face, dog!','Come here, you pig!','Enough! I have had enough!','You think I am afraid of you?'];
const GUL_DOWN=['On the ground! Stay down!','Down, zek! Down!','Stop resisting!','You want the hole? You get the hole.'];
const gulPhase=t=>t<6?'sleep':t<6.4?'wake':t<7.2?'count':t<8?'meal':t<12?'work':t<13?'meal':t<17?'work':t<20?'free':t<20.7?'count':t<21?'bed':'sleep';
const GUL_PH={wake:'Reveille',count:'Count',meal:'Lunch room',work:'Work detail',free:'Free time',bed:'Back to your cell',sleep:'Lights out'};
function gulMats(){if(GUL.m)return GUL.m;const m=GUL.m={};
  m.snow=std(surface('#e3e8ed',.05,(x,h,n)=>{speck(x,n,700,['rgba(170,188,205,.35)','rgba(255,255,255,.5)'],1,3)},1),{roughness:.96});
  m.pack=std(surface('#c4cace',.1,(x,h,n)=>{speck(x,n,1600,['rgba(120,125,128,.4)','rgba(90,84,76,.3)'],1,4)},1.5),{roughness:.95});
  const tex=(n,fn)=>{const c=canvas(n),x=c.getContext('2d');fn(x,n);return texOf(c)};
  m.wire=new T.MeshStandardMaterial({map:tex(64,(x)=>{x.strokeStyle='#aeb6bd';x.lineWidth=3;for(let i=-64;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();x.beginPath();x.moveTo(i+64,0);x.lineTo(i,64);x.stroke()}}),alphaTest:.3,side:T.DoubleSide,metalness:.5,roughness:.5});
  m.bars=new T.MeshStandardMaterial({map:tex(64,(x)=>{x.fillStyle='#5d6369';for(let i=4;i<64;i+=16)x.fillRect(i,0,6,64);x.fillRect(0,0,64,5);x.fillRect(0,30,64,4);x.fillRect(0,59,64,5)}),alphaTest:.3,side:T.DoubleSide,metalness:.6,roughness:.45});
  m.books=new T.MeshStandardMaterial({map:tex(256,(x,n)=>{x.fillStyle='#2a1c12';x.fillRect(0,0,n,n);const cs=['#7a2e2a','#2f3e55','#33452f','#b8862f','#d9d4c8','#4a2f5a','#1d4e89','#8a4a38'];for(let r=0;r<4;r++){let p=3;while(p<n-6){const w=4+Math.random()*9;x.fillStyle=cs[Math.random()*cs.length|0];x.fillRect(p,r*64+6+Math.random()*8,w,52);p+=w+1}x.fillStyle='#1a110a';x.fillRect(0,r*64+60,n,4)}}),roughness:.85});
  m.wall=std(surface('#aab0a6',.05,(x,h,n)=>{x.fillStyle='#5f6e62';x.fillRect(0,n*.62,n,n*.38);x.fillStyle='rgba(30,30,30,.25)';x.fillRect(0,n*.61,n,3);speck(x,n,300,['rgba(40,35,30,.2)'],1,3)},1),{roughness:.9});
  m.lino=std(surface('#7d8587',.06,(x,h,n)=>{x.strokeStyle='rgba(40,44,46,.5)';x.lineWidth=2;for(let i=0;i<=n;i+=n/4){x.beginPath();x.moveTo(i,0);x.lineTo(i,n);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(n,i);x.stroke()}},1),{roughness:.7});
  m.court=flat('#3c6b58',.85);m.line=flat('#f2f2f2',.7);m.coat=flat('#4a533f',.9);m.sheet=flat('#d9d6cc',.9);m.matt=flat('#5d6d7a',.95);m.blank=flat('#7a6a55',.95);m.pillow=flat('#d8d4c8',.9);m.ember=glow(0xff7a22);m.red=flat('#b3261e',.6);m.grn=glow(0x39ff6a);m.rd=glow(0xff3a2a);m.iron=flat('#2b2e31',.5,.6);return m}

/* ----- floor plan: rooms tile the block exactly, doors join them; walls and the path graph both come from this ----- */
function gulPlan(){if(GUL.plan)return GUL.plan;const R=[],D=[],room=(k,x0,x1,z0,z1,o)=>{R.push(Object.assign({k,x0,x1,z0,z1,i:R.length},o));return R.length-1},door=(a,b,x,z,w,o)=>D.push(Object.assign({a,b,x,z,w:w||1.4,i:D.length},o));
  const ws=room('workshop',-40,-24,-44,-34,{floor:'concrete'}),la=room('laundry',-40,-24,-34,-24,{floor:'tile'}),hall=room('cell hall',-24,24,-39.5,-28.5,{floor:'concrete'}),pass=room('gate',-2.5,2.5,-28.5,-24,{floor:'concrete'});
  const cells=[];for(let i=0;i<8;i++)cells.push(room('cell',-24+6*i,-18+6*i,-44,-39.5,{cell:i,floor:'concrete'}));for(let j=0;j<8;j++){const x0=j<4?-24+5.375*j:2.5+5.375*(j-4);cells.push(room('cell',x0,x0+5.375,-28.5,-24,{cell:8+j,floor:'concrete'}))}
  const ar=room('armory',24,40,-44,-36,{floor:'concrete'}),hole=room('the hole',24,28,-36,-30,{floor:'concrete'}),off=room('commandant\'s office',24,28,-30,-24,{floor:'wood'}),rd=room('ready room',28,40,-36,-24,{floor:'lino'}),cor=room('corridor',-40,40,-24,-19,{floor:'lino'});
  const lib=room('library',-40,-22,-19,-4,{floor:'wood'}),inf=room('infirmary',-22,-3,-19,-4,{floor:'tile'}),lob=room('lobby',-3,3,-19,-4,{floor:'lino'}),lun=room('lunch room',3,30,-19,-4,{floor:'lino'}),kit=room('kitchen',30,40,-19,-4,{floor:'tile'}),qt=room('guard quarters',41,51,34.5,41.5,{solo:true,floor:'wood'});
  const Y=R.length;
  door(ws,la,-32,-34);door(la,cor,-32,-24);door(ws,Y,-32,-44,1.4,{lock:'card',back:true});for(let i=0;i<8;i++)door(cells[i],hall,-21+6*i,-39.5,1.3,{cell:i});for(let j=0;j<8;j++){const c=R[cells[8+j]];door(cells[8+j],hall,(c.x0+c.x1)/2,-28.5,1.3,{cell:8+j})}
  door(hall,pass,0,-28.5,4.6,{open:true});door(pass,cor,0,-24,3);door(ar,rd,34,-36,1.4,{lock:'card'});door(hole,rd,28,-33,1.2);door(off,rd,28,-27,1.2);door(rd,cor,34,-24);
  door(lib,cor,-31,-19);door(inf,cor,-12,-19);door(lob,cor,0,-19,3);door(lun,cor,16,-19,2.4);door(kit,lun,30,-11.5);door(lob,Y,0,-4,3);door(qt,Y,41,38);
  for(const d of D)d.h=R[d.a].z0===d.z||R[d.a].z1===d.z;
  return GUL.plan={R,D,Y,ix:{ws,la,hall,pass,cells,ar,hole,off,rd,cor,lib,inf,lob,lun,kit,qt}}}
function gulRoomAt(x,z){const P_=gulPlan();for(const r of P_.R)if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)return r.i;return P_.Y}
function gulRoom(x,z){return gulRoomAt(x,z)!==gulPlan().Y}
/* a route from here to there through the doors a given person is allowed to use */
function gulPath(h,x,z){const P_=gulPlan(),g=W.gul,p=h.root.position,a=gulRoomAt(p.x,p.z),b=gulRoomAt(x,z);if(a===b)return[{x,z}];const prev=new Map([[a,null]]),q=[a];
  while(q.length&&!prev.has(b)){const r=q.shift();for(const d of P_.D){if(d.a!==r&&d.b!==r)continue;const o=d.a===r?d.b:d.a;if(prev.has(o))continue;if(d.lock==='card'&&(!h.gd||d.back))continue;if(d.cell!==undefined&&g&&g.ds[d.i]&&!g.ds[d.i].open)continue;prev.set(o,[r,d]);q.push(o)}}
  if(!prev.has(b))return[{x,z}];
  const side=(d,s)=>{const R_=P_.R[s===P_.Y?(d.a===s?d.b:d.a):s];let sg=d.h?((R_.z0+R_.z1)/2<d.z?-1:1):((R_.x0+R_.x1)/2<d.x?-1:1);if(s===P_.Y)sg=-sg;return d.h?{x:d.x,z:d.z+sg*.9}:{x:d.x+sg*.9,z:d.z}};
  const out=[{x,z}];let r=b;while(prev.get(r)){const[from,d]=prev.get(r);out.unshift(side(d,r));const e=side(d,from);if(d.lock==='card')e.card=d.i;out.unshift(e);r=from}return out}
function gulDist2(x,z){return Math.hypot(P.pos.x-x,P.pos.z-z)}
function gulDoor(g,i,open){const s=g.ds[i];if(!s||s.open===open)return;s.open=open;const b=s.box;if(open){b.y0=-60;b.y1=-59}else{b.y0=0;b.y1=2.4}if(s.leds)for(const l of s.leds)l.material=open?GUL.m.grn:GUL.m.rd;if(G.mode!=='menu'&&gulDist2(s.d.x,s.d.z)<30)try{A.click(0,open?700:500,.3);A.click(.12,open?1100:380,.25)}catch(e){}}
function gulBeep(ok){try{A.tone({f:ok?1760:300,dur:.09,gain:.07,wet:false});if(ok)A.tone({f:2350,dur:.12,gain:.07,at:.1,wet:false})}catch(e){}}

/* ---------------------------------------------------------------------------------------------
   A1. Building the place
   --------------------------------------------------------------------------------------------- */
MAPS.siberia=function(w,story){seed=77;const m=gulMats(),P_=gulPlan(),nc={col:false},H=4.4,FY=H+.24,H2=9.6;
  lighting(w,{key:'siberia',sun:[.4,.42,.5],top:'#7f95ad',hor:'#dfe6ec',sunCol:0xe6eeff,sunI:1.5,hemiTop:0xdbe6f2,hemiBot:0x8a94a0,hemi:.85,fog:'#d5dde4',density:.0075});
  w.bound=160;w.skyLock={wx:'cloudy',t:.4};
  w.floor(0,0,680,680,m.snow,0,6);w.floor(0,23,120,54,m.pack,.012,5);w.floor(0,70,7,44,m.pack,.013,5);w.floor(-96,-78,112,6,m.pack,.013,5);w.floor(0,-47,120,6,m.pack,.012,5);
  const B=(x,y,z,a,b,c,mat,o)=>w.box(x,y,z,a,b,c,mat,o),FL={concrete:M.concrete,tile:M.tile,wood:M.wood,lino:m.lino};
  /* walls: every room draws its north and west edge, the block's south and east faces close it */
  const gaps=(h,v,a,b)=>P_.D.filter(d=>d.h===h&&(h?d.z===v&&d.x>a&&d.x<b:d.x===v&&d.z>a&&d.z<b)).map(d=>[(h?d.x:d.z)-(a+b)/2,d.w]);
  for(const r of P_.R){const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2,ext=r.z0===-44||r.solo,front=r.k==='cell hall'||r.cell>=8||r.k==='gate';w.floor(cx,cz,r.x1-r.x0,r.z1-r.z0,FL[r.floor],.03,2.4);w.rooms.push({x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1});
    wallRun(w,cx,r.z0,r.x1-r.x0,H,'x',front?m.bars:ext?M.brick:m.wall,gaps(true,r.z0,r.x0,r.x1));wallRun(w,r.x0,cz,r.z1-r.z0,H,'z',r.x0===-40||r.solo?M.brick:m.wall,gaps(false,r.x0,r.z0,r.z1));
    if(r.solo){wallRun(w,cx,r.z1,r.x1-r.x0,H,'x',M.brick,gaps(true,r.z1,r.x0,r.x1));wallRun(w,r.x1,cz,r.z1-r.z0,H,'z',M.brick,gaps(false,r.x1,r.z0,r.z1));B(cx,H+.1,cz,r.x1-r.x0+.6,.2,r.z1-r.z0+.6,M.corrugated,nc);B(cx,H+.26,cz,r.x1-r.x0+.4,.12,r.z1-r.z0+.4,m.snow,nc)}}
  wallRun(w,0,-4,80,H,'x',M.brick,gaps(true,-4,-40,40));wallRun(w,40,-24,40,H,'z',M.brick,[]);B(-32,H+.12,-34,16.5,.24,20.5,M.concrete,{s:3});B(32,H+.12,-34,16.5,.24,20.5,M.concrete,{s:3});B(0,H+.12,-14,81,.24,20.5,M.concrete,{s:3});B(-32,H+.3,-34,16.2,.14,20.2,m.snow,nc);B(32,H+.3,-34,16.2,.14,20.2,m.snow,nc);B(0,H+.3,-14,80.6,.14,20.2,m.snow,nc);
  /* steel toilet with a back unit, wall basin with tap, drain and a polished-steel mirror */
  const wc=(tx,tz,y0,n)=>{const d=n?1:-1,st=m.inox||(m.inox=flat('#b4babf',.38,.55)),sz=tz+d*1.05;w.cyl(tx,y0+.2,tz,.2,.13,.4,st,{col:true});w.cyl(tx,y0+.41,tz,.215,.215,.03,st);w.cyl(tx,y0+.428,tz,.14,.14,.01,M.black);B(tx,y0+.5,tz-d*.29,.44,1,.16,st,nc);B(tx+.13,y0+.8,tz-d*.2,.06,.06,.03,M.black,nc);w.cyl(tx-.3,y0+.62,tz-d*.24,.06,.06,.12,M.white,{rz:Math.PI/2});
    B(tx+.14,y0+.84,sz,.36,.14,.46,st,nc);B(tx+.12,y0+.913,sz,.25,.01,.33,M.black,nc);w.cyl(tx+.25,y0+.98,sz,.013,.013,.16,st);B(tx+.2,y0+1.055,sz,.11,.022,.022,st,nc);for(const s of [-.09,.09])w.cyl(tx+.26,y0+.93,sz+s,.018,.018,.04,st);w.cyl(tx+.22,y0+.4,sz,.025,.025,.76,st);B(tx+.3,y0+1.5,sz,.02,.42,.32,M.glass,nc);B(tx+.31,y0+1.5,sz,.02,.46,.36,st,nc);B(tx+.27,y0+1.15,sz+.3,.08,.03,.12,M.white,nc);w.collide(tx+.14,y0+.5,sz,.36,1,.46)};
  const bunk=(x,z,y0=0)=>{for(const y of [.42,1.5]){B(x,y0+y,z,.9,.08,2,m.iron,y<1&&!y0?{}:nc);B(x,y0+y+.09,z,.84,.1,1.94,m.matt,nc);B(x,y0+y+.16,z+.25,.86,.05,1.3,m.blank,nc);B(x,y0+y+.18,z-.72,.6,.1,.36,m.pillow,nc)}for(const a of [-.43,.43])for(const b of [-.97,.97])B(x+a,y0+.95,z+b,.05,1.9,.05,m.iron,nc);for(const y of [.75,1.05])B(x+.43,y0+y,z+.97,.05,.04,.3,m.iron,nc)};
  /* the cell block rises two storeys: window band under the roof, an upper tier of cells, steel galleries with a bridge, a stair at each end */
  {const U=H2-H,gm=M.metal;
   for(const z of [-44,-24]){B(0,H+.9,z,48.5,1.8,.3,M.brick,{s:3});B(0,H2-.75,z,48.5,1.5,.3,M.brick,{s:3});for(let k=0;k<=12;k++)B(-24+k*4,(H+1.8+H2-1.5)/2,z,.8,U-3.3,.3,M.brick,nc);B(0,(H+1.8+H2-1.5)/2,z,48,U-3.3,.05,M.glass,nc);w.collide(0,(H+1.8+H2-1.5)/2,z,48.5,U-3.3,.3)}
   for(const x of [-24,24])B(x,H+U/2,-34,.3,U,20.3,M.brick,{s:3});
   B(0,H2+.12,-34,48.8,.24,20.8,M.concrete,{s:3});B(0,H2+.3,-34,48.4,.14,20.4,m.snow,nc);for(const x of [-15,0,15])B(x,H2-.02,-34,6,.06,2.6,M.lampCool,nc);
   B(0,H+.12,-41.75,48,.24,4.5,M.concrete,{s:3});B(0,H+.12,-26.25,48,.24,4.5,M.concrete,{s:3});
   B(0,FY-.06,-38.6,48,.12,1.8,gm,{s:2});B(0,FY-.06,-29.4,48,.12,1.8,gm,{s:2});for(const x of [-23.2,23.2])B(x,FY-.06,-34,1.6,.12,7.4,gm,{s:2});B(0,FY-.06,-34,2,.12,7.4,gm,{s:2});
   for(const[zc,zf,n]of [[-41.75,-39.5,1],[-26.25,-28.5,0]]){B(0,FY+1.5,zf,48,3,.1,m.bars);B(0,FY+3.1,zc,48,.2,4.5,M.concrete,nc);B(0,(FY+3.2+H2)/2,zf,48,H2-FY-3.2,.2,m.wall,nc);
     for(let k=1;k<8;k++)B(-24+k*6,FY+1.5,zc,.2,3,4.5,m.wall);for(let k=0;k<8;k++){const x0=-24+k*6;bunk(x0+.68,n?-42.3:-26.3,FY);B(x0+3,FY+2.75,zf+(n?.08:-.08),.9,.3,.03,M.yellow,nc);wc(x0+5.5,n?-43.4:-24.7,FY,n);B(x0+3,FY+2.95,zc,.8,.06,.3,M.lampCool,nc)}}
   const railing=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>.1,cx=(x0+x1)/2,cz=(z0+z1)/2;for(const y of [.55,1.05])B(cx,FY+y,cz,ax?len:.05,.05,ax?.05:len,M.steel,nc);for(let d=0;d<=len+.01;d+=1.5)B(x0+(x1-x0)*d/len,FY+.52,z0+(z1-z0)*d/len,.05,1.05,.05,M.steel,nc);w.collide(cx,FY+.55,cz,ax?len:.12,1.1,ax?.12:len,true)};
   railing(-22.4,-37.7,-1,-37.7);railing(1,-37.7,22.4,-37.7);railing(-22.4,-30.3,-1,-30.3);railing(1,-30.3,22.4,-30.3);railing(-22.4,-37.7,-22.4,-31.5);railing(22.4,-36.5,22.4,-30.3);railing(-1,-37.7,-1,-30.3);railing(1,-37.7,1,-30.3);
   const stair=(dir,zc)=>{const n=Math.round(FY/.2),r=FY/n,run=.28,L=n*run,x0=dir*(22.4-L),ang=Math.atan2(FY,L),sl=Math.hypot(L,FY);for(let k=0;k<n;k++)B(x0+dir*(k+.5)*run,(k+1)*r-.04,zc,run+.02,.08,1.2,gm);
     for(const s of [-1,1]){w.geo(new T.BoxGeometry(sl,.2,.05),M.steel,x0+dir*L/2,FY/2-.16,zc+s*.62,0,0,dir*ang,false);w.geo(new T.BoxGeometry(sl,.05,.05),M.steel,x0+dir*L/2,FY/2+.95,zc+s*.62,0,0,dir*ang,false);for(let k=2;k<n;k+=5)B(x0+dir*(k+.5)*run,(k+1)*r+.48,zc+s*.62,.04,.96,.04,M.steel,nc)}};
   stair(-1,-30.9);stair(1,-37.1);
   for(const x of [-16,-5.5,5.5,16]){B(x,H2-1.5,-34,2.4,.1,.36,M.lampCool,nc);for(const a of [-1,1])B(x+a*.9,H2-.75,-34,.02,1.5,.02,M.steel,nc)}for(const x of [-18,-6,6,18])for(const z of [-38.6,-29.4])B(x,FY-.14,z,1.4,.04,.3,M.lampCool,nc)}
  for(const x of [-30,-10,10,30]){B(x,H+.9,-14,2.4,1.4,2.4,M.metal,nc);B(x,H+1.66,-14,2.2,.12,2.2,m.snow,nc)}w.cyl(34,H+2.4,-10,.45,.5,4.6,M.brick);
  const fix=(x,z,l=1.4,ax)=>B(x,H-.05,z,ax?.3:l,.06,ax?l:.3,M.lampCool,nc);
  /* cells: bunk bed with mattress, blanket and pillow, steel toilet and basin, shelf, a few belongings */
  for(const ci of P_.ix.cells){const r=P_.R[ci],n=r.cell<8,zb=n?-42.3:-26.3;bunk(r.x0+.68,zb);const tx=r.x1-.5,tz=n?-43.4:-24.7;wc(tx,tz,0,n);
    B(r.x1-.3,1.5,n?-41.4:-26.6,.2,.04,.8,M.wood,nc);for(let k=0;k<3;k++)B(r.x1-.3,1.62,(n?-41.6:-26.8)+k*.14,.16,.2,.05,pick([m.red,m.coat,m.blank]),nc);B(r.x1-.26,2.2,n?-42.5:-25.6,.02,.4,.3,M.paper,nc);fix((r.x0+r.x1)/2,n?-42:-26.3,.8)}
  /* cell hall: bolted steel tables and stools, the officer's desk, painted lines, ceiling lights */
  for(const x of [-18,-9,9,18]){B(x,.74,-34,1.8,.06,.9,M.steel,nc);w.cyl(x,.36,-34,.07,.1,.72,M.steel,{col:true});for(const[a,b]of [[-.6,-.75],[.6,-.75],[-.6,.75],[.6,.75]]){w.cyl(x+a,.22,-34+b,.04,.06,.44,M.steel);w.cyl(x+a,.46,-34+b,.18,.18,.05,M.steel)}}
  B(0,.5,-36.6,2.2,1,.8,M.darkwood);B(0,1.06,-36.6,2.3,.06,.9,M.wood,nc);B(.5,1.22,-36.7,.4,.28,.06,M.screen,nc);chair(w,0,-37.5,0);w.floor(0,-38.3,48,.12,M.yellow,.035,1);w.floor(0,-29.7,48,.12,M.yellow,.035,1);
  /* corridor */
  for(const x of [-30,-20,-10,10,20,30])fix(x,-21.5,1.6);for(const x of [-22,8,24]){B(x,.42,-19.5,2.2,.08,.4,M.wood,nc);for(const a of [-.9,.9])B(x+a,.2,-19.5,.06,.4,.36,m.iron,nc)}B(-6,1.7,-19.2,1.8,1,.05,M.darkwood,nc);for(let k=0;k<5;k++)B(-6.7+k*.35,1.7+srnd(-.2,.2),-19.24,.24,.32,.02,M.paper,nc);w.cyl(22,.22,-23.2,.2,.17,.44,M.yellow,{col:true});w.cyl(22.1,.9,-23.2,.02,.02,1.4,M.wood,{rz:.2});
  w.floor(0,-21.5,80,.1,m.red,.036,1);
  /* lobby: sally port with a metal detector, a duty window and a bench */
  for(const s of [-1,1])B(s*.75,1.1,-11,.14,2.2,.5,M.metal,nc);B(0,2.25,-11,1.64,.14,.5,M.metal,nc);B(0,2.25,-10.74,.5,.08,.02,m.rd,nc);B(-2.4,.42,-15,.4,.08,2.4,M.wood,nc);B(2.6,1.9,-8,.05,1,1.6,M.darkwood,nc);fix(0,-8,1.4,true);fix(0,-15,1.4,true);
  /* lunch room: four long tables with benches, tray rail, serving counter, bins */
  for(const x of [10,22])for(const z of [-14.5,-8]){table(w,x,z,6,.9,M.steel,.76);for(const s of [-.8,.8]){B(x,.44,z+s,5.8,.06,.32,M.steel,nc);for(const a of [-2.6,0,2.6])B(x+a,.21,z+s,.06,.42,.28,m.iron,nc)}for(let k=0;k<3;k++){B(x-2+k*2,.82,z+srnd(-.15,.15),.4,.03,.28,pick([M.wood,m.sheet]),nc);w.cyl(x-1.8+k*2,.86,z+.05,.07,.05,.06,M.steel)}}
  B(28.6,.5,-15.2,.8,1,5.6,M.steel);B(28.6,.5,-7.4,.8,1,5.4,M.steel);for(const z of [-16.4,-14.6,-8.2,-6.4])w.cyl(28.7,1.2,z,.28,.26,.34,M.steel);for(const z of [-17.6,-5.6])w.cyl(4.2,.45,z,.3,.26,.9,M.metal,{col:true});for(const p of [[10,-11.2],[22,-11.2],[16,-6]])fix(p[0],p[1],2.4);
  B(16,2.6,-4.3,4,.9,.05,M.darkwood,nc);for(let k=0;k<5;k++)B(14.6+k*.7,2.6+srnd(-.1,.1),-4.34,.5,.6,.02,pick([M.paper,m.sheet]),nc);
  /* serving line: tray rail, sneeze guard, steam wells, stacked trays, urns; return rack, clock, hanging lamps */
  for(const[zc,ln]of [[-15.2,5.6],[-7.4,5.4]]){B(28.6,1.02,zc,.84,.04,ln,M.metal,nc);B(28.08,.88,zc,.26,.03,ln,M.steel,nc);for(const a of [-ln/2+.1,0,ln/2-.1]){B(28.14,.8,zc+a,.14,.14,.04,M.steel,nc);B(28.3,1.3,zc+a,.03,.56,.03,M.steel,nc)}B(28.3,1.36,zc,.02,.44,ln,M.glass,nc);B(28.42,1.6,zc,.3,.02,ln,M.steel,nc);
    for(let k=0;k<4;k++)B(28.62,1.045,zc-ln/2+.75+k*(ln-1.5)/3,.5,.02,.8,pick([flat('#8a5a2c',.8),flat('#c9b458',.8),flat('#6b7a3a',.8),flat('#b9b2a2',.8)]),nc)}
  for(let k=0;k<7;k++)B(28.5,1.06+k*.022,-18.3,.36,.018,.46,pick([flat('#7a4a2a',.7),flat('#5a6a72',.7)]),nc);
  B(8,.45,-18.45,3,.9,.7,M.steel);B(8,.93,-18.45,3.1,.05,.8,M.metal,nc);for(const a of [-.9,0,.9]){w.cyl(8+a,1.2,-18.45,.17,.17,.48,M.steel);w.cyl(8+a,1.47,-18.45,.1,.17,.06,M.black);B(8+a,1.06,-18.14,.03,.03,.1,M.black,nc)}for(let k=0;k<6;k++)w.cyl(6.9+(k%3)*.1,.99+(k/3|0)*.07,-18.2,.035,.03,.07,M.white);
  B(4.3,.9,-11.5,.6,1.8,1.6,M.metal);for(const y of [.5,.95,1.4])for(let k=0;k<3;k++)B(4.5,y+k*.022,-11.5,.34,.018,.44,flat('#7a4a2a',.7),nc);
  w.cyl(16,3.1,-18.8,.32,.32,.05,M.white,{rx:Math.PI/2});w.cyl(16,3.1,-18.77,.34,.34,.03,M.black,{rx:Math.PI/2});B(16,3.18,-18.76,.02,.2,.02,M.black,nc);B(16.07,3.1,-18.76,.16,.02,.02,M.black,nc);
  for(const x of [10,22])for(const z of [-14.5,-8]){for(const a of [-1.6,1.6]){w.cyl(x+a,.83,z,.025,.025,.08,M.white);w.cyl(x+a+.07,.83,z,.025,.025,.08,M.black)}B(x,H-.5,z,4.6,.08,.34,M.lampCool,nc);for(const a of [-2,2])B(x+a,H-.25,z,.02,.5,.02,M.steel,nc)}
  for(const z of [-17,-13,-9,-6])B(3.25,1.9,z,.03,.7,.5,pick([M.paper,m.sheet,m.red]),nc);w.floor(26.9,-11.5,.12,13,M.yellow,.036,1);
  /* kitchen: range with pots, prep island, sinks, fridge, shelves of sacks and tins */
  B(39.2,.46,-12,1,.92,5,M.steel);for(const z of [-13.6,-12,-10.4]){w.cyl(39.2,1.08,z,.26,.24,.3,M.steel);B(39.2,.93,z,.5,.02,.5,M.black,nc)}B(39.5,2.4,-12,.6,.5,5,M.metal,nc);B(35,.45,-11.5,1.4,.9,3.4,M.steel);B(35,.93,-11.5,1.5,.05,3.5,M.wood,nc);for(const z of [-12.6,-11.4,-10.2])B(35,1,z,.3,.1,.3,pick([m.red,m.sheet,m.coat]),nc);
  B(34,.45,-4.7,5,.9,.9,M.steel);for(const x of [32.6,35.4])B(x,.86,-4.7,.9,.1,.6,M.black,nc);B(31,1,-18.3,1,2,.9,M.white);B(35,1,-18.4,5,2,.7,M.wood);for(let k=0;k<8;k++)B(33+k*.55,1.25+(k%2)*.5,-18.3,.4,.36,.5,pick([M.fabric,m.blank,m.red,M.steel]),nc);for(let k=0;k<3;k++)B(38.5,.25+k*.3,-17.4,.8,.28,.6,M.fabric,nc);fix(35,-11.5,2.4,true);
  /* library: three double stacks, wall shelving, reading tables with lamps, the librarian's counter, a rug */
  for(const x of [-37.4,-34.2,-31]){B(x,1.15,-11,.6,2.3,6,m.books,{s:2.2});B(x,2.33,-11,.7,.06,6.1,M.darkwood,nc)}B(-31,1.15,-4.5,16,2.3,.5,m.books,{s:2.2});w.floor(-25.4,-10.5,4.4,8,M.carpet,.035,2);
  for(const z of [-13,-8]){table(w,-25.4,z,1.6,2.6,M.darkwood);for(const s of [-1,1])for(const a of [-.7,.7])chair(w,-25.4+s*1.15,z+a,s>0?-Math.PI/2:Math.PI/2,M.darkwood);w.cyl(-25.4,.9,z,.05,.09,.26,M.steel);B(-25.4,1.06,z,.26,.08,.26,M.lampWarm,nc);for(let k=0;k<3;k++)B(-25.6+k*.2,.82,z+.7,.18,.05,.26,pick([m.red,m.coat,m.blank]),nc)}
  B(-26.4,.55,-17.4,2.6,1.1,.7,M.darkwood);B(-26.4,1.13,-17.4,2.7,.05,.8,M.wood,nc);for(let k=0;k<4;k++)B(-27.3+k*.3,1.26,-17.4,.2,.2,.3,pick([m.red,m.coat,m.blank]),nc);B(-23,.5,-17.8,.7,.9,.5,M.metal);
  /* card catalogue, reading corner, book cart, ladder, periodicals, globe, signs, clock, hanging lamps */
  B(-38.5,.75,-18.2,2,1.5,.6,M.darkwood);for(let i=0;i<6;i++)for(let j=0;j<4;j++){B(-39.3+i*.32,.3+j*.34,-17.89,.27,.28,.02,M.wood,nc);B(-39.3+i*.32,.3+j*.34,-17.87,.05,.03,.02,M.brass||M.yellow,nc)}
  for(const x of [-36.4,-34.6]){B(x,.3,-17.9,.8,.3,.8,m.red);B(x,.72,-18.26,.8,.74,.14,m.red,nc);for(const s of [-1,1])B(x+s*.37,.52,-17.9,.1,.26,.76,m.red,nc)}B(-35.5,.28,-17.3,.5,.56,.5,M.darkwood,nc);w.cyl(-35.5,1.1,-18.3,.015,.015,1.5,M.brass||M.steel);w.geo(new T.ConeGeometry(.2,.26,14,1,true),M.lampWarm,-35.5,1.86,-18.3,0,0,0,false);
  B(-29.4,.5,-15.6,.5,.06,1,M.metal);B(-29.4,.2,-15.6,.5,.04,1,M.metal,nc);for(const a of [-.45,.45])B(-29.4,.45,-15.6+a,.5,.86,.04,M.metal,nc);for(let k=0;k<6;k++)B(-29.4,.66,-15.95+k*.14,.34,.26,.1,pick([m.red,m.coat,m.blank,M.paper]),nc);w.collide(-29.4,.45,-15.6,.5,.9,1);
  for(const s of [-.22,.22])w.geo(new T.BoxGeometry(.05,2.5,.05),M.wood,-28+s,1.2,-5.2,-.22,0,0,false);for(let k=0;k<7;k++)B(-28,.25+k*.32,-5.42+k*.07,.44,.04,.06,M.wood,nc);
  B(-22.35,1.25,-10.5,.12,1.5,2.4,M.darkwood,nc);for(let j=0;j<3;j++)for(let k=0;k<5;k++)B(-22.45,.75+j*.48,-11.4+k*.45,.03,.34,.32,pick([M.paper,m.sheet,m.red,m.coat]),nc);
  w.cyl(-25.7,1.2,-17.4,.05,.07,.1,M.darkwood);w.geo(new T.SphereGeometry(.17,18,12),flat('#3f6a8c',.6),-25.7,1.42,-17.4,0,0,.4,false);w.geo(new T.TorusGeometry(.19,.01,6,24),M.brass||M.steel,-25.7,1.42,-17.4,0,0,.4,false);
  for(const x of [-37.4,-34.2,-31])B(x,2.52,-7.96,.56,.22,.03,M.paper,nc);w.cyl(-22.25,3.1,-15.5,.3,.3,.05,M.white,{rz:Math.PI/2});B(-22.3,2,-6.5,.03,1.1,1.7,flat('#8fa9b5',.8),nc);B(-22.32,2,-6.5,.03,1.2,1.8,M.darkwood,nc);
  for(const z of [-13,-8]){B(-25.4,H-.8,z,.5,.08,1.6,M.lampWarm,nc);for(const a of [-.7,.7])B(-25.4,H-.4,z+a,.02,.8,.02,M.steel,nc)}w.cyl(-39.2,.3,-5.4,.22,.17,.6,M.brick,{col:true});w.geo(new T.SphereGeometry(.45,10,8),flat('#3d6b3a',.9),-39.2,1,-5.4,0,0,0,false);fix(-34.2,-9,2,true);fix(-25.4,-10.5,2,true);
  /* infirmary: four beds with screens, medicine cabinet, desk, scales */
  for(const x of [-19.5,-15.5,-11.5,-7.5]){B(x,.5,-5.6,1,.12,2.1,M.white);B(x,.62,-5.6,.94,.14,2,m.sheet,nc);B(x,.71,-6,.96,.06,1.2,flat('#9fb6c4',.9),nc);B(x,.72,-4.9,.6,.1,.4,m.pillow,nc);B(x,.95,-4.5,1,.8,.05,M.white,nc);B(x,.72,-6.66,1,.44,.04,M.white,nc);for(const a of [-.46,.46])for(const b of [-4.6,-6.6]){B(x+a,.25,b,.05,.5,.05,M.steel,nc);w.cyl(x+a,.04,b,.04,.04,.05,M.black,{rz:Math.PI/2})}for(const y of [.82,.94])B(x-.5,y,-5.3,.03,.03,1.1,M.steel,nc);
    /* bedside locker, drip stand, chart, curtain on a ceiling rail */B(x+.85,.36,-4.75,.5,.72,.5,M.white);B(x+.85,.76,-4.75,.12,.08,.12,pick([m.red,M.white,M.steel]),nc);w.cyl(x-.75,.95,-4.8,.015,.015,1.9,M.steel);B(x-.75,.03,-4.8,.4,.04,.4,M.steel,nc);B(x-.75,1.86,-4.8,.3,.02,.02,M.steel,nc);B(x-.63,1.66,-4.8,.1,.22,.04,M.glass,nc);B(x,.6,-6.7,.26,.34,.02,M.paper,nc);
    B(x+1.9,2.2,-6,.03,.03,2.4,M.steel,nc);for(let k=0;k<6;k++)B(x+1.9+(k%2?.03:-.03),1.3,-7+k*.4,.03,1.8,.38,k%2?flat('#a9c7c2',.95):flat('#b7d2cd',.95),nc)}
  /* examination couch, sink counter, cabinets, trolley, oxygen, stretcher, wall charts */
  B(-17,.42,-15,.75,.84,2,M.white);B(-17,.88,-15,.72,.1,1.95,flat('#2f3e55',.8),nc);B(-17,.95,-15.8,.56,.1,.34,m.pillow,nc);w.cyl(-17,1.02,-14.05,.07,.07,.6,M.paper,{rz:Math.PI/2});w.cyl(-18.2,.3,-15,.2,.2,.6,M.black,{col:true});w.cyl(-18.2,.62,-15,.22,.22,.05,M.steel);
  B(-17,.45,-18.5,3.4,.9,.7,M.white);B(-17,.92,-18.5,3.5,.04,.8,M.steel,nc);B(-16.4,.9,-18.45,.6,.08,.44,M.black,nc);w.cyl(-16.4,1.05,-18.7,.014,.014,.22,M.steel);B(-16.4,1.15,-18.6,.02,.02,.2,M.steel,nc);for(let k=0;k<5;k++)w.cyl(-18.3+k*.22,1.02+(k%2)*.03,-18.5,.05,.05,.16+(k%2)*.06,pick([M.white,M.glass,m.red]));B(-17,2,-18.7,3.4,.9,.3,M.white,nc);for(const a of [-1.13,0,1.13]){B(-17+a,2,-18.54,1.05,.8,.02,M.glass,nc);B(-17+a+.4,2,-18.52,.03,.14,.03,M.steel,nc)}
  B(-20.6,1.7,-18.22,.14,.5,.03,m.red,nc);B(-10.2,.45,-13.4,.5,.04,.8,M.steel,nc);B(-10.2,.85,-13.4,.5,.04,.8,M.steel,nc);for(const a of [-.22,.22])for(const b of [-.36,.36])w.cyl(-10.2+a,.45,-13.4+b,.012,.012,.9,M.steel);for(let k=0;k<4;k++)B(-10.3+(k%2)*.2,.9,-13.65+k*.16,.14,.06,.1,pick([M.white,m.red,M.steel]),nc);w.collide(-10.2,.45,-13.4,.5,.9,.8);
  for(const a of [0,.36]){w.cyl(-21.4,.75,-12+a,.12,.12,1.3,flat('#3d6b3a',.5,.5),{col:true});w.cyl(-21.4,1.46,-12+a,.04,.06,.14,M.steel)}
  B(-5,.55,-10,.7,.06,2,M.steel);B(-5,.62,-10,.64,.08,1.9,flat('#2f3e55',.8),nc);for(const a of [-.3,.3])for(const b of [-.85,.85]){w.cyl(-5+a,.27,-10+b,.015,.015,.54,M.steel);w.cyl(-5+a,.05,-10+b,.05,.05,.04,M.black,{rz:Math.PI/2})}w.collide(-5,.3,-10,.7,.7,2);
  B(-3.2,1.9,-8,.03,.9,.6,M.paper,nc);for(let k=0;k<6;k++)B(-3.22,2.25-k*.13,-8,.02,.07-k*.008,.4-k*.05,M.black,nc);B(-3.2,1.9,-13,.03,.7,1,M.lampCool,nc);B(-3.22,1.9,-13,.02,.6,.4,flat('#20262c',.4),nc);for(const x of [-14.2,-9])B(x,2.4,-18.86,.9,.6,.02,pick([M.paper,m.sheet]),nc);
  w.floor(-12.5,-9,17,.12,flat('#5a8f7a',.7),.036,1);B(-6.6,.82,-17.4,.3,.03,.4,M.paper,nc);w.cyl(-5.4,.95,-17.5,.02,.03,.36,M.black);B(-5.4,1.14,-17.4,.1,.05,.26,M.lampWarm,nc);B(-20.6,1.1,-18.5,1.6,2.2,.5,M.white);B(-20.6,1.7,-18.2,.5,.5,.03,m.red,nc);table(w,-6,-17.4,2,.9,M.wood);chair(w,-6,-16.5,Math.PI);B(-9.5,.06,-17.6,.5,.1,.5,M.metal,nc);B(-9.5,.9,-17.8,.06,1.7,.06,M.metal,nc);fix(-12,-11,2.4);
  /* laundry: front-loading machines, folding tables, carts, the rail of pressed greatcoats */
  for(let k=0;k<5;k++){const z=-33+k*1.7;B(-39.3,.6,z,1,1.2,1.2,M.white);w.cyl(-38.78,.62,z,.34,.34,.05,M.steel,{rz:Math.PI/2});w.cyl(-38.75,.62,z,.26,.26,.05,M.glass,{rz:Math.PI/2});B(-38.8,1.1,z,.04,.1,.5,M.black,nc)}
  for(const x of [-36,-28.6]){table(w,x,-29,1.2,3,M.wood);for(let k=0;k<3;k++)B(x,.84+k*.06,-29.8+k*.8,.8,.1,.6,pick([m.sheet,m.blank,m.coat]),nc)}for(const p of [[-34.4,-26],[-30,-32.6]]){B(p[0],.5,p[1],.8,.7,1.2,M.fabric);for(const a of [-.35,.35])for(const b of [-.5,.5])w.cyl(p[0]+a,.08,p[1]+b,.07,.07,.08,M.black)}
  B(-24.5,1.9,-29,.06,.06,7,M.steel,nc);for(let k=0;k<9;k++)B(-24.7,1.35,-32+k*.75,.36,1.05,.5,m.coat,nc);w.collide(-24.6,1,-29,.6,2,7);fix(-32,-29,2.4,true);
  /* workshop: benches with vises, a lathe, pegboard of tools, timber and crates, the wire tool cage */
  B(-37.2,.45,-43.3,4.8,.9,.9,M.wood);for(const x of [-38.8,-37.2,-35.6]){B(x,.98,-43.1,.2,.16,.3,m.iron,nc);B(x+.6,.95,-43.4,.3,.1,.12,M.steel,nc)}B(-37.2,1.9,-43.85,4.8,1.2,.05,M.darkwood,nc);for(let k=0;k<9;k++)B(-39.2+k*.52,1.9+srnd(-.3,.3),-43.8,.06,srnd(.25,.5),.04,pick([M.steel,m.iron,m.red]),nc);
  B(-39.4,.45,-38,.9,.9,4,M.wood);B(-35.6,.5,-38.4,2,1,.8,m.iron);w.cyl(-35.6,1.2,-38.4,.16,.16,1.4,M.steel,{rz:Math.PI/2});B(-34.8,1.25,-38.4,.4,.5,.5,m.iron,nc);for(let k=0;k<5;k++)B(-37+k*.16,.1+k*.09,-35,2.4,.09,.24,M.wood,nc);crate(w,-30,-35.2,1);
  B(-29,1.3,-41.6,.08,2.6,4.6,m.wire,{s:.7});B(-29,1.3,-35.3,.08,2.6,2.4,m.wire,{s:.7});B(-24.6,1.2,-40,.5,2.4,6,M.metal);for(let k=0;k<6;k++)B(-24.95,1+(k%3)*.5,-42.4+k*.9,.1,.34,.5,pick([M.steel,m.red,m.iron]),nc);table(w,-26.6,-43,2,1,M.steel,.9);fix(-34,-39,2.4);fix(-26.5,-39,1.4,true);
  /* armory: wall racks, ammunition crates, cleaning bench, cabinets */
  B(32,1.3,-43.75,14,1.6,.12,M.darkwood,nc);B(32,.25,-43.3,14,.5,.8,M.darkwood);for(const x of [26,29,35,38]){crate(w,x,-38.2,.8);B(x,.84,-38.2,.6,.08,.4,M.yellow,nc)}table(w,32,-40,3,1.1,M.steel,.9);B(39.4,1.1,-40,.7,2.2,4,M.metal);B(24.7,1.1,-40,.7,2.2,4,M.metal);fix(32,-40,2.4);
  /* ready room: duty desk with monitors, key cabinet, lockers, a table with mugs, a cot */
  table(w,38.2,-31,1.1,2.6,M.darkwood);for(const z of [-31.8,-30.9])B(38.5,1.06,z,.06,.36,.5,M.screen,nc);B(37.8,.82,-30,.26,.04,.34,M.paper,nc);chair(w,39.1,-31,-Math.PI/2);B(39.8,1.7,-27,.1,.8,1.2,M.darkwood,nc);for(let k=0;k<6;k++)B(39.72,1.5+(k%2)*.3,-27.4+(k>>1)*.4,.02,.12,.06,M.yellow,nc);
  for(let k=0;k<4;k++)B(29.2+k*.95,1,-35.5,.9,2,.6,M.metal);
  B(39.7,1.75,-33.8,.08,1.3,2.6,M.black,nc);for(let j=0;j<2;j++)for(let k=0;k<3;k++)B(39.64,1.45+j*.6,-34.6+k*.8,.03,.5,.7,gulScreen(j*3+k),nc);B(39.3,.75,-33.8,.7,.06,2.6,M.metal);for(const a of [-1.2,1.2])B(39.3,.37,-33.8+a,.6,.74,.06,M.metal,nc);for(const a of [-.8,0,.8]){B(39.2,.8,-33.8+a,.16,.02,.36,M.black,nc)}for(const a of [-.6,.6])chair(w,38.45,-33.8+a,Math.PI/2);
  B(28.5,.3,-30.6,.5,.6,1.2,M.darkwood);B(28.5,.95,-30.6,.1,.66,1.1,M.black,nc);B(28.56,.95,-30.6,.02,.58,1,gulScreen(7),nc);B(31.3,.3,-30.6,.85,.3,2,m.coat);B(31.68,.66,-30.6,.14,.7,2,m.coat,nc);for(const a of [-.95,.95])B(31.3,.5,-30.6+a,.85,.24,.12,m.coat,nc);w.collide(31.3,.3,-30.6,.85,.6,2);table(w,34.6,-27,1.4,1.4,M.wood);for(const[a,b,r]of [[1.05,0,-1.57],[-1.05,0,1.57],[0,-1.05,0]])chair(w,34.6+a,-27+b,r);for(const a of [-.3,.35])w.cyl(34.6+a,.83,-27+a,.05,.04,.1,M.white);for(let k=0;k<5;k++)B(34.5+k*.05,.8,-27.1+k*.04,.09,.004,.13,M.paper,{col:false,ry:k*.4});B(29,.4,-25,.9,.2,1.9,m.iron);B(29,.54,-25,.84,.1,1.84,m.blank,nc);fix(34,-30,2.4);
  /* commandant's office and the hole */
  table(w,26.4,-28.6,1.2,1.8,M.darkwood);chair(w,25,-28.6,Math.PI/2,M.darkwood);B(26.4,.86,-28.6,.3,.12,.2,m.red,nc);B(24.4,1,-25,.5,2,1.6,m.books,{s:2});fix(26,-27,1,true);w.cyl(27.2,.18,-35.2,.16,.13,.36,M.metal,{col:true});B(25,.12,-31,1.6,.06,.8,m.blank,nc);
  /* guard quarters */
  for(const x of [42.4,44.6,48,50]){B(x,.4,40.4,.9,.2,1.9,m.iron);B(x,.54,40.4,.84,.12,1.84,m.blank,nc);B(x,.62,41.1,.6,.1,.36,m.pillow,nc)}for(const x of [42.4,44.6,48,50]){for(const a of [-.42,.42])for(const b of [39.5,41.3])B(x+a,.2,b,.06,.4,.06,m.iron,nc);B(x,.75,41.36,.9,.5,.05,m.iron,nc);B(x,.62,39.9,.86,.05,1,flat('#4a533f',.95),nc)}
  table(w,46.5,36,1.6,.9,M.wood);for(const[a,b,r]of [[-.5,.75,Math.PI],[.5,.75,Math.PI],[-.5,-.75,0],[.5,-.75,0],[-1.15,0,1.57]])chair(w,46.5+a,36+b,r,M.darkwood);for(const a of [-.4,.1,.5])w.cyl(46.5+a,.83,36+a*.3,.045,.04,.1,M.white);w.cyl(46.6,.87,35.8,.05,.07,.18,flat('#3d6b3a',.4));for(let k=0;k<6;k++)B(46.2+k*.06,.8,36.15,.09,.004,.13,M.paper,{col:false,ry:k*.5});
  B(42,.4,35,.9,.8,.5,M.darkwood);B(42,1.12,35,.9,.6,.08,M.black,nc);B(42,1.12,35.05,.82,.52,.02,gulScreen(8),nc);B(43.4,2.2,34.7,1.4,.5,.03,M.paper,nc);for(let k=0;k<4;k++)B(49.2,1.5+(k%2)*.3,41.3,.02,.3,.5,m.coat,nc);
  w.cyl(50,.5,35.4,.32,.36,1,M.black,{col:true});w.cyl(50,2.4,35.4,.07,.07,3,M.black);B(50,.42,35.74,.2,.16,.04,m.ember,nc);
  /* outside: fence, gate, towers, lamps */
  const fence=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>.1,cx=(x0+x1)/2,cz=(z0+z1)/2;B(cx,1.7,cz,ax?len:.04,3.4,ax?.04:len,m.wire,{s:.7,col:false,shadow:false});B(cx,3.45,cz,ax?len:.06,.06,ax?.06:len,M.steel,nc);
    const b=w.collide(cx,1.7,cz,ax?len:.3,3.4,ax?.3:len,true);b.fence=true;for(let d=0;d<=len+.01;d+=4)w.cyl(x0+(x1-x0)*d/len,1.8,z0+(z1-z0)*d/len,.05,.05,3.6,M.steel,{seg:6})};
  fence(-60,-50,-34,-50);fence(-30,-50,60,-50);fence(-60,50,-4,50);fence(4,50,60,50);fence(-60,-50,-60,50);fence(60,-50,60,50);
  for(const s of [-1,1]){B(s*4,2.4,50,.4,4.8,.4,M.darkwood);B(s*2,1.3,50,3.6,2.6,.1,m.wire,{s:.7,col:false});w.collide(s*2,1.3,50,3.6,2.6,.3,true).fence=true}B(0,4.9,50,9,.5,.3,M.darkwood,nc);B(7,1.2,48,2.2,2.4,2.2,M.darkwood);B(7,2.5,48,2.6,.14,2.6,m.snow,nc);
  for(const[sx,sz]of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=sx*57,z=sz*47;for(const a of [-1.3,1.3])for(const b of [-1.3,1.3])B(x+a,4,z+b,.22,8,.22,M.darkwood);B(x,8,z,3.4,.2,3.4,M.wood);
    for(const[a,b,ww,dd]of [[0,-1.65,3.4,.08],[0,1.65,3.4,.08],[-1.65,0,.08,3.4],[1.65,0,.08,3.4]])B(x+a,8.6,z+b,ww,1,dd,M.darkwood,nc);for(const a of [-1.5,1.5])for(const b of [-1.5,1.5])B(x+a,9.4,z+b,.12,2.6,.12,M.darkwood,nc);
    w.geo(new T.ConeGeometry(2.9,1.2,4),M.corrugated,x,11.2,z,0,Math.PI/4,0);B(x-sx*1.55,4,z,.5,8,.06,M.wood,nc)}
  for(const[x,z]of [[-30,3],[30,3],[-44,26],[44,26],[-14,44],[14,44],[0,24]]){w.cyl(x,3.5,z,.07,.1,7,M.steel,{col:true});B(x,7.05,z,.9,.12,.4,M.lampCool,nc)}for(const x of [-34,-20,-8,8,20,34])B(x,3.5,-3.8,.5,.14,.2,M.lampCool,nc);
  /* courtyard: basketball court, workout area, benches, the delivery pallet by the gate */
  B(34,.115,14,16,.23,9.4,m.court,{s:3});for(const k of [-1,1]){w.floor(34,14+k*4.4,15.4,.1,m.line,.238,1);w.floor(34+k*7.7,14,.1,8.8,m.line,.238,1)}
  try{bbSpawn(w,45,4);for(const hp of BB.hoops){B(hp.bx,3.15,hp.z,.08,1.05,1.7,M.white,nc);B(hp.bx-hp.sd*.05,3.05,hp.z,.03,.45,.6,m.red,nc);w.cyl(hp.bx+hp.sd*.75,1.8,hp.z,.08,.1,3.6,M.steel,{col:true});B(hp.bx+hp.sd*.4,3.5,hp.z,.8,.08,.08,M.steel,nc);w.geo(new T.TorusGeometry(.23,.016,6,20),m.red,hp.x,2.7,hp.z,Math.PI/2,0,0)}}catch(e){console.warn('court',e)}
  w.floor(-36,13,18,12,M.rubber,.02,2);for(const x of [-42,-38]){B(x,.45,10,.36,.1,1.5,M.black);B(x,.22,10,.3,.44,.9,m.iron,nc);for(const s of [-1,1])B(x+s*.5,.8,9.5,.05,1.2,.05,m.iron,nc);w.cyl(x,1.3,9.5,.025,.025,1.7,M.steel,{rz:Math.PI/2});for(const s of [-1,1])w.cyl(x+s*.74,1.3,9.5,.2,.2,.08,m.iron,{rz:Math.PI/2})}
  for(const s of [-1,1])w.cyl(-32+s*1,1.25,10,.05,.06,2.5,M.steel,{col:true});w.cyl(-32,2.45,10,.03,.03,2.1,M.steel,{rz:Math.PI/2});
  B(-31,.4,16.5,2.4,.8,.5,m.iron);for(let k=0;k<5;k++){w.cyl(-31.9+k*.45,.9,16.5,.03,.03,.34,M.steel,{rx:Math.PI/2});for(const s of [-1,1])w.cyl(-31.9+k*.45,.9,16.5+s*.16,.09,.09,.08,m.iron,{rx:Math.PI/2})}
  for(const s of [-1,1])w.cyl(-41+s*.9,1.4,16.5,.05,.06,2.8,M.steel,{col:true});w.cyl(-41,2.78,16.5,.03,.03,1.9,M.steel,{rz:Math.PI/2});w.cyl(-41,2.4,16.5,.012,.012,.7,M.steel);w.cyl(-41,1.5,16.5,.2,.2,1.1,m.red,{col:true});
  for(const x of [-16,-8,8,16]){B(x,.42,-2.9,2.4,.08,.42,M.wood,nc);for(const a of [-1,1])B(x+a,.2,-2.9,.06,.4,.38,m.iron,nc)}B(5,.1,44,1.4,.2,1.2,M.wood,nc);for(let k=0;k<4;k++)B(5+(k%2-.5)*.6,.4+(k>>1)*.36,44,.55,.34,.9,M.fabric,nc);w.collide(5,.5,44,1.4,1,1.2);
  for(const z of [33,34,35])w.cyl(30.4,.55,z,.34,.34,1.1,M.contR,{col:true});w.cyl(0,4,36,.06,.08,8,M.steel,{col:true});B(.75,7.4,36,1.4,.8,.03,M.red,nc);
  /* motor pool beyond the wire, drifts, taiga */
  for(const a of [-3,3])for(const b of [-2.4,2.4])B(-46+a,1.5,-78+b,.2,3,.2,M.darkwood);B(-46,3.1,-78,7,.16,5.8,M.corrugated,nc);for(const z of [-82,-82.8])w.cyl(-42.6,.55,z,.34,.34,1.1,M.contB,{col:true});
  const seg=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)},clear=(x,z)=>Math.abs(x)<66&&Math.abs(z)<56||Math.abs(x)<5&&z>50||Math.hypot(x+46,z+78)<9||Math.abs(z+78)<5&&x<-42||seg(x,z,-32,-50,-44,-73)<3.2;
  for(let i=0;i<80;i++){const s=srnd(.8,2.6),x=srnd(-150,150),z=srnd(-150,150);if(clear(x,z))continue;const g=new T.SphereGeometry(s,10,6);g.scale(1,.3,1);w.geo(g,m.snow,x,-.05,z,0,0,0,false)}
  for(let i=0;i<1000;i++){const x=srnd(-185,185),z=srnd(-185,185);if(!clear(x,z))pine(w,x,z,srnd(8,19))}
  w.spawnAt.set(0,0,40);
  w.later.push(()=>{poster(w,'ИСПРАВИТЕЛЬНАЯ КОЛОНИЯ № 9',0,4.9,50.2,8.6,'#e8e0d0',0,'#3a2a20');poster(w,'ТРУД — ДОРОГА ДОМОЙ',0,3.3,-3.8,7,'#e8e0d0',0,'#3a2a20');poster(w,'БИБЛИОТЕКА',-31,2.9,-19.2,2.4,'#e8e0d0',Math.PI,'#23303a');poster(w,'СТОЛОВАЯ',16,2.9,-19.2,2.4,'#e8e0d0',Math.PI,'#23303a');poster(w,'ОРУЖЕЙНАЯ',34,2.9,-35.8,2.2,'#ffd27a',0,'#3a1a16');gulPopulate(story);postBuild(w)})};

/* ---------------------------------------------------------------------------------------------
   A2. The people
   --------------------------------------------------------------------------------------------- */
function gulGo(h,key,x,z,o={}){if(h.task===key)return false;h.task=key;if(h.onBed){const p=h.root.position;p.set(h.onBed[0],0,h.onBed[1]);h.baseY=0;h.onBed=null}
  h.act=null;h.wk=null;h.actFace=undefined;h.pauseT=0;h.dest=Object.assign({x,z,t:0,done:false},o);h.way=gulPath(h,x,z);h.goal={x:h.way[0].x,z:h.way[0].z,sp:o.sp||1.5,run:!!o.run,r:.35};h.path=null;if(o.th)(h.zk||h.gd).th=o.th;return true}
function gulDist(a,b){const p=a.root.position,q=b.root?b.root.position:b;return Math.hypot(p.x-q.x,p.z-q.z)}
function gulSees(h,pt,range=16,fov=.2){if(!h.alive||h.stun>0||(h.gd&&h.gd.asleep))return false;const p=h.root.position,dx=pt.x-p.x,dz=pt.z-p.z,d=Math.hypot(dx,dz);if(d>range||Math.abs(pt.y-p.y-1.4)>3.2)return false;const yaw=h.root.rotation.y;if(d>1.8&&(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d<fov)return false;
  const e=V3(p.x,p.y+1.55,p.z),v=V3(pt.x,pt.y,pt.z).sub(e);let l=v.length();v.normalize();for(let i=0;i<5;i++){const b=W.ray(e,v,l-.25);if(!b)return true;if(!(b.box&&b.box.fence))return false;e.addScaledVector(v,b.t+.4);l-=b.t+.4;if(l<.4)return true}return false}
function gulSeesP(h,range){return gulSees(h,P.eye(),range*(P.crouch>.5?.6:1))}
function gulWatched(h,g){const c=h.chest();for(const o of g.guards)if(o.alive&&o.gd.on&&!o.gd.tower&&o.gd.arch!=='lazy'&&gulSees(o,c,17))return o;return null}
function gulClaim(list,h){if(h.spot&&list.includes(h.spot))return h.spot;gulFree(h);const s=list.find(s=>!s.by||!s.by.alive||s.by.spot!==s);if(s){s.by=h;h.spot=s}return s}
function gulFree(h){if(h.spot){if(h.spot.by===h)h.spot.by=null;h.spot=null}}
function gulArc(a,b){const n=9,pts=[];for(let i=0;i<=n;i++){const p=a.clone().lerp(b,i/n);if(i&&i<n)p.add(V3(rnd(-.09,.09),rnd(-.09,.09),rnd(-.09,.09)));pts.push(p)}const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xbfe6ff,toneMapped:false}));W.scene.add(l);W.gul.arcs.push({l,t:.3})}
function gulCell(i){const r=gulPlan().R[gulPlan().ix.cells[i]],n=i<8,zb=n?-42.3:-26.3,cx=(r.x0+r.x1)/2;return{r,bx:r.x0+.68,bz:zb,sx:r.x0+1.7,door:{x:cx,z:n?-39.5:-28.5},out:{x:cx,z:n?-38.5:-29.5},n}}

function gulPopulate(story){const P_=gulPlan(),g=W.gul={all:[],zeks:[],guards:[],clock:story?6.7:16.5,hold:null,phase:null,arcs:[],sl:[],lamps:[],bodies:[],lockdown:null,ds:{},script:false,fire:null,t:0,night:false,talkT:rnd(25,45)};
  const S=g.spots={count:[],seat:[],dice:[],talk:[],bench:[],quart:[],read:[],hoops:[],weights:[{x:-42,z:10.9,f:Math.PI,a:'press'},{x:-38,z:10.9,f:Math.PI,a:'press'}],pullup:[{x:-32,z:10,f:Math.PI,a:'pullup'}],pushup:[{x:-35,z:17,f:1.57,a:'pushup'},{x:-37,z:14,f:0,a:'pushup'}],bag:[{x:-41,z:15.6,f:0,a:'bag'}],
    snow:[[-18,8],[10,6],[-14,30],[14,34],[0,12],[-24,40],[24,42]],mop:[[-30,-21.5],[-12,-21.5],[10,-21.5],[28,-21.5],[0,-34]],walk:[[-20,2],[20,2],[20,36],[-20,36]]};
  for(let r=0;r<3;r++)for(let i=0;i<10;i++)S.count.push({x:-9+i*2,z:16+r*2});
  for(const x of [10,22])for(const z of [-14.5,-8])for(const s of [-.8,.8])for(const a of [-2.2,-1.1,0,1.1,2.2])S.seat.push({x:x+a,z:z+s*.8,f:s<0?0:Math.PI});
  for(let i=0;i<6;i++){const a=i/6*6.283;S.dice.push({x:8+Math.sin(a)*1.25,z:30+Math.cos(a)*1.25,f:a+Math.PI})}
  for(const[x,z]of [[-8,10],[12,22],[-14,34],[4,38],[-6,-32],[14,-32]])for(let i=0;i<3;i++){const a=i/3*6.283+x;S.talk.push({x:x+Math.sin(a)*.9,z:z+Math.cos(a)*.9,f:a+Math.PI})}
  for(const x of [-16.6,-15.4,-8.6,-7.4,7.4,8.6,15.4,16.6])S.bench.push({x,z:-2.2,f:0});
  for(const z of [-13,-8])for(const s of [-1,1])for(const a of [-.7,.7])S.read.push({x:-25.4+s*1.15,z:z+a,f:s>0?-Math.PI/2:Math.PI/2});
  for(const p of [[30,13],[37,16],[38,11],[31,16.5]])S.hoops.push({x:p[0],z:p[1],f:p[0]<34?-1.57:1.57,a:'shoot'});
  for(const x of [42.4,44.6,48,50])S.quart.push({x,z:39,f:Math.PI,tp:[x,40.4,.6]});for(const[a,b,f]of [[-.5,.75,Math.PI],[.5,.75,Math.PI],[-.5,-.75,0],[.5,-.75,0],[-1.15,0,1.57]])S.quart.push({x:46.5+a,z:36+b,f,w:1});
  /* a rifle stands against the foot of every cot; it shows while its owner is asleep */
  g.lean=[42.4,44.6,48,50].map(x=>{let m=null;try{m=buildGun('ak',defaultCfg('ak'));m.rotation.set(-1.32,0,0);m.position.set(x+.56,.62,39.75);m.visible=false;W.scene.add(m)}catch(e){}return{x,m}});
  g.cams=[{x:38.45,z:-34.4,f:Math.PI/2},{x:38.45,z:-33.2,f:Math.PI/2}];
  /* doors that move */
  for(const d of P_.D){if(d.open||(d.cell===undefined&&!d.lock))continue;const bars=d.cell!==undefined,geo=new T.BoxGeometry(d.h?d.w:.08,2.4,d.h?.08:d.w);if(bars){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2.4,uv.getY(i)*2)}
    const mesh=new T.Mesh(geo,bars?GUL.m.bars:M.metal);mesh.position.set(d.x,1.2,d.z);W.scene.add(mesh);const box=W.collide(d.x,1.2,d.z,d.h?d.w:.3,2.4,d.h?.3:d.w,true),leds=[];
    if(d.lock==='card')for(const s of [-1,1]){const pad=new T.Mesh(new T.BoxGeometry(.16,.24,.06),M.black);pad.position.set(d.x+d.w/2+.3,1.3,d.z+s*.16);const led=new T.Mesh(new T.BoxGeometry(.05,.05,.02),GUL.m.rd);led.position.set(d.x+d.w/2+.3,1.37,d.z+s*.2);W.scene.add(pad,led);leds.push(led)}
    g.ds[d.i]={d,mesh,box,leds,open:false,t:0,k:0};if(bars)gulDoor(g,d.i,true)}
  /* inmates */
  const jobs=['library','bench','bench','mop','wash','snow','library','cook','mop','snow','snow','bench','sick','wash','snow','library','cook','mop','snow','bench','bench','mop','wash','snow','orderly','mop','bench','wash','snow','snow'];
  GUL_Z.forEach((name,i)=>{const slot=i===1?0:i===0?2:i+1,C=gulCell(slot>>1),up=slot&1,A_=ZARCH[ZORDER[i]],j=()=>rnd(-.12,.12);
    const h=addHuman({kind:'ped',armed:false,sleeves:true,name,shirt:pick(['#5a6166','#62685f','#555b63','#6a6a60']),pants:pick(['#474c50','#4f5348']),cap:Math.random()<.6?pick(['#3a3f42','#4a4038','#2e3236']):undefined,scale:ZORDER[i]==='athlete'||ZORDER[i]==='bully'?1.06:ZORDER[i]==='coward'?.95:1},C.sx,C.bz+(up?.5:-.5),0);
    h.zk={i,name,num:590+i,arch:ZORDER[i],A:A_,job:jobs[i],cell:slot>>1,C,up,temper:clamp(A_.t[0]+j(),0,1),nerve:clamp(A_.t[1]+j(),0,1),lazy:clamp(A_.t[2]+j(),0,1),greed:clamp(A_.t[3]+j(),0,1),social:clamp(A_.t[4]+j(),0,1),snitch:ZORDER[i]==='snitch',cold:rnd(0,.4),hunger:rnd(.2,.6),grudge:{},rel:0,th:A_.th[0],ph:null,re:0};
    h.tk=rnd(0,2);g.zeks.push(h);g.all.push(h)});
  /* guards */
  const GO={kind:'cop',gun:'ak',hp:120,accuracy:.3,dmg:6,shirt:'#4f5843',pants:'#3c4333',cap:'#5a4a36',vest:'#3a4131',sleeves:true,speed:2.4};
  const posts=[['cell hall','day',[[-20,-31],[20,-31],[20,-37],[-20,-37]]],['corridor','day',[[-36,-21.5],[36,-21.5]]],['yard','day',[[-22,6],[22,6],[22,40],[-22,40]]],['yard','day',[[40,24],[20,34],[-20,34],[-46,24],[-20,8],[20,8]]],['lunch room','day',[[5,-17],[27,-17],[27,-5.5],[5,-5.5]]],['work wings','day',[[-30,-27],[-34,-30],[-32,-36],[-33,-40],[-31,-41]]],['gate','day',[[-2.6,47.4,Math.PI]]],['armory run','day',[[32,-30],[34,-39],[30,-41.4],[36,-33],[14,-21.5]]],
    ['cell hall','night',[[-20,-32],[20,-32],[20,-36],[-20,-36]]],['corridor','night',[[-36,-21.5],[36,-21.5]]],['perimeter','night',[[-53,-47],[53,-47],[53,44],[-53,44]]],['perimeter','night',[[53,44],[53,-47],[-53,-47],[-53,44]]],['gate','night',[[2.6,47.4,Math.PI]]],['yard','night',[[-22,8],[22,8],[22,40],[-22,40]]]];
  let n=0;const mk=(o,x,z,yaw,D,y)=>{const A_=GARCH[D.arch]||GARCH.veteran,h=addHuman(Object.assign({},GO,o,{name:D.name,accuracy:D.arch==='drunk'?.1:D.arch==='veteran'?.4:.28}),x,z,yaw||0,y);h.gd=Object.assign({id:n++,A:A_,strict:A_.t[0],lazy:A_.t[1],cruel:A_.t[2],warm:rnd(.5,1),leg:0,wait:0,th:A_.th[0],on:true,card:true,hate:0},D);h.tk=rnd(0,2);h.sight=22;g.guards.push(h);g.all.push(h);return h};
  posts.forEach((p,i)=>{const q=S.quart[i%S.quart.length];mk({},q.x,q.z,0,{name:GUL_G[i],post:p[0],shift:p[1],route:p[2],q,arch:GORDER[i]})});
  for(const[sx,sz,i]of [[-1,-1,14],[1,-1,15],[-1,1,16],[1,1,17]])mk({},sx*57,sz*47,Math.atan2(-sx,-sz),{name:GUL_G[i],post:'tower',tower:true,shift:'both',arch:'veteran'},8.1).hold=true;
  g.lt=mk({gun:'glock',cap:'#2f3530'},39.1,-31,-Math.PI/2,{name:'Lt. Zharov',post:'duty officer',shift:'both',lt:true,arch:'lazy'});
  g.boss=mk({gun:'deagle',shirt:'#2f3530',pants:'#23282a',vest:undefined,cap:'#2a2f2c',scale:1.06,hp:160},25,-28.6,Math.PI/2,{name:'Col. Volkov',post:'commandant',shift:'both',boss:true,arch:'sadist'});g.boss.gd.th='Whoever paid to lose the American paid well.';
  addHuman({kind:'npc',shirt:'#d9d4c8',pants:'#474c50',name:'Cook'},29.6,-11.5,-Math.PI/2);
  for(const h of g.zeks)if(h.zk.arch==='hothead'){const c=g.guards.filter(o=>!o.gd.tower&&!o.gd.lt&&!o.gd.boss);h.zk.grudge[(c.find(o=>o.gd.shift==='day'&&(o.gd.arch==='sadist'||o.gd.arch==='bythebook'))||pick(c)).gd.id]=rnd(.2,.45)}
  /* armory stock: real weapons hung on the wall board */
  {const st=['ak','ak','m1014','mp5','m249','deagle','taser','hk91'].filter(id=>GUNS[id]);st.forEach((id,i)=>{try{const m=buildGun(id,defaultCfg(id)),h=new T.Group();m.rotation.y=Math.PI/2;h.add(m);h.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(h),c=bb.getCenter(V3()),x=26.2+i*1.65,y=1.4;m.position.set(-c.x,-c.y,-c.z);h.position.set(x,y,-43.66+(bb.max.z-bb.min.z)/2);W.scene.add(h);
      for(const s of [-1,1]){const pg=new T.Mesh(new T.CylinderGeometry(.012,.012,.12,8),M.steel);pg.rotation.x=Math.PI/2;pg.position.set(x+s*Math.min(.2,(bb.max.x-bb.min.x)*.3),y-(bb.max.y-bb.min.y)/2-.012,-43.63);W.scene.add(pg)}W.pickups.push({type:'gun',id,mesh:h,wall:true})}catch(e){console.warn('rack',id,e)}})}
  /* the stretch of wire that can be cut, searchlights, lamps, snow, dice */
  {const geo=new T.BoxGeometry(4,3.4,.04),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5.7,uv.getY(i)*4.8);const mesh=new T.Mesh(geo,GUL.m.wire);mesh.position.set(-32,1.7,-50);W.scene.add(mesh);const box=W.collide(-32,1.7,-50,4,3.4,.3,true);box.fence=true;g.cut={mesh,box,done:false}}
  for(const[sx,sz]of [[-1,-1],[1,-1],[-1,1],[1,1]]){const l={intensity:0,position:V3(sx*57,9.6,sz*47),target:{position:V3()}},disc=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0xcfdcf4,transparent:true,opacity:.2,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending,fog:false}));disc.rotation.x=-Math.PI/2;disc.visible=false;const cone=new T.Mesh(new T.ConeGeometry(1,1,20,1,true),new T.MeshBasicMaterial({color:0x8fa4c8,transparent:true,opacity:.022,toneMapped:false,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));cone.geometry.translate(0,-.5,0);cone.geometry.rotateX(-Math.PI/2);cone.position.copy(l.position);W.scene.add(cone,disc);g.sl.push({l,cone,disc,sx,sz,ph:rnd(0,6),at:V3()})}
  g.lampSpots=[];const lit=(x,y,z,i,d,c,day)=>g.lampSpots.push({x,y,z,i,d,c,day});
  for(const[x,z]of [[-30,3],[30,3],[-44,26],[44,26],[0,24],[0,46]])lit(x,6.8,z,3.6,36,0xdfe8ff,false);
  for(const[x,z,d,y]of [[-12,-34,30,6.6],[12,-34,30,6.6],[0,-21.5,26],[-30,-21.5,22],[30,-21.5,22],[16,-11,22],[-31,-11,20],[-12,-11,18],[35,-11.5,14],[34,-31,15],[32,-40,14],[-32,-36,20]])lit(x,y||3.5,z,y?1.5:1.1,d,0xfff1d6,true);g.lamps=[0,1,2,3,4].map(()=>{const l=new T.PointLight(0xffffff,0,20,1.5);W.scene.add(l);return l});g.lampT=0;
  g.amb=new T.AmbientLight(0x6a7fa8,0);W.scene.add(g.amb);
  {const N=2600,pos=new Float32Array(N*3);for(let i=0;i<N*3;i++)pos[i]=Math.random()*44;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
    g.snowM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},cam:{value:V3()},a:{value:.8}},vertexShader:'uniform float t;uniform vec3 cam;void main(){vec3 q=position;q.y-=t*1.7;q.x+=sin(t*.7+position.z)*.6+t*.8;q.z+=cos(t*.5+position.x)*.4;q=mod(q-cam,vec3(44.))-vec3(22.)+cam;vec4 mv=viewMatrix*vec4(q,1.);gl_PointSize=clamp(46./-mv.z,1.,7.);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,1.,1.,a*(1.-d*1.6));}'});
    const o=new T.Points(geo,g.snowM);o.frustumCulled=false;W.scene.add(o);g.snowO=o}
  g.dice=[0,1].map(i=>{const d=new T.Mesh(new T.BoxGeometry(.07,.07,.07),flat('#f2efe6',.5));d.position.set(8+i*.16-.08,.05,30);W.scene.add(d);return d});g.diceT=4;g.chatT=5;
  W.anim.push(gulTick)}

/* ----- what an inmate decides ----- */
function zekThink(h,g){const Z=h.zk,p=h.root.position,ph=g.phase,out=!gulRoom(p.x,p.z),S=g.spots,C=Z.C;if(h.busy)return;
  if(g.lockdown&&!g.script){Z.ph='lock';gulGo(h,'lockdown',C.sx,C.bz+(Z.up?.4:-.4),{run:true,sp:3.4,act:'sit',face:1.57,th:Z.arch==='joker'?'Lockdown. Somebody finally did it.':Z.arch==='hothead'?'One of them is dead. Good.':'Lockdown. Somebody is dead. Not me, not my business.'});return}
  Z.cold=clamp(Z.cold+(out?.035:-.2),0,1);Z.hunger=clamp(Z.hunger+.006,0,1);
  {let near=null,nd=30;for(const o of g.guards)if(o.alive&&!o.gd.tower){const d=gulDist(h,o);if(d<nd){nd=d;near=o}}if(near)Z.grudge[near.gd.id]=(Z.grudge[near.gd.id]||0)+.003*(Z.cold+Z.hunger)*(.3+Z.temper)*(near.gd.arch==='sadist'?2:near.gd.arch==='kind'?.2:1)}
  if(ph!==Z.ph){Z.ph=ph;h.task=null;Z.slack=0;Z.re=0;gulFree(h)}
  if(ph!=='sleep'&&ph!=='bed'&&zekRage(h,g))return;
  if(Z.snitch&&g.tres&&G.mode==='story'&&Z.rel<2&&gulSeesP(h,12)&&!g.tip){g.tip={x:P.pos.x,z:P.pos.z,t:14};Z.th='The American is where he should not be. That is worth a ration.';return}
  /* a bully leans on whoever is weakest nearby; the victim remembers */
  if(Z.arch==='bully'&&ph==='free'&&Math.random()<.05){const v=g.zeks.find(q=>q!==h&&q.alive&&!q.busy&&q.zk.nerve<.3&&gulDist(q,h)<5);if(v){v.stun=.6;v.zk.th=Z.name+' again. One day somebody will stop him.';Z.th='Hand it over. There. Easy.';bark(h,'Give it here.')}}
  if(Z.rel>=2&&g.tres&&G.mode==='story'&&gulDist(h,P.pos)<14){const o=g.guards.find(o=>o.alive&&o.gd.on&&!o.gd.tower&&gulDist(o,P.pos)<11);if(o&&!(Z.warnT>g.t)){Z.warnT=g.t+9;bark(h,'Psst! '+o.gd.name.split(' ')[1]+'!');toast(Z.name+' coughs twice: '+o.gd.name+' is close')}}
  if(ph==='sleep'||ph==='bed'){gulGo(h,'bunk',C.sx,C.bz+(Z.up?.4:-.4),{act:'back',face:0,tp:[C.bx,C.bz,Z.up?1.66:.6],th:pick(['Sleep. Tomorrow is the same day.',Z.A.th[1],'Dreamed of bread again.'])});return}
  if(ph==='wake'){gulGo(h,'wake',C.sx,C.bz,{face:0,th:'Up. Before the boot finds me.'});return}
  if(ph==='count'){if(g.clock<12){const s=S.count[Z.i];gulGo(h,'count',s.x,s.z,{face:Math.PI,sp:2.2,th:Z.cold>.6?'Count faster, I cannot feel my feet.':Z.arch==='joker'?'Thirty of us and he still needs his fingers.':'Stand straight. Eyes front. Be nobody.'})}else gulGo(h,'count',C.out.x+(Z.up?.55:-.55),C.out.z,{face:C.n?0:Math.PI,sp:2,th:'By the door, toes on the line.'});return}
  if(ph==='meal'){const s=S.seat[Z.i];gulGo(h,'meal',s.x,s.z,{act:'sit',face:s.f,sp:1.9,th:Z.arch==='gambler'?'I bet my soup. I should not have bet my soup.':'Soup. Eat slow, make it last.',fn:()=>{Z.hunger=0}});return}
  if(ph==='work'){
    if(Z.slack>0){Z.slack-=1.8;const w=gulWatched(h,g);if(w&&Z.arch!=='hothead'){Z.slack=0;h.task=null;Z.th=w.gd.name+' is looking. Back to it.'}else if(Z.slack<=0)h.task=null;else return}
    else if(h.dest&&h.dest.done&&Z.lazy>.3&&Math.random()<Z.lazy*.12&&(Z.arch==='hothead'||!gulWatched(h,g))){Z.slack=rnd(9,18);h.wk=null;h.slacking=true;Z.th=Z.arch==='hothead'?'Let him look. I am resting.':Z.arch==='gambler'?'A quick roll in my head. Nobody is looking.':'Nobody is looking. Rest the hands.';return}
    h.slacking=false;const j=Z.job,k=Z.i;
    if(j==='bench'){const sp=[[-38.8,-42.3,Math.PI],[-37.2,-42.3,Math.PI],[-35.6,-42.3,Math.PI],[-38.4,-39,-1.57],[-38.4,-37,-1.57],[-35.6,-37.4,Math.PI],[-33,-40,1.57]][k%7];gulGo(h,'job',sp[0],sp[1],{face:sp[2],anim:'hammer',th:'Crates for a factory none of us will see.'})}
    else if(j==='wash')gulGo(h,'job',-38.1,-33+(k%4)*1.7,{face:-Math.PI/2,anim:'stir',th:'Their coats. Their sheets. Our hands.'});
    else if(j==='cook')gulGo(h,'job',k%2?36.4:33.6,k%2?-12.6:-10.6,{face:k%2?-1.57:1.57,anim:'stir',th:'One cabbage, thirty men.'});
    else if(j==='library'){Z.re-=1.8;if(Z.re<=0){Z.re=rnd(14,24);h.task=null;const sp=pick([[-35.8,-13],[-32.6,-10],[-35.8,-8],[-32.6,-13],[-29.6,-12],[-28,-6]]);gulGo(h,'job',sp[0],sp[1],{face:rnd(0,6),anim:'shelf',th:'Tolstoy next to a tractor manual. Somebody has to care.'})}}
    else if(j==='sick')gulGo(h,'job',-18.4,-7.2,{act:'back',face:Math.PI,tp:[-19.5,-5.6,.78],th:'Fever. Or I say fever. Three days of rest either way.'});
    else if(j==='orderly'){Z.re-=1.8;if(Z.re<=0){Z.re=rnd(12,20);h.task=null;gulGo(h,'job',pick([-17.6,-13.6,-9.6]),-7.6,{face:0,anim:'stir',th:'Aspirin for everything. We have only aspirin.'})}}
    else{Z.re-=1.8;if(Z.re<=0){Z.re=rnd(18,30);h.task=null;const s=pick(j==='snow'?S.snow:S.mop);gulGo(h,'job',s[0]+rnd(-2,2),s[1]+rnd(-.8,.8),{anim:'shovel',face:rnd(0,6),th:j==='snow'?'Shovel the snow so it can fall again.':'Mop the corridor the boots will dirty in a minute.'})}}
    return}
  /* free time: each sort of man has his own idea of it, the cold shifts the odds */
  Z.re-=1.8;if(Z.re>0)return;Z.re=rnd(30,60);h.task=null;gulFree(h);
  const want=Z.cold>.75&&Z.arch!=='athlete'?['library','cell','talk']:Z.A.free.slice().sort(()=>Math.random()-.5);
  for(const o of want.concat(['walk'])){
    if(o==='walk'){const i=Z.i%4,s=S.walk[i];Z.walk=i;gulGo(h,'walk',s[0],s[1],{th:Z.arch==='loner'?'Walk the wire. Nobody talks to a man who is walking.':'Walk. Blood moves, cold stays out.'});return}
    if(o==='cell'){gulGo(h,'cell',C.sx,C.bz,{act:'sit',face:1.57,th:Z.arch==='coward'?'Safe in here. Safer, anyway.':'Four walls and quiet.'});return}
    const list=o==='library'?S.read:S[o],s=list&&gulClaim(list,h);if(!s)continue;
    gulGo(h,o,s.x,s.z,{act:o==='dice'?'kneel':o==='talk'?'talk':o==='bench'||o==='library'?'sit':s.a==='pushup'?'prone':s.a==='press'?'sit':null,face:s.f,anim:s.a,
      th:({dice:'Two rations on the next roll.',talk:Z.arch==='joker'?'Did you hear the one about the Colonel and the goat?':'News is the only thing they cannot ration.',bench:'Sit. Watch. Remember who talks to whom.',library:Z.A.th[0],hoops:'Nothing but net. Well. Nothing but rim.',weights:'One more plate.',pullup:'Chin over the bar. Again.',pushup:'Down. Up. The floor never gets tired.',bag:'Imagine a face on it. Any face in a green coat.'})[o]});return}}
function zekRage(h,g){const Z=h.zk;if(Z.arch==='elder'||Z.arch==='engineer'||Z.arch==='coward'||Z.arch==='scholar')return false;let best=null,bv=0;for(const o of g.guards)if(o.alive&&!o.gd.tower&&!o.gd.fight){const v=Z.grudge[o.gd.id]||0;if(v>bv){bv=v;best=o}}
  if(!best||bv<1.1-Z.temper*.7||g.script==='calm')return false;if(gulDist(h,best)>18||!best.gd.on)return false;let n=0;for(const o of g.guards)if(o!==best&&o.alive&&o.gd.on&&!o.gd.tower&&gulDist(o,best)<11)n++;
  if(Z.arch==='athlete'&&best.gd.arch!=='sadist'){Z.th='Not worth the hole. Put it into the bar instead.';Z.grudge[best.gd.id]=.3;return false}
  if(n>0&&Z.arch!=='hothead'){Z.th=`${best.gd.name}. Not with ${n>1?'that many':'another one'} standing by him. Later.`;return false}
  gulFight(h,best);return true}
function gulFight(h,o){const g=W.gul;if(h.busy||o.gd.fight||!h.alive||!o.alive)return;if(h.onBed){h.root.position.set(h.onBed[0],0,h.onBed[1]);h.baseY=0;h.onBed=null}h.busy=true;gulFree(h);h.act=null;h.wk=null;h.dest=null;h.way=null;h.task=null;h.zk.th='Enough.';h.fight={o,st:'go',t:0};o.gd.fight=h;o.way=null;o.dest=null;o.gd.th=o.gd.arch==='rookie'?'He is coming at me. Oh God, he is coming at me.':o.gd.arch==='sadist'?'Good. Come on, then.':h.zk.name+' is coming at me.';bark(h,pick(GUL_RAGE));
  for(const q of g.zeks)if(q!==h&&q.alive&&!q.busy&&gulDist(q,h)<16){const a=q.zk.arch,p=q.root.position;q.zk.th=({coward:'Do not look. Do not be near it.',hothead:'Hit him! Hit him for all of us!',joker:'Ten cigarettes on '+h.zk.name+'. No takers?',elder:'There goes another three days of his life.',snitch:'Who started it, who cheered. Remember it all.',gambler:'Even money he lands two before the stun gun.',scholar:'Every chapter ends the same way in here.',bully:'Better him than me.',loner:'Not my business.',athlete:'Wide swing. He will be on the floor in five seconds.',engineer:'Noise. Good. Nobody watches the quiet ones.'})[a];
      if(a==='coward'&&!q.onBed){const an=Math.atan2(p.x-h.root.position.x,p.z-h.root.position.z);q.task=null;gulGo(q,'away',p.x+Math.sin(an)*6,p.z+Math.cos(an)*6,{sp:3,run:true})}else if(a==='hothead'||a==='joker')bark(q,a==='joker'?'Ooh! Did you see that?':'Get him!')}}
function gulFightTick(h,dt,g){const F=h.fight,o=F.o,p=h.root.position,q=o.root.position,ar=o.gd.arch;F.t+=dt;
  const end=()=>{h.fight=null;h.busy=false;h.pose=null;h.goal=null;h.task=null;h.way=null;if(o.gd.fight===h)o.gd.fight=null;o.gd.escort=null;o.task=null;o.goal=null};
  if(!h.alive||!o.alive||o.prov>0){end();return}const face=Math.atan2(p.x-q.x,p.z-q.z);
  if(F.st==='go'){if(!h.way||F.rp<F.t){F.rp=F.t+1.5;h.way=gulPath(h,q.x,q.z)}const wp=h.way[0];if(h.way.length>1&&Math.hypot(wp.x-p.x,wp.z-p.z)<.8)h.way.shift();h.goal={x:h.way[0].x,z:h.way[0].z,sp:4.6,run:true,r:h.way.length>1?.3:1.25};o.goal=ar==='rookie'?{x:q.x-Math.sin(face)*2,z:q.z-Math.cos(face)*2,sp:1.6,r:.3,face}:{x:q.x,z:q.z,r:9,face};
    if(ar==='kind'&&!F.talk&&gulDist(h,o)<6){F.talk=true;bark(o,'Easy, '+h.zk.name.split(' ')[0]+'. Think of your people.');if(h.zk.temper<.9&&Math.random()<.6){h.zk.th='...He is right. Damn him, he is right.';h.zk.grudge[o.gd.id]=.1;o.gd.th='Talked him down. No paperwork. Good.';end();return}}
    if(gulDist(h,o)<1.5){F.st='swing';F.t=0;F.n=0;F.dur=o.gd.A.taz}else if(F.t>16){h.zk.grudge[o.gd.id]=.3;end()}}
  else if(F.st==='swing'){h.goal={x:p.x,z:p.z,r:9,face:face+Math.PI};const c=(F.t*1.9)%1,pa=h.parts,e=Math.sin(c*Math.PI),sd=Math.floor(F.t*1.9)%2;
    if(!pa.armR.userData.gone){pa.armR.rotation.set(-1.15-(sd?0:e*.5),0,-.25);pa.foreR.rotation.x=-1.95+(sd?0:e*1.75)}if(!pa.armL.userData.gone){pa.armL.rotation.set(-1.15-(sd?e*.5:0),0,.25);pa.foreL.rotation.x=-1.95+(sd?e*1.75:0)}
    if(Math.floor(F.t*1.9)>F.n){F.n++;o.stun=ar==='rookie'?.9:.25;if(gulDist(h,P.pos)<26)try{A.punch(false)}catch(e){}}
    /* a rookie cannot get his stun gun out; whoever arrives to back him up does it for him */
    let who=o;if(ar==='rookie'){who=g.guards.find(x=>x!==o&&x.alive&&x.gd.resp&&x.gd.resp.h===h&&gulDist(x,h)<5);if(!who&&F.t>9)who=o}
    if(who&&F.t>F.dur){F.st='tazed';F.t=0;gulArc(who.chest(),h.chest());taze(h,5.5);bark(who,pick(GUL_DOWN));who.gd.th='Stun gun. Every time. They never learn.';if(ar==='rookie'&&who!==o)o.gd.th='I froze. Everybody saw me freeze.';
      for(const z of g.zeks)if(z!==h&&z.alive&&gulDist(z,h)<20&&gulSees(z,h.chest(),20,-.2))z.zk.grudge[who.gd.id]=(z.zk.grudge[who.gd.id]||0)+(.1+z.zk.social*.12)*(ar==='sadist'?2:1)}}
  else if(F.st==='tazed'){h.goal=null;o.goal={x:q.x,z:q.z,r:9,face};if(ar==='sadist'&&!F.kick&&F.t>1.5){F.kick=true;h.stun=Math.max(h.stun,6);o.gd.th='And one for luck.';if(gulDist(h,P.pos)<26)try{A.punch(false)}catch(e){}h.zk.grudge[o.gd.id]=(h.zk.grudge[o.gd.id]||0)+.5}
    if(F.t>(F.kick?7:5.6)){F.st='walk';F.t=0;h.pose='cuffed';o.gd.escort=h;o.gd.th='To the hole with him.';h.zk.th='The hole. Three days of dark.';h.way=gulPath(h,26,-33);o.way=null}}
  else if(F.st==='walk'){const wp=h.way&&h.way[0]||{x:26,z:-33};h.goal={x:wp.x,z:wp.z,sp:1.5,r:.3};if(h.way&&h.way.length>1&&Math.hypot(wp.x-p.x,wp.z-p.z)<.75)h.way.shift();o.goal={x:p.x,z:p.z,sp:1.9,r:1.6};
    if(Math.hypot(p.x-26,p.z+33)<1||F.t>80){if(F.t>80){p.x=26;p.z=-33}F.st='hole';F.t=0;h.pose=null;h.goal=null;h.act='sit';h.way=null;o.gd.fight=null;o.gd.escort=null;o.goal=null;o.task=null}}
  else if(F.st==='hole'){if(F.t>45){const Z=h.zk;Z.grudge[o.gd.id]=.15;if(Z.nerve<.5){Z.temper*=.8;Z.th='Never again. Not for anyone.'}else Z.th='Worth it. I would do it twice.';h.act=null;end()}}}

/* ----- what a guard decides ----- */
function grdThink(h,g){const D=h.gd,p=h.root.position,nt=g.night,ar=D.arch;D.on=D.shift==='both'||(nt?D.shift==='night':D.shift==='day');
  if(h.prov>0){D.th=ar==='rookie'?'This is real. This is really happening.':'Contact! Weapons free!';h.goal=null;h.dest=null;h.way=null;h.task=null;return}
  if(D.clean){const b=D.clean,q=b.root.position;if(b.gone){D.clean=null;h.task=null}else{gulGo(h,'clean'+b.gd.id,q.x+.7,q.z+.3,{sp:3,run:true,th:'Get '+b.gd.name.split(' ').pop()+' out of sight before the zeks see him.'});D.cleanT+=1.8;
      if(h.dest&&h.dest.done||D.cleanT>70){h.wk='stir';D.cleanN++;if(D.cleanN>=3||D.cleanT>70){b.gone=true;try{removeHuman(b)}catch(e){}D.clean=null;h.wk=null;h.task=null;D.th='Carried to the infirmary. Somebody will pay for this.';if(gulDist2(q.x,q.z)<45)toast(D.name+' carries the body of '+b.gd.name+' away')}}return}}if(D.fight||D.escort)return;if(D.tower){D.th=nt?'Sweep left. Sweep right. Nothing moves at night but us.':'Thirty heads in the yard. Keep counting.';return}
  const out=!gulRoom(p.x,p.z);D.warm=clamp(D.warm+(out?-.012:.12),0,1);
  if(D.lt){const c=g.phase==='count';D.asleep=!c&&(nt||g.clock>=13&&g.clock<17);if(c&&g.clock<12)gulGo(h,'count',-2.5,11,{face:0,sp:2,th:`Twenty-eight, twenty-nine... ${g.zeks.filter(z=>z.alive).length}. Close enough to write down.`});else if(c)gulGo(h,'count2',0,-34,{face:0,sp:2,th:'Two to a door. If the doors are full, the count is right.'});else gulGo(h,'desk',39.1,-31,{act:D.asleep?'sit':'watch',face:-Math.PI/2,th:'Forms in triplicate for a camp nobody admits exists.'});if(D.asleep)D.th='Zzz...';return}
  if(D.boss){const mc=g.phase==='count'&&g.clock<12,insp=g.clock>=9&&g.clock<9.8||g.clock>=15&&g.clock<15.8;if(mc)gulGo(h,'count',2.5,11,{face:0,th:'Look at them. Not one would last a week outside the wire.'});else if(insp){if(!h.dest||h.dest.done){D.leg=(D.leg+1)%5;const s=[[0,-34],[16,-11],[0,-21.5],[0,24],[-28,-11]][D.leg];h.task=null;gulGo(h,'insp'+D.leg,s[0],s[1],{sp:1.3,th:'An inspection keeps the guards honest and the prisoners quiet.'})}}else gulGo(h,'office',25,-28.6,{act:'sit',face:Math.PI/2,th:nt?'Moscow wants numbers. I give them numbers.':'Whoever paid to lose the American paid well.'});return}
  if(g.fire&&D.on){if(D.post==='gate')D.th='A fire is how you empty a gate. I stay.';else if(D.post==='cell hall'||D.post==='corridor')D.th=ar==='lazy'?'Outside. Not my post, not my problem.':'The block does not guard itself. Let the yard men carry buckets.';else{gulGo(h,'fire',g.fire.x-3+Math.sin(D.id)*3,g.fire.z-3-Math.cos(D.id)*2,{run:true,sp:4.4,face:0,th:ar==='drunk'?'Fire. Fire is... that way. Yes.':'Fire! Buckets, sand, anything!'});return}}
  if(D.resp){const r=D.resp;r.t-=1.8;if(r.t<=0||!r.h.fight){D.resp=null;h.task=null}else{h.task=null;gulGo(h,'resp',r.h.root.position.x+1.5,r.h.root.position.z+1,{run:true,sp:4.2,th:'Backing up '+r.o.gd.name+'.'});return}}
  if(D.inv){const v=D.inv;v.t-=1.8;if(v.t<=0){D.inv=null;h.task=null;D.th=ar==='rookie'?'Nothing. Thank God. Nothing.':'Nothing. Wind, or nerves.'}else{gulGo(h,'inv'+v.k,v.x,v.z,{sp:2.6,run:true,face:rnd(0,6),th:v.why});if(h.dest.done)h.goal={x:p.x,z:p.z,r:9,face:h.root.rotation.y+1.9};return}}
  if(!D.on){gulGo(h,'off',D.q.x,D.q.z,{act:D.q.tp?'back':'watch',face:D.q.f,tp:D.q.tp,th:({drunk:'Off shift. The flask first.',kind:'Wrote home. Said the food is fine.',rookie:'Six more months. I can do six more months.',corrupt:'Count the cigarettes. Good week.'})[ar]||'Off shift. Tea, then sleep.'});D.warm=1;return}
  /* a fight nearby: how a man answers it depends on the man */
  for(const z of g.zeks)if(z.fight&&(z.fight.st==='go'||z.fight.st==='swing')&&z.fight.o!==h&&gulDist(h,z)<30&&D.post!=='gate'){if(ar==='lazy'&&z.fight.o.gd.arch!=='rookie'){D.th=z.fight.o.gd.name.split(' ')[1]+' can handle one zek.';break}if(ar==='drunk'&&Math.random()<.5){D.th='Is that... no. Somebody else will go.';break}D.resp={h:z,o:z.fight.o,t:16};return}
  if(g.tip&&!g.tip.taken&&gulDist(h,g.tip)<45&&ar!=='lazy'){g.tip.taken=true;D.inv={x:g.tip.x,z:g.tip.z,t:g.tip.t,k:'t',why:ar==='corrupt'?'A tip. Tips cost me a ration. This had better be good.':'An inmate says the American is sneaking about. We shall see.'};return}
  /* an armed stranger */
  if(!g.script&&G.mode!=='story'&&!G.dead){if(P.cur&&P.cur!=='taser'&&gulSeesP(h,18)){D.warn=(D.warn||0)+1.8;D.th=ar==='rookie'?'Gun. He has a gun. What is the procedure? What is the procedure?!':ar==='sadist'?'Finally.':'Armed man inside the wire!';if(D.warn<2.5){const line=ar==='kind'?'Please. Put it down and nobody is hurt.':ar==='rookie'?'D-drop it! I mean it!':'Drop the weapon! Now!';bark(h,line);toast(D.name+': “'+line+'” · put it away or they open fire')}
      h.goal=ar==='rookie'?{x:p.x-Math.sin(h.root.rotation.y)*2,z:p.z-Math.cos(h.root.rotation.y)*2,sp:1.5,r:.3,face:Math.atan2(P.pos.x-p.x,P.pos.z-p.z)}:{x:p.x,z:p.z,r:9,face:Math.atan2(P.pos.x-p.x,P.pos.z-p.z)};h.way=null;h.dest=null;h.task=null;if(D.warn>D.A.warn){h.prov=60;for(const o of g.guards)if(o.alive&&gulDist(o,h)<60)o.prov=60}return}D.warn=0}
  /* a slacker in plain sight */
  if(!D.scold&&ar!=='lazy'&&ar!=='kind'&&ar!=='drunk')for(const z of g.zeks)if(z.slacking&&z.alive&&!z.busy&&gulDist(h,z)<16&&gulSees(h,z.chest(),16)){if(ar==='corrupt'&&z.zk.greed>.5){D.th=z.zk.name+' is resting. '+z.zk.name+' also pays. I see nothing.';z.zk.grudge[D.id]=0;break}D.scold={z,t:14};break}
  if(D.scold){const z=D.scold.z;D.scold.t-=1.8;if(!z.alive||z.busy||D.scold.t<=0){D.scold=null;h.task=null}else if(gulDist(h,z)<2.4){const Z=z.zk;bark(h,ar==='rookie'?'Could you, er, get back to work? Please?':pick(['Back to work!','You! Hands moving!','Did I say rest?']));Z.slack=0;z.slacking=false;z.task=null;Z.grudge[D.id]=(Z.grudge[D.id]||0)+(ar==='rookie'?.05:.22);
      if(ar==='sadist'||D.cruel>.65){z.stun=.7;Z.grudge[D.id]+=.3;D.th='A boot teaches faster than a word.'}else D.th=ar==='bythebook'?'Regulation twelve: idleness on detail. Noted.':'Lazy, the lot of them.';
      Z.th=Z.arch==='hothead'?'Touch me again, '+D.name.split(' ')[1]+'. Go on.':Z.arch==='joker'?'Yes, citizen chief! At once, citizen chief!':Z.arch==='coward'?'Sorry. Sorry. Working.':'Yes, citizen chief. Working.';if(Z.arch==='hothead')Z.grudge[D.id]+=.3;D.scold=null;h.task=null}else{h.task=null;gulGo(h,'scold',z.root.position.x,z.root.position.z,{sp:2.6,th:z.zk.name+' is standing about. Not on my shift.'});return}}
  /* frozen through, bored or thirsty: a break, but only if somebody else has eyes on the post */
  if(D.brk>0){D.brk-=1.8;if(g.boss.alive&&gulDist(h,g.boss)<22&&ar!=='drunk'){D.brk=0;D.th='The Colonel. Look busy.'}else{gulGo(h,'brk',31.5,-27,{act:'sit',face:Math.PI,th:(ar==='drunk'?'One sip. Medicinal. ':'Ten minutes with a mug. ')+(D.cover||'Somebody')+' has it covered.'});return}h.task=null}
  if((D.warm<.12||ar==='lazy'&&Math.random()<.03||ar==='drunk'&&Math.random()<.04)&&D.post!=='gate'&&ar!=='bythebook'&&ar!=='veteran'){const c=g.guards.find(o=>o!==h&&o.alive&&o.gd.on&&!o.gd.tower&&!(o.gd.brk>0)&&!o.gd.lt&&!o.gd.boss&&gulDist(o,h)<45);if(c){D.brk=rnd(18,30);D.cover=c.gd.name;return}D.th='Nobody to cover. Stay.'}
  /* routine: walk the post, stop and look about at each point */
  const R=D.route,pt=R[D.leg%R.length];if(gulGo(h,'p'+D.leg,pt[0],pt[1],{face:pt[2],sp:ar==='lazy'||ar==='drunk'?1.15:1.5})){D.wait=rnd(2,5)+D.lazy*6;D.th=Math.random()<.5?D.A.th[(D.leg+D.id)%2]:({'cell hall':'Sixteen doors. Thirty men. One of me.','corridor':'Mop, bucket, boots. Mop, bucket, boots.','yard':'Thirty of them, eight of us. Never forget the arithmetic.','perimeter':'Tracks in the snow would show. There are none.','gate':'Nothing in, nothing out.','lunch room':'Count the spoons. A spoon is a knife with patience.','work wings':'Count the tools in, count the tools out.','armory run':'Rifles oiled, rounds counted, door locked. Again.'})[D.post]||'On post.'}
  else if(h.dest.done){D.wait-=1.8;if(R.length>1&&D.wait<=0){D.leg=(D.leg+1)%R.length;h.task=null}else if(pt[2]===undefined&&Math.random()<.5)h.goal={x:p.x,z:p.z,r:9,face:h.root.rotation.y+rnd(-1.6,1.6)}}}

/* ----- somebody walks up to you and wants a word ----- */
const GUL_TALK={
 elder:['You are new. New men ask me one thing, always the wrong thing. Ask.',[['How do I stay alive in here?','Slowly. Eat slowly, walk slowly, answer slowly. The fast ones are in the ground.',1],['Who should I watch out for?','Krylov when he smiles. Volkov always. And any man who is kind to you for no reason.',1],['I did not ask for advice, old man.','No. Nobody ever does.',-1]]],
 hothead:['You. American. They say you killed men outside. Is it true?',[['It is true.','Good. Then when it starts, you stand next to me.',2],['Stories. I am just a mechanic.','Ha. Mechanics do not have eyes like yours. Keep your secrets.',0],['Walk away while you can.','Big words. We will see how big when the stun gun comes out.',-2]]],
 coward:['Please, I... you will not tell them I spoke to you? I only want to know if you are dangerous.',[['Not to you.','Thank you. Thank you. If I see a guard near you, I will cough. Twice.',2],['Depends who asks.','Oh. Oh no. Forget I asked. Forget my face.',-1],['Boo.','!!',-2]]],
 gambler:['Friend! A small wager. I say the Lieutenant is asleep before the two o\'clock rail. One ration.',[['You are on.','Ha! A sportsman! ...He is already asleep. I looked. Pay up tomorrow.',1],['I do not gamble.','Everybody in here gambles. You bet on walking out one day, no?',0],['How about your teeth instead?','No need for that! No need! I withdraw the offer.',-2]]],
 athlete:['You carry your shoulders like a boxer. Spot me on the bar some time?',[['Any time.','Good man. Strong backs get the easy details. Remember that.',2],['I keep to myself.','Fair. The bar does not care either way.',0],['You could not lift my shadow.','Ha! Tomorrow, the yard, we find out.',1]]],
 scholar:['Forgive me. You read English? There is a book with no last chapter. I have wondered for six years how it ends.',[['Tell me the title. I may know it.','You would do that? ...Do not tell me. Just say whether it ends well.',2],['Make up your own ending.','I have. Forty of them. None are right.',0],['It ends with everyone dead.','...I think I preferred not knowing.',-1]]],
 snitch:['Friend, friend. A man like you must have plans. You can tell me. I hear everything, I say nothing.',[['No plans. I do my time.','Of course, of course. Very wise.',0],['I plan to find out who talks to the guards.','Ha ha. Ha. Yes. A terrible thing, that. Excuse me.',-1],['Maybe. What is it worth to you?','Oh, now that is interesting. That is very interesting.',-3]]],
 joker:['Hey, America! How many guards does it take to change a lightbulb?',[['How many?','None! The zek does it, and then they stun him for touching state property!',2],['Not now.','Tough crowd. Tough country.',0],['Say that louder so Krylov hears.','...You are less fun than the soup.',-1]]],
 loner:['You are standing in my spot.',[['Sorry. It is yours.','Hm. ...You may stand near it. Not on it.',1],['Plenty of yard.','It is still my spot.',0],['Make me move.','I have done eleven years for less.',-2]]],
 bully:['New men pay a toll. Bread. Every second day.',[['No.','...Hm. You did not even blink. Forget it. For now.',1],['Take it.','Smart. See you the day after tomorrow.',-1],['Try and take it.','Big man. We will talk again when nobody is looking.',-2]]],
 engineer:['Do not look at me. Look at the towers. Tell me what you see.',[['The lights cross in the middle.','Good. Most men never look up. We should talk again.',2],['Guards with rifles.','Yes. And?  ...Never mind.',0],['I see a man who talks too much.','Careful is good. Careful is very good.',1]]]};
const GUL_GTALK=['Six one seven. Spot check. Turn out your pockets.',[['Yes, citizen chief.','Hm. Clean. Move along.',0],['(say nothing, comply slowly)','Faster next time.',0],['Check them yourself.','Wrong answer.',-1]]];
async function gulTalk(h){const g=W.gul,Z=h.zk,D=h.gd,T_=Z?GUL_TALK[Z.arch]:GUL_GTALK,run=G.run,w0=W;if(h.onBed){h.root.position.set(h.onBed[0],0,h.onBed[1]);h.baseY=0;h.onBed=null}h.busy=true;gulFree(h);h.act=null;h.wk=null;h.dest=null;h.way=null;h.task='x';g.talking=true;let t=0,rp=0;
  const done=()=>{h.busy=false;h.task=null;h.goal=null;g.talking=false;g.talkT=rnd(50,90)};
  await until(dt=>{t+=dt;if(W!==w0)return true;const p=h.root.position;if(t>rp||!h.way||!h.way.length){rp=t+1;h.way=gulPath(h,P.pos.x,P.pos.z);if(!h.way||!h.way.length)h.way=[{x:P.pos.x,z:P.pos.z}]}const wp=h.way[0];if(h.way.length>1&&Math.hypot(wp.x-p.x,wp.z-p.z)<.8)h.way.shift();h.goal={x:h.way[0].x,z:h.way[0].z,sp:2,r:h.way.length>1?.3:2,face:Math.atan2(P.pos.x-p.x,P.pos.z-p.z)};return gulDist(h,P.pos)<2.4||t>16||!h.alive});
  if(run!==G.run||W!==w0)return;h.way=null;if(t>16||!h.alive||G.cine||G.dead){done();return}{const p=h.root.position;h.goal={x:p.x,z:p.z,r:9,face:Math.atan2(P.pos.x-p.x,P.pos.z-p.z)}}
  bark(h,T_[0]);const i=await choose(`${(Z||D).name}: “${T_[0]}”`,T_[1].map(o=>o[0]));if(run!==G.run||W!==w0)return;const r=T_[1][i]||T_[1][0];bark(h,r[1]);toast(`<b>${(Z||D).name}:</b> ${r[1]}`);toastT=5;if(typeof achieve==='function')achieve('talk');
  if(Z){Z.rel+=r[2];Z.th=r[2]>0?'The American is all right.':r[2]<0?'The American. I will remember that.':'Hm. The American.';if(r[2]<=-2&&(Z.arch==='hothead'||Z.arch==='loner'||Z.arch==='bully')&&G.mode!=='story'){done();h.brawl=18;return}if(Z.rel<=-3)g.tip={x:P.pos.x,z:P.pos.z,t:20}}
  else if(r[2]<0){gulZap(h);hurtPlayer(12);D.hate=1;D.th='Six one seven has a mouth. I will be watching six one seven.';toast(D.name+' puts the stun gun in your ribs')}
  done()}

/* ----- every frame ----- */
function gulBell(ph){const g=W.gul;if(G.mode==='menu')return;try{for(let i=0;i<3;i++){A.tone({f:1180,to:1150,dur:.9,gain:.07,at:i*.5,type:'triangle'});A.tone({f:2710,dur:.5,gain:.03,at:i*.5})}}catch(e){}
  if(!g.script&&!G.cine){const hh=Math.floor(g.clock),mm=Math.floor((g.clock%1)*60);toast(`${hh<10?'0':''}${hh}:${mm<10?'0':''}${mm} · ${GUL_PH[ph]}`)}}
/* cell doors follow the clock: open from reveille, shut at lights out with stragglers put to bed */
function gulLock(g,shut){const P_=gulPlan();for(const d of P_.D)if(d.cell!==undefined&&g.ds[d.i]&&!g.ds[d.i].hold)gulDoor(g,d.i,!shut);
  if(shut)for(const h of g.zeks)if(h.alive&&!h.busy&&gulRoomAt(h.root.position.x,h.root.position.z)!==P_.ix.cells[h.zk.cell]){const C=h.zk.C;h.task=null;h.way=null;h.dest=null;h.goal=null;h.root.position.set(C.sx,0,C.bz);h.baseY=0;h.onBed=null}}
function gulAnim(h,t,dt){const k=h.wk,p=h.parts;if(!k||h.stun>0||!h.alive)return;const s=Math.sin(t*({hammer:8,chop:3.4,card:0,pushup:3,pullup:2.2,press:2.4,bag:7,shoot:1.6,shelf:1.4,shovel:3.2})[k]+h.walk)||0;let a=-1,f=-.5,tx=0,az=-.18;
  if(k==='shovel'){a=-.85+s*.45;f=-.7;tx=.5+s*.12}else if(k==='hammer'){a=-1.25+s*.4;f=-.9;tx=.15}else if(k==='stir'){a=-1.05;f=-.8+Math.sin(t*2.6+h.walk)*.25;tx=.2;az=Math.sin(t*2.6+h.walk)*.3-.2}
  else if(k==='card'){a=-1.5;f=-.6;tx=.05}else if(k==='shelf'){a=-2.2+s*.5;f=-.4}else if(k==='bag'){a=-1.2-Math.max(0,s)*.5;f=-1.9+Math.max(0,s)*1.7;tx=.1}else if(k==='shoot'){a=s>.2?-3:-1.4;f=s>.2?-.2:-1.6}
  else if(k==='press'){a=-2.2-s*.7;f=-1+s*.8}else if(k==='pushup'){a=-1.4;f=-1+s*.8;h.root.position.y=(h.baseY||0)+.06+s*.07}else if(k==='pullup'){a=-3;f=-.4-s*.5;h.root.position.y=(h.baseY||0)+.45+s*.22}
  for(const n of ['R','L']){if((k==='hammer'||k==='card')&&n==='L')continue;const arm=p['arm'+n],fo=p['fore'+n];if(arm.userData.gone||fo.userData.gone)continue;const alt=k==='bag'&&n==='L';arm.rotation.set(alt?-1.2-Math.max(0,-s)*.5:a,0,(n==='L'?-1:1)*az);fo.rotation.x=alt?-1.9+Math.max(0,-s)*1.7:f}if(!p.torso.userData.gone&&tx)p.torso.rotation.x=tx}
function gulLamps(g,dt,dark){g.lampT-=dt;if(g.lampT<=0){g.lampT=.3;const c=camera.position,ind=gulRoom(c.x,c.z),sel=g.lampSpots.filter(s=>s.day||dark>.05).map(s=>[(s.x-c.x)**2+(s.z-c.z)**2+(s.day===ind?0:900),s]).sort((a,b)=>a[0]-b[0]).slice(0,g.lamps.length).map(e=>e[1]);
    for(const l of g.lamps)if(l.userData.s&&!sel.includes(l.userData.s))l.userData.s=null;const free=sel.filter(s=>!g.lamps.some(l=>l.userData.s===s));for(const l of g.lamps)if(!l.userData.s)l.userData.s=free.shift()||null}
  for(const l of g.lamps){const u=l.userData,s=u.s;if(u.cur!==s){l.intensity=lerp(l.intensity,0,Math.min(1,dt*12));if(l.intensity<.04){u.cur=s;if(s){l.position.set(s.x,s.y,s.z);l.color.set(s.c);l.distance=s.d}}continue}
    l.intensity=lerp(l.intensity,s?(s.day?s.i*(g.phase==='sleep'?.5:1):dark*s.i):0,Math.min(1,dt*6))}}
/* ----- who saw what: a guard only turns his rifle on you if he watched you kill, was shot at, or ran out of patience with your weapon ----- */
function gulAlarm(g,msg){if(g.lockdown)return;g.lockdown={t:0,shut:false};try{for(let i=0;i<6;i++)A.tone({f:i%2?620:880,dur:.42,gain:.08,at:i*.45,type:'sawtooth'})}catch(e){}toast('<b>LOCKDOWN</b> · '+msg+' Inmates are being sent to their cells.');toastT=6;for(const z of g.zeks)if(z.alive&&!z.busy){z.task=null;z.tk=rnd(0,.6)}for(const o of g.guards)o.tk=Math.min(o.tk,rnd(0,.8))}
function gulWatch(g,dt){
  for(const h of g.guards)if(!h.alive&&!h.deadSeen){h.deadSeen=true;g.bodies.push(h);const c=h.chest();let any=false;
    for(const o of g.guards){if(!o.alive||o===h)continue;if(gulSees(o,c,45,-.3)||(P.cur&&gulSeesP(o,45))){o.gd.saw=true;o.prov=90;any=true;try{alertH(o,P.pos,true)}catch(e){}}else if(!o.gd.saw){o.prov=0;o.alert=false;o.st=null;o.alertIn=0}}
    if(any){h.found=true;gulAlarm(g,h.gd.name+' has been killed in front of the guards.')}}
  if(G.dead){for(const o of g.guards){o.gd.saw=false;o.prov=0;o.gd.warn=0;o.alert=false;o.st=null}return}
  for(const o of g.guards){if(!o.alive)continue;const D=o.gd;if(o.prov>0&&!D.saw)D.saw=true;if(D.saw&&!(o.prov>0)){D.saw=false;o.alert=false;o.st=null}if(!D.saw&&(o.alert||o.alertIn>0)){o.alert=false;o.st=null;o.alertIn=0}}
  /* somebody on duty walks into sight of a body */
  for(const b of g.bodies){if(b.gone||b.found)continue;const q=b.root.position;for(const o of g.guards)if(o.alive&&!o.gd.tower&&!o.gd.asleep&&gulSees(o,V3(q.x,q.y+.4,q.z),15)){b.found=true;o.gd.th='A body. That is '+b.gd.name+'. Sound the alarm!';bark(o,'Man down! Lockdown!');gulAlarm(g,o.gd.name+' has found the body of '+b.gd.name+'.');break}}
  const L=g.lockdown;if(!L)return;L.t+=dt;if(!L.shut&&L.t>26){L.shut=true;gulLock(g,true)}
  for(const b of g.bodies){if(b.gone||b.clean&&b.clean.alive&&b.clean.gd.clean===b)continue;const q=b.root.position,c=g.guards.filter(o=>o.alive&&!o.gd.tower&&!o.gd.boss&&!o.gd.lt&&!o.gd.clean&&!o.gd.fight&&!(o.prov>0)).sort((x,y)=>gulDist(x,q)-gulDist(y,q))[0];if(c){b.clean=c;c.gd.clean=b;c.gd.cleanT=0;c.gd.cleanN=0;c.task=null;c.tk=0}}
  if(L.t>40&&!g.bodies.some(b=>!b.gone)&&!g.guards.some(o=>o.alive&&o.prov>0)){g.lockdown=null;gulLock(g,g.phase==='sleep');for(const z of g.zeks){z.task=null;z.zk.ph=null;z.tk=rnd(0,1)}toast('Lockdown lifted · the block is open again');gulBell(g.phase)}}
function gulTick(dt){const g=W.gul;if(!g)return;g.t+=dt;
  if(g.hold!=null)g.clock=g.hold;else g.clock=(g.clock+dt/42*(g.phase==='sleep'?3.5:1))%24;const ph=gulPhase(g.clock);if(ph!==g.phase){const first=g.phase===null;g.phase=ph;if(!first)gulBell(ph);if(!g.lockdown)gulLock(g,ph==='sleep')}
  W.skyLock.t=((g.clock+1.5)/24)%1;g.night=g.clock>=19.3||g.clock<5.3;const dark=clamp((typeof SKY!=='undefined'&&SKY.dark)||0,0,1);
  gulLamps(g,dt,dark);g.amb.intensity=dark*.55;g.snowM.uniforms.t.value+=dt;g.snowM.uniforms.cam.value.copy(camera.position);g.snowM.uniforms.a.value=.35+.5*(1-dark);g.snowO.visible=!gulRoom(camera.position.x,camera.position.z);
  for(const s of g.sl){const on=dark>.3;s.l.intensity=on?6:0;s.cone.visible=s.disc.visible=on;if(!on)continue;const t=g.t;if(s.sz<0)s.at.set(s.sx*57-s.sx*(57+50*Math.sin(t*.17+s.ph)),0,-47+2.2*Math.sin(t*.4+s.ph));else s.at.set(s.sx*57-s.sx*(30+24*Math.sin(t*.21+s.ph)),0,47-(22+17*Math.sin(t*.33+s.ph*2)));s.l.target.position.copy(s.at);const d=s.cone.position.distanceTo(s.at);s.cone.lookAt(s.at);s.cone.scale.set(d*.11,d*.11,d);s.disc.position.set(s.at.x,.07,s.at.z);s.disc.scale.setScalar(d*.085)}
  if(g.fire&&Math.random()<dt*20)particle(V3(g.fire.x+rnd(-.5,.5),rnd(.9,2),g.fire.z+rnd(-1,1)),V3(rnd(-.3,.3),rnd(1,2.6),rnd(-.3,.3)),{color:pick([0xff7a18,0xffc040,0xff4a10]),add:true,s:rnd(.3,.8),life:rnd(.4,.9),g:-.5});
  if(Math.random()<dt*2.5)particle(V3(34,9,-10),V3(rnd(.2,.8),rnd(.6,1.2),rnd(-.2,.2)),{color:0x8f8f92,s:.5,grow:.9,life:3.2,g:-.1,op:.3});
  if(g.tip){g.tip.t-=dt;if(g.tip.t<=0)g.tip=null}
  /* doors: slide, and card doors close themselves */
  for(const i in g.ds){const s=g.ds[i],d=s.d;s.k=lerp(s.k,s.open?1:0,Math.min(1,dt*5));if(d.h)s.mesh.position.x=d.x-s.k*(d.w-.1);else s.mesh.position.z=d.z-s.k*(d.w-.1);if(d.lock==='card'&&s.open){s.t-=dt;if(s.t<=0&&gulDist2(d.x,d.z)>1.1&&!g.all.some(h=>h.alive&&Math.hypot(h.root.position.x-d.x,h.root.position.z-d.z)<1.1))gulDoor(g,+i,false)}}
  if(!g.script)gulWatch(g,dt);
  for(const h of g.all){if(!h.alive){if(h.fight)gulFightTick(h,dt,g);if(h.gd&&h.gd.card&&!h.cardDrop){h.cardDrop=true;/* one card is enough: nobody drops another while you carry one or one is lying about */if(!P.card&&!W.pickups.some(q=>q.card))try{const p=h.root.position,it=addPickup('item',p.x+.5,p.z+.3,null,Math.max(0,p.y>4?0:p.y));it.card=true}catch(e){}}continue}
    if(h.mode==='flee'&&h.zk&&!h.busy){/* inmates do not scatter: they know the way back to their cell */const C=h.zk.C;h.mode=null;h.modeT=0;if(h.task!=='hide'&&h.task!=='lockdown'){h.task=null;gulGo(h,'hide',C.sx,C.bz+(h.zk.up?.4:-.4),{run:true,sp:4.2,act:'kneel',th:'Shooting. Cell. Now.'})}}
    else if(h.mode==='flee'||h.mode==='freeze'){if(!h.fight){h.goal=null;h.dest=null;h.way=null;h.task=null;h.wk=null}}
    if(h.fight)gulFightTick(h,dt,g);
    const d=h.dest,p=h.root.position;
    if(d&&!d.done&&!h.fight&&h.way){const wp=h.way[0];
      if(h.pauseT>0){h.pauseT-=dt;h.goal={x:p.x,z:p.z,r:9,face:Math.atan2(wp.x2-p.x,wp.z2-p.z)};if(h.pauseT<=0){h.wk=null;if(gulDist2(p.x,p.z)<25)gulBeep(true);gulDoor(g,wp.card,true);g.ds[wp.card].t=4.5;h.way.shift()}}
      else{h.goal={x:wp.x,z:wp.z,sp:d.sp||1.5,run:!!d.run,r:.3};if(h.way.length>1&&Math.hypot(wp.x-p.x,wp.z-p.z)<.75){if(wp.card!==undefined&&!g.ds[wp.card].open){h.pauseT=1.2;h.wk='card';const dd=g.ds[wp.card].d;wp.x2=dd.x+dd.w/2+.3;wp.z2=dd.z}else{if(wp.card!==undefined)g.ds[wp.card].t=4.5;h.way.shift()}}}
      const dd=Math.hypot(d.x-p.x,d.z-p.z);d.t+=dt;if(dd<.8&&h.way.length<=1||(d.t>45&&gulDist2(p.x,p.z)>24||d.t>90)&&!G.cine){d.done=true;h.goal=null;h.way=null;h.pauseT=0;if(d.tp){p.set(d.tp[0],d.tp[2],d.tp[1]);h.baseY=d.tp[2];h.onBed=[d.x,d.z]}else if(dd>=.8||d.act==='sit'||d.act==='watch'){p.x=d.x;p.z=d.z}
        h.act=d.act||null;h.actFace=d.face;if(d.face!=null&&!d.act)h.goal={x:p.x,z:p.z,r:9,face:d.face};h.wk=d.anim||null;if(d.fn)d.fn()}}
    if(h.zk&&h.task==='walk'&&d&&d.done&&g.phase==='free'){const Z=h.zk;Z.walk=(Z.walk+1)%4;const s=g.spots.walk[Z.walk];h.task=null;gulGo(h,'walk',s[0]+(Z.i%3-1),s[1]+(Z.i%2),{})}
    h.tk-=dt;if(h.tk<=0){h.tk=1.8+rnd(-.3,.3);if(h.zk)zekThink(h,g);else grdThink(h,g)}
    if(h.wk)gulAnim(h,g.t,dt)}
  for(let i=g.arcs.length-1;i>=0;i--){const a=g.arcs[i];a.t-=dt;if(a.t<=0){W.scene.remove(a.l);a.l.geometry.dispose();g.arcs.splice(i,1)}}
  g.diceT-=dt;const players=g.spots.dice.filter(s=>s.by&&s.by.alive&&s.by.dest&&s.by.dest.done&&s.by.task==='dice');
  if(g.diceT<0&&players.length>1){g.diceT=rnd(4,7);g.roll=.6;if(Math.random()<.6)bark(pick(players).by,pick(GUL_DICE))}
  if(g.roll>0){g.roll-=dt;for(const d of g.dice){d.position.y=.05+Math.abs(Math.sin(g.roll*10))*.22*g.roll;d.rotation.x+=dt*14;d.rotation.z+=dt*11}}
  for(const l of g.lean||[]){if(!l.m)continue;const o=g.guards.find(o=>o.alive&&o.onBed&&o.act==='back'&&Math.abs(o.root.position.x-l.x)<.3);l.m.visible=!!o;for(const q of g.guards)if(q.gun&&q.alive){const lie=!!(q.onBed&&q.act==='back'||q.act==='watch');if(lie&&q.gun.visible){q.gun.visible=false;q._lean=true}else if(!lie&&q._lean){q._lean=false;q.gun.visible=true}}}
  g.gabT=(g.gabT||6)-dt;if(g.gabT<0){g.gabT=rnd(5,11);const t=g.guards.filter(o=>o.alive&&o.act==='watch'&&gulDist(o,P.pos)<26&&!(o.prov>0));if(t.length){const o=pick(t);bark(o,pick(GUL_GAB));if(t.length>1&&Math.random()<.7)setTimeout(()=>{try{const q=pick(t.filter(x=>x!==o));if(q&&q.alive)bark(q,pick(['Ha! Ha ha!','Hah! Good one.','Ha, stop, stop.','Pff. Ha!']));gulLaugh(q)}catch(e){}},1400)}}
  g.chatT-=dt;if(g.chatT<0){g.chatT=rnd(5,10);const t=g.zeks.filter(z=>z.alive&&z.task==='talk'&&z.dest&&z.dest.done&&gulDist(z,P.pos)<24);if(t.length)bark(pick(t),pick(GUL_CHAT))}
  /* now and then somebody decides the newcomer is worth a word */
  if(!g.talking&&!g.script&&!G.cine&&!G.dead&&!G.talking&&!G.panel&&G.mode!=='menu'&&!P.car&&Math.abs(P.pos.x)<60&&Math.abs(P.pos.z)<50&&(g.phase==='free'||g.phase==='work'||g.phase==='meal')){g.talkT-=dt;
    if(g.talkT<0){g.talkT=20;const c=g.zeks.filter(z=>z.alive&&!z.busy&&!z.talked&&!z.onBed&&gulDist(z,P.pos)<22).sort((a,b)=>b.zk.social-a.zk.social)[0]||(!P.cur&&Math.random()<.4?g.guards.find(o=>o.alive&&o.gd.on&&!o.gd.tower&&!o.gd.lt&&!o.gd.boss&&!o.gd.spot&&!o.gd.fight&&(o.gd.arch==='bythebook'||o.gd.arch==='sadist'||o.gd.arch==='veteran')&&gulDist(o,P.pos)<18):null);if(c){c.talked=true;if(c.gd)c.gd.spot=true;gulTalk(c)}}}
  gulLabel(g)}
const GUL_GAB=['So the Colonel says: count them again.','Camera four is snow again. All snow.','Turn it up, the match is on.','He bet his boots. His boots!','My wife writes: bring fish. From where?','Look at six one seven on the screen. Lost already.','Tea is cold. Tea is always cold.','Two more weeks and I am on leave.','Did you see Zharov asleep at the desk?'];
function gulLaugh(h){try{if(gulDist(h,P.pos)>22)return;for(let i=0;i<4;i++)A.tone({f:210+i%2*40+Math.random()*20,dur:.09,gain:.035,at:i*.13,type:'triangle'})}catch(e){}}
/* a little grey camera picture for the monitor wall and the television */
function gulScreen(i){const c=canvas(64),x=c.getContext('2d');x.fillStyle=i>6?'#2f4f78':'#3f4c48';x.fillRect(0,0,64,64);if(i>6){x.fillStyle='#3f7a46';x.fillRect(0,34,64,30);x.fillStyle='#e8e8e8';for(let k=0;k<6;k++)x.fillRect(6+k*9+(i*5)%4,26+(k%3)*4,3,8);x.fillStyle='#fff';x.fillRect(30,40,3,3)}else{x.strokeStyle='#c4d6cd';x.lineWidth=2;x.strokeRect(6+i*3,12,30,34-i*2);x.beginPath();x.moveTo(0,50-i*3);x.lineTo(64,44+i*2);x.stroke();x.fillStyle='#e6efe9';x.fillRect(40-i*4,30,4,12);x.fillStyle='#c33';x.fillRect(54,4,5,5)}for(let y=0;y<64;y+=3){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,y,64,1)}return new T.MeshBasicMaterial({map:texOf(c),toneMapped:false})}
function gulLabel(g){let e=GUL.lab;if(!e){e=GUL.lab=document.createElement('div');e.style.cssText='position:fixed;left:50%;top:58%;transform:translateX(-50%);text-align:center;font:13px system-ui,sans-serif;color:#e9eef3;text-shadow:0 1px 3px #000;pointer-events:none;max-width:60vw;z-index:4';document.body.appendChild(e)}
  if(G.cine||G.mode==='menu'||G.panel||G.paused||P.car){e.style.display='none';return}const f=camera.getWorldDirection(V3()),c=camera.position;let best=null,bd=.986;
  for(const h of g.all){if(!h.alive)continue;const v=h.chest().sub(c),d=v.length();if(d>15)continue;const k=v.normalize().dot(f);if(k>bd){bd=k;best=h}}
  if(!best){e.style.display='none';return}const Z=best.zk,D=best.gd;e.style.display='block';
  e.innerHTML=Z?`<b>${Z.name}</b> · No. ${Z.num} · ${Z.arch}${Z.rel>=2?' · likes you':Z.rel<=-2?' · dislikes you':''} · ${best.fight?'in trouble':best.slacking?'slacking':best.task==='job'?Z.job+' detail':best.task&&best.task!=='x'?best.task:'idle'}<br><i>“${Z.th||'...'}”</i>`:`<b>${D.name}</b> · ${D.boss||D.lt||D.tower?'':D.arch==='bythebook'?'by the book · ':D.arch+' · '}${D.post}${D.on?'':' (off shift)'}<br><i>“${D.th||'...'}”</i>`}
/* the player and the card doors, the keycard on a dead guard */
function gulCardDoor(){const g=W&&W.gul;if(!g||W.name!=='siberia')return null;for(const i in g.ds){const s=g.ds[i];if(s.d.lock==='card'&&gulDist2(s.d.x,s.d.z)<2.2)return s}return null}
{const _sa=skyApply;skyApply=function(dt,force){const L=W&&W.skyLock;if(!L)return _sa(dt,force);const t=S.time,w=S.weather;S.weather=L.wx;S.time='cycle';SKY.t=L.t;try{_sa(dt,force)}finally{S.time=t;S.weather=w}};
 const _sn=shotNoise;shotNoise=function(o,q){_sn(o,q);const g=W&&W.gul;if(!g||q)return;const near=g.guards.filter(h=>h.alive&&h.gd.on&&!h.gd.tower&&!h.gd.inv&&h.gd.arch!=='lazy').map(h=>[gulDist(h,o),h]).filter(e=>e[0]<90).sort((a,b)=>a[0]-b[0]).slice(0,3);for(const[,h]of near)h.gd.inv=h.gd.arch==='rookie'?{x:34,z:-30,t:14,k:'run'+(g.t|0),why:'Shots! Get the Lieutenant! Get anybody!'}:{x:o.x,z:o.z,t:22,k:'s'+(g.t|0),why:'Gunfire. Find it.'};
   for(const z of g.zeks){if(!z.alive||z.busy||gulDist(z,o)>50)continue;const a=z.zk.arch;if(a==='hothead'){const t=g.guards.find(h=>h.alive&&!h.gd.tower&&!h.gd.fight&&gulDist(h,z)<14);if(t){z.mode=null;z.zk.th='Shooting. Now, while they look the other way!';gulFight(z,t)}}
     else if(a==='loner'||a==='scholar'||a==='elder'||a==='engineer'){z.mode=null;z.task=null;const C=z.zk.C;gulGo(z,'hide',C.sx,C.bz,{run:true,sp:4,act:'kneel',th:a==='elder'?'Shooting. To the cell, and stay low. I have seen this before.':'Cell. Door. Down.'})}}};
 const _am=A.ambience;A.ambience=function(n){if(n!=='siberia')return _am.call(this,n);if(!this.ctx)return;this.ambName=n;this.stopAmb();try{this.space(1.8,.22);this.loop(true,'lowpass',320,.24,.07);this.loop(false,'bandpass',760,.014,.11)}catch(e){}};
 const _bm=bindMenu;bindMenu=function(){_bm();const b=document.createElement('button');b.className='big';b.textContent='siberia';b.onclick=()=>{A.init();startSandbox('siberia')};$('maps').appendChild(b);const e=document.createElement('p');e.id='eggs';e.style.fontSize='13px';$('maps').parentNode.appendChild(e)};
 const _sm=showMenu;showMenu=function(){_sm();if(GUL.lab)GUL.lab.style.display='none';const e=$('eggs'),got=store.get('eggs',[]);if(e)e.textContent=got.length?`Secrets found: ${got.length}/8`:''};
 const _pt=promptText;promptText=function(){if(!G.panel&&!P.car){const s=gulCardDoor();if(s&&!s.open&&!(G.act&&G.act.prompt&&G.act.prompt()))return P.card?'E · Hold the keycard to the reader':'Locked · needs a guard\'s keycard';const p=W&&W.name==='siberia'?nearest():null;if(p&&p.card)return'E · Take the keycard'}return _pt()};
 const _ia=interactAny;interactAny=function(){if(!G.panel&&!P.car&&!(G.act&&G.act.prompt&&G.act.prompt())){const s=gulCardDoor(),g=W.gul;if(s&&!s.open){if(P.card){gulBeep(true);gulDoor(g,s.d.i,true);s.t=6;if(typeof achieve==='function'&&!s.d.back)achieve('armory')}else{gulBeep(false);toast('Access denied. The guards carry the cards.')}return}
   const p=W&&W.name==='siberia'?nearest():null;if(p&&p.card){p.taken=true;removePickup(p);P.card=true;toast('Guard keycard taken · it opens the armory');gulBeep(true);if(typeof achieve==='function')achieve('card');return}}return _ia()};
 const _rr0=resetRun;resetRun=function(){_rr0();P.card=false}}

/* ---------------------------------------------------------------------------------------------
   B. Cutscene camera
   --------------------------------------------------------------------------------------------- */
const CINE={on:false,s:null,v:new T.Vector3()};
function cineBars(on){if(!CINE.b){CINE.b=[0,1].map(i=>{const d=document.createElement('div');d.style.cssText=`position:fixed;left:0;right:0;${i?'bottom':'top'}:0;height:0;background:#000;z-index:3;transition:height .6s;pointer-events:none`;document.body.appendChild(d);return d})}for(const d of CINE.b)d.style.height=on?'10vh':'0'}
function cineOn(){CINE.on=true;G.cine=true;cineBars(true)}
function cineOff(){CINE.on=false;CINE.s=null;G.cine=false;cineBars(false)}
function cam(p0,a0,p1,a1,T_=6,fov=48){CINE.s={p0:V3(...p0),a0:V3(...a0),p1:V3(...(p1||p0)),a1:V3(...(a1||a0)),T:T_,t:0,fov}}
function camOn(h,d=2.3,side=.7,T_=8,up=1.62){const p=h.root.position,y=h.root.rotation.y,fx=Math.sin(y),fz=Math.cos(y);cam([p.x+fx*d+fz*side,p.y+up,p.z+fz*d-fx*side],[p.x,p.y+1.5,p.z],[p.x+fx*(d-.35)+fz*side*.7,p.y+up,p.z+fz*(d-.35)-fx*side*.7],null,T_,40)}
{const _uc=updateCamera;updateCamera=function(dt){const s=CINE.s;if(!CINE.on||!s)return _uc(dt);s.t=Math.min(s.T,s.t+dt);const k=s.t/s.T,e=k*k*(3-2*k);camera.position.lerpVectors(s.p0,s.p1,e);camera.rotation.set(0,0,0);camera.lookAt(CINE.v.lerpVectors(s.a0,s.a1,e));camera.fov=lerp(camera.fov,s.fov,Math.min(1,dt*5));camera.updateProjectionMatrix();follow(camera.position);if(typeof torch!=='undefined'&&torch)torch.intensity=0};
 const _rr=resetRun;resetRun=function(){_rr();CINE.on=false;CINE.s=null;if(CINE.b)cineBars(false)};
 const _ss=startStory;startStory=function(fromSave){if(!fromSave)GUL.cp=0;return _ss(fromSave)}}

/* ---------------------------------------------------------------------------------------------
   C. Story mission: Permafrost
   --------------------------------------------------------------------------------------------- */
Object.assign(VOICES,{'Col. Volkov':['m',.5,.85],Kostya:['m',.92,1],Grisha:['m',.62,.9],'Captain Brandt':['m',.7,1],'Lt. Zharov':['m',.85,1.05]});
const gwait=s=>until((()=>{let t=s;return dt=>(t-=dt)<0})());
function gulSettle(g){for(let i=0;i<3;i++)for(const h of g.all){if(h.busy)continue;if(h.zk)zekThink(h,g);else grdThink(h,g);const d=h.dest;if(d&&!d.done){const p=h.root.position;d.done=true;h.goal=null;h.way=null;if(d.tp){p.set(d.tp[0],d.tp[2],d.tp[1]);h.baseY=d.tp[2];h.onBed=[d.x,d.z]}else{p.x=d.x;p.z=d.z}h.act=d.act||null;h.actFace=d.face;if(d.face!=null){h.root.rotation.y=d.face;if(!d.act)h.goal={x:p.x,z:p.z,r:9,face:d.face}}h.wk=d.anim||null}}}
function gulEnter(hour){loadWorld('siberia',true);const g=W.gul;g.hold=hour;g.script=true;g.clock=hour;g.phase=gulPhase(hour);W.skyLock.t=((hour+1.5)/24)%1;try{skyApply(0,true)}catch(e){}P.inv={};P.order=[];equip(null);P.armor=0;P.card=false;gulLock(g,false);gulSettle(g);gulLock(g,g.phase==='sleep');return g}
function gulHour(h){const g=W.gul;g.hold=h;g.clock=h;W.skyLock.t=((h+1.5)/24)%1;try{skyApply(0,true)}catch(e){}}
function gulZap(by){G.shake=1;P.hurtT=.6;try{A.shot('taser',false,.9,0)}catch(e){}if(by)gulArc(by.chest(),P.eye().add(V3(0,-.4,0)))}
const GUL_ZONES=[{n:'the tool cage',x0:-29,x1:-24,z0:-44,z1:-34},{n:'the coat store',x0:-28,x1:-24,z0:-34,z1:-24},{n:'the ready room',x0:28,x1:40,z0:-36,z1:-24},{n:'the kitchen stores',x0:36,x1:40,z0:-19,z1:-14.5},{n:'the armory',x0:24,x1:40,z0:-44,z1:-36}];
const GUL_GEAR=[{k:'cut',n:'Wire cutters',x:-26.4,z:-41.6,zone:0,got:'Wire cutters, still oiled.'},{k:'coat',n:'Guard greatcoat',x:-25.8,z:-29,zone:1,got:'A greatcoat. From a tower you are just another guard.'},{k:'keys',n:'Keycard, truck keys and a stun gun',x:36.8,z:-32.4,zone:2,got:'A keycard, the truck keys, and the Lieutenant\'s stun gun.'},{k:'oil',n:'Cooking oil',x:37.4,z:-16.4,zone:3,got:'A drum of cooking oil. It will burn for an hour.'}];
MISSIONS.splice(6,0,{name:'Permafrost',at:[168,176,0],async run(){
  const stash={inv:JSON.parse(JSON.stringify(P.inv)),cur:P.cur};let g;const CELL=[-20.6,-41.4];
  if(GUL.cp<1){
    await say([['Nina','Kade can wait one night. You have been awake for two days. Sleep.'],['Mack','Wake me if the scanners so much as cough.']]);
    await fadeTo('3:40 am',()=>{for(const[a,b]of [[-2,-3],[0,-3.6],[2,-3]])addHuman({kind:'npc',shirt:'#1d2c4a',pants:'#141c2e',cap:'#101a30',sleeves:true},P.pos.x+a,P.pos.z+b,0)});G.shake=.8;try{A.boom(.5)}catch(e){}
    await say([['Nina','Mack! Mack, they are coming through the—'],['Captain Brandt','Police! Nobody move! ...Evening, Vega.'],['Captain Brandt','Mister Sterling does not want you dead. Dead men get funerals, and funerals get questions. He wants you gone.'],['Captain Brandt','His partners own a place where the snow keeps every secret. Bag him.']]);GUL.cp=1}
  if(GUL.cp<2){
    await fadeTo('Eleven days later · Corrective Colony No. 9 · Kolyma, Siberia',()=>{g=gulEnter(6.7);g.script='calm';place(0,24,0)});
    cineOn();const me=addHuman({kind:'npc',name:'Mack',shirt:'#5a6166',pants:'#474c50',sleeves:true,skin:'#b98a62'},0,45,Math.PI),boss=g.boss;me.goal={x:0,z:13.6,sp:1.4,r:.4,face:Math.PI};
    cam([78,40,88],[0,2,0],[40,17,58],[0,2,8],11,46);
    await say([['Mack','Eleven days in a box. Two planes, one truck, and nobody said a word in English.'],['Mack','Then the truck stopped, and I understood why Sterling paid for the ticket. You cannot hear a man scream from here. You cannot hear anything from anywhere.']]);
    cam([3.5,1.3,36],[0,1.5,42],[4,1.5,24],[0,1.5,14],9,44);await gwait(7.5);cam([1.6,1.9,15.6],[2.5,1.6,11],[1.3,1.85,15],null,16,38);
    await say([['Col. Volkov','American. Here you are not a name. You are six one seven.'],['Col. Volkov','You work. You eat. You sleep. You are counted twice a day, and the count is always right, because I am the one who writes it down.'],['Col. Volkov','The wire will not stop you. The towers may not stop you. But there are four hundred kilometres of nothing in every direction, and the nothing has never missed.']]);
    {const hot=g.zeks.find(z=>z.zk.arch==='hothead'),o=g.guards[2];o.root.position.set(-13,0,13);o.task='x';o.dest=null;o.way=null;o.goal=null;hot.root.position.set(-10.5,0,16.5);g.script=true;gulFight(hot,o);
      cam([-8,1.5,11],[-12.2,1.2,14.2],[-9,1.4,11.6],null,9,42);await gwait(1.2);await say([['Col. Volkov','Ah. Number '+hot.zk.num+' has an opinion.']]);await until(()=>!hot.fight||hot.fight.st==='tazed'||hot.fight.st==='walk');await gwait(1.6);
      cam([3.6,1.8,14.6],[2.5,1.62,11],null,null,6,34);await say([['Col. Volkov','That was the stun gun. It is the gentlest thing we own. Welcome to Colony Nine.']]);g.script='calm'}
    removeHuman(me);cineOff();place(0,22,0);
    objective('Permafrost','Day 1 · the morning count');await goTo(11,18,'Fall in: stand on your mark at the end of the rank',{r:1.5});
    await say([['Lt. Zharov','Six one five. Six one six. Six one seven, the American. Thirty-one. Count is good.'],['Lt. Zharov','Work details! Six one seven, kitchen. Sacks from the gate pallet to the kitchen until I say stop.']]);gulHour(9);g.script=true;
    for(let i=0;i<2;i++){const it=addPickup('item',5,42.8,null,0);setMarker(V3(5,0,42.8),`Work detail: take a sack from the pallet by the gate (${i}/2)`);await until(()=>it.taken);toast('A sack of frozen potatoes');await goTo(32.5,-9,`Carry it through the lobby and the lunch room to the kitchen (${i}/2)`,{r:1.8});
      if(i===0)await say([['Grisha','New one. You carry like a man with somewhere to be. Slow down. The day is the same length either way.']])}
    gulHour(12.3);g.script='calm';await goTo(16,-16.5,'The rail rings: soup in the lunch room',{r:1.8});
    await fadeTo('The lunch room',()=>place(16,-11.5,1.57));cineOn();{const gr=g.zeks[0];camOn(gr,2.1,.8,22);
      await say([['Grisha','Balanda. Fish-head water. Eat it hot, it is the only thing here that ever is.'],['Mack','How long have you been in?'],['Grisha','Since before the guards were born. Listen. Three rules.'],['Grisha','Never be first, never be last. Never owe Krylov. And never, ever, let Volkov learn your name. He already knows yours. So you start one rule down.']])}cineOff();
    await fadeTo('Evening',()=>{gulHour(20.2);place(0,-21.5,1.57)});await goTo(-21.6,-38.4,'Evening count: stand at the door of your cell, first on the north side',{r:1.4});await say([['Lt. Zharov','...two to a door, sixteen doors. Thirty-one. In.']]);gulHour(20.9);
    await goTo(CELL[0],CELL[1],'Lights out: into your cell',{r:1.3});
    cineOn();{const ko=g.zeks[1];camOn(ko,1.8,.5,14);await say([['Kostya','Top bunk is yours. I am Kostya. I talk in my sleep. Mostly numbers.'],['Mack','Numbers?'],['Kostya','Seconds. Go to sleep, American.']])}cineOff();
    await fadeTo('Night',()=>{gulHour(23.5);gulLock(g,true)});cineOn();cam([-30,30,-70],[0,0,-46],[10,24,-74],[10,0,-46],10,50);
    await say([['Mack','The lights never stop. Two in the north, two in the south, crossing all night like they are stitching the place shut.'],['Mack','I started counting them. I did not know yet that the man in the bunk below already had.']]);cineOff();
    for(const[t,l]of [['Day 9','Nine days. I learned to chew slowly and to stand where the wind does not find you.'],['Day 23','Twenty-three. Tolya went to the hole for a look. He came back quieter. Everybody does, or louder.']]){await fadeTo(t,()=>{gulHour(t==='Day 9'?10:16);gulLock(g,false)});await say([['Mack',l]])}
    GUL.cp=2}
  if(GUL.cp<3){
    await fadeTo('Day 31 · free time',()=>{g=gulEnter(18);g.script='calm';place(4,26,0)});
    objective('Permafrost','Day 31 · the yard');setMarker(null);
    {const jk=g.zeks[8];jk.root.position.set(-4,0,20);jk.baseY=0;jk.onBed=null;await gulTalk(jk)}
    const ko=g.zeks[1];if(ko.onBed){ko.onBed=null}ko.busy=true;gulFree(ko);ko.act=null;ko.dest=null;ko.way=null;ko.task='x';ko.root.position.set(-12,0,14);ko.baseY=0;ko.zk.th='Four years I have counted. Tonight I need hands.';
    await until(()=>{const p=ko.root.position;ko.goal={x:P.pos.x,z:P.pos.z,sp:1.9,r:1.9,face:Math.atan2(P.pos.x-p.x,P.pos.z-p.z)};return gulDist(ko,P.pos)<2.3});
    cineOn();const kp=ko.root.position;ko.goal={x:kp.x,z:kp.z,r:9,face:Math.atan2(P.pos.x-kp.x,P.pos.z-kp.z)};ko.root.rotation.y=ko.goal.face;camOn(ko,2.2,.9,60);
    await say([['Kostya','Do not turn around. Watch the basketball. You are a man watching basketball.'],['Kostya','Thirty-one nights you have lain above me counting searchlights under your breath. So. Now we talk.'],['Kostya','Eleven years a mining engineer, four years a number. I drew the fence you are looking at.']]);
    const asked=new Set();for(;;){const opts=[['Then you know it holds.',[['Kostya','It holds everywhere but one place. North side, behind the workshop. The two north lights sweep the strip but they are never both there. I have counted for four years.']]],['What do you need?',[['Kostya','Wire cutters from the workshop tool cage. A greatcoat from the laundry, so from a tower you are a guard.'],['Kostya','Cooking oil from the kitchen stores, for a fire that needs watching. And the Lieutenant\'s keycard and truck keys, from his desk in the ready room. Zharov sleeps after soup. Crouch, and he keeps sleeping.']]],['Why me?',[['Kostya','Because Volkov was paid to forget you. Nobody is forgotten by accident. Whoever you made that angry, I want to be standing on the other side of him.']]]].filter(o=>!asked.has(o[0]));
      const c=await choose('Kostya waits for an answer.',opts.map(o=>o[0]).concat([asked.size?'I am in.':'Keep talking. I am in.']));if(c>=opts.length)break;asked.add(opts[c][0]);await say([['Mack',opts[c][0]],...opts[c][1]])}
    await say([['Mack','I am in.'],['Kostya','Four things: cutters, coat, oil, card. And American: the card opens our cell from the inside. Nobody ever thought a zek would hold one.']]);
    cineOff();ko.busy=false;ko.task=null;
    await fadeTo('Day 32 · work detail',()=>{gulHour(14.3);g.script=true;place(0,-21.5,1.57)});
    const gear=GUL_GEAR.map(o=>Object.assign({},o,{it:null,have:false}));const put=o=>{o.it=addPickup('item',o.x,o.z,null,0)};gear.forEach(put);
    while(gear.some(o=>!o.have)){let sus=0,wake=0,last=null,who=null,mk=null;const res=await new Promise(res=>{until(dt=>{const z=GUL_ZONES.findIndex(q=>P.pos.x>q.x0&&P.pos.x<q.x1&&P.pos.z>q.z0&&P.pos.z<q.z1);g.tres=z>=0;
        for(const o of gear)if(!o.have&&o.it.taken){o.have=true;last=o;toast(o.got);A.click(0,1700);if(o.k==='keys'){giveGun('taser');P.card=true}}
        const left=gear.filter(o=>!o.have);if(!left.length){res('ok');return true}const nx=left.slice().sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z))[0];if(mk!==nx){mk=nx;setMarker(V3(nx.x,0,nx.z),'Take: '+nx.n+' (E)')}
        let seen=null;if(z>=0)for(const o of g.guards)if(o.alive&&o.gd.on&&!o.gd.tower&&gulSeesP(o,o.gd.hate?19:15)){seen=o;break}
        sus=clamp(sus+(seen?dt*(seen.gd.arch==='lazy'||seen.gd.arch==='drunk'?.6:seen.gd.arch==='veteran'||seen.gd.arch==='bythebook'?1.7:1.2):-dt*.45),0,1);if(seen)who=seen;
        if(z===2&&g.lt.alive&&gulDist(g.lt,P.pos)<8){wake=clamp(wake+(P.crouch>.5?-dt*.2:P.speed>.2?dt*.75:dt*.05),0,1)}else wake=Math.max(0,wake-dt*.3);
        const bar=v=>'▮'.repeat(Math.round(v*8))+'▯'.repeat(8-Math.round(v*8));
        $('objD').textContent=`Gear ${gear.filter(o=>o.have).length}/4 · ${z>=0?'RESTRICTED: '+GUL_ZONES[z].n:'you may be here'}${sus>.02?' · seen '+bar(sus):''}${z===2?' · Zharov stirring '+bar(wake)+(P.crouch>.5?'':' (crouch!)'):''}`;
        if(sus>=1){res(who);return true}if(wake>=1){g.lt.gd.asleep=false;res(g.lt);return true}return false})});
      g.tres=false;setMarker(null);if(res==='ok')break;
      const o=res;bark(o,'Six one seven! What are you doing in there?');gulZap(o);await say([[o.gd.lt?'Lt. Zharov':'Guard',o.gd.arch==='kind'?'I have to report this. I am sorry. I do.':o.gd.arch==='sadist'?'Oh, I was hoping it would be you.':pick(['Thief! On the floor!','Restricted means restricted, American.','Hands off! Down!'])]]);
      const z=GUL_ZONES.findIndex(q=>P.pos.x>q.x0&&P.pos.x<q.x1&&P.pos.z>q.z0&&P.pos.z<q.z1);
      await fadeTo('The hole · three days',()=>{place(26,-33,1.57);if(last&&last.zone===z){last.have=false;put(last);if(last.k==='keys'){delete P.inv.taser;P.order=[];equip(null);P.card=false}}g.lt.gd.asleep=true});if(typeof achieve==='function')achieve('hole');
      await say([['Mack',last&&!last.have?'Three days in the dark, and they took back what I was holding. Slower this time.':'Three days in the dark. They did not find the rest. Slower this time.']])}
    await say([['Kostya','All four. Then it is tonight. Lie down like a man with no plans.']]);gulHour(20.9);g.script='calm';
    await goTo(CELL[0],CELL[1],'Hide the gear and get back to your cell',{r:1.3});GUL.cp=3}
  /* the night of the escape */
  for(;;){await fadeTo('Night · minus forty-one',()=>{g=gulEnter(23.6);place(CELL[0],CELL[1],0);giveGun('taser');P.card=true});
    const ko=g.zeks[1];ko.busy=true;ko.onBed=null;ko.act=null;ko.dest=null;ko.way=null;ko.task='x';ko.goal=null;ko.baseY=0;ko.root.position.set(-19.4,0,-42.6);ko.root.rotation.y=-Math.PI/2;ko.zk.th='Forty steps to the wire. I have walked them in my head a thousand times.';
    cineOn();camOn(ko,1.7,.5,12);await say([['Kostya','Now. Grisha lit the oil drums in the yard ten minutes ago. He says he is too old to run and too old to care.']]);
    g.fire={x:30.4,z:34};{const l=new T.PointLight(0xff7a20,3,30,2);l.position.set(30.4,2,34);W.scene.add(l);W.fire=V3(30.4,1.3,34)}for(const o of g.guards)o.tk=0;
    cam([14,5,22],[30,1,34],[18,4,26],null,7,46);await say([['Guard','Fire! Fire in the yard! Every man, buckets!'],['Kostya','The hall guard will not leave his post. Wait until his back is turned, or use the Lieutenant\'s stun gun. Then the corridor, the laundry, the workshop.']]);cineOff();
    ko.kind='hostage';ko.follow=true;ko.safe=false;ko.pose=null;
    objective('Permafrost','Night · do not be seen');let stage=0,lit=0,sus=0,cutT=0,cutting=false,fail=null;const cellD=g.ds[gulPlan().D.find(d=>d.cell===0).i];cellD.hold=true;
    const near=(x,z,r=2.2)=>Math.hypot(P.pos.x-x,P.pos.z-z)<r,mark=()=>setMarker(...[[V3(-21,0,-39.5),'Hold the card to your cell door (E)'],[V3(-32,0,-43),'Hall, corridor, laundry, workshop: reach the back door'],[V3(-32,0,-49),'Cut the wire between the sweeps'],[V3(-44,0,-74),'Through the trees to the motor pool']][stage]);mark();
    G.act={prompt:()=>stage===0&&near(-21,-39.9,1.6)?'E · Hold the keycard to the lock':stage===2&&!cutting&&near(-32,-48.8,2.4)?'E · Cut the wire':'',press:()=>{if(stage===0&&near(-21,-39.9,1.6)){gulBeep(true);gulDoor(g,cellD.d.i,true);stage=1;mark();return true}if(stage===2&&!cutting&&near(-32,-48.8,2.4)){cutting=true;return true}return false}};
    const ok=await new Promise(res=>{until(dt=>{if(stage===1&&P.pos.z<-44.3){stage=2;mark()}
        let inL=false;if(!gulRoom(P.pos.x,P.pos.z))for(const s of g.sl)if(Math.hypot(P.pos.x-s.at.x,P.pos.z-s.at.z)<4.3)inL=true;lit=clamp(lit+(inL?dt*1.6:-dt*.8),0,1);
        let seen=null;for(const o of g.guards)if(o.alive&&o.gd.on&&!o.gd.tower&&gulSeesP(o,gulRoom(P.pos.x,P.pos.z)?12:9)){seen=o;break}sus=clamp(sus+(seen?dt*.8:-dt*.4),0,1);
        const bar=v=>'▮'.repeat(Math.round(v*8))+'▯'.repeat(8-Math.round(v*8));$('objD').textContent=`${inL?'IN THE LIGHT ':'Dark '}${bar(lit)} · ${seen?seen.gd.name+' is looking ':'Unseen '}${bar(sus)}${cutting?' · cutting '+Math.round(cutT/3.6*100)+'%':''}`;
        if(lit>=1){fail='A searchlight stopped on you, and then all four did.';res(false);return true}if(sus>=1){fail='“Halt!” One whistle, then every whistle in the camp.';res(false);return true}
        if(cutting&&stage===2){if(!near(-32,-48.8,2.9)){cutting=false;cutT=0}else{const k=Math.floor(cutT/.45);cutT+=dt;if(Math.floor(cutT/.45)>k)A.click(0,rnd(2400,3200),.3);if(cutT>3.6){stage=3;const c=g.cut;c.done=true;c.mesh.visible=false;c.box.y0=-60;c.box.y1=-59;toast('The wire parts. Go.');mark()}}}
        if(stage===3&&near(-44,-74,5)){res(true);return true}return false})});
    G.act=null;setMarker(null);if(ok)break;gulZap();await say([['Mack',fail]]);await fadeTo('They dragged you back before the fire was out',()=>{})}
  {const ko=g.zeks[1];ko.follow=false;ko.kind='npc';ko.root.position.set(-43.4,0,-75.4);ko.baseY=0;ko.goal=null;ko.root.rotation.y=Math.atan2(P.pos.x+43.4,P.pos.z+75.4);const truck=new Car(-46,-78,Math.PI/2,'#3f4a35');
    cineOn();camOn(ko,2.1,.8,26);await say([['Kostya','There. The count is in nine minutes, so we have eight.'],['Mack','You never said why you were in.'],['Kostya','I surveyed a mine for a company called Meridian Holdings. Then I told them it would kill forty men a year. So they sent me here to stop me saying it twice.'],['Mack','Meridian. Sterling.'],['Kostya','You see? I picked the right cellmate.']]);
    cineOff();for(let i=0;i<8;i++)A.tone({f:520,to:940,dur:.9,gain:.07,at:i*.9,type:'sawtooth'});banner('The count is short',2.4);for(const o of g.guards)if(o.alive&&!o.gd.tower)o.gd.inv={x:-32,z:-47,t:60,k:'esc',why:'The count is short! The wire is cut!'};
    const foes=squad(GUARD,[[-33,-52],[-31,-53],[-29,-52]],{gun:'ak',accuracy:.1,sight:60,shirt:'#4f5843',pants:'#3c4333',cap:'#5a4a36'});foes.forEach(f=>alertH(f,P.pos));
    setMarker(V3(-46,0,-78),'Get in the supply truck (F)');await until(()=>P.car===truck);removeHuman(ko);toast('Kostya dives into the back');
    await goTo(-142,-78,'Drive! West along the logging road',{car:true,r:9});
    cineOn();const c=truck.mesh.position;cam([c.x+6,3,c.z+9],[c.x,1,c.z],[c.x+2,7,c.z+16],[c.x-20,1,c.z],9,46);
    await say([['Kostya','There is an airstrip at Seymchan, and a cargo pilot who owes me his life.'],['Mack','Then he owes you two seats. I am going home. Somebody there owes me, too.']]);cineOff()}
  await fadeTo('Port Solano · three weeks later',()=>{loadWorld('city',true);place(168,176,0);P.inv=stash.inv;P.order=Object.keys(GUNS).filter(k=>P.inv[k]);equip(stash.cur);P.card=false});GUL.cp=0;if(typeof achieve==='function')achieve('escape');
  await say([['Nina','Mack?! Brandt told everyone you jumped bail. I had a funeral half planned.'],['Mack','Cancel the flowers. I met a man who used to work for Meridian. Sterling does not just bury ledgers. He buries people, forty a year.'],['Nina','Then here is your welcome home: Kade\'s meeting slipped. It is tonight. And I kept your rifle warm.']]);pay(8000)}});

/* ---------------------------------------------------------------------------------------------
   D. Easter eggs: eight secrets, one tally on the main menu
   --------------------------------------------------------------------------------------------- */
function eggFound(id,text){const got=store.get('eggs',[]);const fresh=!got.includes(id);if(fresh){got.push(id);store.set('eggs',got)}toast(`${text}${fresh?`  ·  Secret ${got.length}/8`:''}`);toastT=5;try{A.tone({f:880,dur:.12,gain:.08});A.tone({f:1320,dur:.3,gain:.08,at:.11})}catch(e){}if(typeof achieve==='function'){achieve('egg');if(got.length>=8)achieve('eggs')}}
function eggAt(id,x,z,build,text,y){const g=new T.Group();build(g);const gy=y===undefined?W.ground(x,z,1,.2):y;g.position.set(x,gy,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});W.scene.add(g);let got=false;W.anim.push(()=>{if(!got&&G.mode!=='menu'&&Math.hypot(P.pos.x-x,P.pos.z-z)<1.8&&Math.abs(P.pos.y-gy)<2.4){got=true;eggFound(id,text)}});return g}
function eggPart(g,geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m}
function eggDuck(g){const y=flat('#f5c518',.4),o=flat('#e8721a',.5),k=flat('#0d0d0f',.3);eggPart(g,new T.SphereGeometry(.16,14,10),y,0,.14,0).scale.set(1,.8,1.25);eggPart(g,new T.SphereGeometry(.1,14,10),y,0,.33,.12);eggPart(g,new T.ConeGeometry(.045,.1,8),o,0,.31,.24).rotation.x=Math.PI/2;eggPart(g,new T.BoxGeometry(.17,.035,.03),k,0,.36,.2);eggPart(g,new T.ConeGeometry(.06,.12,6),y,0,.2,-.2).rotation.x=-1}
function eggGnome(g){const r=flat('#b3261e',.6),b=flat('#2d4f8a',.7),s=flat('#e2b592',.7),w=flat('#f1efe8',.8);eggPart(g,new T.CylinderGeometry(.12,.15,.3,10),b,0,.15,0);eggPart(g,new T.SphereGeometry(.1,12,10),s,0,.38,0);eggPart(g,new T.ConeGeometry(.11,.2,10),w,0,.3,.06).rotation.x=Math.PI;eggPart(g,new T.ConeGeometry(.11,.32,10),r,0,.6,0);const rod=eggPart(g,new T.CylinderGeometry(.008,.008,1.5,5),flat('#5a3d22',.8),.1,.62,.62);rod.rotation.x=1.1;eggPart(g,new T.CylinderGeometry(.002,.002,.9,4),flat('#dddddd',.5),.1,.5,1.28);eggPart(g,new T.SphereGeometry(.03,8,6),r,.1,.06,1.28)}
function eggSnowman(g){const w=flat('#eef2f6',.9),k=flat('#141414',.5);eggPart(g,new T.SphereGeometry(.5,14,10),w,0,.42,0);eggPart(g,new T.SphereGeometry(.36,14,10),w,0,1.1,0);eggPart(g,new T.SphereGeometry(.25,14,10),w,0,1.6,0);eggPart(g,new T.ConeGeometry(.04,.22,8),flat('#e8721a',.5),0,1.6,.3).rotation.x=Math.PI/2;for(const s of [-1,1])eggPart(g,new T.SphereGeometry(.03,8,6),k,s*.09,1.68,.22);eggPart(g,new T.SphereGeometry(.27,14,8,0,6.3,0,1.3),flat('#5a4a36',.8),0,1.68,0);const gun=eggPart(g,new T.BoxGeometry(.05,.05,.9),k,.4,1.1,.1);gun.rotation.x=-.5}
function eggFar(){const s=W.spawnAt,B=W.bound-1.5,st=1.5,seen=new Set(['0,0']),q=[[s.x,s.z,0]];let best=q[0];for(let i=0;i<q.length&&i<5000;i++){const[x,z,d]=q[i];if(d>best[2])best=q[i];for(const[a,b]of [[st,0],[-st,0],[0,st],[0,-st]]){const nx=x+a,nz=z+b,k=Math.round((nx-s.x)/st)+','+Math.round((nz-s.z)/st);if(seen.has(k)||Math.abs(nx)>B||Math.abs(nz)>B||W.blocked(nx,nz,s.y,1.7,.45))continue;seen.add(k);q.push([nx,nz,d+1])}}return best}
/* fish for the forest lake: four kinds, each with its own size, colour, depth and way of swimming */
function lakeFish(cx,cz,r){const kinds=[{n:'trout',c:'#6f8f6a',b:'#d9c9a8',l:.45,sp:1.5,y:-1.2,k:7},{n:'perch',c:'#b9a23a',b:'#e6dcc0',l:.3,sp:1.1,y:-.7,k:8},{n:'pike',c:'#4d6b3c',b:'#cfd6b0',l:.9,sp:2.1,y:-2,k:3},{n:'koi',c:'#e8721a',b:'#f4f1ea',l:.4,sp:.8,y:-.45,k:5}],list=[];
  for(const K of kinds)for(let i=0;i<K.k;i++){const g=new T.Group(),m=flat(K.c,.5),b=eggPart(g,new T.SphereGeometry(.5,10,8),m,0,0,0);b.scale.set(.4*K.l,.5*K.l,K.l);eggPart(g,new T.SphereGeometry(.42,8,6),flat(K.b,.6),0,-.05*K.l,0).scale.set(.36*K.l,.4*K.l,K.l*.9);const tail=eggPart(g,new T.ConeGeometry(K.l*.3,K.l*.5,4),m,0,0,-K.l*.62);tail.rotation.x=Math.PI/2;tail.scale.x=.15;eggPart(g,new T.ConeGeometry(K.l*.14,K.l*.3,4),m,0,K.l*.24,0).scale.x=.15;
      if(K.n==='koi')eggPart(g,new T.SphereGeometry(.2,8,6),flat('#f4f1ea',.5),0,.05,K.l*.2).scale.set(.5,.5,.6);if(K.n==='perch')for(let s=0;s<4;s++)eggPart(g,new T.BoxGeometry(.125,.13,.02),flat('#3a3a22',.6),0,.012,-.14+s*.09);
      W.scene.add(g);list.push({g,tail,K,a:rnd(0,6.28),rad:rnd(4,r*.62),w:(Math.random()<.5?-1:1)*K.sp,y:K.y+rnd(-.25,.25),ph:rnd(0,6),dart:0})}
  W.anim.push(dt=>{const t=performance.now()/1000;for(const f of list){const near=Math.hypot(P.pos.x-f.g.position.x,P.pos.z-f.g.position.z)<3.5&&P.pos.y<.3;if(near&&f.dart<=0)f.dart=1.2;f.dart-=dt;const sp=f.w*(f.dart>0?3:1);f.a+=sp/f.rad*dt;const rr=f.rad+Math.sin(t*.3+f.ph)*2;f.g.position.set(cx+Math.cos(f.a)*rr,f.y+Math.sin(t*.7+f.ph)*.12,cz+Math.sin(f.a)*rr);f.g.rotation.y=-f.a+(sp>0?0:Math.PI);f.tail.rotation.y=Math.sin(t*(8+Math.abs(sp)*2)+f.ph)*.5;
      if(f.K.n==='koi'&&Math.random()<dt*.02)f.w=-f.w}});return list}
{const add=(n,fn)=>{const _m=MAPS[n];MAPS[n]=function(w,story){_m(w,story);w.later.push(()=>{try{fn(story)}catch(e){console.warn('egg',n,e)}})}};
 add('forest',()=>{W.fish=lakeFish(-78,-64,30);eggAt('gnome',-48.9,-64,eggGnome,'A gnome, fishing. He has caught nothing since 1987.').rotation.y=-1.57;
   const spots=[[112,-108],[-118,96],[104,118],[-110,-112]];let k=0,seen=false;const bf=addHuman({kind:'npc',skin:'#2a1c12',shirt:'#2a1c12',pants:'#2a1c12',scale:1.38},spots[0][0],spots[0][1],0);bf.mute=true;
   W.anim.push(()=>{if(!bf.alive)return;const p=bf.root.position,d=Math.hypot(P.pos.x-p.x,P.pos.z-p.z);bf.root.rotation.y=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);if(d<30&&G.mode!=='menu'){for(let i=0;i<14;i++)particle(V3(p.x+rnd(-.5,.5),rnd(.3,2.4),p.z+rnd(-.5,.5)),V3(rnd(-1,1),rnd(0,1.5),rnd(-1,1)),{color:0x3b2f25,s:.5,grow:1.2,life:1.2,op:.5});k=(k+1)%spots.length;p.x=spots[k][0];p.z=spots[k][1];if(!seen){seen=true;eggFound('bigfoot','...did you see that? Something tall, and then just leaves.')}}})});
 for(const n of ['warehouse','office','house'])add(n,()=>{const s=eggFar();eggAt('duck-'+n,s[0],s[1],eggDuck,({warehouse:'A rubber duck in sunglasses. Inventory lists it as “management”.',office:'A rubber duck in sunglasses. It has a better office than you.',house:'A rubber duck in sunglasses. It was here before the furniture.'})[n],W.spawnAt.y)});
 add('city',()=>{const[x,z]=freeSpot(-244,3,0,.4);eggAt('duck-city',x,z,g=>{eggDuck(g);g.traverse(o=>{if(o.isMesh&&o.position.y<.34)o.material=M.gold||o.material})},'The golden duck of Solano Pier. Rico swears it is real gold.');
   const u=new T.Group();eggPart(u,new T.SphereGeometry(5,20,8),flat('#8d949c',.3,.8),0,0,0).scale.y=.22;eggPart(u,new T.SphereGeometry(2,16,10,0,6.3,0,1.6),flat('#bfe9ff',.1,.2),0,.5,0);for(let i=0;i<8;i++)eggPart(u,new T.SphereGeometry(.3,8,6),glow(i%2?0x66ffcc:0xff66aa),Math.sin(i*.785)*4.2,-.3,Math.cos(i*.785)*4.2);u.position.set(0,170,0);W.scene.add(u);let t=0;W.anim.push(dt=>{t+=dt;const dark=(typeof SKY!=='undefined'&&SKY.dark)||0;u.visible=dark>.6;u.position.set(Math.sin(t*.07)*190,165+Math.sin(t*.5)*6,Math.cos(t*.09)*190);u.rotation.y=t*.8})});
 add('siberia',()=>{eggAt('snowman',-84,-70,eggSnowman,'Private Snegov. On duty since 1974 and never once asked for leave.').rotation.y=.9;
   eggAt('egg',24.6,-35.4,g=>{const e=eggPart(g,new T.SphereGeometry(.09,14,12),flat('#c0392b',.4),0,.11,0);e.scale.y=1.3;eggPart(g,new T.TorusGeometry(.085,.012,6,18),M.gold||flat('#d4af37',.3,.8),0,.11,0).rotation.x=Math.PI/2},'Scratched under it: “a literal Easter egg. Somebody in the hole had a sense of humour.”')})}
