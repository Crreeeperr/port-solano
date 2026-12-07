'use strict';
/* Port Solano — recorded sound. Every file in sounds/ is a real recording under CC0, public domain or
   CC BY-SA (see sounds/CREDITS.txt). If a file cannot be loaded (for example when the page is opened
   straight from disk and the browser refuses to fetch), the synthesized version plays instead. */
const SND={buf:{},base:'sounds/',loops:[],state:'idle',failed:{}};
SND.files={glock:['glock1.wav','glock2.wav','glock3.wav'],m4:['m41.wav','m42.wav'],pump:['pump1.wav','pump2.wav'],awp:['awp1.wav','awp2.wav'],
  glockfar:['glockfar1.wav'],m4far:['m4far1.wav'],pumpfar:['pumpfar1.wav'],awpfar:['awpfar1.wav'],
  step_hard:['step_hard1.wav','step_hard2.wav','step_hard3.wav','step_hard4.wav'],step_grass:['step_grass1.wav','step_grass2.wav','step_grass3.wav','step_grass4.wav'],
  step_wood:['step_wood1.ogg','step_wood2.ogg','step_wood3.ogg','step_wood4.ogg'],step_wet:['step_wet1.ogg','step_wet2.ogg','step_wet3.ogg'],step_in:['step_in1.ogg','step_in2.ogg'],
  hit_stone:['hit_stone1.ogg','hit_stone2.ogg','hit_stone3.ogg'],hit_metal:['hit_metal1.ogg','hit_metal2.ogg'],hit_wood:['hit_wood1.ogg','hit_wood2.ogg','hit_wood3.ogg'],
  punch:['punch1.wav','punch2.wav','punch3.ogg','punch4.ogg','punch5.ogg'],gore:['gore1.wav','gore2.wav','gore3.wav'],glass:['glass1.ogg','glass2.ogg','glass3.ogg','glass4.ogg'],
  boom:['boom1.ogg'],boomlow:['boom2.wav','boom3.wav'],crash:['crash1.wav','crash2.ogg','slam1.ogg','slam2.ogg'],scream:['scream1.wav','scream2.ogg'],gasp:['gasp.wav'],cough:['cough.wav'],
  splash:['splash1.ogg','splash2.ogg'],plop:['plop.ogg'],door:['door1.ogg','door2.ogg'],lock:['lock.ogg'],sw:['switch.ogg'],thunder:['thunder.ogg'],
  rain:['rain.ogg'],fountain:['fountain.ogg'],birds:['birds.mp3'],crickets:['crickets.wav'],traffic:['traffic.ogg']};
SND.load=function(){if(this.state!=='idle'||!A.ctx)return;this.state='loading';
  /* opened straight from disk: browsers will not let a page fetch local files, but plain audio elements still play them */
  if(location.protocol==='file:'){this.file={};for(const k in this.files)this.file[k]=this.files[k].map(f=>{const a=new Audio(this.base+f);a.preload='auto';return a});this.state='done';return}const c=A.ctx,one=(k,f)=>fetch(this.base+f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((res,rej)=>c.decodeAudioData(b,res,rej))).then(b=>{(this.buf[k]||(this.buf[k]=[])).push(b);this.wake(k)}).catch(()=>{this.failed[k]=true;this.wake(k)});
  const keys=Object.keys(this.files);let i=0;const next=()=>{if(i>=keys.length){this.state='done';return}const k=keys[i++];Promise.all(this.files[k].map(f=>one(k,f))).then(next)};next();next();next()};
