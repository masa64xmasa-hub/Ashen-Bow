/* ===== 東の川と橋 ===== */
sky.renderOrder=-1;camera.far=420;camera.updateProjectionMatrix();
const water={time:{value:0},fogColor:gr.fogColor,fogDensity:gr.fogDensity};
{const v=[],uv=[],ix=[],n=190;for(let i=0;i<=n;i++){const z=-225+i*2,x=riverX(z);v.push(x-5.5,.06,z,x+5.5,.06,z);uv.push(0,z,1,z);if(i<n){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
scene.add(new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:water,transparent:true,side:THREE.DoubleSide,
vertexShader:'varying vec2 u;varying float d;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
fragmentShader:`uniform float time,fogDensity;uniform vec3 fogColor;varying vec2 u;varying float d;
void main(){float w=sin(u.x*19.+u.y*1.7+time*2.)*sin(u.y*.9-time*1.4+u.x*7.)+.5*sin(u.y*3.3-time*3.+u.x*31.);
float edge=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x);vec3 c=mix(vec3(.11,.17,.17),vec3(.03,.09,.14),edge)+vec3(.35,.45,.6)*smoothstep(.85,1.4,w)+vec3(.25)*(1.-edge)*step(.3,w);
gl_FragColor=vec4(mix(c,fogColor,1.-exp(-fogDensity*fogDensity*d*d)),.55+.35*edge);}`})))}
const bx=riverX(40);mesh(box(17,.14,6),stone,scene,bx,.08,40);
[-3.1,3.1].forEach(o=>{mesh(box(17,.9,.4),stone,scene,bx,.55,40+o);walls.push([bx-8.5,bx+8.5,40+o-.2,40+o+.2]);[-8.5,8.5].forEach(a=>mesh(box(.7,1.8,.7),stone,scene,bx+a,.9,40+o))});
/* ===== 西の城 ===== */
function rampart(x0,x1,z0,z1){const w=x1-x0,d=z1-z0,long=w>d;mesh(box(w,7,d),stone,scene,(x0+x1)/2,3.5,(z0+z1)/2);walls.push([x0,x1,z0,z1]);
  for(let i=1;i<(long?w:d);i+=2.6)mesh(box(long?1.3:w,1,long?d:1.3),stone,scene,long?x0+i:(x0+x1)/2,7.5,long?(z0+z1)/2:z0+i)}
rampart(-180,-120,9,11);rampart(-180,-120,69,71);rampart(-181,-179,11,69);rampart(-121,-119,11,35);rampart(-121,-119,45,69);
mesh(box(2.4,2.5,11),stone,scene,-120,6,40);
const roof=lin(0x3a1418),flag=lin(0x7a1018,{side:THREE.DoubleSide});
function tower(x,z,r,h){mesh(cyl(r,r*1.12,h,14),stone,scene,x,h/2,z);mesh(new THREE.ConeGeometry(r*1.3,r*1.7,14),roof,scene,x,h+r*.85,z);pillars.push({x,z,r:r*1.1,h});
  for(let i=0;i<4;i++){const a=i*1.571;mesh(box(.4,1.2,.4),new THREE.MeshBasicMaterial({color:0xc8842c}),scene,x+Math.cos(a)*r,h*.7,z+Math.sin(a)*r)}}
[[-180,10],[-180,70],[-120,10],[-120,70]].forEach(([x,z])=>tower(x,z,4,12));tower(-120,33,2.6,11);tower(-120,47,2.6,11);
mesh(box(18,13,22),stone,scene,-166,6.5,40);walls.push([-175,-157,29,51]);[[-157,29],[-157,51]].forEach(([x,z])=>tower(x,z,3,19));tower(-170,40,5,24);
mesh(box(.3,4.6,4),dark,scene,-156.9,2.3,40);[33,47].forEach(z=>mesh(new THREE.PlaneGeometry(2.4,5),flag,scene,-156.85,8,z).rotation.y=Math.PI/2);
[[-118,36],[-118,44],[-150,40]].forEach(([x,z])=>{const s=glowSprite(0xff8a30,2,.9);s.position.set(x,3,z)});
const hall=new THREE.PointLight(0xff8a40,1.3,30);hall.position.set(-148,6,40);scene.add(hall);
/* ===== オーク（湧き続ける） ===== */
const skin=lin(0x4f6a2c,{roughness:.8}),hide=lin(0x3b2616),tusk=lin(0xd9cfae);
spots.push([-140,30],[-135,52],[-150,58],[-100,40],[105,35],[120,-10],[95,-60],[-70,-70],[60,-120],[-60,-150]);
setup('orc',new THREE.Group(),2.3,['idle','walk','attack1','hit','death'],()=>{});
function axe(par){const g=group(par);mesh(box(.09,.09,1.5),hide,g,0,0,.35);plate([[0,-.1],[.5,-.3],[.6,.25],[0,.3]],.07,iron,g,0,0,.85).rotation.x=Math.PI/2;return g}
function orcBody(f){
  const o=f.plain=group(f.g);f.legs=[leg(o,-.24,.95,.95,.17,skin),leg(o,.24,.95,.95,.17,skin)];
  lathe([[0,.85],[.38,.9],[.34,1.15],[.56,1.55],[.4,1.8],[0,1.85]],skin,o).scale.z=.75;lathe([[.46,.55],[.4,.95]],hide,o);
  const h=group(o,0,2,.12);mesh(ball(.27),skin,h);mesh(box(.3,.16,.22),skin,h,0,-.14,.14);
  [-1,1].forEach(s=>{horn(h,[[s*.1,-.18,.25],[s*.14,-.07,.32],[s*.13,.04,.3]],.035,tusk);horn(h,[[s*.24,0,0],[s*.42,.1,-.04],[s*.5,.22,-.1]],.06,skin);
    mesh(box(.06,.035,.03),new THREE.MeshBasicMaterial({color:0xffc020}),h,s*.09,.04,.26);mesh(ball(.22),hide,o,s*.55,1.66,0)});
  limb(skin,o,.14).set(V(.55,1.6,0),V(.66,.95,.12));
  f.arm=group(o,-.58,1.62,0);limb(skin,f.arm,.14).set(V(0,0,0),V(0,-.35,.42));axe(f.arm).position.set(0,-.35,.45);
}
const clipsFor=()=>{if(!actor.orc)return{};const k=actor.knight,c={};if(k){const r=(actor.orc.bone.Hips.position.y||1)/(k.bone.Hips.position.y||1);
  for(const n in k.clips){const x=k.clips[n].clone();x.tracks.forEach(t=>{if(/position$/.test(t.name))for(let i=0;i<t.values.length;i++)t.values[i]*=r});c[n]=x}}return Object.assign(c,actor.orc.clips)};
