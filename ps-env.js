'use strict';
/* Port Solano — environment add-on: destructible world, craters, water and swimming, vehicle fixes,
   new tank and helicopter models, rebuilt wildlife. Loaded after ps-world.js. */

/* =====================================================================================
   1. Every wall, crate, pane of glass and tree remembers where it lives inside the big
      batched meshes, so an explosion can take it out without rebuilding anything.
   ===================================================================================== */
{const _geo=World.prototype.geo;World.prototype.geo=function(...a){this._lastG=null;_geo.apply(this,a);const g=this._lastG;if(g){g.pc={L:1};(this.pcs||(this.pcs=[])).push(g.pc)}};
 const _box=World.prototype.box;World.prototype.box=function(x,y,z,w,h,d,mat,o={}){const n=this.col.length;this._lastG=null;_box.call(this,x,y,z,w,h,d,mat,o);const g=this._lastG,b=this.col.length>n?this.col[n]:null;
   if(g&&b&&!b.pad){const pc=g.pc;pc.L=0;pc.box=b;b.pc=pc;if(mat===M.glass){pc.glass=b.glass=true;if(!b.tag)b.tag={glass:true,hit:()=>breakGlass(b)}}}};
 World.prototype.finish=function(){this.lh=new Map();
   for(const e of this.batch.values()){let n=0;for(const g of e.list)n+=g.attributes.position.count;const Pp=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;const pend=[];
     for(const g of e.list){const c=g.attributes.position.count,pc=g.pc;Pp.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);
       if(pc){pc.at=o;pc.n=c;pend.push(pc);if(pc.L){g.computeBoundingBox();const bb=g.boundingBox;pc.x=(bb.min.x+bb.max.x)/2;pc.y=(bb.min.y+bb.max.y)/2;pc.z=(bb.min.z+bb.max.z)/2;pc.r=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2;pc.top=bb.max.y;pc.flat=bb.max.y-bb.min.y<.06}}
       o+=c;g.dispose()}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Pp,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.computeBoundingSphere();
     const m=new T.Mesh(g,e.mat);m.castShadow=e.shadow&&!e.mat.transparent;m.receiveShadow=true;this.scene.add(m);
     for(const pc of pend){pc.mesh=m;if(pc.L&&!(pc.flat&&pc.top<.5)&&pc.r<12){const k=Math.floor(pc.x/10)*4096+Math.floor(pc.z/10);let a=this.lh.get(k);if(!a)this.lh.set(k,a=[]);a.push(pc)}}}
   this.batch.clear();this.pcs=null;this.build()}}

/* buildings know which pieces are theirs, so losing enough wall brings the roof down */
{const _shell=shell;shell=function(w,o){const n=w.col.length,s=_shell(w,o),h=o.h||4,bl={tall:(o.H||h)>h+.5,x:o.x,z:o.z,wd:o.wd,dp:o.dp,h,boxes:[]};
   for(let i=n;i<w.col.length;i++){const b=w.col[i];if(b.pc){b.bld=bl;bl.boxes.push(b)}}(w.blds||(w.blds=[])).push(bl);s.bld=bl;return s};
 /* trees, bushes and rocks go as a unit */
 const grp=(name)=>{const f=window[name];if(typeof f!=='function')return;window[name]=function(w,x,z,...a){const n=w.col.length,p=w.pcs?w.pcs.length:0;f(w,x,z,...a);const g={x,z,pcs:w.pcs?w.pcs.slice(p):[],boxes:w.col.slice(n),tree:name!=='rock'};
     const k=Math.floor(x/10)*4096+Math.floor(z/10);if(!w.gh)w.gh=new Map();let l=w.gh.get(k);if(!l)w.gh.set(k,l=[]);l.push(g)}};
 pine=(f=>function(w,x,z,h){const n=w.col.length,p=w.pcs?w.pcs.length:0;f(w,x,z,h);regGroup(w,x,z,n,p,true,h)})(pine);
 palm=(f=>function(w,x,z,h){const n=w.col.length,p=w.pcs?w.pcs.length:0;f(w,x,z,h);regGroup(w,x,z,n,p,true,h||9)})(palm);
 rock=(f=>function(w,x,z,s){const n=w.col.length,p=w.pcs?w.pcs.length:0;f(w,x,z,s);if(s<1.6)regGroup(w,x,z,n,p,false,s)})(rock);void grp}
function regGroup(w,x,z,n,p,tree,h){const g={x,z,tree,h,pcs:w.pcs?w.pcs.slice(p):[],boxes:w.col.slice(n)},k=Math.floor(x/10)*4096+Math.floor(z/10);if(!w.gh)w.gh=new Map();let l=w.gh.get(k);if(!l)w.gh.set(k,l=[]);l.push(g);for(const pc of g.pcs)pc.G=1}

function chunkOf(mat,p,v,s){const m=new T.Mesh(FX.chunk,mat);m.position.copy(p);s*=.42;m.scale.set(rnd(.4,1)*s,rnd(.3,.8)*s,rnd(.4,1)*s);m.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));m.castShadow=true;W.scene.add(m);debris(m,v,V3(rnd(-7,7),rnd(-7,7),rnd(-7,7)),rnd(9,16),s*.5)}
/* erase a piece from its batch: its triangles collapse to a point */
function breakPiece(pc,from,dirty,fx){if(pc.gone||!pc.mesh)return;pc.gone=true;const a=pc.mesh.geometry.attributes.position.array,i0=pc.at*3,i1=(pc.at+pc.n)*3;
  if(fx){const mat=pc.glass?M.glass:pc.mesh.material,n=pc.glass?5:Math.min(4,1+(pc.n/36|0));for(let k=0;k<n;k++){const j=i0+(Math.random()*pc.n|0)*3,p=V3(a[j],a[j+1],a[j+2]),v=p.clone().sub(from);v.y=0;v.normalize().multiplyScalar(rnd(2,8)).add(V3(rnd(-2,2),rnd(2,8),rnd(-2,2)));chunkOf(mat,p,v,pc.glass?.12:rnd(.2,.55))}}
  a.fill(0,i0,i1);if(pc.box)pc.box.dead=true;dirty.add(pc.mesh)}
function flush(dirty){for(const m of dirty)m.geometry.attributes.position.needsUpdate=true}
function breakGlass(b,quiet){const pc=b.pc;if(!pc||pc.gone)return;const c=V3((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2),d=new Set(),thinX=b.x1-b.x0<b.z1-b.z0;
  for(let i=0;i<14;i++){const p=V3(rnd(b.x0,b.x1),rnd(b.y0,b.y1),rnd(b.z0,b.z1)),m=new T.Mesh(FX.quad,M.glass);m.position.copy(p);m.scale.set(rnd(.06,.22),rnd(.06,.22),1);m.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));W.scene.add(m);debris(m,V3(thinX?rnd(-2.5,2.5):rnd(-.6,.6),rnd(-.5,1.5),thinX?rnd(-.6,.6):rnd(-2.5,2.5)),V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),6,.01)}
  pc.gone=true;pc.mesh.geometry.attributes.position.array.fill(0,pc.at*3,(pc.at+pc.n)*3);b.dead=true;d.add(pc.mesh);flush(d);
  if(!quiet){const v=clamp(9/(3+c.distanceTo(P.pos)),.05,.8),pan=panOf(c);A.glass(v,pan)}}
function collapse(bl,dirty,from){if(bl.down)return;bl.down=true;for(const b of bl.boxes)if(b.pc&&!b.pc.gone)breakPiece(b.pc,from,dirty,Math.random()<.25);
  const x0=bl.x-bl.wd/2-1.2,x1=bl.x+bl.wd/2+1.2,z0=bl.z-bl.dp/2-1.2,z1=bl.z+bl.dp/2+1.2;
  for(let gx=Math.floor(x0/10);gx<=Math.floor(x1/10);gx++)for(let gz=Math.floor(z0/10);gz<=Math.floor(z1/10);gz++){const l=W.lh.get(gx*4096+gz);if(l)for(const pc of l)if(!pc.gone&&!pc.G&&pc.x>x0&&pc.x<x1&&pc.z>z0&&pc.z<z1&&pc.y>.3)breakPiece(pc,from,dirty,false)}
  W.near(bl.x,bl.z,Math.max(bl.wd,bl.dp)/2,b=>{if(b.pc&&!b.pc.gone&&!b.bld&&b.x0>x0&&b.x1<x1&&b.z0>z0&&b.z1<z1&&b.y0>.4)breakPiece(b.pc,from,dirty,false);return null});
  /* what is left: a heap of rubble and a dust cloud */
  const rub=[M.concrete,M.brick,M.plaster,M.darkwood];for(let i=0;i<26;i++){const m=new T.Mesh(FX.chunk,pick(rub)),s=rnd(.5,1.7);m.position.set(rnd(x0+1,x1-1),s*.2+.2,rnd(z0+1,z1-1));m.scale.set(s,s*rnd(.3,.7),s*rnd(.5,1));m.rotation.set(rnd(-.4,.4),rnd(0,6),rnd(-.4,.4));m.castShadow=m.receiveShadow=true;W.scene.add(m)}
  for(let i=0;i<22;i++)particle(V3(rnd(x0,x1),rnd(.5,bl.h),rnd(z0,z1)),V3(rnd(-1.5,1.5),rnd(.2,1.6),rnd(-1.5,1.5)),{color:0x9a9388,s:rnd(1.5,3.5),grow:2.2,life:rnd(2.5,5),g:-.2,op:.55});
  A.boom&&A.boom(clamp(14/(1+Math.hypot(bl.x-P.pos.x,bl.z-P.pos.z)*.2),.1,.9));G.shake=Math.max(G.shake,clamp(1.2-Math.hypot(bl.x-P.pos.x,bl.z-P.pos.z)/40,0,1))}