SND.has=function(k){return this.file?!!this.file[k]:!!(this.buf[k]&&this.buf[k].length)};
SND.live=0;SND.mul={rain:9,step_wood:3.2,step_wet:4.5,step_in:3,splash:2.6,m4:1.4,thunder:1.4,fountain:1.6,lock:1.4,step_grass:.55,step_hard:.8,scream:.6};
/* one-shot. Returns false when the sample is not there so the caller can fall back to the synth */
SND.play=function(k,o={}){if(this.file){const fl=this.file[k];if(!fl)return false;if(this.live>14)return true;const a=fl[o.i!==undefined?o.i%fl.length:Math.random()*fl.length|0].cloneNode();a.volume=clamp((o.vol===undefined?1:o.vol)*Math.min(2.5,this.mul[k]||1)*A.vol*.8,0,1);try{a.preservesPitch=false}catch(e){}a.playbackRate=clamp((o.rate||1)*(SND.rk||1),.5,2);this.live++;const done=()=>{this.live=Math.max(0,this.live-1)};a.onended=done;a.onerror=done;setTimeout(()=>a.play().catch(done),(o.at||0)*1000);if(o.dur)setTimeout(()=>{try{a.pause()}catch(e){}done()},((o.at||0)+o.dur)*1000);return true}
  const l=this.buf[k];if(!l||!l.length||!A.ctx)return false;const c=A.ctx,t=c.currentTime+(o.at||0),s=c.createBufferSource();s.buffer=o.i!==undefined?l[o.i%l.length]:l[Math.random()*l.length|0];s.playbackRate.value=(o.rate||1)*(SND.rk||1);
  const g=A.out(o.pan||0,o.wet!==false);const gv=Math.max(0,o.vol===undefined?1:o.vol)*(this.mul[k]||1);g.gain.value=gv;if(o.dur){g.gain.setValueAtTime(gv,t+o.dur*.55);g.gain.linearRampToValueAtTime(0,t+o.dur);s.stop(t+o.dur+.03)}let n=s;if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);n=f}n.connect(g);s.start(t);return true};
/* one-shot at a place in the world: falls off with distance and pans */
SND.at=function(p,k,vol=1,o={}){const d=p.distanceTo(P.pos),ref=o.ref||6,v=vol*ref/(ref+d);if(v<.012)return this.has(k);return this.play(k,Object.assign({vol:v,pan:panOf(p),lp:d>45?Math.max(900,9000-d*60):0},o))};
/* loops: start as soon as the file has decoded, stop with the ambience */
SND.loop=function(k,gain,amb){const h={k,gain:gain*(SND.mul[k]||1),amb,g:null,s:null,dead:false,set(v){v*=SND.mul[this.k]||1;this.gain=v;if(this.el){this.el.volume=clamp(v*A.vol*(this.amb?(A.ambVol===undefined?1:A.ambVol):1),0,1);return}if(this.g)this.g.gain.setTargetAtTime(v,A.ctx.currentTime,.25)},stop(){this.dead=true;if(this.el){this.el.pause();this.el=null}if(this.s){try{this.g.gain.setTargetAtTime(0,A.ctx.currentTime,.08);this.s.stop(A.ctx.currentTime+.4)}catch(e){}this.s=null}}};this.loops.push(h);this.start(h);return h};
SND.start=function(h){if(this.file){if(h.dead||h.el||!this.file[h.k])return;h.el=this.file[h.k][0].cloneNode();h.el.loop=true;h.set(h.gain);h.el.play().catch(()=>{});return}
  if(h.dead||h.s||!this.has(h.k)||!A.ctx)return;const c=A.ctx,s=c.createBufferSource();s.buffer=this.buf[h.k][0];s.loop=true;const g=c.createGain();g.gain.value=0;g.gain.setTargetAtTime(h.gain,c.currentTime,.4);h.f=c.createBiquadFilter();h.f.type='lowpass';h.f.frequency.value=20000;s.connect(h.f);h.f.connect(g);g.connect(h.amb?A.ambBus:A.master);s.start(0,Math.random()*s.buffer.duration);h.s=s;h.g=g};
SND.wake=function(k){this.loops=this.loops.filter(h=>!h.dead);for(const h of this.loops)if(h.k===k)this.start(h);if(this.failed[k]&&this.onFail)this.onFail(k)};

