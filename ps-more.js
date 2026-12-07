/* Port Solano add-on, loaded last (after ps-fx.js has started the game).
   1. Achievements and their tab on the main menu
   2. Four more firearms: Glock 18, S&W Model 500, HK 91, Barrett M99
   3. Fire selector (semi / burst / auto) on every gun that has one
   4. Frag grenades
   5. Weapon inspect
   6. Lean toggle
   7. Sandbox gun table: look at a gun to pick it up
   8. Hostage rescue remembers your attachments
   9. A voice of their own for everybody
  10. 1v1 online on a walled-off corner of every map */

/* =====================================================================================
   1. Achievements
   ===================================================================================== */
const ACH=[
 ['first','First blood','Take somebody down.'],['head10','Marksman','Land 10 headshot takedowns.'],['kills100','Body count','100 takedowns in total.'],
 ['taze','Ten thousand volts','Stun somebody with the stun gun.'],['nade','Fire in the hole','Take somebody down with a frag grenade.'],['boom','Demolition','Three takedowns with a single explosion.'],
 ['modes','Selector switch','Change a weapon\'s fire mode.'],['inspect','Show-off','Inspect a weapon.'],['spin','Russian roulette','Spin the cylinder of the Model 500.'],['arsenal','Arsenal','Carry ten different weapons at once.'],
 ['rescue','Extraction','Finish a hostage rescue.'],['fast','Speedrunner','Finish a hostage rescue in under two minutes.'],['duel','1v1 me','Win an online 1v1 match.'],
 ['talk','Small talk','Answer an inmate or guard who walks up to you.'],['card','Access granted','Take a keycard off a guard.'],['armory','Quartermaster','Open the Colony No. 9 armory.'],['hole','Three days of dark','Get thrown in the hole.'],['escape','Permafrost','Escape Corrective Colony No. 9.'],
 ['hoops','Nothing but net','Score a basket.'],['fish','Gone fishing','Wade into the forest lake and scatter the fish.'],['egg','Curious','Find a secret.'],['eggs','Completionist','Find all eight secrets.'],['down','Occupational hazard','Go down for the first time.']];
const ACHS=store.get('achStat',{});
function achieve(id){const got=store.get('ach',{});if(got[id]||!ACH.some(a=>a[0]===id))return;got[id]=Date.now();store.set('ach',got);const a=ACH.find(a=>a[0]===id);
  let e=$('achPop');if(!e){e=document.createElement('div');e.id='achPop';e.style.cssText='position:fixed;right:2vmin;top:2vmin;z-index:30;background:rgba(14,16,20,.92);border:1px solid #d9a441;border-radius:8px;padding:10px 16px;font:14px system-ui,sans-serif;color:#eee;box-shadow:0 4px 18px #000;transition:opacity .4s,transform .4s;opacity:0;transform:translateY(-12px);pointer-events:none;max-width:320px';document.body.appendChild(e)}
  e.innerHTML=`<div style="color:#d9a441;font-size:11px;letter-spacing:.12em">ACHIEVEMENT UNLOCKED · ${Object.keys(got).length}/${ACH.length}</div><b style="font-size:16px">${a[1]}</b><div style="opacity:.75">${a[2]}</div>`;e.style.opacity=1;e.style.transform='none';clearTimeout(achieve.t);achieve.t=setTimeout(()=>{e.style.opacity=0;e.style.transform='translateY(-12px)'},4200);
  try{A.tone({f:660,dur:.1,gain:.08,wet:false});A.tone({f:880,dur:.1,gain:.08,at:.1,wet:false});A.tone({f:1320,dur:.35,gain:.08,at:.2,wet:false})}catch(e){}}
function achStat(k,n=1){ACHS[k]=(ACHS[k]||0)+n;store.set('achStat',ACHS);return ACHS[k]}
function achPanel(){let p=$('achPanel');if(!p){p=document.createElement('div');p.id='achPanel';p.style.cssText='position:fixed;inset:0;z-index:25;background:rgba(8,10,14,.94);overflow:auto;padding:5vmin;font:14px system-ui,sans-serif;color:#e8e8e8';document.body.appendChild(p)}
  const got=store.get('ach',{}),n=Object.keys(got).filter(k=>ACH.some(a=>a[0]===k)).length;
  p.innerHTML=`<h2 style="margin:0 0 4px">Achievements <span style="opacity:.6;font-weight:400">${n}/${ACH.length}</span></h2><div style="height:8px;background:#23272e;border-radius:4px;max-width:560px;margin:8px 0 18px"><div style="height:8px;border-radius:4px;background:#d9a441;width:${n/ACH.length*100}%"></div></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px">${ACH.map(a=>{const g=got[a[0]];return`<div style="border:1px solid ${g?'#d9a441':'#333'};border-radius:8px;padding:10px 12px;background:${g?'rgba(217,164,65,.1)':'rgba(255,255,255,.03)'};opacity:${g?1:.6}"><b>${g?'★':'☆'} ${a[1]}</b><div style="opacity:.8;margin-top:3px">${a[2]}</div>${g?`<div style="opacity:.5;font-size:11px;margin-top:4px">${new Date(g).toLocaleDateString()}</div>`:''}</div>`}).join('')}</div><p style="opacity:.6;margin-top:16px">Takedowns ${ACHS.kills||0} · headshots ${ACHS.heads||0}</p><button class="big" id="achClose" style="margin-top:6px">Back</button>`;
  p.hidden=false;$('achClose').onclick=()=>{p.hidden=true}}
{const row=$('bSettings').parentNode,b=document.createElement('button');b.className='big';b.id='bAch';b.textContent='Achievements';b.onclick=achPanel;row.appendChild(b);
 const _hm=hitMark;hitMark=function(kill,head){_hm(kill,head);if(kill){achieve('first');if(achStat('kills')>=100)achieve('kills100');if(head&&achStat('heads')>=10)achieve('head10');if(typeof NADE!=='undefined')NADE.kills++}};
 const _die=die;die=function(){achieve('down');if(typeof duelDied==='function'&&DUEL.on)duelDied();_die()};
 const _tz=taze;taze=function(h,sec){_tz(h,sec);if(P.cur==='taser'&&performance.now()-MORE.fireT<700&&h.kind!=='dummy')achieve('taze')};
 const _sub=LB.submit;LB.submit=function(map,t){achieve('rescue');if(t<120)achieve('fast');return _sub.call(this,map,t)}}
