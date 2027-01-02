/* ===== 篝火（8か所） ===== */
const BONFIRES=[['church','教会の裏庭',0,97],['path','参道',0,30],['gate','森の入口',0,-38],['deep','森の奥',6,-150],
  ['castle','城門前',-96,50],['keep','本丸の前',-157,40],['bridge','東の橋',56,47],['marsh','魔女の野',128,16]].map(([id,name,x,z])=>({id,name,x,z}));
save.lit=save.lit||{};
const flameU={time:{value:0}};
const flameMat=k=>new THREE.ShaderMaterial({uniforms:{time:flameU.time,seed:{value:k}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,seed;varying vec2 u;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 p=vec2(u.x*3.+seed,u.y*3.-time*2.6);float f=n(p)*.6+n(p*2.3)*.3+n(p*5.)*.1;
  float x=abs(u.x-.5+(f-.5)*.35*u.y)*2.;float a=smoothstep(0.,.35,(1.-x)*(1.-u.y)+f*.55-.55)*smoothstep(0.,.08,u.y);
  vec3 c=mix(vec3(.75,.08,.01),vec3(1.,.45,.05),smoothstep(.1,.6,a));c=mix(c,vec3(1.,.92,.65),smoothstep(.65,1.,a)*(1.-u.y));gl_FragColor=vec4(c,a*.9);}`});
const ash_=lin(0x2a2725,{roughness:1}),char_=lin(0x1c120c,{roughness:1}),rune_=lin(0x5a5048,{roughness:.9}),coal=new THREE.MeshBasicMaterial({color:0xff4a10});
const flameG=new THREE.PlaneGeometry(1.1,1.7).translate(0,.85,0);
[[0,30],[0,-38]].forEach(([x,z])=>scene.children.forEach(o=>{if((o.isMesh||o.isSprite)&&Math.hypot(o.position.x-x,o.position.z-z)<1.4)o.visible=false}));
BONFIRES.forEach((b,n)=>{
  const g=group(scene,b.x,footH(b.x,b.z),b.z);b.g=g;
  mesh(new THREE.CylinderGeometry(.95,1.2,.16,24),ash_,g,0,.08,0);
  for(let i=0;i<11;i++){const a=i/11*6.283,s=mesh(new THREE.DodecahedronGeometry(rnd(.19,.29),0),rune_,g,Math.cos(a)*.92,.18,Math.sin(a)*.92);s.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));s.scale.y=.7}
  for(let i=0;i<6;i++){const a=i*1.047,l=mesh(cyl(.07,.1,1.1,7),char_,g,Math.cos(a)*.3,.38,Math.sin(a)*.3);l.rotation.set(0,-a,1.12)}
  for(let i=0;i<16;i++)mesh(ball(rnd(.03,.07)),coal,g,rnd(-.45,.45),rnd(.18,.3),rnd(-.45,.45)).castShadow=false;
  /* 螺旋の剣 */
  const sw=group(g,0,.25,0);sw.rotation.z=.07;plate([[-.045,0],[.045,0],[.065,1.25],[-.065,1.25]],.03,iron,sw);
  plate([[-.34,1.25],[-.08,1.2],[.08,1.2],[.34,1.25],[.3,1.34],[-.3,1.34]],.07,iron,sw);mesh(cyl(.035,.035,.34),char_,sw,0,1.5,0);mesh(ball(.07),iron,sw,0,1.72,0);
  const coil=new THREE.CatmullRomCurve3(Array.from({length:40},(_,i)=>V(Math.cos(i*.8)*.085,.15+i*.027,Math.sin(i*.8)*.085)));mesh(new THREE.TubeGeometry(coil,80,.014,5),iron,sw);
  b.fire=group(g,0,.2,0);[0,1.047,2.094].forEach((r,i)=>{const f=new THREE.Mesh(flameG,flameMat(n+i*3.7));f.rotation.y=r;b.fire.add(f)});
  b.glow=glowSprite(0xff6a18,3.4,.4,g);b.glow.position.y=.8;
  const pts=new THREE.BufferGeometry().setFromPoints(Array.from({length:30},()=>V(rnd(-.4,.4),rnd(.3,3),rnd(-.4,.4))));
  b.sparks=new THREE.Points(pts,new THREE.PointsMaterial({map:soft,color:0xffa040,size:.09,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));b.sparks.frustumCulled=false;g.add(b.sparks);
  b.light=new THREE.PointLight(0xff7a24,1.4,15);b.light.position.y=1.4;g.add(b.light);
  if(!pillars.some(c=>Math.hypot(c.x-b.x,c.z-b.z)<1))pillars.push({x:b.x,z:b.z,r:.9,h:.8});
});
const nearFire=()=>BONFIRES.find(b=>Math.hypot(hero.position.x-b.x,hero.position.z-b.z)<3.2);
pray=()=>{
  const b=nearFire();if(mode!='play'||paused||fight||!b)return;
  save.lit=save.lit||{};save.lit[b.id]=true;save.at=b.id;save.check=true;store();P.hp=P.st=100;P.flask=3;P.ammo=[Infinity,8,5];setType(P.type);spawn();
  sfx.heal();say(b.name+'の篝火に火を灯した');spark(V(b.x,1,b.z),0xffb040,60,3,-3,1.5);
};
const resetB=reset;reset=()=>{resetB();const b=BONFIRES.find(f=>f.id==save.at);if(b){hero.position.set(b.x,0,b.z+2.3);yaw=lastYaw=0;tstep=5}};
let bt=0;
const playerB=updatePlayer;updatePlayer=dt=>{playerB(dt);$('pray').style.display=mode=='play'&&!fight&&nearFire()?'block':'none'};
const postB=window.post;window.post=(s,c)=>{
  const now=performance.now()/1000,d=Math.min(.05,now-bt);bt=now;flameU.time.value=now;
  BONFIRES.forEach(b=>{const near=Math.hypot(hero.position.x-b.x,hero.position.z-b.z)<55;b.g.visible=near;if(!near){b.light.intensity=0;return}
    const lit=save.lit&&save.lit[b.id],k=lit?1:.5,w=Math.sin(now*9+b.x)*.08+Math.sin(now*23+b.z)*.05;
    b.fire.scale.set(k,k*(1+w),k);b.light.intensity=(lit?1.9:.8)+w*3;b.glow.material.opacity=(lit?.45:.22)+w;
    const a=b.sparks.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)+d*(.5+i%5*.18);if(y>(lit?3.2:1.6))y=.3;a.setXYZ(i,a.getX(i)+Math.sin(now*2+i)*d*.2,y,a.getZ(i))}a.needsUpdate=true});
  postB(s,c);
};
/* ===== 羊皮紙の地図 ===== */
const INK='#3a2614',RED='#7a1510';
function paper(W,H){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const r=g.createRadialGradient(W/2,H/2,H*.15,W/2,H/2,W*.65);r.addColorStop(0,'#d8c294');r.addColorStop(.7,'#bfa06c');r.addColorStop(1,'#4a3018');g.fillStyle=r;g.fillRect(0,0,W,H);
  for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'#5a3a1814':'#fff3d010';g.beginPath();g.arc(rnd(0,W),rnd(0,H),rnd(.5,i<40?W*.05:2.5),0,7);g.fill()}return c}
toggleMap=()=>{
  if(map.style.display=='block'){map.style.display='none';paused=false;mapBtn.textContent='地図';return}
  if(mode!='play'||paused)return;paused=true;charge=-1;aim=false;map.style.display='block';mapBtn.textContent='閉じる';
  const s=Math.min((innerWidth-16)/460,(innerHeight-96)/380),dp=Math.min(devicePixelRatio,2);
  map.width=460*s*dp;map.height=380*s*dp;map.style.width=460*s+'px';map.style.height=380*s+'px';
  const g=map.getContext('2d');g.drawImage(paper(map.width,map.height),0,0);g.scale(s*dp,s*dp);
  const path=(pts,w,col,dash=[])=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.stroke();g.setLineDash([])};
  const text=(t,x,z,size=10,col=INK)=>{g.font=`${size}px "Yu Mincho","Hiragino Mincho ProN",serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#d8c294cc';g.strokeText(t,x,z);g.fillStyle=col;g.fillText(t,x,z)};
  path([[8,8],[452,8],[452,372],[8,372],[8,8]],1.6,INK);path([[12,12],[448,12],[448,368],[12,368],[12,12]],.5,INK);
  g.save();g.translate(230,232);
  const seed=i=>{const v=Math.sin(i*91.7)*4375.8;return v-Math.floor(v)};
  for(let i=0;i<34;i++){const a=i/34*6.283,x=Math.cos(a)*208,z=-52+Math.sin(a)*160,h=7+seed(i)*9;path([[x-h,z+h*.6],[x,z-h*.6],[x+h,z+h*.6]],.9,INK);path([[x,z-h*.6],[x+h*.2,z+h*.5]],.5,INK)}
  for(let i=0;i<330;i++){const x=seed(i+3)*420-210,z=seed(i+900)*335-212;if(paved(x,z)>-9||trail(x,z)<7||Math.abs(x-riverX(z))<11||(x<-100&&z>-35&&z<115))continue;if(z>-28&&i%4)continue;
    path([[x,z+3],[x,z+5]],.7,INK);g.beginPath();g.arc(x,z,2.8,0,7);g.fillStyle='#5a5a2c99';g.fill();g.strokeStyle=INK;g.lineWidth=.5;g.stroke()}
  const river=o=>Array.from({length:60},(_,i)=>{const z=-212+i*5.6;return[riverX(z)+o,z]});path(river(0),10,'#6f8488aa');path(river(-5.5),.9,INK);path(river(5.5),.9,INK);path(river(0),.5,'#2a4450',[6,5]);
  path([[-108,40],[riverX(40),40],[130,30],[150,12]],1.6,INK,[5,3]);path([[0,92],[0,18]],1.6,INK,[5,3]);path([[0,-22],...Array.from({length:24},(_,i)=>{const z=-30-i*7;return[Math.sin(z*.08)*7,z]})],1.6,INK,[5,3]);
  const bx=riverX(40);path([[bx-10,36],[bx+10,36]],2,INK);path([[bx-10,44],[bx+10,44]],2,INK);
  /* 闘技場・教会・城 */
  g.strokeStyle=INK;g.lineWidth=1.4;g.beginPath();g.arc(0,0,22,0,7);g.stroke();g.beginPath();g.arc(0,0,16,0,7);g.lineWidth=.5;g.stroke();for(let i=0;i<20;i++){g.fillStyle=INK;g.fillRect(Math.cos(i*.314)*22-1.5,Math.sin(i*.314)*22-1.5,3,3)}
  const block=(x,z,w,d)=>{g.fillStyle='#9a7c52';g.fillRect(x,z,w,d);g.strokeStyle=INK;g.lineWidth=1.2;g.strokeRect(x,z,w,d)};
  block(-10,51,20,34);path([[0,58],[0,76]],2,INK);path([[-6,64],[6,64]],2,INK);
  g.strokeStyle=INK;g.lineWidth=2;g.setLineDash([5,2]);g.strokeRect(-211,-24,102,128);g.setLineDash([]);
  [[-211,-24],[-109,-24],[-211,104],[-109,104],[-160,-24],[-160,104],[-109,32],[-109,48]].forEach(([x,z])=>block(x-4,z-4,8,8));block(-208,12,42,56);[[-135,-8],[-158,-8],[-135,88],[-158,88]].forEach(([x,z])=>block(x-7,z-4,14,8));
  text('灰の闘技場',0,34);text('古き教会',32,72);text('王城',-140,80,16);text('本丸',-187,44,11);text('黒き森',-52,-112,18);text('東の野',140,68,13);text('灰の川',riverX(-90)+2,-90,10);text('石橋',bx,30);
  BONFIRES.forEach(b=>{const lit=save.lit[b.id];g.save();g.translate(b.x,b.z);
    g.fillStyle=lit?'#c2541a':'#8a765a';g.beginPath();g.moveTo(0,-9);g.bezierCurveTo(7,-2,6,5,0,5);g.bezierCurveTo(-6,5,-7,0,-2,-3);g.bezierCurveTo(-2,1,2,-2,0,-9);g.fill();g.strokeStyle=INK;g.lineWidth=.8;g.stroke();
    path([[-6,8],[6,5]],1.5,INK);path([[-6,5],[6,8]],1.5,INK);g.restore();if(lit)text(b.name,b.x,b.z+17,8)});
  const skull=(x,z,dead)=>{g.save();g.translate(x,z);g.fillStyle=dead?'#6a5a44':RED;g.beginPath();g.arc(0,-2,7,0,7);g.fill();g.fillRect(-4,2,8,6);
    g.fillStyle='#e4d2a8';[-2.8,2.8].forEach(a=>{g.beginPath();g.arc(a,-2,1.9,0,7);g.fill()});g.fillRect(-.6,1,1.2,2);[-2,0,2].forEach(a=>g.fillRect(a-.4,5,.8,3));if(dead){path([[-10,-11],[10,10]],2,INK);path([[10,-11],[-10,10]],2,INK)}g.restore()};
  skull(0,-6,save.clear);skull(-196,30,save.down.king);skull(155,0,save.down.witch);skull(0,-188,save.down.beast);
  const h=hero.position;g.save();g.translate(h.x,h.z);g.rotate(-yaw);g.beginPath();g.moveTo(0,-11);g.lineTo(6,8);g.lineTo(0,4);g.lineTo(-6,8);g.closePath();g.fillStyle=RED;g.fill();g.strokeStyle='#f4e4bc';g.lineWidth=1.5;g.stroke();g.restore();
  g.restore();
  /* 表題と方位盤 */
  g.fillStyle='#d8c294';g.fillRect(22,20,104,30);path([[22,20],[126,20],[126,50],[22,50],[22,20]],1,INK);text('灰の地の図',74,41,16);
  g.save();g.translate(420,48);for(let i=0;i<8;i++){const r=i%2?9:22;g.rotate(.785);g.beginPath();g.moveTo(0,-r);g.lineTo(3.5,0);g.lineTo(-3.5,0);g.closePath();g.fillStyle=i%2?'#8a6a40':INK;g.fill()}g.restore();text('北',420,23,11);
};
mapBtn.onclick=()=>toggleMap();mapBtn.style.cssText+=';background:#2a1c10;border:1px solid #b89658;letter-spacing:.2em';
map.style.background='none';map.style.boxShadow='0 0 60px #000';