{const _init=A.init;A.init=function(){_init.call(this);SND.load()};
 /* ----- guns: Walther PPQ 9 mm (same calibre and action as a Glock 17), AR-15 / M4, Benelli Nova 12 gauge pump, Tikka T3 bolt action ----- */
 const _shot=A.shot,GV={glock:.95,m4:1.05,pump:1.25,awp:1.35};
 A.shot=function(kind,quiet,vol=1,pan=0){const k=kind==='tank'?'awp':kind;if(!SND.has(k))return _shot.call(this,kind,quiet,vol,pan);
   if(kind==='tank'){SND.play('awp',{vol:1.5*vol,rate:.5,pan});SND.play('boom',{vol:.8*vol,rate:1.2,pan});this.tone({f:60,to:24,dur:.9,gain:vol});return}
   if(quiet){SND.play(k,{vol:.42*vol,pan,lp:1300,rate:1.12,wet:false});this.hiss({f:2400,q:1.2,type:'bandpass',dur:.07,gain:.2*vol,pan});this.click(.02,3000,.07*vol);return}
   const far=vol<.28&&SND.has(k+'far');SND.play(far?k+'far':k,{vol:(far?2.4:1)*vol*GV[k],pan,rate:rnd(.97,1.04)});
   if(vol>.5){this.tone({f:k==='awp'?70:k==='pump'?85:130,to:35,dur:.12,gain:.35*vol,pan,attack:.001});if(kind==='m4'||kind==='glock')this.click(.035,kind==='m4'?2100:2800,.04*vol)}};
 const _boom=A.boom;A.boom=function(v=1){if(!SND.has('boom'))return _boom.call(this,v);SND.play('boom',{vol:1.5*v,rate:rnd(.55,.7)});SND.play('boom',{vol:.8*v,rate:rnd(.9,1.1),at:.03});if(SND.has('boomlow'))SND.play('boomlow',{vol:.9*v,rate:rnd(.7,.9)});
   this.tone({f:75,to:22,dur:1.7,gain:1.0*v,attack:.002});this.hiss({f:700,to:40,dur:3,gain:.8*v,brown:true,at:.02});
   for(let i=0;i<8;i++)SND.play('hit_stone',{vol:rnd(.1,.35)*v,at:rnd(.35,1.9),pan:rnd(-1,1),rate:rnd(.7,1.3)})};
 const _step=A.step;A.step=function(s,run){const wet=typeof SKY!=='undefined'&&SKY.rain>.35&&!G.inside&&Math.random()<.6,k=wet?'step_wet':s==='grass'||s==='dirt'?'step_grass':s==='wood'?'step_wood':s==='carpet'?'step_in':'step_hard';
   if(!SND.play(k,{vol:(run?.6:.36)*(s==='carpet'?.6:1),rate:rnd(.9,1.12)*(s==='metal'?1.25:1),lp:s==='carpet'?1800:0,wet:s!=='grass'&&s!=='dirt'}))return _step.call(this,s,run);if(s==='metal')this.tone({f:210,dur:.09,gain:.06})};
 const _imp=A.impact;A.impact=function(metal,v,pan){if(!SND.play(metal?'hit_metal':'hit_stone',{vol:.75*v,pan,rate:rnd(.85,1.25)}))return _imp.call(this,metal,v,pan);if(metal)this.tone({f:rnd(1800,3400),dur:.2,gain:.05*v,pan})};
 const _splat=A.splat;A.splat=function(v=1){if(!SND.play('gore',{vol:Math.min(1.2,v*1.1),rate:rnd(.75,1.2)}))return _splat.call(this,v);this.hiss({f:600,to:150,dur:.18,gain:.25*v})};
 A.punch=function(gun){if(!SND.play('punch',{vol:gun?1:.85,rate:gun?rnd(.75,.9):rnd(.95,1.15)})){this.tone({f:gun?150:110,to:55,dur:.12,gain:.5});this.hiss({f:gun?1900:700,dur:.06,gain:.35})}else this.tone({f:gun?140:100,to:50,dur:.1,gain:.3})};
 A.glass=function(v,pan){if(!SND.play('glass',{vol:v*1.3,pan,rate:rnd(.9,1.15)})){this.hiss({f:5200,type:'highpass',dur:.28,gain:v,pan});for(let i=0;i<7;i++)this.click(.03+i*.045+rnd(0,.03),rnd(3200,7200),v*.35)}else for(let i=0;i<3;i++)this.click(.1+i*.07+rnd(0,.04),rnd(3600,7000),v*.18)};
 A.splash=function(v){if(!SND.play('splash',{vol:v*1.6,rate:rnd(.9,1.1)}))this.hiss({f:1400,to:500,dur:.5,gain:v,attack:.01})};
 A.crash=function(v,pan=0){if(SND.play('crash',{vol:clamp(v,.1,1.2),pan,rate:rnd(.8,1.05)}))SND.play('glass',{vol:v*.4,pan,at:.05});else{this.impact(true,1,pan);this.hiss({f:900,dur:.4,gain:clamp(v,0,.8),pan})}};
 A.door=function(v=.5){SND.play('door',{vol:v})};
 /* a person screaming where they stand; men a little lower, every scream pitched differently */
 A.scream=function(h,vol=1){if(h.mute||h.kind==='dummy'||h.kind==='target')return;const p=h.root?h.root.position:h;if(h._scr&&performance.now()-h._scr<2500)return;h._scr=performance.now();if(!SND.at(p,'scream',vol*.5,{rate:(h.voiceP||(h.voiceP=rnd(.8,1.3)))*rnd(.95,1.12),ref:7,dur:rnd(.45,.65)})){const v=clamp(vol*7/(7+p.distanceTo(P.pos)),0,1);this.tone({f:820,to:560,dur:.35,gain:.1*v,type:'sawtooth',attack:.04})}};
 /* ----- ambience ----- */
 const _amb=A.ambience,_stop=A.stopAmb;A.stopAmb=function(){_stop.call(this);for(const h of SND.loops)if(h.amb)h.stop();SND.amb={}};SND.amb={};
 A.ambience=function(name){if(!this.ctx)return;this.ambName=name;
   if(name==='forest'&&!SND.failed.birds){this.stopAmb();this.space(1.2,.2);this.loop(true,'lowpass',500,.13,.09);this.loop(false,'bandpass',2400,.006,.17);SND.amb.birds=SND.loop('birds',.55,true);SND.amb.crickets=SND.loop('crickets',0,true);return}
   _amb.call(this,name);
   if(name==='city'){SND.amb.traffic=SND.loop('traffic',.2,true);SND.amb.birds=SND.loop('birds',.1,true);SND.amb.crickets=SND.loop('crickets',0,true)}
   if(name==='house')SND.amb.crickets=SND.loop('crickets',0,true)};
 SND.onFail=k=>{if(k==='birds'&&A.ambName==='forest'&&A.ctx)A.ambience('forest')}}