/* an explosion of radius R at p */
function blast(p,R){if(!W.lh)return;const open=W.name==='city'||W.name==='forest'||!!W.open,dirty=new Set(),blds=new Set();let fx=0;
  W.near(p.x,p.z,R,b=>{const pc=b.pc;if(!pc||pc.gone)return null;const d=Math.hypot(clamp(p.x,b.x0,b.x1)-p.x,clamp(p.y,b.y0,b.y1)-p.y,clamp(p.z,b.z0,b.z1)-p.z);if(d>R)return null;
    if(pc.glass){breakGlass(b,true);return null}const sx=b.x1-b.x0,sy=b.y1-b.y0,sz=b.z1-b.z0;if(d>R*.7||(!open&&Math.max(sx,sy,sz)>2.6)||Math.max(sx,sz)>19||sy>9||(b.bld&&b.bld.tall))return null;
    breakPiece(pc,p,dirty,fx++<26);if(b.bld)blds.add(b.bld);return null});
  if(open){const r=R*.62;for(let gx=Math.floor((p.x-R)/10);gx<=Math.floor((p.x+R)/10);gx++)for(let gz=Math.floor((p.z-R)/10);gz<=Math.floor((p.z+R)/10);gz++){const k=gx*4096+gz,l=W.lh.get(k),gl=W.gh&&W.gh.get(k);
      if(l)for(const pc of l)if(!pc.gone&&!pc.G&&Math.hypot(pc.x-p.x,pc.y-p.y,pc.z-p.z)<r)breakPiece(pc,p,dirty,fx++<26);
      if(gl)for(const g of gl)if(!g.gone&&Math.hypot(g.x-p.x,g.z-p.z)<r*.9&&p.y<(g.h||2)+1.5){g.gone=true;for(const pc of g.pcs)breakPiece(pc,p,dirty,false);for(const b of g.boxes)b.dead=true;
        if(g.tree)for(let i=0;i<6;i++)chunkOf(i<3?M.bark:M.pine,V3(g.x,rnd(.5,Math.min(8,g.h||3)),g.z),V3(rnd(-4,4),rnd(2,7),rnd(-4,4)),i<3?rnd(.5,1.1):rnd(.7,1.6));else for(let i=0;i<4;i++)chunkOf(M.rock,V3(g.x,.4,g.z),V3(rnd(-5,5),rnd(3,8),rnd(-5,5)),rnd(.3,.6))}}}
  for(const bl of blds){const walls=bl.boxes.filter(b=>b.y1-b.y0>=2&&!b.glass);if(walls.length&&walls.filter(b=>b.pc.gone).length>walls.length*.38)collapse(bl,dirty,p)}
  flush(dirty)}

/* ---------- craters ---------- */
function craterTex(){if(FX.crT)return FX.crT;const c=canvas(256),x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#050403');g.addColorStop(.3,'#120d09');g.addColorStop(.55,'#3a2c1f');g.addColorStop(.78,'#5b4732');g.addColorStop(1,'#4a3a29');x.fillStyle=g;x.fillRect(0,0,256,256);
  for(let i=0;i<500;i++){const a=rnd(0,6.3),r=rnd(0,128);x.strokeStyle=`rgba(${rnd(0,40)|0},${rnd(0,30)|0},${rnd(0,20)|0},${rnd(.1,.5)})`;x.lineWidth=rnd(.5,2.5);x.beginPath();x.moveTo(128+Math.cos(a)*r,128+Math.sin(a)*r);x.lineTo(128+Math.cos(a)*(r+rnd(4,26)),128+Math.sin(a)*(r+rnd(4,26)));x.stroke()}
  return FX.crT=texOf(c)}
function crater(p,R){const gy=W.ground(p.x,p.z,p.y+.6,.3);if(p.y-gy>2.4||(W.lake&&gy<-.01))return;if(!FX.crM)FX.crM=new T.MeshStandardMaterial({map:craterTex(),roughness:1,side:T.DoubleSide});
  const pts=[[.02,.05],[.3,.035],[.5,.07],[.68,.22],[.8,.34],[.9,.26],[1.02,.1],[1.15,0]].map(q=>new T.Vector2(q[0]*R,q[1]*R*.3)),g=new T.LatheGeometry(pts,26),uv=g.attributes.uv,ps=g.attributes.position;
  for(let i=0;i<ps.count;i++){const X=ps.getX(i),Z=ps.getZ(i),k=1+Math.sin(Math.atan2(Z,X)*5+p.x)*.07+rnd(-.03,.03);ps.setXYZ(i,X*k,ps.getY(i)*(.8+Math.random()*.4),Z*k);uv.setXY(i,.5+X/(R*2.4),.5+Z/(R*2.4))}g.computeVertexNormals();
  const m=new T.Mesh(g,FX.crM);m.position.set(p.x,gy+.01,p.z);m.rotation.y=rnd(0,6);m.receiveShadow=true;W.scene.add(m);(W.craters||(W.craters=[])).push(m);if(W.craters.length>28){const o=W.craters.shift();W.scene.remove(o);o.geometry.dispose()}
  for(let i=0;i<9;i++){const a=rnd(0,6.3),d=R*rnd(.9,1.9),s=rnd(.05,.16)*Math.min(1.6,R/2),c=new T.Mesh(FX.chunk,pick([M.rock,M.dirt,M.concrete]));c.position.set(p.x+Math.cos(a)*d,gy+s*.2,p.z+Math.sin(a)*d);c.scale.set(s,s*.6,s);c.rotation.set(rnd(0,3),rnd(0,6),rnd(0,3));c.castShadow=true;W.scene.add(c);m.add&&0;(m.userData.kids||(m.userData.kids=[])).push(c)}}
{const _ex=explode;explode=function(p,k=1){_ex(p);const R=5.4*k;blast(p,R);crater(p,R*.34);
   for(const c of W.cars.slice()){if(c.dead)continue;const d=c.mesh.position.distanceTo(p);if(d>.05&&d<R*1.35){c.damage(340*k*(1-d/(R*1.35))/(c.armor||1));if(c.shatterAll&&d<R)c.shatterAll()}}
   for(const o of W.props.slice()){const d=o.mesh.position.distanceTo(p);if(d>.3&&d<R&&o.type!=='barrel'&&o.type!=='gaspump'&&o.hp<1e8){const run=G.run;setTimeout(()=>{if(run===G.run&&!o.gone)o.hit(200)},90)}}
   if(k>1.2){for(let i=0;i<30;i++)particle(p.clone().add(V3(rnd(-1,1)*k,rnd(0,1.5),rnd(-1,1)*k)),V3(rnd(-7,7)*k,rnd(1,9)*k,rnd(-7,7)*k),{color:pick([0xffb030,0xff6410,0xffe08a]),add:true,s:rnd(.8,2.2)*k,grow:3,life:rnd(.3,.8),g:1});
     for(let i=0;i<20;i++)particle(p.clone().add(V3(rnd(-2,2),rnd(0,2),rnd(-2,2))),V3(rnd(-2,2),rnd(2,6),rnd(-2,2)),{color:0x1f1c1a,s:rnd(1.5,3)*k,grow:2.4,life:rnd(2.5,5),g:-.7,op:.75});
     const pd=P.pos.distanceTo(p);if(pd<R*1.15&&!P.car)hurtPlayer(110*k*(1-pd/(R*1.15)));G.shake=Math.max(G.shake,clamp(1.6-pd/40,0,1.6))}}}
