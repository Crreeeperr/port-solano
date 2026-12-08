'use strict';
/* =====================================================================
   Port Solano expansion 2/3: firearm models (Glock 17, M4A1, AWP),
   optics with collimated (holographic) reticles, closed scope bodies,
   attachments, hands that wrap what they hold, scope overlay.
   ===================================================================== */

/* bake a group's meshes into one mesh per material: far fewer draw calls for cars and NPC guns */
function mergeGroup(root,skip){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),rm=[],out=[];
  root.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&p!==root){if(skip&&skip(p))return;p=p.parent}
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();
    let e=by.get(o.material);if(!e)by.set(o.material,e=[]);e.push(g);rm.push(o)});
  for(const o of rm)o.parent&&o.parent.remove(o);
  for(const[mat,list]of by){let n=0;for(const g of list)n+=g.attributes.position.count;const Pp=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;
    for(const g of list){Pp.set(g.attributes.position.array,k*3);N.set(g.attributes.normal.array,k*3);U.set(g.attributes.uv.array,k*2);k+=g.attributes.position.count;g.dispose()}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Pp,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));const m=new T.Mesh(g,mat);root.add(m);out.push(m)}
  return out}

/* ---------- materials ---------- */
{const _gm=gunMaterials;gunMaterials=function(){_gm();
  {/* Glock RTF grip texture: rows of tiny raised squares */const cv=canvas(64),x=cv.getContext('2d');x.fillStyle='#0f1011';x.fillRect(0,0,64,64);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle='#232528';x.fillRect(i*8+2,j*8+2,4,4);x.fillStyle='#303236';x.fillRect(i*8+2,j*8+2,2,2)}
   const tx=texOf(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(3,6);GM.rtf=new T.MeshStandardMaterial({map:tx,bumpMap:tx,bumpScale:.004,roughness:.85,metalness:.1})}
  GM.dark=flat('#08090a',.7,.2);GM.opt=flat('#1d1f22',.5,.7);GM.tubeMat=flat('#191b1e',.42,.75,{side:T.DoubleSide});
  GM.objGlass=flat('#2b1a44',.04,1,{side:T.DoubleSide,envMapIntensity:2});GM.eyeGlass=flat('#04060a',.03,.9,{side:T.DoubleSide,envMapIntensity:1.6});GM.fiber=glow(0xff3a20);
  /* gold now mirrors the world the way chrome does: near-zero roughness, shallow camo relief, strong environment */
  GM.gold.roughness=.045;GM.gold.normalScale.set(.2,.2);GM.gold.envMapIntensity=2.1;GM.gold.color.set('#ffd98a').convertSRGBToLinear();GM.chrome.envMapIntensity=1.9;GM.reticles=[]}}

/* ---------- collimated reticle ----------
   The pattern is computed from the angle between the eye ray and the bore axis, so it sits at
   infinity: move the gun and the reticle stays on target, clipped by the window, like a real
   holographic or reflex sight. shape: 0 dot, 1 EOTech ring + dot + ticks, 2 cross, 3 chevron + BDC */