const MORE={fireT:0,t:0};

/* =====================================================================================
   2. More firearms
   ===================================================================================== */
Object.assign(GUNS,{
 g18:Object.assign({},GUNS.glock,{name:'Glock 18',rpm:1150,auto:true,recoil:GUNS.glock.recoil*1.2,ext:33,drum:50,modes:['auto','burst','semi'],snd:['glock',1.04,1]}),
 sw500:{name:'S&W Model 500',mag:5,reserve:40,dmg:140,rpm:95,auto:false,recoil:.14,kick:.16,spread:.012,reload:3,range:210,pellets:1,pistol:true,cls:'m4',snd:['awp',1.25,.95],
   slots:{sight:['iron','reflex','reddot'],grip:['none'],muzzle:['none'],mag:['standard'],ammo:['fmj','hp','match']}},
 hk91:{name:'HK 91',mag:20,reserve:160,dmg:64,rpm:420,auto:false,recoil:.048,kick:.062,spread:.008,reload:2.7,range:330,pellets:1,cls:'m4',snd:['m4',.72,1.22],ext:30,drum:50,
   slots:{sight:['iron','reddot','holo','acog'],grip:['none','vertical','stubby','laser','light'],muzzle:['flashhider','suppressor','longsuppressor','compensator','brake'],mag:['standard','extended','drum'],ammo:['fmj','hp','match']}},
 m99:{name:'Barrett M99',mag:1,reserve:20,dmg:430,rpm:26,auto:false,recoil:.2,kick:.21,spread:.07,reload:2.7,range:800,pellets:1,cls:'awp',snd:['awp',.78,1.3],
   slots:{sight:['scope','longscope','iron'],grip:['none','bipod'],muzzle:['brake','suppressor'],mag:['standard']}}});
Object.assign(GPRICE,{g18:2200,sw500:2100,hk91:3400,m99:7800});
SPAWNS[0][1].push(['Glock 18','gun','g18'],['S&W Model 500','gun','sw500'],['HK 91','gun','hk91'],['Barrett M99','gun','m99']);
if(typeof BUTT!=='undefined')Object.assign(BUTT,{hk91:[0,0,.43],m99:[0,.02,.345]});

/* =====================================================================================
   3. Fire selector. The mode lives on the gun's config, so it survives the bench and reloads.
   ===================================================================================== */