dress=f=>{
  const T=actor.orc;
  if(T&&THREE.SkeletonUtils&&(actor.knight||T.clips.walk)){
    if(f.plain){f.g.remove(f.plain);f.plain=null}
    f.m=THREE.SkeletonUtils.clone(T.m);f.body=group(f.g);f.body.add(f.m);f.m.traverse(o=>{o.visible=true;o.frustumCulled=false});
    f.bone={};f.m.traverse(o=>{if(o.isBone){const k=o.name.replace(/^mixamorig\d*:?/i,'');f.bone[k]=f.bone[k]||o}});
    f.clips=clipsFor();f.mix=new THREE.AnimationMixer(f.m);f.blade=group(f.body);axe(f.blade);
  }else if(!f.plain)orcBody(f);
};
act=(f,name,len)=>{const c=f.clips[name];if(!c||f.cur==name)return;const a=f.mix.clipAction(c);if(f.a)f.a.fadeOut(.15);a.reset().fadeIn(.15).play();a.setLoop(len?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!len;a.timeScale=len?c.duration/len:1;f.a=a;f.cur=name};
const spawnL=spawn;spawn=()=>{spawnL();foes.forEach(f=>{f.home=f.g.position.clone();f.tell.position.y=2.8})};
const playerL=updatePlayer;updatePlayer=dt=>{
  playerL(dt);const h=hero.position;
  if(mode=='play'&&Math.abs(h.x-riverX(h.z))<5&&Math.abs(h.z-40)>3){const k=Math.hypot(h.x-(updatePlayer.x??h.x),h.z-(updatePlayer.z??h.z));if(k<1){h.x=lerp(h.x,updatePlayer.x??h.x,.45);h.z=lerp(h.z,updatePlayer.z??h.z,.45)}}
  updatePlayer.x=h.x;updatePlayer.z=h.z;
  /* 篝火に触れた瞬間だけ、倒したオークが復活する（離れて近づき直すと再び発動） */
  const touch=[[0,30],[0,-38]].some(([bx,bz])=>Math.hypot(h.x-bx,h.z-bz)<2.4);
  if(mode=='play'&&touch&&!updatePlayer.touch&&foes.some(f=>f.s=='dead')){spawn();foes.forEach(f=>f.rise=1);say('篝火が揺れ、亡者が目を覚ました');sfx.tell()}
  updatePlayer.touch=touch;
  foes.forEach(f=>{
    if(f.rise>0){f.rise-=dt;f.g.position.y=-2.2*Math.max(0,f.rise);f.s='idle'}
    if(f.plain&&f.g.visible&&f.s!='dead'){walk(f.legs,clock*7,f.s=='chase'?.55:0);f.arm.rotation.x=lerp(f.arm.rotation.x,f.s=='wind'?-2.4:f.s=='rec'&&f.t>.8?.5:0,Math.min(1,dt*(f.s=='rec'?20:6)))}
  });
};
const postL=window.post;window.post=(s,c)=>{water.time.value=performance.now()/1000;
  /* オークの足元を地面に合わせる（いちばん低い骨を基準にする） */
  const q=V();foes.forEach(f=>{
    if(!f.m||!f.g.visible)return;f.g.updateMatrixWorld(true);let low=1e9;
    for(const k in f.bone)low=Math.min(low,f.bone[k].getWorldPosition(q).y);
    if(low<1e9){f.body.position.y-=(low-f.g.position.y-.06)/f.g.scale.y;f.body.updateMatrixWorld(true)}
  });postL(s,c)};
spawn();