function holoMat(shape,follow){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,
  uniforms:{col:{value:new T.Color(S.retColor)},shape:{value:shape}},
  vertexShader:'varying vec3 vP,vB,vR,vU;varying vec2 vUv;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vP=mv.xyz;vB=normalize((modelViewMatrix*vec4(0.,0.,-1.,0.)).xyz);vR=normalize((modelViewMatrix*vec4(1.,0.,0.,0.)).xyz);vU=normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:`varying vec3 vP,vB,vR,vU;varying vec2 vUv;uniform vec3 col;uniform int shape;
  float ln(float v,float w){return smoothstep(w,w*.35,abs(v));}
  void main(){vec3 d=normalize(vP);vec2 a=vec2(dot(d,vR),dot(d,vU))/max(dot(d,vB),.001);float r=length(a),I=0.;vec2 b=abs(a);
   float dotc=smoothstep(.0017,.0008,r);
   if(shape==0)I=smoothstep(.0034,.0020,r);
   else if(shape==1){I=dotc+ln(r-.019,.0013)+ln(a.x,.0011)*step(.019,b.y)*step(b.y,.0255)+ln(a.y,.0011)*step(.019,b.x)*step(b.x,.0255);}
   else if(shape==2){I=dotc+ln(a.x,.0009)*step(.0045,b.y)*step(b.y,.03)+ln(a.y,.0009)*step(.0045,b.x)*step(b.x,.03);}
   else{I=ln(b.x+a.y,.0012)*step(-.0065,a.y)*step(a.y,.0008);for(int i=1;i<4;i++){float y=-.0065-float(i)*.0075;I+=ln(a.y-y,.0007)*step(b.x,.0065-float(i)*.0013);}I+=ln(a.x,.0006)*step(a.y,-.0065)*step(-.032,a.y);}
   float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec2 e=min(vUv,1.-vUv);float fade=smoothstep(0.,.07,min(e.x,e.y));
   gl_FragColor=vec4(col*(1.35+.55*n),clamp(I,0.,1.)*fade*(.82+.18*n));}`});
  m.userData.follow=follow;GM.reticles.push(m);if(GM.reticles.length>40)GM.reticles.shift();return m}
const RSHAPE={dot:0,circle:1,cross:2,chevron:3};
{const _as=applySettings;applySettings=function(k){_as(k);for(const m of GM.reticles||[]){m.uniforms.col.value.set(S.retColor);if(m.userData.follow)m.uniforms.shape.value=RSHAPE[S.retShape]||0}}}

/* profile with cut-outs (trigger guards, thumbholes); points are [forward, up] */
function profH(g,pts,holes,width,mat,bev=.004,x=0){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],p[1]))));
  const geo=new T.ExtrudeGeometry(s,{depth:Math.max(.002,width-bev*2),bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.8,bevelSegments:2});geo.translate(0,0,-(width-bev*2)/2);geo.rotateY(Math.PI/2);return part(g,geo,mat,x)}
/* body of revolution around the bore axis; points are [radius, forward]. A closed loop of outer then inner radii gives a walled tube you cannot see through sideways */
const lathe=(g,pts,mat,x,y,z,seg=28)=>{const geo=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg);geo.rotateX(-Math.PI/2);return part(g,geo,mat,x,y,z)};
const knob=(g,r,len,mat,x,y,z,side)=>part(g,new T.CylinderGeometry(r,r,len,16),mat,x,y,z,0,0,side?Math.PI/2:0);

/* ---------- optics ---------- */
{const _sp=sightPart;sightPart=function(g,c,y,f,rearF,frontF,small){if(c==='iron')return _sp(g,c,y,f,rearF,frontF,small);const k=small?.8:1,s=new T.Group();s.position.set(0,y,-f);g.add(s);let h;
  if(c==='reflex'){/* open mini reflex: low deck, emitter housing at the back, a single hooded window */const ww=.026*k,wh=.02*k,wz=-.017*k;
    bx(s,.03*k,.008,.048*k,GM.opt,0,.004,0);bx(s,.03*k,.011,.016*k,GM.opt,0,.0095,.016*k);for(const sx of [-1,1]){bx(s,.003,wh+.004,.007,GM.opt,sx*(ww/2+.0015),.008+wh/2,wz);knob(s,.0025,.002,GM.steel,sx*.0155*k,.005,.006*k,true)}
    bx(s,ww+.006,.003,.007,GM.opt,0,.008+wh+.0015,wz);part(s,new T.PlaneGeometry(ww,wh),GM.lens,0,.008+wh/2,wz);part(s,new T.PlaneGeometry(ww*.98,wh*.98),holoMat(RSHAPE[S.retShape]||0,true),0,.008+wh/2,wz+.0012);return y+.008+wh/2}
  if(c==='ghost'){/* ghost ring: a thin protected aperture at the back, winged blade up front */const rr=rearF-f,ff=frontF-f;h=.02;
    bx(s,.022,.008,.018,GM.opt,0,.004,-rr);part(s,new T.TorusGeometry(.0072,.002,8,22),GM.opt,0,h,-rr);for(const sx of [-1,1])bx(s,.003,.016,.014,GM.opt,sx*.0125,.013,-rr);
    bx(s,.013,.034,.016,GM.opt,0,-.008,-ff);bx(s,.0026,.014,.004,GM.opt,0,h-.007,-ff);bx(s,.0032,.0032,.001,GM.fsMat,0,h-.0016,-ff+.0026);for(const sx of [-1,1])bx(s,.002,.019,.014,GM.opt,sx*.0085,h-.008,-ff,0,0,-sx*.22);return y+h}
  if(c==='reddot'){/* micro tube reflex: 20 mm tube, turret caps, spacer mount */h=.036*k;const r=.0155*k,L=.06*k;
    bx(s,.028*k,.009,.042*k,GM.opt,0,.0045,0);bx(s,.036*k,.006,.011,GM.steel,0,.004,.008);knob(s,.005,.006,GM.steel,.02*k,.004,.008,true);bx(s,.016*k,Math.max(.004,h-r-.007),.032*k,GM.opt,0,(h-r+.008)/2,0);
    lathe(s,[[r*.8,-L/2],[r,-L/2],[r*1.04,-L/2+.004],[r*1.04,L/2-.004],[r,L/2],[r*.8,L/2],[r*.8,-L/2]],GM.tubeMat,0,h,0);
    knob(s,.0075*k,.009,GM.opt,0,h+r+.003,.004);knob(s,.0075*k,.009,GM.opt,r+.003,h,.004,true);knob(s,.0095*k,.012,GM.opt,r+.004,h-.003,-.016*k,true);knob(s,.0098*k,.003,GM.steel,r+.0105,h-.003,-.016*k,true);
    part(s,new T.CircleGeometry(r*.8,28),GM.lens,0,h,-L/2+.005);part(s,new T.CircleGeometry(r*.79,28),holoMat(RSHAPE[S.retShape]||0,true),0,h,L/2-.012)}
  else if(c==='holo'){/* EOTech: battery housing, squared hood with protective roll bar, flat window */const bh=.024,wh=.04*k,ww=.04*k;h=bh+wh/2;
    bx(s,.044*k,bh,.088*k,GM.opt,0,bh/2,.012);bx(s,.046*k,.007,.02,GM.steel,0,.0035,.03);bx(s,.004,.012,.034,GM.steel,-.024*k,.008,.022);          /* body, rail clamp, QD lever */
    knob(s,.0105,.046*k,GM.opt,0,.012,-.034*k,true);knob(s,.0112,.004,GM.steel,.023*k,.012,-.034*k,true);                                            /* transverse battery tube */
    for(const sx of [-1,1]){prof(s,[[.03,bh],[.034,bh+wh*.45],[.02,bh+wh+.004],[-.018,bh+wh+.004],[-.018,bh]],.004,GM.opt,.001,sx*(ww/2+.002));knob(s,.0028,.0012,GM.steel,sx*(ww/2+.0045),bh+.008,-.005,true)}
    bx(s,ww+.008,.004,.04,GM.opt,0,bh+wh+.004,-.002);for(const sx of [-1,1])bx(s,.008,.005,.003,GM.poly,sx*.009,.013,.0565*k+.0115);                 /* hood roof, rear buttons */
    part(s,new T.PlaneGeometry(ww,wh),GM.lens,0,h,-.016);part(s,new T.PlaneGeometry(ww*.98,wh*.98),holoMat(1,false),0,h,-.004)}
  else if(c==='acog'){/* TA31: forged tapered body, fibre-optic light pipe along the top, 4x32 */h=.047;const m=GM.tubeMat;
    lathe(s,[[.0135,-.07],[.0178,-.07],[.0178,-.046],[.0155,-.036],[.0155,.018],[.0212,.05],[.0212,.078],[.0172,.078],[.0172,.05],[.0125,.018],[.0125,-.036],[.0135,-.046],[.0135,-.07]],m,0,h,0);
    bx(s,.024,h-.014,.1,GM.opt,0,(h-.014)/2,.0);bx(s,.034,.007,.016,GM.steel,0,.0035,-.03);bx(s,.034,.007,.016,GM.steel,0,.0035,.03);for(const z of [-.03,.03])knob(s,.0065,.012,GM.steel,-.021,.006,z,true);
    bx(s,.013,.006,.064,GM.opt,0,h+.0165,.012);bx(s,.0065,.0045,.056,GM.fiber,0,h+.019,.012);knob(s,.008,.008,GM.opt,0,h+.0185,-.024);knob(s,.008,.008,GM.opt,.0185,h,-.024,true);
    part(s,new T.CircleGeometry(.0172,28),GM.lens,0,h,-.074);part(s,new T.CircleGeometry(.0134,28),GM.lens,0,h,.064);part(s,new T.CircleGeometry(.0132,28),holoMat(3,false),0,h,.062)}
  else{/* 3-12x50 rifle scope: one-piece 30 mm tube, objective bell, turret saddle, rings. Both lenses are solid coated glass, so nothing shows through */const long=c==='longscope',L=long?.34:.3,R=long?.03:.027;h=.052;const a=-L/2,b=L/2;
    lathe(s,[[.0185,a],[.0215,a],[.0215,a+.04],[.023,a+.044],[.023,a+.058],[.0185,a+.066],[.015,a+.08],[.015,b-.125],[R,b-.075],[R,b],[R-.003,b],[R-.003,b-.075],[.012,b-.125],[.012,a+.08],[.0185,a+.05],[.0185,a]],GM.tubeMat,0,h,0);
    if(long)lathe(s,[[R+.001,b-.005],[R+.001,b+.06],[R-.002,b+.06],[R-.002,b-.005],[R+.001,b-.005]],GM.tubeMat,0,h,0);
    bx(s,.034,.034,.04,GM.opt,0,h,-.012);knob(s,.0115,.022,GM.opt,0,h+.027,-.012);knob(s,.0125,.004,GM.steel,0,h+.04,-.012);knob(s,.0115,.022,GM.opt,.027,h,-.012,true);knob(s,.013,.02,GM.opt,-.027,h,-.012,true);
    for(const z of [.062,-.07]){lathe(s,[[.0155,-.009],[.0205,-.009],[.0205,.009],[.0155,.009],[.0155,-.009]],GM.opt,0,h,z);bx(s,.024,h-.014,.018,GM.opt,0,(h-.014)/2,z);bx(s,.036,.007,.014,GM.steel,0,.0035,z);for(const sx of [-1,1])knob(s,.003,.004,GM.steel,sx*.015,h+.019,z)}
    part(s,new T.CircleGeometry(R-.003,32),GM.objGlass,0,h,-(b-.014));part(s,new T.CircleGeometry(.0185,32),GM.eyeGlass,0,h,-(a+.006))}
  return y+h}}

/* ---------- muzzle devices and foregrips ---------- */
{const _mp=muzzlePart;muzzlePart=function(g,c,y,f){
  if(c==='suppressor'){const L=.18;lathe(g,[[0,f],[.0125,f],[.0125,f+.014],[.0205,f+.02],[.0205,f+L-.006],[.0185,f+L],[.006,f+L],[.006,f+L-.004]],GM.opt,0,y,0);for(const o of [.03,.036,.042])tube(g,.0212,.003,GM.steel,0,y,-f-o);tube(g,.0212,.01,GM.steel,0,y,-f-L+.016);return f+L}
  if(c==='longsuppressor'){/* full-size can: fatter, longer, knurled rear cap, wrench flats at the front */const L=.255;lathe(g,[[0,f],[.013,f],[.013,f+.012],[.0245,f+.02],[.0245,f+L-.01],[.021,f+L],[.0065,f+L],[.0065,f+L-.004]],GM.opt,0,y,0);for(let k=0;k<6;k++)tube(g,.0252,.0025,GM.steel,0,y,-f-.026-k*.005);tube(g,.0252,.012,GM.steel,0,y,-f-L+.03);for(let a=0;a<6;a++)bx(g,.004,.044,.014,GM.dark,0,y,-f-L+.012,0,0,a*Math.PI/6);return f+L}
  if(c==='flashhider'){/* A2 birdcage: slots on top and sides, closed underneath */const L=.045;tube(g,.0108,L,GM.steel,0,y,-f-L/2);tube(g,.0118,.006,GM.steel,0,y,-f-.004);for(const a of [-1.2,-.6,0,.6,1.2])bx(g,.0035,.0235,.024,GM.dark,0,y,-f-L+.016,0,0,a+Math.PI/2);return f+L}
  return _mp(g,c,y,f)};
 const _gp=gripPart;gripPart=function(g,c,y,f){
  if(c==='stubby'){/* short fat foregrip */bx(g,.03,.012,.046,GM.opt,0,y-.006,-f);bx(g,.036,.006,.012,GM.steel,0,y-.005,-f);part(g,new T.CylinderGeometry(.017,.0185,.05,18),GM.poly,0,y-.037,-f);for(let i=0;i<3;i++)part(g,new T.TorusGeometry(.0182,.0017,6,18),GM.poly,0,y-.022-i*.012,-f,Math.PI/2);part(g,new T.CylinderGeometry(.0192,.0192,.005,18),GM.opt,0,y-.064,-f);return}
  if(c==='light'){/* weapon light: knurled body, wide bezel, lit lens */bx(g,.026,.012,.04,GM.opt,0,y-.006,-f);tube(g,.0115,.07,GM.opt,0,y-.022,-f-.005);for(let k=0;k<5;k++)tube(g,.0122,.003,GM.steel,0,y-.022,-f+.02-k*.007);tube(g,.0155,.022,GM.opt,0,y-.022,-f-.05);tube(g,.0162,.004,GM.steel,0,y-.022,-f-.06);part(g,new T.CircleGeometry(.0135,18),glow(0xfff4d6),0,y-.022,-f-.0622);knob(g,.006,.004,M.rubber,0,y-.022,-f+.032);return}
  if(c!=='vertical'){_gp(g,c,y,f);if(c==='laser'){knob(g,.004,.004,GM.steel,.008,y-.003,-f+.006);bx(g,.01,.003,.014,GM.poly,-.004,y-.003,-f+.012);part(g,new T.CircleGeometry(.006,12),GM.eyeGlass,-.006,y-.02,-f-.0282)}return}
  bx(g,.03,.012,.052,GM.opt,0,y-.006,-f);bx(g,.036,.006,.012,GM.steel,0,y-.005,-f);part(g,new T.CylinderGeometry(.0155,.0172,.086,18),GM.poly,0,y-.055,-f);
  for(let i=0;i<5;i++)part(g,new T.TorusGeometry(.0166,.0017,6,18),GM.poly,0,y-.03-i*.0125,-f,Math.PI/2);part(g,new T.CylinderGeometry(.0182,.0182,.006,18),GM.opt,0,y-.1,-f)}}

/* ---------- the three rebuilt firearms ---------- */
const _buildGun0=buildGun;
function buildGunFull(id,c){
 const g=new T.Group(),body=c.finish==='tan'?GM.fde:c.finish==='olive'?GM.green:c.finish==='chrome'?M.chrome:GM.poly,u={id};let muzzleF,muzzleY,sightY,eye;if(id==='g18')id='glock';
 if(id==='glock'){const top=c.finish==='chrome'?M.chrome:GM.slide,slide=new T.Group();g.add(slide);u.slide=slide;
   prof(slide,[[-.052,.022],[.128,.022],[.134,.028],[.134,.052],[.129,.058],[-.048,.058],[-.054,.05]],.0265,top,.0035);                                  /* slide, chamfered nose */
   for(let f=-.046;f<-.012;f+=.0058)for(const sx of [-1,1])bx(slide,.0012,.026,.0026,GM.dark,sx*.0131,.04,-f);                                           /* cocking serrations */
   bx(slide,.012,.0016,.031,GM.dark,.0042,.0575,-.03);bx(slide,.0016,.013,.031,GM.dark,.0127,.0505,-.03);bx(slide,.0095,.006,.029,GM.steel,.003,.0538,-.03); /* ejection port and barrel hood */
   bx(slide,.0016,.004,.022,GM.steel,.0131,.046,-.01);bx(slide,.021,.031,.002,GM.poly,0,.04,.0535);                                                       /* extractor, rear cover plate */
   tube(g,.0072,.014,GM.steel,0,.041,-.131);tube(g,.0046,.004,GM.dark,0,.041,-.1385);tube(g,.0042,.006,GM.steel,0,.0285,-.132);                           /* barrel crown, guide rod */
   /* Glock 17 frame: 22° grip rake, humped backstrap, squared and undercut trigger guard, flared magazine well */
   profH(g,[[-.05,.022],[.128,.022],[.128,.004],[.1,-.002],[.072,-.002],[.069,-.008],[.066,-.031],[.059,-.036],[.014,-.036],[.004,-.026],[-.004,-.05],[-.03,-.105],[-.086,-.105],[-.079,-.085],[-.066,-.052],[-.05,-.028],[-.053,-.004],[-.07,.01],[-.068,.016]],
     [[[.012,-.004],[.058,-.004],[.057,-.026],[.05,-.03],[.02,-.03],[.012,-.018]]],.0275,body,.0045);
   for(let f=.094;f<.124;f+=.0058)for(const sx of [-1,1])bx(slide,.0012,.026,.0026,GM.dark,sx*.0131,.04,-f);                                             /* Gen5 front serrations */
   bx(slide,.0268,.0012,.17,GM.dark,0,.0232,-.04);                                                                                                          /* slide-to-frame gap */
   for(const sx of [-1,1]){const t=textPlane(sx<0?'GLOCK   17 Gen5   AUSTRIA   9x19':'17 Gen5  ·  BXK 472',.085,.0075,'#b9bcc0',null,false);t.position.set(sx*.01345,.04,-.058);t.rotation.y=sx*Math.PI/2;slide.add(t);
     part(g,new T.TorusGeometry(.0045,.0009,6,16),GM.dark,sx*.0142,-.062,.046,0,Math.PI/2);bx(g,.0012,.012,.024,GM.dark,sx*.0141,-.001,-.022)}                 /* roll marks, grip medallion, thumb rests */
   for(const[py,pz]of [[.011,-.03],[-.012,.03]])part(g,new T.CylinderGeometry(.0017,.0017,.0285,8),GM.steel,0,py,pz,0,0,Math.PI/2);            /* trigger, locking-block and trigger-housing pins */
   bx(g,.006,.004,.012,GM.steel,0,-.0035,-.118);                                                                                                           /* serial plate */
   prof(g,[[.03,-.004],[.036,-.004],[.034,-.014],[.038,-.022],[.034,-.023],[.029,-.014]],.006,GM.poly,.001);bx(g,.002,.012,.002,GM.steel,0,-.013,-.0355);  /* trigger and safety tab */
   bx(g,.003,.0085,.0105,GM.poly,-.0142,-.02,-.002);for(const sx of [-1,1]){bx(g,.0016,.004,.022,GM.steel,sx*.0142,.016,-.012);bx(g,.0022,.0045,.007,GM.steel,sx*.0146,.0165,.001);bx(g,.0016,.005,.008,GM.steel,sx*.0142,.01,-.05)} /* large mag catch, ambidextrous slide stop, takedown tabs */
   /* Gen5 grip: no finger grooves, fine pyramid texture on the sides and both straps, flared magazine well */
   {const tex=['chrome','gold','woodland'].includes(c.finish)?body:GM.rtf;for(const sx of [-1,1])bx(g,.0012,.058,.03,tex,sx*.0139,-.07,.0445,-.42);bx(g,.019,.052,.003,tex,0,-.078,.0165,-.44);bx(g,.019,.046,.003,tex,0,-.08,.0762,-.36);
    bx(g,.0312,.007,.064,body,0,-.1015,.058);for(const sx of [-1,1])bx(g,.003,.012,.05,body,sx*.0143,-.097,.058,0,0,sx*.35)}
   bx(g,.0245,.0045,.018,body,0,-.0035,-.084);bx(g,.0245,.0045,.014,body,0,-.0035,-.108);bx(g,.019,.004,.05,body,0,-.0025,-.096);                          /* single-slot accessory rail */
   bx(g,.0245,.008,.054,body,0,-.1095,.059);bx(g,.0245,.004,.01,body,0,-.1075,.029);                                                                       /* magazine floor plate with its front lip */

   u.mag=magPart(c.mag,.021,-.07,-.06,-.024,c.mag==='standard'?.035:.07,0,.4);g.add(u.mag);
   muzzleY=.041;muzzleF=muzzlePart(g,c.muzzle,.041,.138);gripPart(g,c.grip,-.006,.095);sightY=sightPart(slide,c.sight,.058,0,-.038,.12,c.sight!=='iron');if(c.sight==='iron'){/* low-profile Glock sights with the white U outline */const sg=slide.children[slide.children.length-1],wt=glow(0xf2f2ee);bx(sg,.0105,.0016,.0006,wt,0,.0085,.0428);for(const sx of [-1,1])bx(sg,.0014,.009,.0006,wt,sx*.0052,.0135,.0428);sg.scale.y=.5;sightY=.058+.019*.5}u.right=[0,-.054,.04];u.left=[-.028,-.07,.026];eye=.3}
 if(id==='m4'){const rc=body===GM.poly?GM.alu:body,h0=.155,h1=.325,hm=(h0+h1)/2,hl=h1-h0;
   prof(g,[[-.085,.03],[.14,.03],[.14,.066],[.132,.072],[-.085,.072],[-.094,.062]],.04,rc,.004);                                                        /* flat-top upper */
   profH(g,[[-.09,.03],[.14,.03],[.14,-.012],[.132,-.046],[.058,-.05],[.05,-.03],[.044,-.045],[-.012,-.047],[-.02,-.03],[-.08,-.022],[-.094,0]],[[[-.008,-.016],[.04,-.016],[.04,-.038],[-.008,-.04]]],.034,rc,.003); /* lower, magwell, guard */
   prof(g,[[-.03,-.02],[0,-.024],[-.012,-.06],[-.036,-.118],[-.08,-.108],[-.06,-.05],[-.06,-.025]],.03,body,.006);                                     /* A2 pistol grip */
   prof(g,[[.012,-.016],[.018,-.016],[.016,-.026],[.02,-.034],[.016,-.035],[.011,-.026]],.006,GM.steel,.001);
   bx(g,.003,.01,.012,GM.steel,.0185,-.004,-.05);bx(g,.003,.022,.01,GM.steel,-.0185,.014,-.05);knob(g,.005,.004,GM.steel,-.0185,-.004,.012,true);bx(g,.003,.004,.016,GM.steel,-.02,-.004,.02); /* mag release, bolt catch, selector */
   for(const f of [-.072,.126])knob(g,.004,.036,GM.steel,0,.012,-f,true);bx(g,.002,.017,.062,GM.dark,.0203,.05,-.05);bx(g,.0035,.005,.064,GM.steel,.021,.0395,-.05);                         /* pins, ejection port, dust cover hinge */
   tube(g,.0062,.022,GM.steel,.0235,.056,.03);bx(g,.01,.016,.02,rc,.0215,.054,.025);bx(g,.008,.014,.016,rc,.021,.054,-.004,0,.45);                      /* forward assist, brass deflector */
   u.charge=bx(g,.05,.008,.014,GM.alu,0,.07,.09);rail(g,.071,-.075,.135,GM.alu);
   if(c.stock==='fixed'){/* A2 fixed rifle stock: one long tapered moulding, trapdoor butt plate, rear swivel */
     prof(g,[[-.094,.064],[-.36,.052],[-.368,.046],[-.368,-.078],[-.352,-.084],[-.2,-.03],[-.094,-.004]],.04,body,.008);bx(g,.041,.13,.008,GM.steel,0,-.017,.372);bx(g,.02,.03,.003,GM.dark,0,.02,.3765);part(g,new T.TorusGeometry(.009,.0018,6,14),GM.steel,0,-.07,.3,0,Math.PI/2);tube(g,.0195,.012,GM.steel,0,.04,.1)}
   else if(c.stock==='pdw'){/* stub buffer tube and a twin-rod sliding stock */
     tube(g,.0145,.13,GM.alu,0,.04,.155);tube(g,.0195,.012,GM.steel,0,.04,.1);bx(g,.05,.034,.03,GM.alu,0,.04,.115);for(const sx of [-1,1])tube(g,.0042,.2,GM.steel,sx*.021,.04,.2);bx(g,.05,.11,.014,body,0,.012,.305);bx(g,.046,.1,.006,M.rubber,0,.012,.315)}
   else{tube(g,.0145,.2,GM.alu,0,.04,.19);tube(g,.0195,.012,GM.steel,0,.04,.1);                                                                              /* buffer tube, castle nut */
   profH(g,[[-.17,.062],[-.335,.064],[-.34,.058],[-.34,-.062],[-.325,-.066],[-.2,.012],[-.17,.016]],[[[-.25,.01],[-.318,.01],[-.318,-.03]]],.038,body,.006);bx(g,.04,.128,.012,M.rubber,0,-.001,.345);bx(g,.012,.008,.03,GM.steel,0,.006,.2)} /* M4 stock */
   /* delta ring, then the M4's round two-piece handguard: tapered, ribbed all the way along, vent holes top and bottom */
   lathe(g,[[.02,.14],[.033,.14],[.0355,.146],[.0355,.153],[.03,.157],[.02,.157]],GM.alu,0,.037,0,24);for(let a=0;a<12;a++)bx(g,.004,.0725,.01,GM.alu,0,.037,-.1495,0,0,a*Math.PI/12);
   {const pts=[[.02,h0],[.0338,h0]];const n=15,st=(hl-.012)/n;for(let i=0;i<n;i++){const f=h0+.006+i*st,r=lerp(.0338,.0302,i/n);pts.push([r,f],[r,f+st*.55],[r-.0022,f+st*.68],[r-.0022,f+st*.9])}pts.push([.0302,h1-.004],[.0285,h1],[.02,h1]);
    const hg=lathe(g,pts,body,0,.037,0,26);hg.scale.set(.93,1.04,1);for(let i=0;i<7;i++){const f=h0+.03+i*.019,r=lerp(.0338,.0302,(f-h0)/hl)*1.04;for(const sx of [-1,1])for(const sy of [-1,1])bx(g,.0065,.003,.0075,GM.dark,sx*.0085,.037+sy*(r-.0012),-f)}
    for(const sx of [-1,1])bx(g,.0012,.003,hl-.01,GM.dark,sx*.0316,.037,-hm)}
   lathe(g,[[.012,h1],[.0295,h1],[.0295,h1+.004],[.02,h1+.008],[.012,h1+.008]],GM.steel,0,.037,0,3).rotation.z=Math.PI/2;                                  /* triangular handguard cap */
   if(c.grip!=='none')rail(g,-.0005,.2,.29,GM.alu);
   /* barrel with the M203 step, gas block, and the A2 front sight base: A-frame, protective ears, post, bayonet lug, sling swivel */
   tube(g,.0095,.065,GM.steel,0,.037,-.3575);tube(g,.0092,.05,GM.steel,0,.037,-.41);tube(g,.008,.038,GM.steel,0,.037,-.454);tube(g,.0092,.087,GM.steel,0,.037,-.5165);tube(g,.003,.2,GM.steel,0,.058,-.24);
   tube(g,.0128,.012,GM.steel,0,.037,-.351);tube(g,.0128,.012,GM.steel,0,.037,-.377);bx(g,.014,.012,.038,GM.steel,0,.05,-.364);
   prof(g,[[.345,.054],[.383,.054],[.376,.07],[.37,.094],[.357,.094],[.352,.07]],.011,GM.steel,.002);bx(g,.02,.006,.02,GM.steel,0,.096,-.3635);
   for(const sx of [-1,1])prof(g,[[.354,.097],[.373,.097],[.371,.113],[.366,.117],[.356,.113]],.0022,GM.steel,.0006,sx*.0078);tube(g,.0017,.014,GM.steel,0,.104,-.3635).rotation.x=0;
   bx(g,.008,.007,.03,GM.steel,0,.0235,-.375);bx(g,.01,.004,.008,GM.steel,0,.0215,-.388);bx(g,.006,.012,.006,GM.steel,0,.02,-.35);part(g,new T.TorusGeometry(.0085,.0016,6,14),GM.steel,0,.008,-.35,0,Math.PI/2);
   muzzleY=.037;muzzleF=muzzlePart(g,c.muzzle,.037,.56);u.mag=magPart(c.mag==='dual'?'standard':c.mag,.024,-.035,.062,.112,.135,.038,0);g.add(u.mag);if(c.mag==='dual'){/* two magazines clamped side by side */const m2=magPart('standard',.024,-.035,.062,.112,.135,.038,0);m2.position.set(.0285,-.012,0);u.mag.add(m2);for(const yy of [-.075,-.125])bx(u.mag,.062,.012,.062,GM.dark,.014,yy,-.1-(yy+.035)*-.2)}if(c.mag!=='drum')for(const f of [.074,.1])bx(u.mag,.0256,.05,.0035,GM.alu,0,-.066,-f);bx(g,.0385,.006,.02,GM.dark,0,.052,.322);gripPart(g,c.grip,-.0065,.24);
   sightY=sightPart(g,c.sight,.081,c.sight==='iron'?0:.03,-.06,.36);if(c.sight==='iron'){part(g,new T.TorusGeometry(.008,.0022,8,16),GM.poly,0,.101,.06);bx(g,.012,.016,.012,GM.poly,0,.09,.06);knob(g,.006,.006,GM.steel,.012,.092,.06,true)}
   u.right=[0,-.06,.05];if(c.grip==='vertical'){u.left=[0,-.06,-.24];u.leftPose='vgrip'}else if(c.grip==='stubby'){u.left=[0,-.045,-.24];u.leftPose='vgrip'}else if(c.grip==='light'||c.grip==='bipod'){u.left=[0,.037,-.3];u.leftR=.034}else if(c.grip==='angled'){u.left=[0,.014,-.235];u.leftR=.036}else{u.left=[0,.037,-.24];u.leftR=.034}eye=.2}
 if(id==='awp'){const st=c.finish==='black'?GM.green:body;
   profH(g,[[-.4,-.1],[-.4,.045],[-.385,.052],[-.25,.052],[-.2,.03],[-.1,.024],[-.08,.034],[.372,.034],[.386,.024],[.386,-.028],[.378,-.038],[.16,-.038],[.15,-.03],[0,-.034],[-.03,-.042],[-.062,-.112],[-.118,-.106],[-.11,-.06],[-.19,-.052],[-.27,-.112],[-.385,-.112]],
     [[[-.13,-.012],[-.18,-.012],[-.24,-.04],[-.25,-.07],[-.2,-.036],[-.135,-.04]]],.054,st,.01);                                                         /* thumbhole chassis stock */
   bx(g,.05,.165,.02,M.rubber,0,-.03,.41);bx(g,.052,.16,.006,GM.poly,0,-.03,.397);bx(g,.046,.026,.13,st,0,.064,.3);prof(g,[[-.385,-.108],[-.325,-.108],[-.332,-.134],[-.378,-.14]],.03,st,.006);for(const z of [.26,.34])tube(g,.005,.02,GM.steel,0,.05,z); /* butt pad, spacer, cheek piece */
   for(const f of [-.33,-.22,.06,.2,.29])for(const sx of [-1,1])knob(g,.005,.002,GM.steel,sx*.0276,f<0?.02:.006,-f,true);for(let f=.1;f<.36;f+=.045)bx(g,.056,.008,.026,GM.dark,0,.013,-f);bx(g,.0555,.0015,.36,GM.dark,0,-.012,-.2);for(const sx of [-1,1])knob(g,.006,.0015,GM.dark,sx*.0276,-.02,-.36,true);
   tube(g,.021,.25,GM.slide,0,.05,-.035);bx(g,.013,.012,.062,GM.dark,.0165,.058,-.05);tube(g,.016,.032,GM.steel,0,.05,.105);                           /* action, port, bolt shroud */
   const bolt=new T.Group();g.add(bolt);u.bolt=bolt;part(bolt,new T.CylinderGeometry(.0055,.0055,.055,10),GM.steel,.036,.04,.08,0,0,1.1);part(bolt,new T.SphereGeometry(.014,16,12),GM.poly,.062,.027,.08);tube(bolt,.0125,.05,GM.steel,0,.05,.082);
   profH(g,[[0,-.03],[.076,-.028],[.076,-.036],[.07,-.064],[.01,-.066],[0,-.05]],[[[.008,-.04],[.066,-.038],[.062,-.057],[.013,-.058]]],.012,GM.alu,.002);prof(g,[[.03,-.036],[.036,-.036],[.034,-.046],[.038,-.053],[.034,-.054],[.029,-.046]],.006,GM.steel,.001);
   u.mag=magPart(c.mag,.03,-.03,.082,.15,.06,0,0);g.add(u.mag);tube(g,.016,.1,GM.slide,0,.05,-.21);part(g,new T.CylinderGeometry(.0115,.0145,.42,20),GM.slide,0,.05,-.47,-Math.PI/2);tube(g,.0075,.024,GM.steel,0,-.004,-.392);tube(g,.0045,.026,GM.dark,0,-.004,-.393);
   muzzleY=.05;muzzleF=muzzlePart(g,c.muzzle,.05,.68);gripPart(g,c.grip,-.014,.28);rail(g,.071,-.08,.16,GM.alu);if(c.sight==='iron')bx(g,.012,.03,.014,GM.slide,0,.066,-.66);
   sightY=sightPart(g,c.sight,.079,c.sight==='iron'?0:.04,-.06,.66);u.right=[0,-.062,.095];u.left=[0,.006,-.2];u.leftR=.03;eye=.23}
 if(id==='pump'){/* Mossberg 590 pattern: synthetic stock with a ventilated pad, tang safety, ribbed forend on twin action bars, full-length magazine tube, bead sight */
   const metal=c.finish==='chrome'?M.chrome:GM.slide,furn=c.stock==='wood'?GM.wood:body,tl=c.mag==='extended'?.5:.44,by=.047,ty=.014;
   prof(g,[[-.1,-.014],[.132,-.014],[.137,-.006],[.137,.056],[.13,.065],[-.07,.065],[-.1,.05]],.04,metal,.008);                                           /* receiver */
   bx(g,.002,.021,.072,GM.dark,.0204,.036,-.03);bx(g,.0015,.017,.05,GM.steel,.0202,.036,-.02);bx(g,.03,.004,.07,GM.steel,0,-.0145,-.045);                     /* ejection port, bolt, shell elevator */
   bx(g,.011,.004,.016,GM.steel,0,.0665,.078);for(let k=0;k<4;k++)bx(g,.0115,.0012,.0016,GM.dark,0,.069,.072+k*.004);part(g,new T.CircleGeometry(.0022,10),glow(0xd02a1c),0,.0669,.064,-Math.PI/2); /* tang safety */
   for(const[f,y]of [[-.03,.02],[.06,.004],[.1,.03]])knob(g,.0035,.0408,GM.steel,0,y,-f,true);
   profH(g,[[-.098,-.014],[.03,-.014],[.024,-.03],[.01,-.05],[-.06,-.052],[-.085,-.04]],[[[-.07,-.02],[.014,-.02],[.004,-.043],[-.058,-.045]]],.02,GM.poly,.003);            /* trigger guard */
   prof(g,[[-.03,-.02],[-.024,-.02],[-.026,-.03],[-.021,-.04],[-.026,-.041],[-.032,-.03]],.006,GM.steel,.001);bx(g,.004,.008,.012,GM.steel,-.0115,-.047,.075);          /* trigger, action release */
   if(c.mag==='saddle'){/* side saddle: six spare shells on the left of the receiver */bx(g,.004,.034,.14,GM.poly,-.0225,.016,-.03);for(let k=0;k<6;k++){part(g,new T.CylinderGeometry(.0098,.0098,.05,10),M.red,-.0335,.018,.03-k*.024);part(g,new T.CylinderGeometry(.0101,.0101,.011,10),GM.brass,-.0335,-.0065,.03-k*.024);bx(g,.014,.014,.006,GM.poly,-.031,.016,.03-k*.024+.011)}}
   if(c.stock==='pistolgrip'){/* no shoulder stock at all, just a grip */prof(g,[[-.098,.05],[-.125,.04],[-.142,.012],[-.2,-.098],[-.152,-.112],[-.118,-.05],[-.098,-.014]],.038,furn,.012);for(const sx of [-1,1])for(let k=0;k<6;k++)bx(g,.0012,.03,.0022,GM.dark,sx*.0188,-.04-k*.008,.135+k*.006,.5)}
   else{profH(g,[[-.098,.05],[-.14,.036],[-.2,.03],[-.405,.02],[-.405,-.108],[-.375,-.112],[-.21,-.058],[-.172,-.082],[-.128,-.074],[-.098,-.014]],[],.04,furn,.013);             /* stock: straight comb, pistol-grip wrist */
   for(const sx of [-1,1])for(let k=0;k<6;k++)bx(g,.0012,.03,.0022,GM.dark,sx*.0196,-.045-k*.001,.135+k*.007,.5);                                                 /* grip chequering */
   bx(g,.041,.13,.006,GM.poly,0,-.045,.408,.035);bx(g,.042,.132,.026,M.rubber,0,-.045,.424,.035);for(const y of [-.085,-.045,-.005])bx(g,.0435,.014,.01,GM.dark,0,y,.424,.035);   /* spacer, ventilated recoil pad */
   knob(g,.004,.012,GM.steel,0,-.094,.33);part(g,new T.TorusGeometry(.008,.0016,6,14),GM.steel,0,-.106,.33,0,Math.PI/2)}                                        /* rear sling stud */
   tube(g,.0122,.52,metal,0,by,-.39);tube(g,.0135,.02,metal,0,by,-.14);tube(g,.0095,.004,GM.dark,0,by,-.6505);                                                 /* barrel */
   tube(g,.0138,tl,metal,0,ty,-.13-tl/2);tube(g,.0162,.024,GM.steel,0,ty,-.13-tl-.008);for(let k=0;k<10;k++)bx(g,.0025,.033,.02,GM.steel,0,ty,-.13-tl-.008,0,0,k*.314);
   knob(g,.0035,.012,GM.steel,0,ty-.02,-.13-tl-.008);part(g,new T.TorusGeometry(.008,.0016,6,14),GM.steel,0,ty-.033,-.13-tl-.008,0,Math.PI/2);                    /* magazine cap and front swivel */
   bx(g,.012,.04,.012,metal,0,(by+ty)/2,-.13-tl+.03);tube(g,.0142,.012,metal,0,by,-.13-tl+.03);                                                                 /* barrel lug */
   const pm=new T.Group();g.add(pm);u.pump=pm;{const pts=[[.016,.212],[.026,.212],[.029,.219]];for(let i=0;i<13;i++){const f=.225+i*.0125;pts.push([.0295,f],[.0295,f+.008],[.0268,f+.0095],[.0268,f+.0115])}pts.push([.0285,.39],[.025,.397],[.016,.397]);
     const fe=lathe(pm,pts,furn,0,ty+.006,0,22);fe.scale.set(.95,1.12,1);for(const sx of [-1,1])bx(pm,.003,.009,.115,GM.steel,sx*.0165,ty+.004,-.172)}                 /* ribbed forend, action bars */
   gripPart(pm,c.grip,-.02,.3);muzzleY=by;muzzleF=muzzlePart(g,c.muzzle,by,.65);
   if(c.sight==='iron'){/* bead on a ramp tall enough to clear the receiver, with a shallow sighting groove along the receiver top: you look over the action at the bead, not down the bore */
     prof(g,[[.615,by+.011],[.648,by+.011],[.646,by+.024],[.632,by+.024]],.007,metal,.001);part(g,new T.SphereGeometry(.0036,12,10),GM.brass,0,by+.0272,-.64);bx(g,.0035,.0006,.19,GM.dark,0,.0652,-.03);sightY=by+.0285}
   else if(c.sight==='ghost')sightY=sightPart(g,'ghost',.066,0,-.06,.63);
   else{rail(g,.066,-.05,.1,GM.alu);sightY=sightPart(g,c.sight,.076,.02,-.05,.63)}
   u.mag=new T.Group();g.add(u.mag);u.right=[0,-.05,.125];u.left=[0,ty+.006,-.3];u.leftR=.03;u.leftParent=pm;eye=.2}
 const trig=(f,y)=>prof(g,[[f,y],[f+.006,y],[f+.004,y-.01],[f+.008,y-.018],[f+.004,y-.019],[f-.001,y-.01]],.006,GM.steel,.001);
 if(id==='deagle'){/* Desert Eagle: fixed barrel with a triangular rib, short slide at the back, deep slab-sided frame */
   const top=c.finish==='chrome'?M.chrome:GM.slide,slide=new T.Group();g.add(slide);u.slide=slide;
   prof(slide,[[-.074,.03],[.07,.03],[.07,.066],[-.066,.066],[-.076,.056]],.031,top,.004);for(let f=-.066;f<-.03;f+=.006)for(const sx of [-1,1])bx(slide,.0012,.028,.003,GM.dark,sx*.0157,.048,-f);
   bx(slide,.014,.002,.032,GM.dark,.006,.0655,-.02);bx(slide,.002,.014,.032,GM.dark,.0157,.058,-.02);bx(slide,.009,.006,.012,GM.steel,0,.05,.08,.5);
   prof(g,[[.07,.03],[.205,.03],[.205,.056],[.196,.069],[.07,.069]],.029,top,.004);for(let k=0;k<7;k++)bx(g,.016,.003,.006,GM.dark,0,.0705,-.085-k*.016);tube(g,.0092,.006,GM.dark,0,.047,-.2065);tube(g,.0065,.008,GM.dark,0,.047,-.2075);
   profH(g,[[-.078,.03],[.205,.03],[.205,.012],[.115,.004],[.078,.004],[.073,-.03],[.064,-.038],[.012,-.038],[.004,-.028],[-.004,-.056],[-.03,-.128],[-.102,-.128],[-.092,-.09],[-.078,-.05],[-.068,-.02],[-.088,.0],[-.096,.018]],
     [[[.012,-.004],[.062,-.004],[.06,-.028],[.052,-.032],[.02,-.032],[.012,-.02]]],.032,body,.005);trig(.03,-.004);
   for(const sx of [-1,1]){bx(g,.002,.078,.042,GM.dark,sx*.0168,-.078,.053,-.25);knob(g,.004,.002,GM.steel,sx*.0178,-.078,.053,true);bx(g,.003,.008,.018,GM.steel,sx*.0168,.05,.058);bx(g,.003,.006,.012,GM.steel,sx*.0168,.018,-.05)}
   bx(g,.033,.008,.066,body,0,-.131,.066);u.mag=magPart(c.mag,.023,-.075,-.066,-.022,c.mag==='standard'?.04:.08,0,.4);g.add(u.mag);
   muzzleY=.047;muzzleF=muzzlePart(g,c.muzzle,.047,.21);gripPart(g,c.grip,.004,.15);
   sightY=c.sight==='iron'?sightPart(g,'iron',.069,0,-.06,.195,true):sightPart(g,c.sight,.072,.12,-.06,.195,true);u.right=[0,-.064,.046];u.left=[-.034,-.082,.03];eye=.33}
 if(id==='mp5'){/* MP5A2: round receiver, cocking tube over the barrel, slim forend, fixed stock, curved magazine */
   const rc=c.finish==='chrome'?M.chrome:GM.slide;
   prof(g,[[-.12,.02],[.135,.02],[.135,.062],[.125,.071],[-.11,.071],[-.12,.06]],.037,rc,.01);bx(g,.002,.016,.05,GM.dark,.0187,.05,-.03);
   profH(g,[[-.115,.022],[.064,.022],[.064,-.012],[.052,-.032],[-.002,-.034],[-.02,-.02],[-.03,-.024],[-.052,-.112],[-.098,-.102],[-.078,-.03],[-.115,-.02]],[[[-.012,-.008],[.042,-.008],[.04,-.026],[-.008,-.028]]],.033,body,.005);trig(.012,-.008);
   for(const sx of [-1,1]){knob(g,.005,.003,GM.steel,sx*.0175,.0,-.035,true);bx(g,.002,.006,.022,GM.steel,sx*.0175,.004,-.02,0,0,0)}
   prof(g,[[.135,.006],[.305,.012],[.305,.058],[.135,.062]],.042,body,.012);for(let k=0;k<5;k++)for(const sx of [-1,1])bx(g,.002,.02,.008,GM.dark,sx*.0212,.034,-.165-k*.028);
   tube(g,.0115,.21,rc,0,.068,-.225);tube(g,.013,.012,rc,0,.068,-.33);u.charge=knob(g,.006,.02,GM.steel,-.028,.068,-.27,true);bx(g,.004,.012,.07,GM.dark,-.0118,.068,-.25);
   tube(g,.0078,.1,GM.steel,0,.036,-.35);for(let k=0;k<3;k++)tube(g,.0095,.004,GM.steel,0,.036,-.378-k*.008);part(g,new T.TorusGeometry(.0135,.003,8,18),rc,0,.086,-.318);bx(g,.012,.03,.016,rc,0,.06,-.318);
   knob(g,.012,.016,rc,0,.079,.088);prof(g,[[-.12,.066],[-.34,.058],[-.352,.05],[-.352,-.062],[-.332,-.066],[-.2,.0],[-.12,.012]],.034,body,.009);bx(g,.036,.118,.01,M.rubber,0,-.006,.357);
   u.mag=magPart(c.mag,.021,-.012,.072,.108,.15,.034,0);g.add(u.mag);muzzleY=.036;muzzleF=muzzlePart(g,c.muzzle,.036,.4);gripPart(g,c.grip,.006,.22);
   if(c.sight==='iron')sightY=sightPart(g,'iron',.07,0,-.088,.318);else{rail(g,.072,-.07,.1,GM.alu);sightY=sightPart(g,c.sight,.082,.0,-.088,.318)}
   u.right=[0,-.06,.045];if(c.grip==='vertical'||c.grip==='stubby'){u.left=[0,c.grip==='stubby'?-.03:-.045,-.22];u.leftPose='vgrip'}else{u.left=[0,.036,-.215];u.leftR=.036}eye=.2}
 if(id==='ak'){/* AK-47: stamped receiver with a ribbed dust cover, wood furniture, gas tube over the barrel, banana magazine */
   const wood=c.finish==='black'?GM.wood:body,rc=c.finish==='chrome'?M.chrome:GM.slide;
   prof(g,[[-.1,.0],[.14,.0],[.14,.05],[-.1,.05]],.035,rc,.004);prof(g,[[-.1,.05],[.132,.05],[.126,.066],[.06,.073],[-.09,.071],[-.1,.06]],.033,rc,.01);for(let k=0;k<4;k++)bx(g,.034,.002,.006,GM.dark,0,.0725,.06-k*.035);
   u.charge=bx(g,.022,.008,.012,GM.steel,.026,.052,-.04);bx(g,.002,.014,.075,GM.dark,.0178,.05,-.03);bx(g,.002,.008,.08,GM.steel,.0182,.022,.012,.06);knob(g,.004,.003,GM.steel,.0182,.02,.05,true);
   prof(g,[[-.042,.0],[-.012,.0],[-.03,-.104],[-.072,-.098]],.029,wood,.007);profH(g,[[-.012,0],[.072,0],[.068,-.038],[.0,-.042]],[[[-.004,-.006],[.062,-.006],[.06,-.032],[.002,-.034]]],.012,GM.steel,.001);trig(.02,-.006);bx(g,.01,.03,.004,GM.steel,0,-.024,-.074);
   prof(g,[[-.1,.046],[-.34,.02],[-.352,.012],[-.352,-.088],[-.332,-.092],[-.1,.002]],.035,wood,.009);bx(g,.037,.104,.006,GM.steel,0,-.038,.354);part(g,new T.TorusGeometry(.008,.0016,6,14),GM.steel,-.019,-.03,.3,0,Math.PI/2);
   prof(g,[[.14,.0],[.305,.006],[.305,.042],[.14,.046]],.042,wood,.012);prof(g,[[.15,.05],[.285,.05],[.285,.073],[.15,.073]],.031,wood,.011);for(const sx of [-1,1])for(let k=0;k<2;k++)bx(g,.002,.012,.03,GM.dark,sx*.0212,.024,-.19-k*.06);
   tube(g,.0082,.31,GM.steel,0,.028,-.445);tube(g,.0072,.15,GM.steel,0,.06,-.36);bx(g,.018,.048,.022,rc,0,.045,-.42);tube(g,.0022,.27,GM.steel,0,.012,-.45);
   prof(g,[[.522,.036],[.552,.036],[.548,.066],[.544,.092],[.53,.092],[.526,.066]],.012,rc,.002);for(const sx of [-1,1])bx(g,.002,.016,.012,rc,sx*.0075,.094,-.537);bx(g,.0026,.014,.0026,GM.steel,0,.091,-.537);
   bx(g,.014,.01,.02,rc,0,.078,-.11);bx(g,.01,.004,.07,rc,0,.079,-.15,-.04);bx(g,.012,.01,.004,rc,0,.086,-.118);
   u.mag=magPart(c.mag,.025,0,.076,.128,.175,.08,0);g.add(u.mag);for(const f of [.09,.115])bx(u.mag,.0262,.06,.003,GM.dark,0,-.07,-f-.02,.42);
   muzzleY=.028;muzzleF=muzzlePart(g,c.muzzle==='flashhider'?'none':c.muzzle,.028,.6);if(c.muzzle==='flashhider'){/* slant brake */const sb=tube(g,.011,.03,GM.steel,0,.028,-.612);bx(g,.024,.024,.004,GM.steel,0,.028,-.63,.5)}gripPart(g,c.grip,.0,.235);
   if(c.sight==='iron')sightY=.0935;else{bx(g,.004,.03,.11,rc,-.0195,.04,-.02);bx(g,.03,.008,.012,rc,-.008,.078,-.02);rail(g,.08,-.06,.08,GM.alu);sightY=sightPart(g,c.sight,.09,.0,-.06,.53)}
   u.right=[0,-.052,.05];if(c.grip==='vertical'||c.grip==='stubby'){u.left=[0,c.grip==='stubby'?-.04:-.055,-.235];u.leftPose='vgrip'}else{u.left=[0,.024,-.22];u.leftR=.036}eye=.21}
 if(id==='m1014'){/* Benelli M1014: gas-operated semi-automatic, pistol-grip stock, ghost-ring sights, full-length tube */
   const metal=c.finish==='chrome'?M.chrome:GM.slide,by=.047,ty=.014;
   prof(g,[[-.1,-.014],[.14,-.014],[.14,.058],[.13,.066],[-.08,.066],[-.1,.05]],.04,metal,.008);bx(g,.002,.02,.07,GM.dark,.0204,.036,-.03);u.charge=bx(g,.018,.008,.012,GM.steel,.028,.036,-.05);bx(g,.03,.004,.07,GM.steel,0,-.0145,-.045);
   prof(g,[[-.052,-.014],[-.02,-.014],[-.04,-.114],[-.084,-.108]],.031,body,.007);profH(g,[[-.02,-.014],[.062,-.014],[.058,-.05],[-.01,-.054]],[[[-.012,-.02],[.052,-.02],[.05,-.044],[-.006,-.046]]],.014,GM.poly,.002);trig(.012,-.02);
   profH(g,[[-.1,.05],[-.36,.04],[-.372,.03],[-.372,-.084],[-.352,-.088],[-.1,-.014]],[[[-.15,.022],[-.33,.014],[-.33,-.055]]],.036,body,.009);bx(g,.038,.122,.016,M.rubber,0,-.026,.38);
   tube(g,.0122,.5,metal,0,by,-.39);tube(g,.0138,.4,metal,0,ty,-.34);tube(g,.0158,.02,GM.steel,0,ty,-.548);bx(g,.012,.04,.012,metal,0,(by+ty)/2,-.5);
   prof(g,[[.14,-.008],[.37,-.004],[.37,.04],[.14,.044]],.047,body,.014);for(let k=0;k<6;k++)for(const sx of [-1,1])bx(g,.002,.006,.022,GM.dark,sx*.0237,.018,-.17-k*.032);
   rail(g,.067,-.06,.1,GM.alu);muzzleY=by;muzzleF=muzzlePart(g,c.muzzle,by,.64);gripPart(g,c.grip,-.008,.26);
   sightY=c.sight==='iron'?sightPart(g,'ghost',.072,0,-.075,.62):sightPart(g,c.sight,.077,.02,-.05,.62);
   u.mag=new T.Group();g.add(u.mag);u.right=[0,-.066,.066];u.left=[0,.018,-.25];u.leftR=.04;eye=.2}
 if(id==='m249'){/* M249 SAW: belt box under the receiver, feed cover, heat shield, carry handle, folded bipod, tube stock */
   const rc=c.finish==='chrome'?M.chrome:GM.slide;
   prof(g,[[-.12,-.012],[.2,-.012],[.2,.058],[.19,.068],[-.11,.068],[-.12,.058]],.048,rc,.006);prof(g,[[-.085,.068],[.125,.068],[.115,.086],[-.075,.086]],.046,rc,.005);bx(g,.004,.01,.03,GM.steel,.025,.078,-.1);
   u.charge=bx(g,.02,.008,.014,GM.steel,.032,.03,-.06);bx(g,.002,.006,.14,GM.dark,.0245,.03,-.02);
   prof(g,[[-.06,-.012],[-.03,-.012],[-.05,-.116],[-.094,-.11]],.031,body,.007);profH(g,[[-.03,-.012],[.05,-.012],[.046,-.048],[-.02,-.052]],[[[-.022,-.018],[.04,-.018],[.038,-.042],[-.016,-.044]]],.014,GM.steel,.002);trig(.004,-.018);
   for(const y of [.05,-.002])tube(g,.008,.25,rc,0,y,.245);bx(g,.02,.066,.012,rc,0,.024,.2);bx(g,.042,.135,.022,body,0,.012,.38);bx(g,.044,.12,.008,M.rubber,0,.012,.395);
   prof(g,[[.2,-.006],[.43,-.002],[.43,.038],[.2,.042]],.052,body,.014);prof(g,[[.21,.05],[.42,.05],[.42,.07],[.21,.07]],.034,rc,.008);for(let k=0;k<7;k++)bx(g,.036,.004,.012,GM.dark,0,.0705,-.235-k*.028);
   tube(g,.0115,.44,GM.steel,0,.04,-.5);tube(g,.007,.27,GM.steel,0,.014,-.44);bx(g,.02,.04,.022,rc,0,.03,-.58);
   prof(g,[[.225,.07],[.3,.104],[.35,.104],[.35,.094],[.304,.094],[.25,.07]],.012,rc,.003);for(const sx of [-1,1])tube(g,.005,.23,rc,sx*.016,.0,-.5);bx(g,.05,.014,.02,rc,0,.004,-.6);
   bx(g,.012,.046,.014,rc,0,.066,-.69);for(const sx of [-1,1])bx(g,.002,.014,.012,rc,sx*.007,.094,-.69);bx(g,.0026,.012,.0026,GM.steel,0,.092,-.69);bx(g,.02,.012,.02,rc,0,.092,.06);
   u.mag=new T.Group();g.add(u.mag);bx(u.mag,.085,.1,.13,GM.green,-.012,-.066,-.07);bx(u.mag,.087,.012,.132,GM.dark,-.012,-.012,-.07);for(let k=0;k<6;k++){bx(u.mag,.011,.011,.034,GM.brass,-.05+k*.002,.004+k*.011,-.07);bx(u.mag,.006,.006,.012,GM.steel,-.05+k*.002,.004+k*.011,-.094)}
   muzzleY=.04;muzzleF=muzzlePart(g,c.muzzle,.04,.72);gripPart(g,c.grip,-.006,.31);
   if(c.sight==='iron')sightY=.1;else{rail(g,.087,-.07,.11,GM.alu);sightY=sightPart(g,c.sight,.097,.02,-.06,.69)}
   u.right=[0,-.072,.06];if(c.grip==='vertical'||c.grip==='stubby'){u.left=[0,c.grip==='stubby'?-.04:-.055,-.31];u.leftPose='vgrip'}else{u.left=[0,.018,-.31];u.leftR=.042}eye=.22}
 if(id==='rpg'){/* RPG-7: steel tube with a wooden heat guard, flared venturi, two grips, the rocket sitting in the muzzle */
   const metal=c.finish==='chrome'?M.chrome:GM.green,my=.04;
   tube(g,.021,.62,metal,0,my,-.04);tube(g,.0275,.26,GM.wood,0,my,.14);for(const z of [.02,.26])tube(g,.029,.012,GM.steel,0,my,z);
   lathe(g,[[.021,-.27],[.027,-.3],[.03,-.36],[.046,-.45],[.05,-.47],[.044,-.47],[.026,-.36],[.02,-.3],[.021,-.27]],metal,0,my,0,20);tube(g,.024,.02,GM.steel,0,my,-.35);
   prof(g,[[.0,.02],[.032,.02],[.016,-.085],[-.022,-.08]],.027,body,.006);profH(g,[[.03,.02],[.09,.02],[.086,-.014],[.036,-.018]],[[[.036,.014],[.082,.014],[.08,-.008],[.04,-.01]]],.012,GM.steel,.001);trig(.05,.014);
   prof(g,[[-.14,.02],[-.11,.02],[-.124,-.085],[-.16,-.08]],.027,GM.wood,.006);bx(g,.02,.03,.05,GM.steel,0,.01,-.03);
   bx(g,.012,.05,.014,GM.steel,0,my+.045,-.01);bx(g,.004,.016,.004,GM.steel,0,my+.074,-.01);bx(g,.012,.044,.014,GM.steel,0,my+.042,-.3);bx(g,.003,.016,.003,GM.steel,0,my+.07,-.3);
   u.mag=new T.Group();g.add(u.mag);lathe(u.mag,[[0,.36],[.019,.36],[.019,.42],[.042,.47],[.044,.56],[.03,.64],[.012,.7],[.004,.72],[0,.72]],GM.green,0,my,0,18);tube(u.mag,.0195,.012,GM.steel,0,my,-.39);
   muzzleY=my;muzzleF=.72;sightY=my+.082;u.right=[0,-.03,-.016];u.left=[0,-.03,.125];u.leftPose='vgrip';eye=.16}
 if(id==='taser'){/* stun gun: blocky yellow body, black cartridge with two probe ports, pistol frame */
   const yl=GM.taserY||(GM.taserY=flat('#f0c000',.5,.15));
   prof(g,[[-.05,.014],[.085,.014],[.085,.06],[.076,.066],[-.044,.066],[-.052,.052]],.036,yl,.006);bx(g,.037,.004,.1,GM.dark,0,.066,-.016);for(let k=0;k<3;k++)for(const sx of [-1,1])bx(g,.002,.034,.007,GM.dark,sx*.0182,.04,.03-k*.016,0,0,sx*.0);
   profH(g,[[-.05,.016],[.07,.016],[.066,-.03],[.012,-.034],[.004,-.024],[-.004,-.05],[-.026,-.112],[-.082,-.112],[-.074,-.08],[-.058,-.04]],[[[.012,-.002],[.056,-.002],[.054,-.024],[.02,-.026]]],.031,GM.poly,.005);trig(.03,-.002);
   for(const sx of [-1,1])bx(g,.002,.05,.03,GM.rtf||GM.dark,sx*.016,-.07,.046,-.3);bx(g,.006,.004,.012,glow(0x39ff6a),0,.068,.03);part(g,new T.CircleGeometry(.004,10),glow(0xff2a1a),0,.02,-.0862);
   u.mag=new T.Group();g.add(u.mag);bx(u.mag,.034,.036,.03,GM.dark,0,.038,-.1);for(const sx of [-1,1]){bx(u.mag,.008,.008,.002,glow(0xf0c000),sx*.008,.044,-.1155);bx(u.mag,.004,.004,.006,GM.steel,sx*.008,.044,-.117)}
   muzzleY=.044;muzzleF=.116;sightY=sightPart(g,'iron',.066,0,-.03,.07,true);u.right=[0,-.052,.04];u.left=[-.028,-.068,.026];eye=.3}
 if(id==='sw500'){/* Smith & Wesson Model 500, 4 inch: stainless X-frame, fluted five-shot cylinder, full underlug barrel with compensator ports, black rubber grip, red-ramp front sight */
   const SS=GM.stainless||(GM.stainless=flat('#c6c9cd',.3,.92,{envMapIntensity:1.3})),st=c.finish==='black'?SS:c.finish==='chrome'?M.chrome:body,by=.052,cy=.035;
   profH(g,[[-.026,.071],[.086,.071],[.086,.012],[.074,.002],[.068,-.004],[.064,-.03],[.054,-.038],[.012,-.038],[.002,-.03],[-.004,-.012],[-.02,-.02],[-.03,-.05],[-.06,-.05],[-.066,-.01],[-.06,.02],[-.062,.034],[-.04,.046],[-.03,.06]],
     [[[.012,.006],[.079,.006],[.079,.064],[.012,.064]],[[.01,-.006],[.058,-.006],[.056,-.028],[.048,-.032],[.016,-.032],[.01,-.022]]],.02,st,.002);trig(.03,-.006);                 /* frame: top strap, recoil shield, cylinder window, trigger guard */
   prof(g,[[.086,.024],[.184,.024],[.19,.03],[.19,.063],[.186,.068],[.086,.068]],.022,st,.006);tube(g,.0068,.004,GM.dark,0,by,-.1935);                                           /* barrel with full underlug */
   for(const sx of [-1,1])for(const f of [.168,.18])bx(g,.0045,.003,.0075,GM.dark,sx*.0068,.0708,-f,0,0,-sx*.55);                                                                 /* compensator ports */
   for(let k=0;k<9;k++)bx(g,.0075,.0012,.003,GM.dark,0,.0731,-.094-k*.0068);                                                                                                       /* rib serrations */
   /* the cylinder hangs on a crane (yoke) pivoted low on the left of the frame; the whole arm swings out with it. Centre pin into the recoil shield, ejector rod into the underlug */
   const arm=new T.Group();arm.position.set(-.006,.011,-.0455);g.add(arm);u.cylArm=arm;
   const cyl=new T.Group();cyl.position.set(.006,cy-.011,0);cyl.userData.isCyl=true;arm.add(cyl);u.cyl=cyl;part(cyl,new T.CylinderGeometry(.0262,.0262,.064,30),st,0,0,0,Math.PI/2);u.rounds=[];
   for(let k=0;k<5;k++){const a=k/5*6.2832,b=a+.6283,sx=Math.sin(a)*.0175,sy=Math.cos(a)*.0175;part(cyl,new T.CylinderGeometry(.0066,.0066,.0652,12),GM.dark,sx,sy,0,Math.PI/2);
     const rd=new T.Group();rd.position.set(sx,sy,0);cyl.add(rd);u.rounds.push(rd);part(rd,new T.CylinderGeometry(.0074,.0074,.002,14),GM.brass,0,0,.0326,Math.PI/2);part(rd,new T.CylinderGeometry(.0026,.0026,.0024,8),GM.steel,0,0,.0332,Math.PI/2);part(rd,new T.CylinderGeometry(.0062,.0062,.04,10),GM.brass,0,0,.012,Math.PI/2);
     bx(cyl,.0125,.0012,.034,GM.steel,Math.sin(b)*.0259,Math.cos(b)*.0259,-.015,0,0,-b);bx(cyl,.004,.0012,.005,GM.dark,Math.sin(a)*.0259,Math.cos(a)*.0259,.024,0,0,-a)}
   u.star=part(cyl,new T.CylinderGeometry(.0085,.0085,.003,5),GM.steel,0,0,.033,Math.PI/2);                                                                                      /* ejector star */
   u.rod=new T.Group();cyl.add(u.rod);tube(u.rod,.0032,.05,GM.steel,0,0,-.056);tube(u.rod,.0046,.008,GM.steel,0,0,-.079);tube(cyl,.0034,.01,GM.steel,0,0,.037);                  /* ejector rod with its knurled tip, centre pin */
   u.crane=bx(arm,.0075,.032,.0055,st,.003,.012,-.0352);tube(arm,.0044,.034,st,0,0,-.05);                                                                                         /* crane arm and yoke barrel */
   part(g,new T.CylinderGeometry(.0235,.0235,.003,24),st,0,cy,-.0118,Math.PI/2);tube(g,.0088,.006,st,0,by,-.0822);                                                                /* recoil shield, forcing cone */
   prof(g,[[-.03,.048],[-.034,.063],[-.05,.068],[-.056,.064],[-.044,.058],[-.04,.044]],.007,st,.001);bx(g,.003,.007,.012,st,-.0112,.04,.006);                                     /* hammer spur, thumb latch */
   prof(g,[[-.064,.012],[-.012,-.012],[-.002,-.036],[-.01,-.05],[-.006,-.064],[-.016,-.08],[-.012,-.094],[-.024,-.112],[-.032,-.128],[-.085,-.122],[-.088,-.09],[-.078,-.04],[-.068,-.004]],.03,M.rubber,.007);   /* finger-groove rubber grip */
   for(const sx of [-1,1])knob(g,.004,.002,SS,sx*.0152,-.07,.05,true);
   u.mag=new T.Group();g.add(u.mag);muzzleY=by;muzzleF=.196;
   if(c.sight==='iron'){bx(g,.013,.004,.03,GM.dark,0,.0745,.012);for(const sx of [-1,1])bx(g,.0055,.008,.004,GM.dark,sx*.0055,.0795,.024);bx(g,.0165,.003,.004,GM.dark,0,.076,.024);
     prof(g,[[.16,.0725],[.19,.0725],[.188,.0825],[.183,.083]],.0036,GM.dark,.0006);bx(g,.0038,.001,.009,glow(0xff3a20),0,.0812,-.176,.446);sightY=.0832}
   else sightY=sightPart(g,c.sight,.0735,.03,-.02,.18,true);
   u.right=[0,-.066,.05];u.left=[-.034,-.084,.034];eye=.33}
 if(id==='hk91'){/* HK 91: long stamped receiver, cocking tube over the barrel, slim ventilated handguard, fixed stock, straight 20-round magazine, drum rear sight and hooded front post */
   const fur=c.finish==='olive'?GM.green:c.finish==='tan'?GM.fde:GM.poly,rc=c.finish==='chrome'?M.chrome:GM.slide,by=.04,ct=.066,sl=.092;
   prof(g,[[-.13,.018],[.21,.018],[.21,.06],[.2,.066],[-.12,.066],[-.13,.058]],.036,rc,.004);for(const f of [-.04,.02])bx(g,.0375,.003,.05,GM.dark,0,.05,-f);                      /* receiver with stamped ribs */
   bx(g,.002,.016,.06,GM.dark,.0185,.048,-.12);bx(g,.034,.05,.012,rc,0,.042,.134);                                                                                                 /* ejection port, end cap */
   prof(g,[[-.105,.02],[.066,.02],[.066,-.014],[-.1,-.014]],.032,GM.poly,.004);prof(g,[[-.074,-.012],[-.03,-.012],[-.054,-.118],[-.108,-.11]],.03,GM.poly,.007);                   /* trigger housing, grip */
   profH(g,[[-.03,-.016],[.066,-.016],[.064,-.05],[-.022,-.054]],[[[-.022,-.022],[.058,-.022],[.056,-.044],[-.016,-.048]]],.01,GM.poly,.001);trig(.02,-.022);
   knob(g,.006,.004,GM.steel,-.0185,.006,.03,true);bx(g,.002,.004,.022,GM.steel,-.0195,.008,.02);bx(g,.012,.02,.004,GM.steel,0,-.024,-.069);                                       /* selector, magazine paddle */
   bx(g,.032,.03,.07,rc,0,.006,-.105);const mg=new T.Group();g.add(mg);u.mag=mg;const ml=c.mag==='extended'?.19:c.mag==='drum'?.07:.125;
   bx(mg,.025,ml,.06,GM.steel,0,-.006-ml/2,-.105);for(const k of [.35,.65])bx(mg,.0262,.003,.061,GM.dark,0,-.006-ml*k,-.105);bx(mg,.028,.006,.064,GM.dark,0,-.006-ml,-.105);
   if(c.mag==='drum')part(mg,new T.CylinderGeometry(.062,.062,.05,24),GM.steel,0,-.13,-.1,0,0,Math.PI/2);
   {const hs=[];for(let k=0;k<5;k++){const f0=.232+k*.052;hs.push([[f0,.031],[f0+.036,.031],[f0+.036,.049],[f0,.049]])}profH(g,[[.21,.02],[.5,.024],[.5,.056],[.21,.058]],hs,.034,fur,.005)}   /* slim ventilated handguard */
   tube(g,.0085,.47,GM.steel,0,by,-.435);tube(g,.0105,.33,rc,0,ct,-.365);tube(g,.012,.014,rc,0,ct,-.525);                                                                          /* barrel, cocking tube */
   bx(g,.004,.008,.05,GM.dark,-.0105,ct,-.43);u.charge=part(g,new T.CylinderGeometry(.0045,.0045,.03,10),GM.poly,-.026,ct,-.455,0,0,Math.PI/2);                                             /* cocking slot and handle */
   bx(g,.016,.05,.022,rc,0,.06,-.535);part(g,new T.TorusGeometry(.0115,.0026,8,22),rc,0,sl,-.535);bx(g,.0028,.0125,.0028,GM.steel,0,sl-.0062,-.535);                               /* front sight tower: hooded post */
   bx(g,.022,.008,.03,rc,0,.072,.085);part(g,new T.CylinderGeometry(.0075,.0075,.01,16),GM.steel,0,.081,.085);                                                                    /* rear sight base and drum */
   prof(g,[[-.13,.064],[-.39,.058],[-.41,.046],[-.41,-.07],[-.39,-.074],[-.2,-.006],[-.13,.016]],.032,fur,.008);bx(g,.036,.125,.014,M.rubber,0,-.012,.424);                        /* fixed stock */
   muzzleY=by;if(!c.muzzle||c.muzzle==='none'){tube(g,.0105,.05,GM.steel,0,by,-.695);for(let a=0;a<4;a++)bx(g,.0035,.0225,.03,GM.dark,0,by,-.7,0,0,a*Math.PI/4);muzzleF=.72}else muzzleF=muzzlePart(g,c.muzzle,by,.67);
   gripPart(g,c.grip,.018,.36);
   if(c.sight==='iron'){part(g,new T.TorusGeometry(.0052,.0013,8,22),GM.steel,0,sl,.085);sightY=sl}
   else{bx(g,.03,.02,.1,rc,0,.078,-.025);rail(g,.09,-.03,.08,GM.alu);sightY=sightPart(g,c.sight,.1,.025,-.06,.535)}
   u.right=[0,-.064,.066];if(c.grip==='vertical'||c.grip==='stubby'){u.left=[0,c.grip==='stubby'?-.028:-.043,-.36];u.leftPose='vgrip'}else{u.left=[0,.04,-.34];u.leftR=.03}eye=.25}
 if(id==='m99'){/* Barrett M99: tan single-shot bullpup .50, bolt behind the grip, heavy fluted barrel, arrowhead muzzle brake, bipod, monopod, full-length rail */
   const st=c.finish==='black'?GM.fde:body,by=.05,rt=.0915;
   prof(g,[[-.34,.014],[.2,.014],[.222,.034],[.222,.07],[.21,.078],[-.34,.078]],.046,st,.006);prof(g,[[-.33,.016],[.13,.016],[.11,-.012],[-.3,-.012],[-.33,.0]],.034,st,.005);     /* receiver, lower chassis */
   for(const f of [-.24,-.1,.04,.16])for(const sx of [-1,1])knob(g,.004,.002,GM.dark,sx*.0235,.03,-f,true);
   bx(g,.05,.125,.028,M.rubber,0,.036,.358);bx(g,.048,.11,.008,GM.dark,0,.036,.343);part(g,new T.CylinderGeometry(.008,.008,.05,10),GM.dark,0,-.036,.3);part(g,new T.CylinderGeometry(.013,.013,.006,12),GM.dark,0,-.063,.3);   /* recoil pad, monopod */
   tube(g,.0245,.05,GM.slide,0,by,-.245);tube(g,.016,.56,GM.slide,0,by,-.52);for(let k=0;k<6;k++){const a=k/6*6.2832;bx(g,.0048,.0015,.36,GM.dark,Math.sin(a)*.0158,by+Math.cos(a)*.0158,-.5,0,0,-a)}   /* barrel nut, fluted barrel */
   {const R_=[[.795,.013],[.806,.013],[.812,.04],[.842,.04],[.846,.03],[.852,.04],[.878,.04],[.896,.016],[.902,.016]],L_=R_.slice().reverse().map(p=>[p[0],-p[1]]),hole=(a,b,s)=>[[a,s*.017],[b,s*.017],[b,s*.033],[a,s*.033]];
    const m=profH(g,R_.concat(L_),[hole(.819,.838,1),hole(.857,.874,1),hole(.819,.838,-1),hole(.857,.874,-1)],.034,GM.slide,.003);m.rotation.z=Math.PI/2;m.position.y=by;
    for(const sx of [-1,1])for(const f of [.827,.865])bx(g,.002,.02,.016,GM.dark,sx*.0428,by,-f);tube(g,.0075,.004,GM.dark,0,by,-.9035)}                                           /* arrowhead muzzle brake */
   prof(g,[[-.022,-.01],[.022,-.01],[-.004,-.112],[-.052,-.104]],.03,GM.poly,.007);profH(g,[[.02,-.01],[.1,-.01],[.098,-.046],[.03,-.05]],[[[.028,-.016],[.092,-.016],[.09,-.04],[.034,-.044]]],.01,GM.poly,.001);trig(.05,-.014);
   const bolt=new T.Group();g.add(bolt);u.bolt=bolt;tube(bolt,.012,.06,GM.steel,0,by,.2);part(bolt,new T.CylinderGeometry(.0055,.0055,.05,10),GM.steel,.04,by-.006,.2,0,0,Math.PI/2-.25);part(bolt,new T.SphereGeometry(.013,14,10),GM.poly,.066,by-.013,.2);
   bx(g,.004,.016,.1,GM.dark,.0232,by,.2);bx(g,.004,.02,.07,GM.dark,.0232,.052,.07);                                                                                               /* bolt slot, ejection port */
   if(c.grip==='bipod')gripPart(g,'bipod',.012,.2);else{bx(g,.05,.012,.03,GM.dark,0,.01,-.205);for(const sx of [-1,1]){limb(g,V3(sx*.022,.006,-.205),V3(sx*.1,-.2,-.235),.0075,.006,GM.dark);part(g,new T.CylinderGeometry(.011,.011,.012,10),M.rubber,sx*.102,-.205,-.236)}}
   rail(g,.082,-.26,.2,GM.alu);u.mag=new T.Group();g.add(u.mag);muzzleY=by;muzzleF=c.muzzle==='suppressor'||c.muzzle==='longsuppressor'?muzzlePart(g,c.muzzle,by,.905):.905;
   if(c.sight==='iron'){bx(g,.02,.008,.014,GM.dark,0,rt+.004,.06);part(g,new T.TorusGeometry(.0065,.0018,8,20),GM.dark,0,rt+.021,.06);for(const sx of [-1,1])bx(g,.003,.014,.01,GM.dark,sx*.0105,rt+.011,.06);
     bx(g,.02,.008,.014,GM.dark,0,rt+.004,-.18);bx(g,.0026,.014,.0026,GM.steel,0,rt+.014,-.18);for(const sx of [-1,1])bx(g,.0025,.02,.012,GM.dark,sx*.008,rt+.016,-.18,0,0,-sx*.2);sightY=rt+.021}
   else sightY=sightPart(g,c.sight,rt,.04,-.04,.2);
   u.right=[0,-.062,.02];u.left=[0,.022,-.155];u.leftR=.03;eye=.23}
 if(u.id==='g18'&&u.slide){/* fire selector on the left rear of the slide */knob(u.slide,.0042,.0022,GM.steel,-.0142,.047,.04,true);bx(u.slide,.0018,.003,.011,GM.steel,-.0148,.0485,.035,.5);bx(u.slide,.0012,.0022,.0022,glow(0xff3a2a),-.0146,.0535,.047);bx(u.slide,.0012,.0022,.0022,glow(0xf2f2ee),-.0146,.0405,.047)}
 if(id==='glock'){/* a chunkier pistol: everything a quarter wider */const inner=new T.Group();for(const o of g.children.slice())inner.add(o);inner.scale.x=1.26;g.add(inner);if(u.left)u.left[0]*=1.26}
 u.muzzle=V3(0,muzzleY,-muzzleF-.02);u.sightY=sightY;u.eye=eye;applyFinish(g,c.finish);g.userData=u;g.traverse(o=>{if(o.isMesh&&!o.userData.beam)o.castShadow=false});return g}
/* guns in other people's hands, on the ground and on display are baked down to a handful of meshes */
buildGun=function(id,c){const g=buildGunFull(id,c);mergeGroup(g,o=>o.userData.beam);return g};

/* ---------- hands ---------- */
const chain=(g,pts,r,mats)=>{for(let i=0;i<pts.length-1;i++)limb(g,pts[i],pts[i+1],r*(1-i*.07),r*(1-(i+1)*.07),mats[Math.min(i,mats.length-1)])};
function forearm(g,from,wrist,dir){limb(g,from,wrist,.027,.025,GM.glove);const elbow=wrist.clone().add(dir.clone().multiplyScalar(.72)),cuff=wrist.clone().lerp(elbow,.22);limb(g,wrist,cuff,.027,.033,GM.skin);limb(g,cuff,elbow,.042,.058,GM.sleeve);limb(g,cuff,cuff.clone().lerp(elbow,.08),.046,.047,GM.sleeve);limb(g,elbow,elbow.clone().add(dir.multiplyScalar(.6)),.058,.07,GM.sleeve)}
/* firing hand: three fingers close all the way round the grip, index on the trigger, thumb over the top */
function gripHand(side){const g=new T.Group(),Q=(x,y,z)=>V3(x*side,y,z);limb(g,Q(.024,-.012,.034),Q(.012,.014,-.002),.022,.02,GM.glove);
  for(let i=0;i<3;i++){const y=-.006-i*.018;chain(g,[Q(.024,y,.012),Q(.015,y-.004,-.026),Q(-.014,y-.006,-.028),Q(-.025,y-.007,-.006)],.0102,[GM.glove,GM.skin,GM.skin])}
  chain(g,[Q(.023,.014,.006),Q(.022,.026,-.034),Q(.02,.027,-.058)],.0105,[GM.glove,GM.skin]);chain(g,[Q(.004,.016,.026),Q(-.025,.022,-.006),Q(-.027,.022,-.03)],.014,[GM.glove,GM.skin]);
  forearm(g,Q(.022,-.012,.036),Q(.04,-.03,.082),Q(.14,-.17,.38));return g}
/* support hand cupping a fore-end of radius R, origin on the fore-end's axis: palm underneath, fingers up the far side, thumb up the near side */
function supportHand(side,R){const g=new T.Group(),Q=(x,y,z)=>V3(x*side,y,z),o=R-.02;limb(g,Q(.012,-(R+.02),.03),Q(.004,-(R+.016),-.024),.024,.022,GM.glove);
  for(let i=0;i<4;i++){const z=-.036+i*.021;chain(g,[Q(.004,-(R+.012),z),Q(-(R+.006)*.78,-R*.72,z),Q(-(R+.008),-.002,z),Q(-(R+.004)*.82,R*.7,z-.002)],.0105,[GM.glove,GM.skin,GM.skin])}
  chain(g,[Q(.02,-(R+.006),.028),Q(R+.01,-R*.2,0),Q(R+.005,R*.6,-.022)],.0135,[GM.glove,GM.skin]);forearm(g,Q(.012,-.042-o,.026),Q(.03,-.062-o,.062),Q(.2,-.2,.34));return g}
/* fist round a vertical foregrip, origin at the grip's centre */
function vgripHand(side){const g=new T.Group(),Q=(x,y,z)=>V3(x*side,y,z);limb(g,Q(.027,.032,.006),Q(.027,-.034,.008),.017,.016,GM.glove);limb(g,Q(.03,.02,.016),Q(.03,-.03,.02),.018,.017,GM.glove);
  for(let i=0;i<4;i++){const y=.032-i*.02;chain(g,[Q(.024,y,.008),Q(.022,y,-.014),Q(.005,y,-.028),Q(-.017,y,-.021),Q(-.024,y,0)],.0102,[GM.glove,GM.glove,GM.skin,GM.skin])}
  chain(g,[Q(.022,.04,.016),Q(.002,.046,.026),Q(-.019,.041,.014)],.013,[GM.glove,GM.skin]);forearm(g,Q(.032,-.012,.022),Q(.05,-.04,.07),Q(.2,-.2,.34));return g}
buildViewGun=function(id,cfg){const root=new T.Group(),gun=buildGunFull(id,cfg),u=gun.userData;root.add(gun);const r=gripHand(1);r.position.set(...u.right);gun.add(r);let l;
  if(GUNS[id].pistol){l=gripHand(-1);l.rotation.set(.1,.18,0)}else if(u.leftPose==='vgrip')l=vgripHand(-1);else l=supportHand(-1,u.leftR||.03);
  l.position.set(...u.left);(u.leftParent||gun).add(l);u.leftHand=l;root.userData=u;u.gun=gun;return root};

/* ---------- scope picture: solid black outside the glass, duplex reticle with mil dots, soft lens shading ---------- */
{const st=document.createElement('style');st.textContent='#scope{background:radial-gradient(circle at center,transparent 0,transparent 35.2vmin,rgba(0,0,0,.6) 35.6vmin,#000 36vmin,#000 100%)!important}#scope:before,#scope:after{display:none!important}#scope svg{position:absolute;left:50%;top:50%;width:72vmin;height:72vmin;transform:translate(-50%,-50%)}#scope i{position:absolute;inset:0;background:radial-gradient(circle at center,transparent 20vmin,rgba(0,0,0,.42) 35vmin,transparent 35.4vmin)}';document.head.appendChild(st);
 let s='<i></i><svg viewBox="-100 -100 200 200"><g stroke="#000" fill="#000">';for(const[a,b]of [[1,0],[0,1]]){s+=`<line x1="${-100*a}" y1="${-100*b}" x2="${100*a}" y2="${100*b}" stroke-width=".28"/>`;for(const d of [-1,1])s+=`<line x1="${d*100*a}" y1="${d*100*b}" x2="${d*34*a}" y2="${d*34*b}" stroke-width="1.7"/>`;for(const k of [-24,-18,-12,-6,6,12,18,24])s+=`<circle cx="${k*a}" cy="${k*b}" r=".62" stroke="none"/>`}
 $('scope').innerHTML=s+'</g></svg>'}