/* rain, thunder, fountains, and day/night swaps of the ambience; called every frame from the sky code */
S.weatherVol=S.weatherVol===undefined?.8:S.weatherVol;SDEF.weatherVol=.8;
{const au=SPEC.find(t=>t[0]==='Audio');if(au)au[1].splice(2,0,['weatherVol','range','Weather volume (rain, thunder)',0,1,.05,v=>Math.round(v*100)+'%'])}
SND.fd=1e9;SND.fp=null;
function fountainSound(x,y,z,d){if(d<SND.fd){SND.fd=d;SND.fp=SND.fp||V3();SND.fp.set(x,y,z)}return SND.has('fountain')}
function rainSound(rain,inside,dt){if(!A.ctx||G.mode==='menu')rain=0;const wv=S.weatherVol;
  if(rain>.05&&!SND.rainH&&!SND.failed.rain)SND.rainH=SND.loop('rain',0,false);
  if(SND.rainH){SND.rainH.set(rain>.05?rain*(inside?.22:.75)*wv:0);if(SND.rainH.f)SND.rainH.f.frequency.setTargetAtTime(inside?1100:16000,A.ctx.currentTime,.3);if(rain<=.05&&SND.rainH.g&&SND.rainH.g.gain.value<.004){SND.rainH.stop();SND.rainH=null}}
  if(rain>.05&&!SND.has('rain')&&A.ctx&&A.ctx.state==='running'&&wv>0){SND.rs=(SND.rs||0)-dt;if(SND.rs<=0){SND.rs=.22;A.hiss({f:rnd(3200,5200),type:'highpass',q:.4,dur:.5,gain:rain*(inside?.012:.035)*wv})}}
  if(rain>.6&&wv>0){SND.th=(SND.th===undefined?rnd(8,25):SND.th)-dt;if(SND.th<=0){SND.th=rnd(18,55);SND.play('thunder',{vol:rnd(.5,1)*wv*(inside?.5:1),pan:rnd(-.7,.7),rate:rnd(.75,1),lp:inside?900:0});G.flash=.22}}}