GUNS.m4.modes=['auto','burst','semi'];if(GUNS.mp5)GUNS.mp5.modes=['auto','burst','semi'];if(GUNS.ak)GUNS.ak.modes=['auto','semi'];
const MODE_N={auto:'Full auto',burst:'3-round burst',semi:'Single fire'};
const BURST={n:0,id:null};
function addBind(a,label,code){BINDS[a]=[label,code,true];SDEF['k_'+a]=code;if(S['k_'+a]===undefined)S['k_'+a]=code}
addBind('mode','Fire mode','KeyY');addBind('nade','Throw frag grenade (or middle mouse)','KeyU');addBind('inspect','Inspect weapon','KeyI');
function cycleMode(){const w=P.cur&&P.inv[P.cur],D=w&&GUNS[P.cur];if(!w)return;if(!D.modes){toast(D.name+' has one fire mode');return}const i=D.modes.indexOf(w.cfg.mode||D.modes[0]);w.cfg.mode=D.modes[(i+1)%D.modes.length];BURST.n=0;toast('Fire mode: '+MODE_N[w.cfg.mode]);try{A.click(0,2600,.3);A.click(.06,1800,.25)}catch(e){}achieve('modes');modeHud()}
function modeHud(){let e=$('modeHud');if(!e){e=document.createElement('div');e.id='modeHud';e.style.cssText='position:absolute;right:2.2vmin;bottom:11.5vmin;font:600 1.5vmin system-ui,sans-serif;letter-spacing:.1em;color:#ffd27a;text-shadow:0 1px 3px #000;text-align:right;pointer-events:none';$('hud').appendChild(e)}
  const w=P.cur&&P.inv[P.cur],D=w&&GUNS[P.cur],m=D&&D.modes?(w.cfg.mode||D.modes[0]):null;e.innerHTML=(m?MODE_N[m].toUpperCase()+' · '+keyName(S.k_mode)+'<br>':'')+(G.mode==='menu'?'':'FRAG ×'+(G.mode==='sandbox'?'∞':P.nades|0))}
{const _gs=gunStats;gunStats=function(id,c){const s=_gs(id,c),D=GUNS[id];if(D.modes){const m=c.mode&&D.modes.includes(c.mode)?c.mode:D.modes[0];s.auto=m==='auto';s.burst=m==='burst'?3:0;s.fmode=m}return s};
 const _f=fire;fire=function(){const w=P.inv[P.cur],a0=w?w.ammo:0;if(INSP.on)inspectEnd();_f();if(w&&w.ammo<a0){MORE.fireT=performance.now();const s=stats();if(s.burst&&BURST.n<=0&&!BURST.go){BURST.n=s.burst-1;BURST.id=P.cur}if(DUEL.on)duelSend({t:'s',g:P.cur,q:!!s.quiet,p:P.pitch})}};
 addEventListener('keydown',e=>{if(e.repeat||REBIND||G.mode==='menu'||G.paused||G.panel||G.dead||G.cine)return;if(e.code===S.k_mode)cycleMode();else if(e.code===S.k_nade)throwNade();else if(e.code===S.k_inspect)inspectStart();
   else if(S.leanToggle&&(e.code===S.k_leanL||e.code===S.k_leanR)&&aiming()){const d=e.code===S.k_leanR?1:-1;LEAN.t=LEAN.t===d?0:d}},true);
 addEventListener('mousedown',e=>{if(e.button===1&&document.pointerLockElement&&G.mode!=='menu'&&!G.paused&&!G.panel&&!G.dead&&!G.cine){e.preventDefault();throwNade()}},true)}

/* =====================================================================================
   4. Frag grenades: cooked for nothing, bounce off everything, 2.8 second fuse
   ===================================================================================== */
const NADE={list:[],kills:0};P.nades=4;
function nadeMesh(){const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.045,14,10),flat('#3f4a2c',.7,.2));b.scale.y=1.2;g.add(b);const c=new T.Mesh(new T.CylinderGeometry(.016,.02,.03,10),flat('#8a8d90',.4,.8));c.position.y=.062;g.add(c);const l=new T.Mesh(new T.BoxGeometry(.012,.07,.006),flat('#8a8d90',.4,.8));l.position.set(.03,.03,0);l.rotation.z=-.25;g.add(l);return g}
function spawnNade(p,v,mine){const m=nadeMesh();m.position.copy(p);W.scene.add(m);NADE.list.push({m,v:v.clone(),t:2.8,w:W,mine});return m}
function throwNade(){if(P.car||G.dead)return;if(G.mode!=='sandbox'){if(!(P.nades>0)){toast('No grenades left');return}P.nades--}if(INSP.on)inspectEnd();
  camera.updateMatrixWorld();const o=camera.getWorldPosition(V3()),d=camera.getWorldDirection(V3()),p=o.clone().addScaledVector(d,.5).add(V3(0,-.12,0)),v=d.clone().multiplyScalar(17).add(V3(0,3.2,0));
  spawnNade(p,v,true);try{A.click(0,2200,.3);A.hiss({f:1800,type:'highpass',dur:.25,gain:.08})}catch(e){}if(DUEL.on)duelSend({t:'n',p:p.toArray(),v:v.toArray()});modeHud()}
function nadeTick(dt){for(let i=NADE.list.length-1;i>=0;i--){const n=NADE.list[i],p=n.m.position;if(n.w!==W){NADE.list.splice(i,1);continue}n.t-=dt;n.v.y-=15*dt;
    let left=dt,guard=0;while(left>1e-4&&guard++<3){const sp=n.v.length();if(sp<.05)break;const d=n.v.clone().multiplyScalar(1/sp),len=sp*left,hit=W.ray(p,d,len+.06);
      if(hit){p.addScaledVector(d,Math.max(0,hit.t-.06));const nn=hit.n||V3(0,1,0),k=n.v.dot(nn);n.v.addScaledVector(nn,-1.45*k).multiplyScalar(.62);left-=left*Math.min(1,hit.t/Math.max(len,1e-4));if(sp>2&&p.distanceTo(P.pos)<30)try{A.click(0,rnd(700,1100),clamp(sp/40,.05,.3))}catch(e){}if(Math.abs(n.v.y)<.6&&nn.y>.7)n.v.y=0}
      else{p.addScaledVector(d,len);left=0}}
    if(p.y<.05){p.y=.05;if(n.v.y<0)n.v.y*=-.35;n.v.x*=.8;n.v.z*=.8}n.m.rotation.x+=dt*n.v.length()*2;n.m.rotation.z+=dt*n.v.length();
    if(n.t<=0){W.scene.remove(n.m);NADE.list.splice(i,1);const at=p.clone().setY(Math.max(.3,p.y));
      if(n.mine){NADE.kills=0;const alive=W.humans.filter(h=>h.alive&&h.kind!=='dummy').length;NADE.on=true;try{explode(at,1.2)}finally{NADE.on=false}const k=alive-W.humans.filter(h=>h.alive&&h.kind!=='dummy').length;if(k>0){achieve('nade');achStat('kills',k)}if(k>=3)achieve('boom')}
      else{/* somebody else's: looks and sounds the same, the damage is theirs to report */try{A.boom(clamp(18/(1+at.distanceTo(P.pos)),.15,1))}catch(e){}for(let j=0;j<26;j++)particle(at,V3(rnd(-5,5),rnd(0,6),rnd(-5,5)),{color:pick([0xffb030,0xff6410,0xffe08a]),add:true,s:rnd(.4,1.3),grow:2,life:rnd(.2,.55),g:1});for(let j=0;j<14;j++)particle(at,V3(rnd(-2,2),rnd(1,4),rnd(-2,2)),{color:0x2b2826,s:rnd(.6,1.4),grow:1.8,life:rnd(1.2,2.6),g:-.6,op:.7})}}}}
{const _ex=explode;explode=function(p,k){if(NADE.on)return _ex(p,k);const a=W.humans.filter(h=>h.alive&&h.kind!=='dummy').length;_ex(p,k);if(a-W.humans.filter(h=>h.alive&&h.kind!=='dummy').length>=3)achieve('boom')};
 const _rr=resetRun;resetRun=function(){_rr();P.nades=4;NADE.list.length=0;BURST.n=0;LEAN.t=0;INSP.on=false;if(DUEL.on&&!DUEL.starting)duelEnd(true);const p=$('achPanel');if(p)p.hidden=true}}

