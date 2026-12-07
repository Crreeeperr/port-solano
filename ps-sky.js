'use strict';
/* Port Solano — presentation add-on: bloom, day and night, weather, extra graphics options,
   keybind clash warnings, a controls legend that follows your binds, silent pause screens, map waypoints with a route. */

/* =====================================================================================
   1. Settings
   ===================================================================================== */
{const D={bloom:'medium',bloomAmt:.8,glare:true,fogK:1,time:'cycle',dayLen:16,weather:'cycle',wet:true},pct=v=>Math.round(v*100)+'%';for(const k in D){SDEF[k]=D[k];if(S[k]===undefined)S[k]=D[k]}
 SPEC[0][1].push(['bloom','select','Bloom (sun and light glow)',[['off','Off'],['low','Low'],['medium','Medium'],['high','High']]],['bloomAmt','range','Bloom strength',0,2,.1,pct],['glare','check','Sun glare'],['fogK','range','Haze and fog',0,2,.1,pct],['wet','check','Wet roads in the rain'],
   ['time','select','Time of day',[['cycle','Day and night cycle'],['dawn','Dawn'],['noon','Noon'],['dusk','Sunset'],['night','Night']]],['dayLen','range','Length of a full day',4,40,1,v=>v+' min'],['weather','select','Weather',[['cycle','Changing'],['clear','Clear'],['cloudy','Overcast'],['rain','Rain'],['fog','Fog']]]);
 for(const p in PRESETS)PRESETS[p].bloom=({low:'off',medium:'low',high:'medium',ultra:'high'})[p]}

/* =====================================================================================
   2. Bloom: the scene is drawn in HDR, the bright part is blurred and added back before tone mapping
   ===================================================================================== */
const BL={ok:false,busy:false};
function bloomInit(){if(!renderer.capabilities.isWebGL2)return;const rt=(s,d)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:d,samples:s});
  BL.rt=rt(4,true);BL.h=[rt(0,false),rt(0,false)];BL.q=[rt(0,false),rt(0,false)];BL.e=[rt(0,false),rt(0,false)];BL.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);BL.scene=new T.Scene();BL.quad=new T.Mesh(new T.PlaneGeometry(2,2));BL.quad.frustumCulled=false;BL.scene.add(BL.quad);
  const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,u)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
  BL.bright=mk('uniform sampler2D t;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=min(c,vec3(24.));gl_FragColor=vec4(c*smoothstep(.82,1.7,l),1.);}',{t:{value:null}});
  BL.blur=mk('uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2()}});
  BL.comp=new T.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:{s:{value:null},a:{value:null},b:{value:null},c:{value:null},amt:{value:1}},
    fragmentShader:'uniform sampler2D s,a,b,c;uniform float amt;varying vec2 vUv;void main(){vec3 col=texture2D(s,vUv).rgb+(texture2D(a,vUv).rgb*.45+texture2D(b,vUv).rgb*.7+texture2D(c,vUv).rgb*.9)*amt;gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
  BL.size=new T.Vector2();const _r=renderer.render.bind(renderer);BL.raw=_r;BL.ok=true;
  renderer.render=function(scene,cam){if(!BL.ok||BL.busy||S.bloom==='off'||!W||scene!==W.scene||renderer.getRenderTarget()!==null)return _r(scene,cam);BL.busy=true;
    try{renderer.getDrawingBufferSize(BL.size);const w=BL.size.x,h=BL.size.y,ms=S.bloom==='low'?0:4;if(BL.rt.width!==w||BL.rt.height!==h||BL.rt.samples!==ms){BL.rt.samples=ms;BL.rt.setSize(w,h);BL.rt.dispose();BL.rt.setSize(w,h);for(const[k,dv]of [['h',2],['q',4],['e',8]])for(const t of BL[k])t.setSize(Math.max(2,w/dv|0),Math.max(2,h/dv|0))}
      const tm=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(BL.rt);renderer.clear();_r(scene,cam);renderer.toneMapping=tm;
      const pass=(mat,to)=>{BL.quad.material=mat;renderer.setRenderTarget(to);_r(BL.scene,BL.cam)},blur=(pair,src,k)=>{const t=pair[0];BL.blur.uniforms.t.value=src;BL.blur.uniforms.d.value.set(k/t.width,0);pass(BL.blur,pair[1]);BL.blur.uniforms.t.value=pair[1].texture;BL.blur.uniforms.d.value.set(0,k/t.height);pass(BL.blur,pair[0])};
      BL.bright.uniforms.t.value=BL.rt.texture;pass(BL.bright,BL.h[0]);blur(BL.h,BL.h[0].texture,1);blur(BL.q,BL.h[0].texture,1.4);blur(BL.e,BL.q[0].texture,1.6);if(S.bloom==='high')blur(BL.e,BL.e[0].texture,2.2);
      const u=BL.comp.uniforms;u.s.value=BL.rt.texture;u.a.value=BL.h[0].texture;u.b.value=BL.q[0].texture;u.c.value=BL.e[0].texture;u.amt.value=S.bloomAmt*(S.bloom==='low'?.7:1);pass(BL.comp,null)}
    catch(e){console.error('Bloom disabled:',e);BL.ok=false;renderer.setRenderTarget(null);_r(scene,cam)}BL.busy=false}}