/* bullets go through glass: the pane shatters and the round carries on */
{const _b=bullet;bullet=function(o,d,s,mz){for(let i=0;i<3;i++){const wr=W.ray(o,d,s.range);if(wr&&wr.box.glass&&!wr.box.dead)breakGlass(wr.box);else break}_b(o,d,s,mz)}}

/* =====================================================================================
   2. Water: an animated surface with reflections, glints and shore foam; a lake you can
      wade into, swim across and dive in.
   ===================================================================================== */
function waterMat(o={}){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},sun:{value:V3(.5,.6,.3)},deep:{value:new T.Color(o.deep||'#0b3a4a').convertSRGBToLinear()},shal:{value:new T.Color(o.shal||'#3f9aa3').convertSRGBToLinear()},top:{value:new T.Color('#4f86bd').convertSRGBToLinear()},hor:{value:new T.Color('#cfd8cf').convertSRGBToLinear()},
    sc:{value:new T.Color(0xfff0d0)},c:{value:new T.Vector3(o.x||0,o.z||0,o.r||0)},fc:{value:new T.Color(0x9fb0a2)},fd:{value:.012},amp:{value:o.amp||1},lit:{value:1}},
  vertexShader:'varying vec3 wp;void main(){vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 wp;uniform float t,fd,amp,lit;uniform vec3 sun,deep,shal,top,hor,sc,c,fc;
  float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float hgt(vec2 p){float s=0.;s+=sin(dot(p,vec2(.8,.6))*1.3+t*1.1)*.5;s+=sin(dot(p,vec2(-.5,.86))*2.1+t*1.5)*.3;s+=sin(dot(p,vec2(.2,-.97))*3.7-t*2.1)*.16;s+=(n(p*2.3+t*.35)+n(p*5.1-t*.5)*.5-.75)*.7;return s*amp;}
  void main(){vec2 p=wp.xz;float e=.12;float h0=hgt(p),hx=hgt(p+vec2(e,0.)),hz=hgt(p+vec2(0.,e));vec3 nn=normalize(vec3((h0-hx)*.22,e,(h0-hz)*.22));
    vec3 v=normalize(cameraPosition-wp);float dist=length(cameraPosition-wp);nn=normalize(mix(nn,vec3(0.,1.,0.),clamp(dist/140.,0.,.85)));
    float fr=.04+.96*pow(1.-max(dot(nn,v),0.),5.);vec3 r=reflect(-v,nn);r.y=abs(r.y);vec3 sky=mix(hor,top,pow(r.y,.5))*lit;
    float sp=pow(max(dot(r,normalize(sun)),0.),260.)*4.+pow(max(dot(r,normalize(sun)),0.),28.)*.18;
    float dc=c.z>0.?smoothstep(c.z,c.z*.45,length(p-c.xy)):1.;vec3 body=mix(shal,deep,dc)*lit*(.55+.45*max(sun.y,0.));
    vec3 col=mix(body,sky,fr)+sc*sp*lit;float foam=0.;
    if(c.z>0.){float ed=c.z-length(p-c.xy);foam=smoothstep(1.5,.0,ed)*smoothstep(.35,.75,n(p*3.+vec2(t*.4,-t*.3))+sin(ed*5.-t*2.)*.25);col=mix(col,vec3(.9,.95,.95)*lit,foam*.8);}
    float a=clamp(mix(.5,.93,dc)+fr*.5+foam,0.,1.);float f=1.-exp(-fd*fd*dist*dist);col=mix(col,fc,f);
    gl_FragColor=vec4(col,a);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`});m.userData.water=true;return m}
function addWater(w,mesh){(w.waters||(w.waters=[])).push(mesh.material);w.scene.add(mesh)}
function waterTick(dt){if(!W.waters)return;const f=W.scene.fog;for(const m of W.waters){const u=m.uniforms;u.t.value+=dt;u.sun.value.copy(W.sunDir);if(f){u.fc.value.copy(f.color);u.fd.value=f.density}if(W.sky){u.top.value.copy(W.sky.material.uniforms.top.value);u.hor.value.copy(W.sky.material.uniforms.hor.value)}if(W.sun)u.sc.value.copy(W.sun.color);u.lit.value=W.dayLit===undefined?1:W.dayLit}}
function makeLake(w,x,z,r){const prof=[[0,-3.5],[.5,-3.05],[.8,-1.55],[.93,-.45],[1,0]],bed=d=>{const t=clamp(d/r,0,1);for(let i=1;i<prof.length;i++)if(t<=prof[i][0]){const a=prof[i-1],b=prof[i];return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]))}return 0};
  const g=new T.LatheGeometry(prof.map(q=>new T.Vector2(Math.max(.01,q[0]*r),q[1])),56),uv=g.attributes.uv,ps=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/3,ps.getZ(i)/3);
  const bm=M.sand.clone();bm.side=T.DoubleSide;bm.color.multiplyScalar(.62);const b=new T.Mesh(g,bm);b.position.set(x,0,z);b.receiveShadow=true;w.scene.add(b);
  const wm=new T.Mesh(new T.CircleGeometry(r,64),waterMat({x,z,r}));wm.rotation.x=-Math.PI/2;wm.position.set(x,-.14,z);wm.renderOrder=1;addWater(w,wm);
  /* seen from below, the surface is a bright ceiling */const under=new T.Mesh(new T.CircleGeometry(r,40),new T.MeshBasicMaterial({color:0x7fc6cf,transparent:true,opacity:.35,side:T.BackSide,depthWrite:false}));under.rotation.x=-Math.PI/2;under.position.set(x,-.16,z);w.scene.add(under);
  w.lake={x,z,r,y:-.14,bed};
  /* a jetty to jump from, and stones on the bottom */w.box(x+r-5.5,.22,z,12,.12,2,M.wood,{s:1.2});for(const k of [-9,-5,-1])for(const s of [-1,1])w.cyl(x+r+k,-1.2,z+s*.9,.1,.1,3,M.darkwood);
  for(let i=0;i<40;i++){const a=srnd(0,6.283),d=srnd(2,r-3),s=srnd(.2,.8),m=new T.Mesh(new T.IcosahedronGeometry(s,1),M.rock);m.position.set(x+Math.cos(a)*d,bed(d)+s*.3,z+Math.sin(a)*d);m.scale.y=.6;w.scene.add(m)}}
{const _g=World.prototype.ground;World.prototype.ground=function(x,z,feet,r){const y=_g.call(this,x,z,feet,r),L=this.lake;if(L&&y<=0){const d=Math.hypot(x-L.x,z-L.z);if(d<L.r)return L.bed(d)}return y}}

/* swimming */
{const st=document.createElement('style');st.textContent='#uw{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .15s;background:radial-gradient(ellipse at 50% 30%,rgba(40,140,150,.35),rgba(4,40,60,.82));z-index:3}#air{position:absolute;left:50%;bottom:17%;transform:translateX(-50%);width:180px;height:6px;background:rgba(0,0,0,.45);border-radius:3px;display:none;z-index:4}#air i{display:block;height:100%;background:#7fd8ff;border-radius:3px}';document.head.appendChild(st);
 const add=()=>{const g=$('game');if(!g||$('uw'))return;const u=document.createElement('div');u.id='uw';const a=document.createElement('div');a.id='air';a.innerHTML='<i></i>';g.append(u,a)};add();addEventListener('DOMContentLoaded',add);
 P.air=1;
 const _mv=movePlayer;movePlayer=function(dt){const L=W.lake;let sw=false;
   if(L&&!(CH.fly&&G.mode==='sandbox')){const d=Math.hypot(P.pos.x-L.x,P.pos.z-L.z);if(d<L.r){const bed=L.bed(d),fl=L.y-1.4;if(L.y-bed>1.32&&P.pos.y<fl+.12)sw=true;
       if(sw){const k=G.keys,f=(k.KeyW?1:0)-(k.KeyS?1:0),r=(k.KeyD?1:0)-(k.KeyA?1:0),sp=(k.ShiftLeft?3.7:2.5)*(P.down>0?0:1),under=P.pos.y<fl-.25;
         let wx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r,wz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r;const l=Math.hypot(wx,wz)||1,a=1-Math.exp(-4*dt);P.vx=lerp(P.vx,wx/l*sp*(f||r?1:0),a);P.vz=lerp(P.vz,wz/l*sp*(f||r?1:0),a);
         const up=(k.Space?1:0)-(k.ControlLeft?1:0),dive=f*Math.sin(P.pitch)*sp*(under||P.pitch<-.35?1:0);let vt=up*2.4+dive;if(!up&&Math.abs(dive)<.2)vt=clamp((fl-P.pos.y)*2.2,-.4,1.3);P.vy=lerp(P.vy,vt,1-Math.exp(-5*dt));
         const nx=P.pos.x+P.vx*dt,nz=P.pos.z+P.vz*dt;if(!W.blocked(nx,P.pos.z,Math.max(0,P.pos.y),1.2,.34))P.pos.x=nx;else P.vx=0;if(!W.blocked(P.pos.x,nz,Math.max(0,P.pos.y),1.2,.34))P.pos.z=nz;else P.vz=0;
         const b2=L.bed(Math.hypot(P.pos.x-L.x,P.pos.z-L.z));P.pos.y=clamp(P.pos.y+P.vy*dt,b2,Math.max(b2,fl));P.onGround=false;P.speed=Math.hypot(P.vx,P.vz);P.crouch=Math.max(0,P.crouch-dt*6);
         P.strokeT=(P.strokeT||0)-dt*(P.speed>.5?1:.3);if(P.strokeT<=0){P.strokeT=.75;A.hiss({f:under?320:900,to:under?180:420,dur:.38,gain:under?.1:.16,attack:.1})}VM.bob+=dt*2}
       /* wading and breaking the surface */const inW=P.pos.y<L.y-.25;if(inW!==P.wet){P.wet=inW;if(Math.abs(P.vy)>1.5||P.speed>2){A.splash(.45);for(let i=0;i<12;i++)particle(V3(P.pos.x+rnd(-.4,.4),L.y+.05,P.pos.z+rnd(-.4,.4)),V3(rnd(-1.5,1.5),rnd(1.5,4),rnd(-1.5,1.5)),{color:0xdff4f6,s:rnd(.05,.14),life:rnd(.4,.8),op:.8})}}
       if(!sw&&inW){P.vx*=1-dt*4;P.vz*=1-dt*4}}else P.wet=false}
   P.swim=sw;if(!sw)_mv(dt);
   const eye=P.pos.y+1.65-P.crouch*.6,sub=!!L&&P.wet&&eye<L.y&&Math.hypot(P.pos.x-L.x,P.pos.z-L.z)<L.r;P.under=sub;
   if(sub){P.air-=dt/22;if(P.air<=0){P.air=0;P.drown=(P.drown||0)+dt;if(P.drown>1){P.drown=0;hurtPlayer(14)}}}else P.air=Math.min(1,P.air+dt*.6);
   const u=$('uw'),a=$('air');if(u){u.style.opacity=sub?1:0;a.style.display=P.air<.995?'block':'none';a.firstChild.style.width=(P.air*100)+'%'}}}

/* =====================================================================================
   3. Vehicle fixes
   ===================================================================================== */
/* Getting out: the old code dropped you 2 m to the side, which is inside anything bigger than a saloon car. */
exitCar=function(force){const c=P.car;if(!c)return;radioStop();P.car=null;c.kind='parked';const p=c.mesh.position,side=V3(-Math.cos(c.yaw),0,Math.sin(c.yaw)),f=c.fwd(),y=p.y;let at=null;
  out:for(let k=0;k<9;k++)for(const[d,s]of [[side,1],[side,-1],[f,-1],[f,1]]){const off=(d===side?(c.hw||.95):(c.hl||2.2))+.7+k*.55,x=p.x+d.x*s*off,z=p.z+d.z*s*off,g0=W.ground(x,z,y+.4,.3),gy=y>g0+.6?y:g0;if(!W.blocked(x,z,gy,1.7,.34)){at=V3(x,gy,z);break out}}
  if(!at)at=V3(p.x,c.box.y1+.05,p.z);P.pos.copy(at);P.yaw=c.yaw;P.pitch=0;P.vx=c.air?(c.vx||0)*.6:0;P.vz=c.air?(c.vz||0)*.6:0;P.vy=0;P.onGround=false;P.down=0;stopEngine();A.click(0,500,.4)};
/* and if you ever do end up inside something solid, you are moved out of it instead of being pinned */
{const _u=update;let stuck=0;update=function(dt){_u(dt);waterTick(dt);if(!P.car&&!G.dead&&!CH.noclip&&W.blocked(P.pos.x,P.pos.z,P.pos.y,1.1,.2)){stuck+=dt;if(stuck>.35){const[x,z]=freeSpot(P.pos.x,P.pos.z,P.pos.y);if(x!==P.pos.x||z!==P.pos.z){P.pos.x=x;P.pos.z=z}else P.pos.y+=1.2;stuck=0}}else stuck=0}}

/* burning wrecks */
function burn(obj,sec,h=1.2){let t=sec;const run=G.run;W.anim.push(dt=>{if(t<=0||run!==G.run||!obj.parent)return;t-=dt;const p=obj.position;if(Math.random()<dt*22)particle(V3(p.x+rnd(-.9,.9),p.y+h+rnd(-.3,.3),p.z+rnd(-.9,.9)),V3(rnd(-.3,.3),rnd(1,2.6),rnd(-.3,.3)),{color:pick([0xff7a18,0xffc040,0xff4a10]),add:true,s:rnd(.3,.8),life:rnd(.3,.7),g:-.5});
    if(Math.random()<dt*9)particle(V3(p.x+rnd(-.6,.6),p.y+h+.8,p.z+rnd(-.6,.6)),V3(rnd(-.3,.6),rnd(1.5,3),rnd(-.3,.3)),{color:0x1b1917,s:rnd(.7,1.4),grow:1.6,life:rnd(2.5,4.5),g:-.4,op:.6})})}
{const _d=Car.prototype.damage;Car.prototype.damage=function(d){const was=this.dead,mine=P.car===this,v=Math.abs(this.speed||0);_d.call(this,d);if(was||!this.dead)return;
   burn(this.mesh,this.air?40:22,this.air?1.6:1);if(this.shatterAll)this.shatterAll();
   if(this.air){const p=this.mesh.position.clone().add(V3(0,1,0));explode(p,2.1);if(mine&&v>9&&!G.dead)hurtPlayer(400);
     /* the airframe breaks up */for(let i=0;i<14;i++)chunkOf(pick([this.paint||M.steel,M.black,M.steel]),p.clone().add(V3(rnd(-2,2),rnd(0,1.5),rnd(-2,2))),V3(rnd(-11,11),rnd(4,13),rnd(-11,11)),rnd(.4,1.3));this.mesh.scale.set(1,.55,1);this.mesh.rotation.z=rnd(-.3,.3)}}}
/* plane: taxi backwards with S, and a wreck that comes down still blows up where it lands */
Plane.prototype.update=function(dt){const p=this.mesh.position,k=G.keys,mine=P.car===this&&!this.dead;W.skip=this.box;const gy=W.ground(p.x,p.z,p.y+.3,1.5);W.skip=null;const onG=p.y<=gy+.06;let st=0,rev=false;
  if(this.dead){if(!onG){this.fallV=(this.fallV||0)+14*dt;p.y-=this.fallV*dt;p.addScaledVector(this.fwd(),this.v*dt);this.v*=1-dt*.4;this.mesh.rotation.x-=dt*.5;this.sync()}else if(!this.crashed&&this.fallV>4){this.crashed=true;p.y=gy;explode(p.clone().add(V3(0,.6,0)),2.1);this.sync()}return}
  if(mine){rev=onG&&k.KeyS&&this.throttle<=.001&&this.v<1.5;this.throttle=clamp(this.throttle+((k.KeyW?1:0)-(k.KeyS?1:0))*dt*.55,0,1);st=(k.KeyA?1:0)-(k.KeyD?1:0);const pu=(k.Space?1:0)-(k.ControlLeft?1:0);this.roll=lerp(this.roll,onG?0:st*.85,dt*2.2);this.pitch=lerp(this.pitch,this.v>18?pu*.48:0,dt*1.8);
    this.yaw+=(onG?st*clamp(this.v/8,-.6,1)*.8:this.roll*1.05)*dt}
  else{this.throttle=Math.max(0,this.throttle-dt*.35);this.roll*=1-dt;if(!onG)this.pitch=lerp(this.pitch,-.3,dt*.6)}
  if(rev)this.v=lerp(this.v,-5,dt*1.6);else{this.v=lerp(this.v,this.throttle*64,dt*(onG?.3:.22));if(onG&&this.throttle<.02)this.v*=1-dt*(mine&&k.Space?2.5:this.v<0?3:.7)}this.propM.rotation.z+=dt*(8+this.throttle*70+(rev?14:0));
  const lift=clamp((this.v-21)/12,0,1),vy=Math.sin(this.pitch)*this.v*lift-(1-lift)*(onG?0:11),f=this.fwd(),hv=this.v*Math.cos(this.pitch),nx=p.x+f.x*hv*dt,nz=p.z+f.z*hv*dt,lim=W.bound+600;
  W.skip=this.box;const hit=W.blocked(nx,nz,p.y,2.4,2);W.skip=null;if(hit){if(this.v>9){this.fallV=5;this.damage(9999)}this.v=0}else{p.x=clamp(nx,-lim,lim);p.z=clamp(nz,-lim,lim)}
  p.y=Math.min(500,p.y+vy*dt);if(p.y<gy){if(vy<-10||(Math.abs(this.roll)>.5&&this.v>18)){this.crashed=true;this.damage(9999)}p.y=gy;this.pitch=Math.max(0,this.pitch)}
  this.mesh.rotation.x=this.pitch;this.mesh.rotation.z=this.roll;this.speed=this.v;this.sync();this.mesh.visible=true};
{const _hu=Heli.prototype.update;Heli.prototype.update=function(dt){const was=this.dead,vy=this.vy;_hu.call(this,dt);const p=this.mesh.position;if(this.pilot)this.pilot.visible=P.car===this;if(this.disc)this.disc.visible=this.rotor>.55;
   if(this.dead&&!this.crashed){W.skip=this.box;const gy=W.ground(p.x,p.z,p.y+.3,1.2);W.skip=null;if(p.y<=gy+.05){this.crashed=true;if(vy<-6||!was)explode(p.clone().add(V3(0,.8,0)),2);this.rotM.visible=false}else{this.mesh.rotation.y+=dt*2.5;this.yaw+=dt*2.5}}}}

/* =====================================================================================
   4. Tank and helicopter, rebuilt
   ===================================================================================== */
function tankModel(){const g=new T.Group(),tu=new T.Group(),m=flat('#4b5338',.82,.2),dk=flat('#343a2a',.88,.15),tr=flat('#141514',.95,.1),st=M.steel,rub=M.rubber;
  /* hull: sloped glacis, flat engine deck, undercut tail */
  prof(g,[[-3.3,.6],[2.75,.6],[3.4,.98],[2.25,1.42],[-3.2,1.42],[-3.42,1.02]],2.3,m,.05);prof(g,[[2.3,1.4],[3.3,1.02],[3.36,1.06],[2.36,1.45]],2.1,dk,.01);
  bx(g,.5,.05,.5,dk,-.6,1.44,-1.7);part(g,new T.CylinderGeometry(.3,.3,.06,18),m,-.6,1.47,-1.7);for(const k of [-.2,0,.2])bx(g,.14,.07,.08,M.black,-.6+k,1.5,-2.02);          /* driver's hatch and periscopes */
  for(const s of [-1,1]){bx(g,.2,.14,.12,dk,s*.85,1.2,-2.86);part(g,new T.CylinderGeometry(.075,.075,.05,12),glow(0xfff3d6),s*.85,1.2,-2.93,Math.PI/2);part(g,new T.TorusGeometry(.09,.025,6,12),st,s*.55,.8,-3.38,0,Math.PI/2);  /* lights, tow eyes */
    bx(g,.8,.05,7,m,s*1.38,1.08,.02);bx(g,.8,.3,.05,m,s*1.38,.95,-3.5,.5);bx(g,.8,.3,.05,m,s*1.38,.95,3.5,-.5);                                                    /* fenders and mud flaps */
    for(let k=0;k<5;k++)bx(g,.05,.46,1.24,k%2?m:dk,s*1.77,.84,-2.5+k*1.28);                                                                                          /* side skirts */
    prof(g,[[-3.5,.5],[-3.25,.12],[-2.9,0],[2.85,0],[3.3,.22],[3.52,.56],[3.34,.9],[-3.2,.98],[-3.5,.78]],.6,tr,.03,s*1.38);                                         /* track run */
    for(let z=-2.8;z<=2.9;z+=.19){bx(g,.64,.035,.1,rub,s*1.38,-.005,z);bx(g,.64,.035,.1,rub,s*1.38,.995,z)}
    for(let k=0;k<7;k++){const z=-2.55+k*.85;part(g,new T.CylinderGeometry(.33,.33,.5,18),dk,s*1.38,.36,z,0,0,Math.PI/2);part(g,new T.CylinderGeometry(.36,.36,.12,18),rub,s*1.38,.36,z,0,0,Math.PI/2);part(g,new T.CylinderGeometry(.11,.11,.06,10),st,s*1.66,.36,z,0,0,Math.PI/2)}
    part(g,new T.CylinderGeometry(.37,.37,.5,12),st,s*1.38,.6,3.12,0,0,Math.PI/2);part(g,new T.CylinderGeometry(.33,.33,.5,16),dk,s*1.38,.56,-3.1,0,0,Math.PI/2);for(const z of [-1.5,0,1.5])part(g,new T.CylinderGeometry(.11,.11,.5,10),st,s*1.38,.88,z,0,0,Math.PI/2);
    bx(g,.5,.24,1.1,dk,s*1.36,1.23,1.1);bx(g,.5,.2,.7,m,s*1.36,1.21,-.6);for(let k=0;k<4;k++)bx(g,.06,.12,.2,tr,s*1.16,1.2,2.2+k*.23);                              /* stowage bins, spare links */
    tube(g,.09,.5,st,s*.75,1.36,3.5);bx(g,.3,.16,.22,dk,s*.75,1.3,3.3);bx(g,.16,.08,.05,M.tail,s*1,1.05,3.47)}
  for(let k=0;k<7;k++)bx(g,1.8,.03,.08,M.black,0,1.44,1.5+k*.22);bx(g,1.9,.05,1.7,dk,0,1.42,2.2);bx(g,.6,.3,.3,dk,0,1.6,3.1);                                         /* engine grilles, rear box */
  bx(g,.06,.5,.06,st,1.0,1.7,3.2);bx(g,2.1,.16,.2,M.darkwood,0,1.28,-3.3);                                                                                           /* unditching beam */
  /* turret: wedge cheeks, mantlet, cupola, bustle rack */
  g.add(tu);prof(tu,[[-1.5,1.44],[1.25,1.44],[2.0,1.62],[1.72,2.0],[.9,2.14],[-1.3,2.14],[-1.78,1.8]],1.9,m,.07);
  for(const s of [-1,1]){bx(tu,.42,.6,2.5,m,s*1.08,1.78,.1,0,s*-.12);bx(tu,.36,.5,1.1,m,s*.86,1.76,-1.55,0,s*.42);for(let k=0;k<4;k++)tube(tu,.045,.26,dk,s*(1.32),1.95-.0,-.3+k*.14).rotation.set(-1.25,s*.5,0);
    bx(tu,.04,.04,1.3,st,s*.95,1.95,2.0);bx(tu,.04,.4,.04,st,s*.95,1.75,2.62);part(tu,new T.CylinderGeometry(.012,.02,1.9,5),st,s*.9,3.05,1.3)}
  bx(tu,1.9,.04,.04,st,0,1.95,2.64);bx(tu,1.9,.04,.04,st,0,1.58,2.64);bx(tu,1.8,.34,.6,dk,0,1.76,2.3);                                                                 /* rack with kit */
  bx(tu,.95,.62,.5,dk,0,1.78,-2.1);bx(tu,.5,.42,.3,m,0,1.78,-2.4);tube(tu,.085,4.5,m,0,1.78,-4.7);tube(tu,.135,.75,dk,0,1.78,-4.3);tube(tu,.105,.3,dk,0,1.78,-6.8);tube(tu,.1,.12,st,0,1.78,-2.62);tube(tu,.06,.03,M.black,0,1.78,-6.96);
  for(const z of [-3.2,-5.4,-6.2])tube(tu,.094,.05,dk,0,1.78,z);
  part(tu,new T.CylinderGeometry(.44,.48,.24,18),m,-.48,2.26,.2);part(tu,new T.CylinderGeometry(.36,.36,.05,18),dk,-.48,2.42,.34,-.9);for(let k=0;k<8;k++){const a=k/8*6.283;bx(tu,.13,.08,.06,M.black,-.48+Math.sin(a)*.46,2.3,.2+Math.cos(a)*.46,0,a)}
  part(tu,new T.CylinderGeometry(.34,.34,.05,16),dk,.52,2.17,.3);bx(tu,.34,.26,.42,dk,.62,2.27,-.9);bx(tu,.24,.16,.02,M.carglass,.62,2.28,-1.115);                      /* loader hatch, gunner's sight */
  bx(tu,.09,.12,.7,M.black,-.48,2.56,-.25);tube(tu,.018,.75,M.black,-.48,2.58,-.95);bx(tu,.05,.2,.05,st,-.48,2.44,-.2);bx(tu,.16,.16,.22,dk,-.3,2.52,-.15);               /* commander's machine gun */
  mergeGroup(g,o=>o===tu);mergeGroup(tu);return{g,tu,m}}

function heliModel(){const g=new T.Group(),m=flat('#1f2f3d',.32,.55),ac=flat('#d8dde2',.35,.4),dk=flat('#15181b',.6,.3),st=M.steel,gl=new T.MeshStandardMaterial({color:0x9fc3d6,roughness:.04,metalness:.3,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}),rot=new T.Group(),tail=new T.Group(),pilot=new T.Group();
  const sph=(mat,ps,pl,ts,tl,sx,sy,sz,x,y,z)=>{const o=part(g,new T.SphereGeometry(1,28,18,ps,pl,ts,tl),mat,x,y,z);o.scale.set(sx,sy,sz);return o};
  /* egg-shaped cabin: glazed nose and doors, solid belly, roof and rear */
  sph(gl,Math.PI,Math.PI,.28,1.5,1.06,1.12,1.75,0,1.62,-.35);sph(m,0,Math.PI,0,Math.PI,1.06,1.12,1.5,0,1.62,-.35);sph(m,Math.PI,Math.PI,1.78,1.4,1.06,1.12,1.75,0,1.62,-.35);sph(m,Math.PI,Math.PI,0,.28,1.06,1.12,1.75,0,1.62,-.35);
  for(const s of [-1,0,1])part(g,new T.TorusGeometry(1.1,.028,6,22,1.5),m,s*.56,1.62,-.35,0,Math.PI/2,-.26).scale.set(s?1.35:1.59,s?.865:1.02,1);            /* canopy bows */
  bx(g,1.9,.05,1.9,dk,0,.82,-.4);for(const s of [-1,1]){bx(g,.5,.12,.52,dk,s*.42,1.05,-.35);bx(g,.5,.7,.1,dk,s*.42,1.42,-.06,-.12);bx(g,.3,.2,.08,dk,s*.42,1.86,-.02)}                 /* floor, seats */
  bx(g,.5,.5,.3,dk,0,1.18,-1.25,.3);bx(g,.46,.26,.02,glow(0x1d3b2a),0,1.3,-1.1,.3);bx(g,.9,.1,.3,dk,0,1.5,-1.38);for(const s of [-1,1]){part(g,new T.CylinderGeometry(.015,.015,.5,6),st,s*.42,1.12,-.75,.5);part(g,new T.SphereGeometry(.035,8,6),dk,s*.42,1.34,-.87)}
  /* pilot */g.add(pilot);part(pilot,new T.CapsuleGeometry(.17,.34,4,10),cm('#2f3e55',.9),-.42,1.42,-.22);part(pilot,new T.SphereGeometry(.125,14,12),cm('#e8eaed',.4),-.42,1.84,-.24).scale.set(1,1.05,1.1);bx(pilot,.2,.07,.03,M.black,-.42,1.84,-.37);
  for(const s of [-1,1])part(pilot,new T.CapsuleGeometry(.045,.36,4,8),cm('#2f3e55',.9),-.42+s*.2,1.36,-.48,1.1,0,s*.25);pilot.visible=false;
  /* engine cowl, exhaust, mast */
  const cw=part(g,new T.SphereGeometry(1,20,14),m,0,2.42,.75);cw.scale.set(.62,.48,1.25);part(g,new T.CylinderGeometry(.11,.13,.5,12),st,.3,2.5,1.9,1.35);part(g,new T.CylinderGeometry(.09,.09,.02,12),M.black,.3,2.56,2.15,1.35);bx(g,.5,.2,.04,M.black,0,2.5,-.42,.3);
  part(g,new T.CylinderGeometry(.07,.09,.55,12),st,0,3.0,-.1);part(g,new T.CylinderGeometry(.2,.2,.05,16),dk,0,2.88,-.1);for(let k=0;k<3;k++){const a=k*2.094;part(g,new T.CylinderGeometry(.012,.012,.3,5),st,Math.sin(a)*.17,3.04,-.1+Math.cos(a)*.17)}
  /* tail boom, fins, stabiliser */
  part(g,new T.CylinderGeometry(.1,.33,5.2,14),m,0,2.02,3.75,1.535);bx(g,.02,.02,4,ac,.24,2.03,3.6);bx(g,.07,1.55,.8,m,0,2.75,6.25,.42);bx(g,.07,.8,.55,m,0,1.72,6.2,-.5);part(g,new T.CylinderGeometry(.02,.02,.6,6),st,0,1.34,6.5,-.9);
  bx(g,1.9,.06,.46,m,0,3.4,6.62);for(const s of [-1,1])bx(g,.05,.5,.5,ac,s*.95,3.4,6.62);bx(g,.16,.22,.3,dk,.1,2.2,6.2);part(g,new T.SphereGeometry(.05,8,6),glow(0xff2a2a),0,3.55,6.4);
  /* skids */for(const s of [-1,1]){tube(g,.045,3.9,st,s*1.05,.07,-.2);part(g,new T.CylinderGeometry(.045,.045,.5,8),st,s*1.05,.2,-2.33,-1.0);for(const z of [-1.1,.75])limb(g,V3(s*.5,.82,z),V3(s*1.05,.08,z),.04,.035,st);bx(g,.3,.03,.5,dk,s*1.12,.42,-.75);
    part(g,new T.SphereGeometry(.04,8,6),glow(s<0?0xff2a2a:0x2aff5a),s*1.07,1.5,-.2);bx(g,.02,.9,.04,dk,s*1.045,1.5,.32)}
  part(g,new T.CylinderGeometry(.1,.1,.06,12),glow(0xfff3d6),0,.84,-1.5,Math.PI/2);const reg=textPlane('N506PS',1.5,.26,'#d8dde2',null,false);reg.position.set(.25,2.08,3.3);reg.rotation.y=Math.PI/2;g.add(reg);
  /* five-blade main rotor */rot.position.set(0,3.3,-.1);g.add(rot);part(rot,new T.CylinderGeometry(.2,.24,.16,14),dk,0,0,0);for(let k=0;k<5;k++){const b=new T.Group();b.rotation.y=k*1.2566;rot.add(b);bx(b,.6,.07,.16,st,.45,0,0);const bl=bx(b,4.7,.03,.3,dk,3.05,-.03,0,.03,0,-.022);void bl;bx(b,.3,.032,.3,ac,5.25,-.08,0,.03,0,-.022)}
  const disc=part(g,new T.CircleGeometry(5.5,40),new T.MeshBasicMaterial({color:0x101214,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}),0,3.29,-.1,-Math.PI/2);disc.visible=false;
  tail.position.set(.22,2.2,6.22);g.add(tail);part(tail,new T.CylinderGeometry(.05,.05,.12,8),st,0,0,0,0,0,Math.PI/2);for(let k=0;k<2;k++)bx(tail,.025,1.7,.14,dk,.06,0,0,k*Math.PI/2);
  const keep=new Set([rot,tail,pilot,disc,reg]);mergeGroup(g,o=>keep.has(o));mergeGroup(rot);mergeGroup(tail);mergeGroup(pilot);return{g,rot,tail,pilot,disc,m,gl}}

/* =====================================================================================
   5. Wildlife: jointed legs that stay planted, real gaits, sensible speeds, and gore
   ===================================================================================== */
Object.assign(ANIMALS.deer,{run:6.3,speed:.95,A:.3,RA:.62});Object.assign(ANIMALS.doe,{run:6.6,speed:.95,A:.3,RA:.62});Object.assign(ANIMALS.fox,{run:5.6,speed:1.1,A:.34,RA:.6});
Object.assign(ANIMALS.rabbit,{A:.4,RA:.75,hop:1});Object.assign(ANIMALS.bear,{A:.26,RA:.5,sway:1});
Animal=class{
  constructor(type,x,z){const D=this.D=ANIMALS[type],m=cm(D.col,.95),dk=cm('#1a120d',.8),lt=cm(type==='bear'?'#3a2a20':'#e9dfcc',.9),r=this.root=new T.Group(),b=this.body=new T.Group();
    Object.assign(this,{kind:'animal',type,alive:true,hp:D.hp,parts:{},walk:rnd(0,1),mode:'idle',t:rnd(1,6),yaw:rnd(0,6.28),legs:[],bleed:[],nW:0});r.add(b);b.userData.part='torso';r.userData.part='torso';
    const mk=(g,geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o},R=D.r,hip=this.hip=D.h-R*.3,U=this.U=hip*.52,Lw=this.Lw=hip*.48;
    /* barrel, deep chest, lighter belly, haunches */
    mk(b,new T.CapsuleGeometry(R,D.len,6,14),m,0,0,0).rotation.x=Math.PI/2;mk(b,new T.SphereGeometry(R*1.08,14,10),m,0,-R*.02,D.len*.36,.95,1.08,1);mk(b,new T.SphereGeometry(R*1.04,14,10),m,0,R*.03,-D.len*.4,1,1,1.05);mk(b,new T.CapsuleGeometry(R*.8,D.len*.7,4,10),lt,0,-R*.3,0,.9,.8,1).rotation.x=Math.PI/2;
    if(D.fierce)mk(b,new T.SphereGeometry(R*.9,12,10),m,0,R*.5,D.len*.3,1,.9,1.1);
    for(const sx of [-1,1])for(const sz of [1,-1]){const front=sz>0,g=new T.Group(),kn=new T.Group();g.position.set(sx*R*.6,-R*.3,sz*D.len*.46);b.add(g);const tw=R*(front?.3:.42);
      mk(g,new T.CylinderGeometry(tw,R*.2,U,8),m,0,-U/2,0);mk(g,new T.SphereGeometry(tw*1.15,8,6),m,0,-.02,0);kn.position.y=-U;g.add(kn);mk(kn,new T.SphereGeometry(R*.2,8,6),m,0,0,0);
      const hf=Math.min(Lw*.3,R*.34);mk(kn,new T.CylinderGeometry(R*.17,R*.13,Lw-hf,7),m,0,-(Lw-hf)/2,0);if(D.fierce||D.hop||type==='fox')mk(kn,new T.SphereGeometry(R*.24,8,6),dk,0,-Lw+hf*.5,R*.12,1,.6,1.5);else mk(kn,new T.CylinderGeometry(R*.14,R*.17,hf,6),dk,0,-Lw+hf/2,0);
      this.legs.push({g,kn,front,sx,base:front?0:-.2,kb:front?0:.4})}
    const nk=this.neck=new T.Group();nk.position.set(0,R*.35,D.len/2+R*.45);b.add(nk);nk.userData.part='head';const nl=D.neck;mk(nk,new T.CylinderGeometry(D.head*.72,R*.6,nl*1.15,10),m,0,nl*.4,nl*.25).rotation.x=.6;
    const hy=nl*.85,hz=nl*.55,H=D.head;mk(nk,new T.SphereGeometry(H,14,10),m,0,hy,hz,1,1,1.25);mk(nk,new T.CylinderGeometry(H*.42,H*.62,H*1.3,10),type==='bear'?lt:m,0,hy-H*.22,hz+H*1.1).rotation.x=Math.PI/2;mk(nk,new T.SphereGeometry(H*.3,8,6),dk,0,hy-H*.14,hz+H*1.78);
    for(const sx of [-1,1]){const e=mk(nk,new T.ConeGeometry(H*.3,H*(D.ears?2.8:D.fierce?.6:1.1),6),m,sx*H*.62,hy+H*(D.ears?1.7:.95),hz-H*.3);e.rotation.z=-sx*(D.ears?.12:.5);mk(nk,new T.SphereGeometry(H*.12,6,6),dk,sx*H*.72,hy+H*.28,hz+H*.72);
      if(D.antler){const beam=mk(nk,new T.CylinderGeometry(.012,.022,.42,5),cm('#d8cdb4',.7),sx*.11,hy+.3,hz-.12);beam.rotation.set(-.5,0,-sx*.55);for(let k=0;k<3;k++){const a=mk(nk,new T.CylinderGeometry(.007,.014,.2-k*.03,5),cm('#d8cdb4',.7),sx*(.14+k*.06),hy+.36+k*.08,hz-.1-k*.05);a.rotation.set(.5,0,-sx*.2)}}}
    const tl=this.tail=new T.Group();tl.position.set(0,R*(D.tail?.1:.45),-D.len/2-R*.75);b.add(tl);mk(tl,D.tail?new T.CapsuleGeometry(R*.42,D.len*.6,4,8):new T.SphereGeometry(R*.34,8,6),D.tail?m:lt,0,0,D.tail?-D.len*.32:0).rotation.x=D.tail?1.25:0;if(D.tail)mk(tl,new T.SphereGeometry(R*.36,8,6),lt,0,-R*.2,-D.len*.66);
    b.position.y=D.h;const gy=W.ground(x,z,.5,.2);r.position.set(x,gy,z);r.rotation.y=this.yaw;W.scene.add(r);W.humans.push(this)}
  chest(){return this.root.position.clone().add(V3(0,this.body.position.y,0))}sever(){return false}remove(){W.scene.remove(this.root)}
  blast(dir,d,rip){if(rip&&FX.gore&&this.alive!==undefined)this.burst(dir);this.damage(d,dir)}
  burst(dir){if(this.gone)return;this.gone=true;const c=this.chest(),n=clamp(this.D.r*60|0,6,22);gibs(c,n);blood(c,dir||V3(0,1,0),40);blood(c,V3(rnd(-1,1),.6,rnd(-1,1)).normalize(),30);for(let i=0;i<3;i++)decal(V3(c.x+rnd(-.8,.8),W.ground(c.x,c.z,c.y+.3,.1)+.015,c.z+rnd(-.8,.8)),V3(0,1,0),pick(FX.bloodDecal),rnd(.5,1.4));
    /* legs and head are thrown clear */for(const L of this.legs){const g=L.g;W.scene.attach(g);debris(g,V3(rnd(-3,3),rnd(2,5),rnd(-3,3)),V3(rnd(-8,8),rnd(-8,8),rnd(-8,8)),30,.05,true)}W.scene.attach(this.neck);debris(this.neck,V3(rnd(-2,2),rnd(3,6),rnd(-2,2)),V3(rnd(-6,6),rnd(-6,6),rnd(-6,6)),30,this.D.head,true);
    A.splat(1);this.body.visible=false;this.alive=false;this.deadT=0;this.hp=0}
  hit(part,dmg,point,dir,o={}){const big=this.D.r>.2,g=part==='head'?this.neck:this.body;blood(point,dir,big?14:7);A.splat(.4);
    if(FX.gore&&!this.gone){if(this.nW++<14){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),m=new T.Mesh(FX.woundGeo,FX.woundMat),lp=point.clone().addScaledVector(dir,-.008).applyMatrix4(inv);m.userData.cap=true;m.position.copy(lp);m.quaternion.setFromUnitVectors(V3(0,0,1),dir.clone().negate().transformDirection(inv));m.scale.setScalar(clamp(this.D.r*.09,.012,.035)*(o.wep==='awp'?2:o.wep==='pump'?.8:1.2));if(this.D.r<=.3)g.add(m);this.bleed.push({g,lp,t:rnd(4,9),rate:big?12:6})}
      if(o.wep==='m4'||o.wep==='awp'||o.wep==='m99'||o.wep==='pump')blood(point.clone().addScaledVector(dir,this.D.r*1.6),dir,o.wep==='awp'||o.wep==='m99'?24:10);
      /* small animals do not survive a shotgun or a rifle round in one piece; a heavy round to the head takes it off */
      if((this.D.r<.15&&dmg>40)||(this.D.r<.3&&(o.wep==='awp'||o.wep==='m99'||(o.wep==='pump'&&(o.t||0)<7))&&dmg>this.hp)||(o.wep==='m99'&&this.D.r<.3)){this.burst(dir);return}
      if(part==='head'&&!this.headOff&&(o.wep==='awp'||o.wep==='m99'||(o.wep==='pump'&&(o.t||0)<8))&&this.D.r<.45){this.headOff=true;const j=this.neck.getWorldPosition(V3());W.scene.attach(this.neck);debris(this.neck,dir.clone().multiplyScalar(rnd(2,4)).add(V3(rnd(-1,1),rnd(2,4),rnd(-1,1))),V3(rnd(-8,8),rnd(-8,8),rnd(-8,8)),30,this.D.head,true);
        const cap=new T.Mesh(new T.SphereGeometry(this.D.r*.5,10,8),FX.meat);cap.position.copy(this.body.worldToLocal(j.clone()));cap.scale.z=.4;this.body.add(cap);blood(j,dir,30);gibs(j,8);this.spurt=3.5;this.spurtAt=cap;dmg=9999}}
    this.damage(dmg*(part==='head'?2.5:1),dir)}
  damage(d,dir){if(!this.alive)return;this.hp-=d;if(this.hp<=0){this.alive=false;this.deadT=0;this.fallDir=pick([-1,1]);if(FX.gore&&!this.gone){const p=this.root.position;decal(V3(p.x,p.y+.015,p.z),V3(0,1,0),FX.bloodDecal[0],.3);FX.pools.push({m:FX.decals[FX.decals.length-1],s:.3,t:clamp(this.D.r*5,.5,2.6)})}}
    else if(this.D.fierce){this.mode='charge';this.roar()}else{this.mode='flee';this.t=11}}
  roar(){const d=this.root.position.distanceTo(P.pos),v=clamp(6/(4+d),.05,.7);A.tone({f:95,to:60,dur:.9,gain:v,type:'sawtooth',attack:.08});A.hiss({f:500,to:200,dur:.9,gain:v*.8,attack:.1})}
  /* pose one cycle of a gait; returns how far the lowest foot reaches below the hips */
  pose(ph,A,duty,offs,flex){let ext=0;for(let i=0;i<4;i++){const L=this.legs[i],q=((ph+offs[i])%1+1)%1;let a,k;if(q<duty){a=lerp(-A,A,q/duty);k=0}else{const s=(q-duty)/(1-duty),e=s*s*(3-2*s);a=lerp(A,-A,e);k=flex*Math.sin(Math.PI*s)}
      a+=L.base;k+=L.kb;L.g.rotation.x=a;L.kn.rotation.x=k;const e=this.U*Math.cos(a)+this.Lw*Math.cos(a+k);if(e>ext)ext=e}return ext}
  update(dt){const r=this.root,pos=r.position,D=this.D,b=this.body;if(this.bleed.length)bleedTick(this,dt);
    if(this.spurt>0&&this.spurtAt){this.spurt-=dt;if(Math.random()<dt*40*this.spurt/3.5){const w=this.spurtAt.getWorldPosition(V3());particle(w,V3(rnd(-.6,.6),rnd(.6,2.4),rnd(-.6,.6)),{color:FX.bloodHex||0x7d0306,s:.05,life:.6,hit:Math.random()<.3})}}
    if(!this.alive){this.deadT+=dt;if(this.gone)return;const k=Math.min(1,dt*5);b.rotation.z=lerp(b.rotation.z,this.fallDir*1.5,k);b.position.y=lerp(b.position.y,D.r*.92,k);pos.y=W.ground(pos.x,pos.z,pos.y+.3,.1);
      for(const L of this.legs){L.g.rotation.x=lerp(L.g.rotation.x,L.front?-.5:.45,k);L.kn.rotation.x=lerp(L.kn.rotation.x,.5,k)}this.neck.rotation.x=lerp(this.neck.rotation.x,.9,k);return}
    const dx=P.pos.x-pos.x,dz=P.pos.z-pos.z,d=Math.hypot(dx,dz);r.visible=d<210;if(d>190)return;let sp=0;this.t-=dt;const hurt=this.hp<D.hp*.6,lame=this.hp<D.hp*.35;
    if(D.fierce){if(this.mode!=='charge'&&d<D.aggro&&!P.car&&!G.dead&&!P.under){this.mode='charge';this.roar()}
      if(this.mode==='charge'){if(d>55||G.dead)this.mode='idle';else{this.yaw=Math.atan2(dx,dz);sp=d>2?D.run:0;this.cd=(this.cd||0)-dt;if(d<2.6&&this.cd<=0&&Math.abs(P.pos.y-pos.y)<2&&!P.car){this.cd=1.15;this.roar();knockPlayer(dx/d*5,dz/d*5,2.6,D.dmg);this.swipe=.4}}}}
    else if(this.mode!=='flee'&&d<D.shy&&(P.speed>2.2||d<D.shy*.45||P.car)){this.mode='flee';this.t=rnd(4,7)}
    if(this.mode==='flee'){this.yaw=Math.atan2(-dx,-dz)+Math.sin(this.walk*1.7)*.4+(this.veer||0);sp=D.run;if(this.t<=0&&d>D.shy*1.7){this.mode='idle';this.t=rnd(2,5)}}
    else if(this.mode==='idle'){if(this.t<=0){this.mode='wander';this.t=rnd(3,9);this.yaw+=rnd(-1.6,1.6)}}
    else if(this.mode==='wander'){sp=D.speed;if(this.t<=0){this.mode='idle';this.t=rnd(2,8)}}
    if(lame)sp*=.55;else if(hurt)sp*=.8;
    if(sp){/* feel for a way round whatever is in front: straight on first, then wider and wider to either side */const lim=W.name==='forest'?W.bound-3:W.bound+400,L=W.lake,rr=Math.max(.25,Math.min(D.r,.45)),sd=this.side||(this.side=pick([-1,1]));let done=false;
      for(const a of [0,.45*sd,-.45*sd,.9*sd,-.9*sd,1.5*sd,-1.5*sd,2.3*sd,-2.3*sd]){const y=this.yaw+a,nx=pos.x+Math.sin(y)*sp*dt,nz=pos.z+Math.cos(y)*sp*dt,ax=pos.x+Math.sin(y)*(rr+.5),az=pos.z+Math.cos(y)*(rr+.5);
        if(Math.abs(nx)>lim||Math.abs(nz)>lim||(L&&Math.hypot(nx-L.x,nz-L.z)<L.r-1.5)||W.blocked(nx,nz,pos.y,1,rr)||(a&&W.blocked(ax,az,pos.y,1,rr)))continue;pos.x=nx;pos.z=nz;if(a){this.yaw=y;if(this.mode==='flee')this.veer=clamp((this.veer||0)+a*.5,-2.4,2.4);if(Math.abs(a)>1.4)this.side=-sd}else this.veer=(this.veer||0)*.97;done=true;break}
      if(!done){sp=0;this.side=-sd;if(this.mode==='flee')this.veer=(this.veer||0)+sd*1.2;else this.yaw+=rnd(1,2.5)}}
    let dy=this.yaw-r.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));r.rotation.y+=dy*Math.min(1,dt*6);pos.y=lerp(pos.y,W.ground(pos.x,pos.z,pos.y+.3,.2),Math.min(1,dt*12));
    /* the cycle advances exactly as fast as the planted feet need, so nothing slides or floats */
    const fast=sp>D.speed*2.2,A=fast?D.RA:D.A,duty=fast?(D.hop?.3:.36):.64,len=this.U+this.Lw;if(sp)this.walk+=dt*sp*duty/(2*Math.sin(A)*len);
    const offs=fast?(D.hop?[.42,0,.42,0]:[.5,.06,.6,0]):[.25,0,.75,.5],ext=sp?this.pose(this.walk,A,duty,offs,fast?1.25:.75):this.pose(0,0,1,[0,0,0,0],0);
    let air=0,pitch=0,roll=0;if(sp&&fast){const c=this.walk%1;if(D.hop){air=Math.max(0,Math.sin((c-.3)/.7*Math.PI))*D.h*1.1*(c>.3?1:0);pitch=Math.cos(c*6.283)*.28}else pitch=Math.sin(c*6.283+.6)*(D.fierce?.1:.07)}
    if(sp&&!fast&&D.sway)roll=Math.sin(this.walk*6.283)*.05;
    b.position.y=lerp(b.position.y,ext+D.r*.3+air,Math.min(1,dt*(air?30:16)));b.rotation.x=lerp(b.rotation.x,pitch,Math.min(1,dt*14));b.rotation.z=lerp(b.rotation.z,roll,Math.min(1,dt*10));
    if(this.swipe>0)this.swipe-=dt;const graze=this.mode==='idle'&&!D.fierce&&(this.t%5)>2,look=this.mode==='idle'&&!graze?Math.sin(performance.now()/900+this.yaw)*.5:0;
    this.neck.rotation.x=lerp(this.neck.rotation.x,this.swipe>0?-.5:graze?1.2:fast?.3+pitch*-.6:Math.sin(this.walk*12.566)*.04*(sp?1:0),Math.min(1,dt*4));this.neck.rotation.y=lerp(this.neck.rotation.y,look,Math.min(1,dt*3));
    this.tail.rotation.x=fast&&!D.tail?-1.1:Math.sin(performance.now()/300+this.yaw)*.12;this.tail.rotation.y=D.tail?Math.sin(this.walk*6.283)*.25:0;
    /* a wounded animal leaves a trail */if(hurt&&sp&&FX.gore){this.trail=(this.trail||0)-dt;if(this.trail<=0){this.trail=rnd(.25,.6);decal(V3(pos.x+rnd(-.2,.2),pos.y+.014,pos.z+rnd(-.2,.2)),V3(0,1,0),pick(FX.bloodDecal),rnd(.06,.2))}}}};