/* =====================================================================================
   5. Weapon inspect: turn it over, look down the side; the revolver swings its cylinder out and spins it
   ===================================================================================== */
const INSP={on:false,t:0,dur:3.4,spin:0};
function inspectStart(){if(!P.cur||P.car||VM.reload>0||VM.ads>.3||INSP.on)return;INSP.on=true;INSP.t=0;INSP.id=P.cur;INSP.dur=P.cur==='sw500'?4.4:3.4;INSP.spin=0;INSP.clicks=0;achieve('inspect');try{A.click(0,1400,.2);A.click(.5,900,.18)}catch(e){}}
function inspectEnd(){if(!INSP.on)return;INSP.on=false;const c=inspectCyl();if(c){c.position.set(0,.042,-.045);c.rotation.set(0,0,0)}}
function inspectCyl(){try{const u=vModel&&vModel.userData.gun&&vModel.userData.gun.userData;return u&&u.cyl&&u.cyl.parent?u.cyl:null}catch(e){return null}}
function inspectTick(dt){if(!INSP.on)return;if(P.cur!==INSP.id||VM.reload>0||VM.ads>.3||P.car||G.dead||G.mouse.l){inspectEnd();return}INSP.t+=dt;const t=INSP.t,T_=INSP.dur;if(t>=T_){inspectEnd();return}
  const sm=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)},inK=sm(0,.45,t),outK=1-sm(T_-.45,T_,t),k=inK*outK,ph=sm(.5,T_*.5,t)-sm(T_*.55,T_-.5,t)*0;
  /* raise, roll one way to show the left side, then the other */
  const roll=Math.sin(clamp((t-.3)/(T_-.6),0,1)*Math.PI*2)*.95,pist=GUNS[P.cur].pistol;
  vHolder.position.x+=-.07*k;vHolder.position.y+=(pist?.07:.05)*k;vHolder.position.z+=(pist?.04:.1)*k;vHolder.rotation.x+=.32*k;vHolder.rotation.y+=(.55+roll*.35)*k;vHolder.rotation.z+=(roll*.9-.15)*k;
  const c=inspectCyl();if(c){const o=sm(.7,1.15,t)*(1-sm(T_-1.15,T_-.7,t));c.position.set(-.036*o,.042-.016*o,-.045);
    if(o>.9){const sp=24*Math.max(0,1-(t-1.15)/(T_-2.5));INSP.spin+=sp*dt;const cl=Math.floor(INSP.spin/1.2566);if(cl>INSP.clicks){INSP.clicks=cl;try{A.click(0,rnd(2600,3000),.12)}catch(e){}}if(INSP.spin>12)achieve('spin')}
    c.rotation.z=INSP.spin;if(o<.05&&t>T_-.8)c.rotation.z=0}}

/* =====================================================================================
   6. Lean toggle
   ===================================================================================== */
const LEAN={t:0};SDEF.leanToggle=false;if(S.leanToggle===undefined)S.leanToggle=false;
{const c=SPEC.find(s=>s[0]==='Controls');if(c)c[1].splice(5,0,['leanToggle','check','Lean stays on until pressed again (off = hold)'])}
leanTick=function(dt){let t=0;if(aiming()&&!G.dead&&!G.panel){t=S.leanToggle?LEAN.t:(G.raw[S.k_leanR]?1:0)-(G.raw[S.k_leanL]?1:0);if(t){const x=P.pos.x+Math.cos(P.yaw)*t*.6,z=P.pos.z-Math.sin(P.yaw)*t*.6;if(W.blocked(x,z,P.pos.y+1,.6,.12))t=0}}else LEAN.t=0;P.lean=lerp(P.lean,t,1-Math.exp(-11*dt));if(Math.abs(P.lean)<.003)P.lean=0};