/* =====================================================================================
   3. Sky, sun and moon, clouds, rain, fog
   ===================================================================================== */
const SKY={t:.36,wx:'clear',wxT:140,cloud:0,rain:0,fog:0,tc:{},lvl:-1};
const lin=h=>new T.Color(h).convertSRGBToLinear();
function skyMat(){return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color()},hor:{value:new T.Color()},sd:{value:V3(0,1,0)},md:{value:V3(0,-1,0)},sc:{value:new T.Color()},night:{value:0},cloud:{value:0},tm:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform vec3 top,hor,sd,md,sc;uniform float night,cloud,tm;
  float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(hor,top,pow(y,.55));
   if(night>.01){vec3 g=floor(d*190.);float s=fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453);c+=vec3(step(.9972,s))*night*(.65+.35*sin(tm*2.+s*90.))*smoothstep(0.,.15,d.y)*(1.-cloud)*1.5;
     float m=max(dot(d,md),0.);c+=vec3(.8,.87,1.)*(smoothstep(.9990,.9995,m)*2.2+pow(m,90.)*.2)*night*(1.-cloud*.8);}
   vec2 q=d.xz/(d.y+.18)*1.6+vec2(tm*.006,tm*.003);float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(q);q*=2.13;a*=.52;}
   float cl=smoothstep(mix(.5,.16,cloud),mix(.82,.58,cloud),f)*smoothstep(0.,.2,d.y);
   vec3 cc=mix(vec3(1.25,1.2,1.15),vec3(.5,.52,.56),cloud)*(.05+.95*(1.-night))*mix(vec3(1.),sc,.3*(1.-cloud));c=mix(c,cc,cl*mix(.75,.96,cloud));
   float s=max(dot(d,sd),0.);c+=sc*(pow(s,900.)*16.+pow(s,14.)*.4)*(1.-cloud*.92)*(1.-cl*.85)*smoothstep(-.08,.02,sd.y);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
  }`})}
function envLevel(key,top,hor,k){const id=key+'|'+k;if(envCache[id])return envCache[id];const s=new T.Scene(),t=lin(top).multiplyScalar(k),h=lin(hor).multiplyScalar(k);s.background=h;const dome=new T.Mesh(new T.SphereGeometry(400,16,8,0,6.3,0,1.1),new T.MeshBasicMaterial({color:t,side:T.BackSide,toneMapped:false}));s.add(dome);
  const g=new T.Mesh(new T.CircleGeometry(600,16),new T.MeshBasicMaterial({color:new T.Color(0x4a443a).convertSRGBToLinear().multiplyScalar(k),toneMapped:false}));g.rotation.x=-Math.PI/2;g.position.y=-8;s.add(g);const sun=new T.Mesh(new T.SphereGeometry(40,8,8),new T.MeshBasicMaterial({color:new T.Color(6*k,5.6*k,5*k),toneMapped:false}));sun.position.set(150,220,110);s.add(sun);
  const pm=new T.PMREMGenerator(renderer),tm=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;const tex=pm.fromScene(s,.02,.1,1000).texture;renderer.toneMapping=tm;pm.dispose();return envCache[id]=tex}
const ENVK=[1,.62,.36,.18,.07];
function skyInit(){SKY.w=W;SKY.on=!!W.sky;SKY.lvl=-1;if(!SKY.on)return;const L=W.light,u0=W.sky.material.uniforms;SKY.b={top:'#'+u0.top.value.getHexString(),hor:'#'+u0.hor.value.getHexString(),sunCol:new T.Color(L.sunCol),sunI:L.sunI,hemi:L.hemi,hemiTop:new T.Color(L.hemiTop),hemiBot:new T.Color(L.hemiBot),fog:W.scene.fog.color.clone(),az:Math.atan2(W.sunDir.z,W.sunDir.x)};
  W.fog0=W.fog0||W.scene.fog.density;W.sky.material=skyMat();SKY.hemi=W.scene.children.find(o=>o.isHemisphereLight);SKY.envs=ENVK.map(k=>envLevel(W.name,SKY.b.top,SKY.b.hor,k));
  /* street lamps that actually light the road after dark: a small pool that follows the camera */SKY.lamps=[0,1,2,3].map(()=>{const l=new T.PointLight(0xffd9a0,0,24,1.6);W.scene.add(l);return l});SKY.lampT=0;
  /* rain */{const n=1500,pos=new Float32Array(n*6),tip=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random()*40,y=Math.random()*26,z=Math.random()*40;pos.set([x,y,z,x,y,z],i*6);tip[i*2+1]=1}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('tip',new T.BufferAttribute(tip,1));
    SKY.rainM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},cam:{value:V3()},a:{value:0}},vertexShader:'attribute float tip;uniform float t;uniform vec3 cam;varying float f;void main(){vec3 q=position;q.y-=t*24.;q.x-=t*3.;q=mod(q-cam,vec3(40.,26.,40.))-vec3(20.,10.,20.)+cam;q.y+=tip*.75;q.x+=tip*.09;f=tip;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',fragmentShader:'uniform float a;varying float f;void main(){gl_FragColor=vec4(.78,.84,.92,a*(.25+.75*f));}'});
    SKY.rainO=new T.LineSegments(g,SKY.rainM);SKY.rainO.frustumCulled=false;SKY.rainO.visible=false;W.scene.add(SKY.rainO)}
  /* sun glare */{const c=canvas(128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,250,235,1)');g.addColorStop(.12,'rgba(255,236,190,.55)');g.addColorStop(.4,'rgba(255,214,150,.14)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
    SKY.glare=new T.Sprite(new T.SpriteMaterial({map:texOf(c),transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,opacity:0}));SKY.glare.renderOrder=9;W.scene.add(SKY.glare);SKY.gv=0}
  SKY.lw=M.lampWarm.color.clone&&(SKY.lw0||(SKY.lw0=M.lampWarm.color.clone()));SKY.as0=SKY.as0===undefined?M.asphalt.roughness:SKY.as0;skyApply(0,true)}
function skyApply(dt,force){if(!SKY.on||SKY.w!==W)return;const b=SKY.b,sm=(a,c,x)=>{const t=clamp((x-a)/(c-a),0,1);return t*t*(3-2*t)};
  /* clock */if(S.time==='cycle')SKY.t=(SKY.t+dt/(S.dayLen*60))%1;else SKY.t=({dawn:.262,noon:.5,dusk:.742,night:.02})[S.time];
  /* weather */if(S.weather==='cycle'){SKY.wxT-=dt;if(SKY.wxT<=0){const r=Math.random();SKY.wx=r<.5?'clear':r<.72?'cloudy':r<.9?'rain':'fog';SKY.wxT=rnd(90,220)}}else SKY.wx=S.weather;
  const tg=({clear:[.0,0,0],cloudy:[.85,0,.15],rain:[1,1,.3],fog:[.6,0,1]})[SKY.wx],k=force?1:Math.min(1,dt*.09);SKY.cloud=lerp(SKY.cloud,tg[0],k);SKY.rain=lerp(SKY.rain,tg[1],k);SKY.fog=lerp(SKY.fog,tg[2],k);
  const a=(SKY.t-.25)*6.2832,sy=Math.sin(a),cx=Math.cos(a),day=sm(-.1,.22,sy),warm=(1-sm(.02,.42,sy))*sm(-.16,.02,sy),night=1-sm(-.14,.08,sy),cl=SKY.cloud;
  const sun=V3(Math.cos(b.az)*cx*.9+Math.sin(b.az)*.28,sy,Math.sin(b.az)*cx*.9-Math.cos(b.az)*.28).normalize(),moon=V3(-sun.x*.8+.2,Math.max(.25,-sy*.9),-sun.z*.8+.1).normalize(),u=W.sky.material.uniforms;
  u.sd.value.copy(sun);u.md.value.copy(moon);u.night.value=night;u.cloud.value=cl;u.tm.value+=dt;
  const c=SKY.tc,top=(c.a||(c.a=new T.Color())).copy(lin(b.top)).lerp(lin('#7b848c'),cl*.8).lerp(lin('#03050c'),1-day*.985),hor=(c.b||(c.b=new T.Color())).copy(lin(b.hor)).lerp(lin('#8d949a'),cl*.8).lerp(lin('#ff8f4a'),warm*.62*(1-cl*.7)).lerp(lin('#070b16'),1-day*.97);
  top.multiplyScalar(1.7);hor.multiplyScalar(1.3);u.top.value.copy(top);u.hor.value.copy(hor);const sc=(c.c||(c.c=new T.Color())).copy(b.sunCol).lerp(new T.Color(0xff7a3a),warm*.85);u.sc.value.copy(sc);
  /* light: the sun by day, a weak blue moon by night */const useMoon=sy<-.03,dir=useMoon?moon:V3(sun.x,Math.max(sun.y,.07),sun.z).normalize();W.sunDir.copy(dir);
  if(useMoon){W.sun.color.set(0x8fa6d6);W.sun.intensity=.22*(1-cl*.7)}else{W.sun.color.copy(sc);W.sun.intensity=b.sunI*sm(-.03,.3,sy)*(1-cl*.78)}
  if(SKY.hemi){SKY.hemi.intensity=b.hemi*(.1+.9*day)*(1-cl*.22);SKY.hemi.color.copy(b.hemiTop).lerp(new T.Color(0x5a6d9a),1-day);SKY.hemi.groundColor.copy(b.hemiBot).multiplyScalar(.35+.65*day)}
  const f=W.scene.fog;f.color.copy(hor).multiplyScalar(.96);f.density=(W.fog0||f.density)/Math.max(.4,S.dist)*S.fogK*(1+SKY.fog*5.5+SKY.rain*1.3+night*.25);
  const lit=.08+.92*day*(1-cl*.45);W.dayLit=lit;let lv=0;while(lv<ENVK.length-1&&lit<(ENVK[lv]+ENVK[lv+1])/2)lv++;if(lv!==SKY.lvl){SKY.lvl=lv;W.scene.environment=W.env=SKY.envs[lv];if(vScene)vScene.environment=W.env}
  if(vSun){vSun.color.copy(W.sun.color);vSun.intensity=Math.max(.18,W.sun.intensity*.6);vHemi.intensity=Math.max(.2,(SKY.hemi?SKY.hemi.intensity:.7)*1.25)}
  /* lamps */const dark=sm(.55,.25,lit);if(SKY.lw0)M.lampWarm.color.copy(SKY.lw0).multiplyScalar(.35+dark*3.4);SKY.dark=dark;
  if(S.wet)M.asphalt.roughness=lerp(SKY.as0,.28,SKY.rain);else M.asphalt.roughness=SKY.as0;
  SKY.lampT-=dt;if(SKY.lampT<=0){SKY.lampT=.3;const cp=camera.position,near=dark>.02&&W.sl?W.sl.filter(o=>!o.fall).map(o=>[(o.x-cp.x)**2+(o.z-cp.z)**2,o]).filter(e=>e[0]<4200).sort((p,q)=>p[0]-q[0]):[];SKY.lamps.forEach((l,i)=>{const e=near[i];if(!e){l.intensity=0;l.userData.on=false;return}const o=e[1];l.position.set(o.x+Math.sin(o.ry)*1.2,5.5,o.z+Math.cos(o.ry)*1.2);l.userData.on=true})}
  for(const l of SKY.lamps)if(l.userData.on)l.intensity=dark*2.6;
  /* rain */const inside=W.rooms&&W.rooms.some(r=>P.pos.x>r.x0&&P.pos.x<r.x1&&P.pos.z>r.z0&&P.pos.z<r.z1)&&!P.car;SKY.rainO.visible=SKY.rain>.03&&!inside;SKY.rainM.uniforms.t.value+=dt;SKY.rainM.uniforms.cam.value.copy(camera.position);SKY.rainM.uniforms.a.value=SKY.rain*.5*(.35+.65*lit);
  if(SKY.rain>.05&&A.ctx&&A.ctx.state==='running'&&G.mode!=='menu'){SKY.rs=(SKY.rs||0)-dt;if(SKY.rs<=0){SKY.rs=.22;A.hiss({f:rnd(3200,5200),type:'highpass',q:.4,dur:.5,gain:SKY.rain*(inside?.012:.035)*(A.ambVol===undefined?1:A.ambVol)})}}
  /* glare */const g=SKY.glare;let vis=0;if(S.glare&&!useMoon&&sy>.02&&cl<.75){const cd=camera.getWorldDirection(V3());if(cd.dot(sun)>.2){SKY.gt=(SKY.gt||0)-dt;if(SKY.gt<=0){SKY.gt=.08;SKY.gb=!!W.ray(camera.position,sun,260)}vis=SKY.gb?0:(1-cl*1.2)*sm(.2,.75,cd.dot(sun))}}
  SKY.gv=lerp(SKY.gv,Math.max(0,vis),Math.min(1,dt*9));g.visible=SKY.gv>.01;if(g.visible){g.position.copy(camera.position).addScaledVector(sun,600);g.scale.setScalar(260+warm*160);g.material.opacity=SKY.gv*.55;g.material.color.copy(sc)}}
function clockText(){const m=Math.floor(SKY.t*1440),h=Math.floor(m/60),mm=m%60;return(h%12||12)+':'+(mm<10?'0':'')+mm+(h<12?' am':' pm')}

/* =====================================================================================
   4. Keybind clashes and a controls legend that follows your binds
   ===================================================================================== */
const SHARE=[['leanL','spawn'],['leanR','use']];
function bindClash(a){return Object.keys(BINDS).filter(o=>o!==a&&S['k_'+o]===S['k_'+a]&&!SHARE.some(p=>p.includes(a)&&p.includes(o)))}
function legend(){const e=$('menu')&&$('menu').querySelector('.keys');if(!e)return;const k=a=>keyName(S['k_'+a]),rows=[[k('fwd')+' '+k('left')+' '+k('back')+' '+k('right'),'move / drive'],['Mouse','look'],['L-click','fire / tank cannon'],['R-click','aim'],[k('leanL')+' / '+k('leanR'),'lean while aiming'],[k('melee'),'punch / gun butt'],[k('sprint'),'sprint'],[k('jump'),'jump · hold to bunny hop · swim up'],[k('crouch'),'crouch / dive'],[k('reload'),'reload'],[k('use'),'interact · set map waypoint'],[k('car'),'enter / exit vehicle'],[k('bench'),'customize gun'],[k('drop'),'drop gun'],[k('torch'),'flashlight'],[k('map'),'map'],[k('radio')+' / '+k('track'),'radio / next track'],[k('skip'),'skip dialogue'],[k('pause'),'pause'],['1 – 4','weapons'],[k('spawn'),'spawn menu (sandbox)'],[k('fly')+' '+k('noclip')+' '+k('god'),'fly / no clip / god (sandbox)']];
  e.innerHTML=rows.map(r=>`<span><b>${r[0]}</b>${r[1]}</span>`).join('')}
{const _rs=renderSettings;renderSettings=function(){_rs();const e=$('settings'),box=e.querySelector('.set');
   if(SPEC[setTab][0]==='Graphics')box.insertAdjacentHTML('beforeend','<div class="note">Bloom draws the world in high dynamic range so the sun, wet roads and lights glow. It costs some frame rate; turn it off first if the game runs slowly. Time and weather apply to the outdoor maps. Clock now: '+clockText()+'.</div>');
   if(SPEC[setTab][0]!=='Keybinds')return;const acts=Object.keys(BINDS),btns=[...box.querySelectorAll('button')];let any=false;
   acts.forEach((a,i)=>{const b=btns[i];if(!b||REBIND===a)return;const cl=bindClash(a);if(!cl.length)return;any=true;b.style.background='#7a1616';b.style.borderColor='#ff5b4f';b.style.color='#fff';b.style.minWidth='0';b.textContent=keyName(S['k_'+a])+'  ·  already bound to: '+cl.map(o=>BINDS[o][0]).join(', ')});
   box.insertAdjacentHTML('afterbegin','<div class="note" style="grid-column:1/-1;'+(any?'color:#ff8a80;border-color:#ff5b4f':'')+'">'+(any?'Some keys are bound to more than one action (shown in red). Give one of them another key.':'No clashing keys. Lean shares its keys with interact and the spawn menu on purpose: it only works while aiming.')+'</div>')};
 const _sm=showMenu;showMenu=function(){_sm();legend()};const _cs=closeSettings;closeSettings=function(){_cs();legend()}}

/* =====================================================================================
   5. Anything that freezes the game also silences it
   ===================================================================================== */
{const _t=tick;tick=function(dt){const fz=G.mode!=='menu'&&!G.paused&&!!G.panel&&G.panel!=='bench'&&G.panel!=='choice';if(fz)G.paused=true;try{_t(dt)}finally{if(fz)G.paused=false}}}

/* =====================================================================================
   6. Map waypoints and a route along the streets
   ===================================================================================== */
const GPS={hover:null};
function gpsRoute(){const g=G.gps;if(!g)return;const s={x:P.pos.x,z:P.pos.z},pts=[s];if(W.name==='city'){const B=56,lim=(W.R+.5)*B,rn=v=>clamp((Math.round(v/B+.5)-.5)*B,-lim,lim),snap=p=>{const cx=rn(p.x),cz=rn(p.z);return Math.abs(p.x-cx)<Math.abs(p.z-cz)?{x:cx,z:p.z,v:true,c:cx}:{x:p.x,z:cz,v:false,c:cz}},a=snap(s),b=snap(g);pts.push(a);
    if(a.v&&b.v){if(a.c!==b.c){const h1=rn(a.z),h2=rn(b.z),c1=Math.abs(a.z-h1)+Math.abs(b.z-h1),c2=Math.abs(a.z-h2)+Math.abs(b.z-h2),h=c1<c2?h1:h2;pts.push({x:a.c,z:h},{x:b.c,z:h})}}
    else if(!a.v&&!b.v){if(a.c!==b.c){const h1=rn(a.x),h2=rn(b.x),c1=Math.abs(a.x-h1)+Math.abs(b.x-h1),c2=Math.abs(a.x-h2)+Math.abs(b.x-h2),h=c1<c2?h1:h2;pts.push({x:h,z:a.c},{x:h,z:b.c})}}
    else if(a.v)pts.push({x:a.c,z:b.c});else pts.push({x:b.c,z:a.c});pts.push(b)}
  pts.push({x:g.x,z:g.z});g.path=pts;let d=0;for(let i=1;i<pts.length;i++)d+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);g.dist=d}
function gpsClear(msg){if(G.gps&&G.gps.m)G.gps.m.parent&&G.gps.m.parent.remove(G.gps.m);G.gps=null;if(msg)toast(msg)}
function gpsSet(p){if(G.gps&&Math.hypot(G.gps.x-p.x,G.gps.z-p.z)<(W.mapB||200)*.03){gpsClear('Waypoint removed');return}gpsClear();const m=new T.Mesh(new T.CylinderGeometry(1.3,1.3,90,16,1,true),new T.MeshBasicMaterial({color:0xb06cff,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}));m.position.set(p.x,45,p.z);W.scene.add(m);G.gps={x:p.x,z:p.z,m,w:W,t:0};gpsRoute();A.tone({f:1200,dur:.08,gain:.08,wet:false});toast('Waypoint set · '+Math.round(G.gps.dist)+' m · follow the purple line')}
function gpsLine(c,tx,tz,lw){const g=G.gps;if(!g||!g.path)return;c.save();c.strokeStyle='#b06cff';c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.beginPath();g.path.forEach((p,i)=>i?c.lineTo(tx(p.x),tz(p.z)):c.moveTo(tx(p.x),tz(p.z)));c.stroke();c.fillStyle='#b06cff';c.strokeStyle='#fff';c.lineWidth=lw*.4;c.beginPath();c.arc(tx(g.x),tz(g.z),lw*1.5,0,7);c.fill();c.stroke();c.restore()}
{const _om=openMap;openMap=function(){_om();const e=$('bigmap'),cv=e.querySelector('canvas'),B=W.mapB,k=1000/(2*B),tx=v=>(v+B)*k;gpsLine(cv.getContext('2d'),tx,tx,6);
   e.querySelector('.note').textContent='Hover a spot and press '+keyName(S.k_use)+' (or click) to set a waypoint; do it again on the pin to clear it · '+clockText()+' · '+e.querySelector('.note').textContent;
   if(!cv._gps){cv._gps=true;cv.style.cursor='crosshair';const at=ev=>{const r=cv.getBoundingClientRect(),B2=W.mapB;return{x:(ev.clientX-r.left)/r.width*2*B2-B2,z:(ev.clientY-r.top)/r.height*2*B2-B2}};cv.addEventListener('mousemove',ev=>{GPS.hover=at(ev)});cv.addEventListener('mouseleave',()=>{GPS.hover=null});cv.addEventListener('click',ev=>{gpsSet(at(ev));openMap()})}};
 addEventListener('keydown',e=>{if(G.panel==='map'&&!e.repeat&&canon(e.code)===BINDS.use[1]&&GPS.hover){gpsSet(GPS.hover);openMap()}});
 const _dm=drawMap;drawMap=function(){_dm();const g=G.gps;if(!g||!g.path)return;const c=mctx,Sz=352,sc=W.story?1.9:W.bound>100?2.2:3.4,yaw=P.car?P.car.yaw:P.yaw;c.save();c.beginPath();c.arc(Sz/2,Sz/2,Sz/2,0,7);c.clip();c.translate(Sz/2,Sz/2);c.rotate(yaw);c.scale(sc,sc);c.translate(-P.pos.x,-P.pos.z);gpsLine(c,v=>v,v=>v,7/sc);c.restore();
   c.save();c.font='700 20px Oswald,Arial Narrow,sans-serif';c.textAlign='center';c.fillStyle='rgba(8,10,13,.75)';c.fillRect(Sz/2-52,Sz-40,104,26);c.fillStyle='#d5b3ff';c.fillText(Math.round(g.dist)+' m',Sz/2,Sz-21);c.restore()};
 const _u=update;update=function(dt){_u(dt);const g=G.gps;if(!g)return;if(g.w!==W)return gpsClear();g.t-=dt;if(g.t<=0){g.t=.5;gpsRoute()}g.m.material.opacity=.22+Math.sin(performance.now()/300)*.08;if(Math.hypot(g.x-P.pos.x,g.z-P.pos.z)<9){A.tone({f:880,dur:.12,gain:.09,wet:false});A.tone({f:1320,dur:.2,gain:.09,at:.12,wet:false});gpsClear('You have arrived')}}}

/* =====================================================================================
   7. Hooks and start
   ===================================================================================== */
{const _lw=loadWorld;loadWorld=function(name,story){G.gps=null;_lw(name,story);try{skyInit()}catch(e){console.error(e);SKY.on=false}};
 const _t=tick;tick=function(dt){if(SKY.on&&!(G.paused&&G.mode!=='menu'))try{skyApply(dt)}catch(e){console.error(e);SKY.on=false}_t(dt)};
 const _in=init;init=function(){_in();try{bloomInit()}catch(e){console.error(e)}legend()}}
init();