function sndTick(dt){if(!A.ctx)return;if(SND.file)for(const h of SND.loops)if(h.el){const p=G.paused||G.mode==='menu';if(p&&!h.el.paused)h.el.pause();else if(!p&&h.el.paused)h.el.play().catch(()=>{})}
  /* fountain: one loop that follows the nearest fountain */
  if(SND.fd<34&&!SND.fh&&!SND.failed.fountain)SND.fh=SND.loop('fountain',0,true);
  if(SND.fh){const d=SND.fd,v=d<34?clamp(2.2/(1.6+d)-.06,0,.9):0;SND.fh.set(G.paused?0:v);if(d>60&&SND.fh.g&&SND.fh.g.gain.value<.003){SND.fh.stop();SND.fh=null}}SND.fd=1e9;
  const sk=typeof SKY!=='undefined'?SKY:{},dark=sk.dark||0,a=SND.amb;if(a.crickets)a.crickets.set(dark*(A.ambName==='forest'?.5:.22));if(a.birds)a.birds.set((1-dark)*(A.ambName==='forest'?.55:.1)*(sk.rain>.3?.25:1))}

/* ----- 3D sound -----
   Anything played at a place in the world goes through a head-related (HRTF) panner, so with
   headphones you hear it left, right, in front, behind, above or below; on speakers it still
   pans across the room. The place comes from panOf(), which every positional sound already calls. */
S.audio3d=S.audio3d===undefined?true:S.audio3d;SDEF.audio3d=true;
{const au=SPEC.find(t=>t[0]==='Audio');if(au)au[1].splice(3,0,['audio3d','check','3D directional sound (best with headphones)']);
 const _pan=panOf;SND.src=null;SND.srcT=-1;SND.frame=0;
 panOf=function(p){SND.src=p;SND.srcT=SND.frame;return _pan(p)||1e-6};
 const _out=A.out;A.out=function(pan,wet){const c=this.ctx,p=SND.src;if(!S.audio3d||!pan||!p||SND.srcT!==SND.frame||!c.createPanner)return _out.call(this,pan,wet);
   const g=c.createGain(),n=c.createPanner();n.panningModel='HRTF';n.distanceModel='linear';n.rolloffFactor=0;
   /* where the sound is, as the listener's head sees it: x right, y up, z behind */
   const e=camera.position,dx=p.x-e.x,dy=(p.y||0)-e.y+(p.y===undefined?1.2:0),dz=p.z-e.z,q=camera.quaternion,v=V3(dx,dy,dz).applyQuaternion(q.clone().invert()),l=Math.max(.001,v.length()),k=Math.max(1,Math.min(l,30))/l;
   if(n.positionX){n.positionX.value=v.x*k;n.positionY.value=v.y*k;n.positionZ.value=v.z*k}else n.setPosition(v.x*k,v.y*k,v.z*k);
   /* HRTF is a little quieter than plain panning, and a touch of low-pass sells "behind you" */
   const b=c.createGain();b.gain.value=1.35;g.connect(n);n.connect(b);b.connect(this.master);if(wet)b.connect(this.rev);return g};
 const _tick=tick;tick=function(dt){SND.frame++;SND.src=null;_tick(dt)}}