/* =====================================================================================
   7. Sandbox gun table
   ===================================================================================== */
function gunTable(x,z,ids){const n=ids.length,sp=.62,L=n*sp+.5,top=.92,wood=M.darkwood,g=new T.Group(),add=(w,h,d,mat,px,py,pz)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);m.castShadow=m.receiveShadow=true;g.add(m);return m};
  const y0=W.ground(x,z,1.5,.1);add(L,.07,1.5,wood,0,top-.035,0);add(L-.1,.012,1.42,M.fabric||M.carpet,0,top+.006,0);for(let k=0;k<=Math.ceil(L/2.4);k++){const px=-L/2+.12+k*(L-.24)/Math.ceil(L/2.4);for(const s of [-1,1])add(.08,top-.07,.08,wood,px,(top-.07)/2,s*.62)}add(L-.2,.06,.06,wood,0,.3,.62);add(L-.2,.06,.06,wood,0,.3,-.62);
  g.position.set(x,y0,z);W.scene.add(g);W.collide(x,y0+top/2,z,L,top,1.5);
  ids.forEach((id,i)=>{try{const m=buildGun(id,defaultCfg(id)),h=new T.Group();m.rotation.z=Math.PI/2;h.add(m);h.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(h),c=bb.getCenter(V3());m.position.set(-c.x,-bb.min.y,-c.z);
      const px=x-L/2+.25+sp/2+i*sp;h.position.set(px,y0+top+.014,z);W.scene.add(h);const len=bb.max.z-bb.min.z;W.pickups.push({type:'gun',id,mesh:h,table:true,by:y0+top+.014,len,c:V3(px,y0+top+.05,z)})}catch(e){console.warn('table',id,e)}})}
function tableHover(){const tb=W.pickups.filter(p=>p.table);if(!tb.length||P.car)return null;camera.updateMatrixWorld();const o=camera.getWorldPosition(V3()),d=camera.getWorldDirection(V3());let best=null,bd=.2;if(d.y<-.05){const t=(tb[0].c.y-o.y)/d.y,hx=o.x+d.x*t,hz=o.z+d.z*t;if(t>.2&&t<3.6)for(const p of tb)if(Math.abs(hx-p.c.x)<.31&&Math.abs(hz-p.c.z)<p.len/2+.14)return p}
  for(const p of tb)for(let k=-2;k<=2;k++){const q=V3(p.c.x,p.c.y,p.c.z+k*p.len/5),v=q.sub(o),t=v.dot(d);if(t<.3||t>3.4)continue;const off=Math.sqrt(Math.max(0,v.lengthSq()-t*t));if(off<bd){bd=off;best=p}}return best}
{const _nr=nearest;nearest=function(){if(!W.pickups.some(p=>p.table))return _nr();const h=tableHover();if(h)return h;const r=_nr();return r&&r.table?null:r};
 const _in=interact;interact=function(){const p=nearest();if(p&&p.table){giveGun(p.id);toast('Picked up '+GUNS[p.id].name);return}_in()}}

/* =====================================================================================
   8. Hostage rescue keeps the attachments you last ran with
   ===================================================================================== */
{const _sr=startRescue;startRescue=function(name){_sr(name);const saved=store.get('rescueCfg',{});for(const id in P.inv){const sv=saved[id],D=GUNS[id];if(!sv||!D)continue;const c=defaultCfg(id);for(const k in sv){if(k==='finish'||k==='mode'&&D.modes&&D.modes.includes(sv[k])||D.slots[k]&&D.slots[k].includes(sv[k]))c[k]=sv[k]}P.inv[id].cfg=c;const s=gunStats(id,c);P.inv[id].ammo=s.mag;P.inv[id].reserve=s.reserve}MORE.rc=JSON.stringify(saved);if(P.cur)equip(P.cur)}}
function rescueSave(){if(G.mode!=='rescue')return;const o={};for(const id in P.inv)o[id]=P.inv[id].cfg;const j=JSON.stringify(o);if(j!==MORE.rc){MORE.rc=j;store.set('rescueCfg',Object.assign(store.get('rescueCfg',{}),o))}}

/* =====================================================================================
   9. Voices. Nobody's real voice is copied: every character gets their own combination of the browser's
      speech voices, pitch and pace, and keeps it for good (named people by name, the rest by who they are).
   ===================================================================================== */
{const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0},FEM=/^(nina|maria|elena|rosa|ana|sofia|lucia|carmen|isabel|grace|claire|dr\.? ?reyes|mrs|ms|miss|woman|waitress|nurse)/i;let n=0;
 const cast=h=>{if(h.vcSet)return;h.vcSet=true;const k=h.name?hash(h.name):Math.imul(++n,2654435761)>>>0,fem=h.fem||(h.name?FEM.test(h.name):false)||(!h.name&&!h.armed&&h.kind==='ped'&&(k&1)===1);h.vcG=fem?'f':'m';h.vcI=k%977;const a=((k>>>8)%1000)/1000,b=((k>>>18)%1000)/1000;h.vcP=fem?1+a*.4:.55+a*.55;h.vcR=.95+b*.3};
 const fade=d=>d<=5?1:d>=26?0:Math.pow(1-(d-5)/21,1.6);let bT=0;
 bark=function(h,text){if(!h||!h.root||!S.voice||!window.speechSynthesis||!S.voiceVol||G.talking)return;const now=performance.now(),d=h.root.position.distanceTo(P.pos),k=fade(d*1.15);if(k<.05||now-bT<1800)return;bT=now;
   try{cast(h);if(speechSynthesis.speaking&&speechSynthesis.pending)return;const u=new SpeechSynthesisUtterance(text),vc=voiceFor(h.vcG,h.vcI);u.pitch=h.vcP;u.rate=h.vcR;u.volume=clamp(S.voiceVol*k,0,1);if(vc){u.voice=vc;u.lang=vc.lang}h.talkT=1.5+text.length*.06;speechSynthesis.speak(u)}catch(e){}};
 const _sp=speak;speak=function(who,text,done){if(who&&!VOICES[who]){const k=hash(String(who));VOICES[who]=[FEM.test(who)?'f':'m',FEM.test(who)?1+((k>>>8)%400)/1000:.6+((k>>>8)%500)/1000,.9+((k>>>18)%250)/1000]}return _sp(who,text,done)}}

/* =====================================================================================
   10. 1v1 online. One player hosts and gets a five-letter code, the other types it in. The two browsers
       talk directly (WebRTC through PeerJS); hits are reported by whoever fired. First to five rounds.
   ===================================================================================== */
const DUEL={on:false,starting:false,peer:null,conn:null,host:false,map:'warehouse',score:[0,0],av:null,tgt:null,sendT:0,over:false};
const DUEL_AT={siberia:[0,24],forest:null,city:null,warehouse:null,office:null,house:null};
function duelLib(){return new Promise((res,rej)=>{if(window.Peer)return res();const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.onload=()=>res();s.onerror=()=>rej(new Error('Could not load the networking library. Check your connection.'));document.head.appendChild(s)})}
function duelMsg(t){const e=$('duelMsg');if(e)e.textContent=t}
function duelPanel(){let p=$('duelPanel');if(!p){p=document.createElement('div');p.id='duelPanel';p.style.cssText='position:fixed;inset:0;z-index:25;background:rgba(8,10,14,.94);overflow:auto;padding:5vmin;font:15px system-ui,sans-serif;color:#e8e8e8';document.body.appendChild(p)}
  const maps=Object.keys(MAPS).filter(m=>m in DUEL_AT);
  p.innerHTML=`<h2 style="margin:0 0 6px">1v1 online</h2><p style="opacity:.75;max-width:640px">A duel in a walled-off corner of any map. First to five rounds. One of you hosts and reads out the code; the other joins with it. Same loadout for both.</p><h3>Arena</h3><div class="row" id="duelMaps">${maps.map(m=>`<button class="big${m===DUEL.map?' on':''}" data-m="${m}">${m}</button>`).join('')}</div><h3>Play</h3><div class="row"><button class="big" id="duelHost">Host a match</button><input id="duelCode" maxlength="5" placeholder="CODE" style="font:600 20px monospace;width:110px;text-transform:uppercase;padding:8px;background:#14171c;color:#fff;border:1px solid #444;border-radius:6px;text-align:center"><button class="big" id="duelJoin">Join</button></div><p id="duelMsg" style="min-height:1.4em;color:#ffd27a;font-size:17px"></p><button class="big" id="duelClose">Back</button>`;
  p.hidden=false;for(const b of p.querySelectorAll('#duelMaps button'))b.onclick=()=>{DUEL.map=b.dataset.m;for(const o of p.querySelectorAll('#duelMaps button'))o.classList.toggle('on',o===b)};
  $('duelClose').onclick=()=>{p.hidden=true;if(!DUEL.on)duelEnd(true)};$('duelHost').onclick=()=>{A.init();duelHost(DUEL.map)};$('duelJoin').onclick=()=>{A.init();duelJoin($('duelCode').value)}}
function duelHost(map){duelEnd(true);duelMsg('Opening a room…');return duelLib().then(()=>new Promise((res,rej)=>{const code=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join(''),peer=new Peer('psolano-'+code);DUEL.peer=peer;DUEL.host=true;DUEL.map=map;
    peer.on('open',()=>{DUEL.code=code;duelMsg('Room code: '+code+'  ·  waiting for your opponent…');res(code)});peer.on('error',e=>{duelMsg('Network error: '+(e.type||e));rej(e)});
    peer.on('connection',c=>{if(DUEL.conn){c.close();return}duelWire(c);c.on('open',()=>{c.send({t:'start',map:DUEL.map});duelStart(DUEL.map)})})})).catch(e=>{duelMsg(String(e.message||e))})}
function duelJoin(code){code=String(code||'').toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==5){duelMsg('Type the five-letter code your opponent sees.');return Promise.resolve()}duelEnd(true);duelMsg('Connecting…');
  return duelLib().then(()=>new Promise((res,rej)=>{const peer=new Peer();DUEL.peer=peer;DUEL.host=false;peer.on('error',e=>{duelMsg(e.type==='peer-unavailable'?'No room with that code.':'Network error: '+(e.type||e));rej(e)});
    peer.on('open',()=>{const c=peer.connect('psolano-'+code,{reliable:true});duelWire(c);c.on('open',()=>{duelMsg('Connected. Waiting for the host…');res()})})})).catch(()=>{})}
function duelWire(c){DUEL.conn=c;c.on('data',duelData);c.on('close',()=>{if(DUEL.on&&!DUEL.over){toast('Your opponent left the match');duelEnd();showMenu()}})}
function duelSend(o){try{if(DUEL.conn&&DUEL.conn.open)DUEL.conn.send(o)}catch(e){}}
function duelEnd(quiet){const was=DUEL.on;DUEL.on=false;DUEL.over=false;try{if(DUEL.conn)DUEL.conn.close()}catch(e){}try{if(DUEL.peer)DUEL.peer.destroy()}catch(e){}DUEL.conn=DUEL.peer=null;DUEL.av=null;if(!quiet&&was)duelMsg('Match ended.')}
function duelSpot(i){const c=DUEL.c,x=c.x+(i?9:-9);let s=[x,c.z];try{s=freeSpot(x,c.z,c.y,.5)}catch(e){}return{x:s[0],z:s[1],yaw:i?Math.PI/2:-Math.PI/2}}
function duelStart(map){DUEL.starting=true;resetRun();G.mode='duel';G.mapName=map;P.inv={};P.order=[];enterGame();loadWorld(map,false);DUEL.starting=false;DUEL.on=true;DUEL.over=false;DUEL.score=[0,0];const p=$('duelPanel');if(p)p.hidden=true;
  for(const h of W.humans.slice())removeHuman(h);if(W.gul)W.gul=null;
  const at=DUEL_AT[map],c=DUEL.c=at?V3(at[0],0,at[1]):W.spawnAt.clone(),H=12,wall=new T.MeshStandardMaterial({color:0x30363d,roughness:.8,transparent:true,opacity:.55}),stripe=glow(0xffb020);
  for(const[dx,dz,w,d]of [[0,-H,2*H+.6,.3],[0,H,2*H+.6,.3],[-H,0,.3,2*H],[H,0,.3,2*H]]){const m=new T.Mesh(new T.BoxGeometry(w,5,d),wall);m.position.set(c.x+dx,c.y+2.5,c.z+dz);W.scene.add(m);const s=new T.Mesh(new T.BoxGeometry(w+.02,.12,d+.02),stripe);s.position.set(c.x+dx,c.y+1.2,c.z+dz);W.scene.add(s);W.collide(c.x+dx,c.y+2.5,c.z+dz,w,5,d,true)}
  for(const[dx,dz]of [[-4,-5],[4,5],[0,0],[-5,5],[5,-5]]){try{if(!W.blocked(c.x+dx,c.z+dz,c.y,1.7,.8)){const m=new T.Mesh(new T.BoxGeometry(1.6,1.3,1.6),M.crate||M.wood);m.position.set(c.x+dx,c.y+.65,c.z+dz);m.castShadow=true;W.scene.add(m);W.collide(c.x+dx,c.y+.65,c.z+dz,1.6,1.3,1.6)}}catch(e){}}
  const me=duelSpot(DUEL.host?0:1),ot=duelSpot(DUEL.host?1:0);W.spawnAt.set(me.x,c.y,me.z);DUEL.me=me;place(me.x,me.z,me.yaw,c.y);
  const av=DUEL.av=addHuman({kind:'npc',name:'Opponent',shirt:'#8a2a2a',pants:'#22252a',cap:'#111',sleeves:true},ot.x,ot.z,ot.yaw+Math.PI,c.y);av.duel=true;av.mute=true;DUEL.tgt={x:ot.x,y:c.y,z:ot.z,yaw:ot.yaw,c:0};
  av.update=function(dt){const t=DUEL.tgt,p=this.root.position,k=1-Math.exp(-14*dt);const moved=Math.hypot(t.x-p.x,t.z-p.z);p.x+=(t.x-p.x)*k;p.y+=(t.y-p.y)*k;p.z+=(t.z-p.z)*k;let dy=t.yaw+Math.PI-this.root.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.root.rotation.y+=dy*k;this.root.scale.y=lerp(this.root.scale.y,t.c>.5?.72:1,k);
    const pa=this.parts;if(pa&&pa.legL&&pa.legR){this.walk=(this.walk||0)+moved*9;const s=Math.sin(this.walk)*Math.min(.7,moved*14);pa.legL.rotation.x=s;pa.legR.rotation.x=-s}if(pa&&pa.armR&&!pa.armR.userData.gone){pa.armR.rotation.set(-1.35,0,-.2);pa.armL.rotation.set(-1.2,0,.5);if(pa.foreR)pa.foreR.rotation.x=-.2;if(pa.foreL)pa.foreL.rotation.x=-.7}};
  av.hit=function(part,dmg,point,dir){if(!DUEL.on||DUEL.over||this.down)return;try{blood(point,dir,8)}catch(e){}const m=part==='head'?3.4:/arm|fore|hand/.test(part)?.6:/leg|shin|foot/.test(part)?.7:1;duelSend({t:'h',d:Math.round(dmg*m)})};
  duelKit();duelHud();banner('1v1 · first to five',2.4);toast('Y fire mode · U or middle mouse throws a grenade · I inspects')}
function duelKit(){P.inv={};P.order=[];for(const id of ['glock','deagle','mp5','ak','pump','awp','m4'])if(GUNS[id])giveGun(id);P.hp=100;P.armor=100;P.nades=2;modeHud()}
function duelHud(){objective('1v1 · '+DUEL.map,`You ${DUEL.score[0]} : ${DUEL.score[1]} Opponent`)}
function duelRound(won){if(DUEL.over)return;DUEL.score[won?0:1]++;duelHud();const fin=DUEL.score[won?0:1]>=5;
  if(fin){DUEL.over=true;banner(won?'Victory':'Defeat',4);if(won)achieve('duel');const run=G.run;setTimeout(()=>{if(run===G.run){duelEnd(true);showMenu()}},4500);return}
  banner(won?'Round won':'Round lost',2);const run=G.run,av=DUEL.av;if(won&&av){av.down=true;av.root.visible=false}setTimeout(()=>{if(run!==G.run||!DUEL.on)return;if(av){av.down=false;av.root.visible=true}if(!won){const m=DUEL.me;place(m.x,m.z,m.yaw,DUEL.c.y)}duelKit()},2900)}
function duelDied(){duelSend({t:'d'});duelRound(false)}
function duelData(m){if(!m||typeof m!=='object')return;if(m.t==='start'){if(!DUEL.on&&!DUEL.host&&typeof m.map==='string'&&MAPS[m.map]&&m.map in DUEL_AT){DUEL.map=m.map;duelStart(m.map)}return}if(!DUEL.on)return;const av=DUEL.av,num=v=>typeof v==='number'&&isFinite(v);
  if(m.t==='p'){if(num(m.x)&&num(m.y)&&num(m.z)&&num(m.yaw)){DUEL.tgt={x:m.x,y:m.y,z:m.z,yaw:m.yaw,c:+m.c||0}}}
  else if(m.t==='h'){if(num(m.d)&&!G.dead&&!DUEL.over)hurtPlayer(clamp(m.d,0,500))}
  else if(m.t==='d')duelRound(true);
  else if(m.t==='s'&&av&&typeof m.g==='string'&&GUNS[m.g]){const c=av.chest(),d=c.distanceTo(P.pos),yaw=DUEL.tgt.yaw,pt=num(m.p)?clamp(m.p,-1.5,1.5):0,dir=V3(-Math.sin(yaw)*Math.cos(pt),Math.sin(pt),-Math.cos(yaw)*Math.cos(pt));try{A.shot(m.g,!!m.q,clamp(9/(4+d),.08,1),panOf(c))}catch(e){}
    const a=c.clone().addScaledVector(dir,.6),hit=W.ray(a,dir,60);tracer(a,a.clone().addScaledVector(dir,hit?hit.t:60));particle(a,dir.clone().multiplyScalar(2),{map:FX.flash,add:true,s:.45,life:.05,g:0})}
  else if(m.t==='n'&&Array.isArray(m.p)&&Array.isArray(m.v)&&m.p.concat(m.v).every(num)&&NADE.list.length<12)spawnNade(V3(m.p[0],m.p[1],m.p[2]),V3(m.v[0],m.v[1],m.v[2]).clampLength(0,30),false)}
function duelTick(dt){if(!DUEL.on)return;DUEL.sendT-=dt;if(DUEL.sendT<=0){DUEL.sendT=.05;duelSend({t:'p',x:+P.pos.x.toFixed(2),y:+P.pos.y.toFixed(2),z:+P.pos.z.toFixed(2),yaw:+P.yaw.toFixed(3),c:P.crouch>.5?1:0})}}
{const b=document.createElement('button');b.className='big';b.id='bDuel';b.textContent='1v1 online';b.onclick=duelPanel;$('bSettings').parentNode.appendChild(b)}

/* =====================================================================================
   Frame hooks
   ===================================================================================== */
{const _up=update;update=function(dt){_up(dt);nadeTick(dt);inspectTick(dt);duelTick(dt);
   if(BURST.n>0){if(P.cur!==BURST.id||!P.inv[P.cur]||P.inv[P.cur].ammo<=0||VM.reload>0)BURST.n=0;else if(VM.cool<=0){BURST.go=true;try{fire()}finally{BURST.go=false}BURST.n--;if(BURST.n<=0)VM.cool=Math.max(VM.cool,.2)}}
   const hv=W.pickups.length&&W.pickups[W.pickups.length-1].table||W.pickups.some(p=>p.table)?tableHover():null;for(const p of W.pickups)if(p.table){const ty=p.by+(p===hv?.07:0);p.mesh.position.y+=(ty-p.mesh.position.y)*Math.min(1,dt*12)}
   MORE.t-=dt;if(MORE.t<=0){MORE.t=.5;modeHud();rescueSave();if(Object.keys(P.inv).length>=10)achieve('arsenal');if(typeof BB!=='undefined'&&BB.score>0)achieve('hoops');if(W.fish&&P.pos.y<-.2&&W.fish.some(f=>f.dart>0))achieve('fish')}}}
