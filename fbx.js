/* ===== MixamoのFBXを読み込む（index.htmlと同じ場所に置く） ===== */
const info=document.createElement('div');info.style.cssText='font-size:12px;opacity:.8;max-width:90vw';$('menu').append(info);
const status_={};const report=(f,t)=>{status_[f]=t;info.textContent="版41　"+Object.entries(status_).map(([k,v])=>k+'：'+v).join('　')};
const actor={};
/* 大きなファイルは2つずつ順番に読み込む（iPadのメモリ不足を防ぐ） */
const jobs=[];let running=0;
function queue(job){jobs.push(job);pump()}
function pump(){while(running<2&&jobs.length){running++;let over=false;jobs.shift()(()=>{if(!over){over=true;running--;setTimeout(pump,30)}})}}
function fbx(file,ok,fail){
  report(file,'読込中');
  const dir=file.split(/[_.]/)[0];
  /* 先にキャラ名のフォルダを探し、なければ同じ場所を探す */
  const why=(url,e)=>{if(e instanceof Error&&!/404/.test(e.message)){report(url,'エラー '+e.message.slice(0,60));if(typeof showErr=='function')showErr(url,e);else setTimeout(()=>showErr(url,e),3000)}};
  const get=(url,ng,again=1)=>queue(done=>new THREE.FBXLoader().load(url,g=>{done();report(file,'OK');ok(g);if(typeof shrink=='function')shrink(g)},undefined,e=>{
    done();const missing=e&&e.target&&e.target.status==404;
    /* 通信やメモリの一時的な失敗は、少し待ってもう一度 */
    if(!missing&&again){setTimeout(()=>get(url,ng,again-1),1500);return}
    why(url,e);ng()}));
  get(dir+'/'+file,()=>get(file,()=>{report(file,'なし');fail&&fail()}));
}
function setup(name,parent,height,anims,ready){
  if(!THREE.FBXLoader)return;
  const build=m=>{
    const u={m,mix:new THREE.AnimationMixer(m),clips:{},cur:'',mats:[],bone:{},sword:false};
    let lo=1e9,hi=-1e9;m.updateMatrixWorld(true);
    m.traverse(o=>{
      if(o.isBone){const k=o.name.replace(/^mixamorig\d*:?/i,'');u.bone[k]=u.bone[k]||o;const y=o.getWorldPosition(V()).y;lo=Math.min(lo,y);hi=Math.max(hi,y)}
      if(/sword/i.test(o.name)&&o.isMesh)u.sword=true;
      if(/shield/i.test(o.name)&&o.isMesh)o.visible=false;
      if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;
        [].concat(o.material).forEach(x=>{if(x.map)x.map.encoding=THREE.sRGBEncoding;x.color.multiplyScalar(name=='archer'?.85:.55);if(x.shininess!==undefined)x.shininess=20;x.needsUpdate=true;u.mats.push(x)})}
    });
    if(!(hi>lo)){const b=new THREE.Box3().setFromObject(m);lo=b.min.y;hi=b.max.y}
    const s=height/(hi-lo);m.scale.multiplyScalar(s);m.position.y=-lo*s;
    parent.add(m);actor[name]=u;ready(u);
    anims.forEach(a=>fbx(`${name}_${a}.fbx`,g=>{
      const src=g.animations.slice().sort((x,y)=>y.tracks.length-x.tracks.length)[0];
      if(!src||!src.tracks.length)return report(`${name}_${a}.fbx`,'動きが入っていない');
      const tracks=[];
      src.tracks.forEach(t=>{
        const dot=t.name.lastIndexOf('.'),key=t.name.slice(0,dot).replace(/^mixamorig\d*:?/i,''),prop=t.name.slice(dot+1),bone=u.bone[key];
        if(!bone||prop=='scale'||(prop=='position'&&key!='Hips'))return;
        const n=t.clone();n.name=bone.name+'.'+prop;
        if(prop=='position'){const k=n.values[1]?bone.position.y/n.values[1]:1,x=bone.position.x,z=bone.position.z;
          for(let i=0;i<n.values.length;i+=3){n.values[i]=x;n.values[i+1]*=k;n.values[i+2]=z}}
        tracks.push(n);
      });
      if(!tracks.length)return report(`${name}_${a}.fbx`,'骨の名前が合わない');
      report(`${name}_${a}.fbx`,'OK（骨'+tracks.length+'）');
      const c=new THREE.AnimationClip(a,-1,tracks);
      u.clips[a]=c;if(a=='idle'){play_(u,'idle');u.mix.update(.1)}
    }));
  };
  fbx(name+'.fbx',build,()=>fbx(name+'_idle.fbx',build));
}
function play_(u,name,len,id=''){
  if(!u.clips[name]){name='idle';len=0;id=''}
  const c=u.clips[name];if(!c||u.cur==name+id)return;
  const a=u.mix.clipAction(c);if(u.act&&u.act!==a)u.act.fadeOut(.15);
  const once=!!len||name=='death';
  a.reset().setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity).fadeIn(.15).play();a.clampWhenFinished=once;
  a.timeScale=len?c.duration/len:1;u.act=a;u.cur=name+id;
}
setup('archer',hero,1.9,['idle','run','aim','shoot','roll','death','walk'],()=>body.children.forEach(o=>{if(o!==bow)o.visible=false}));
setup('knight',boss,3.8,['idle','walk','run','attack1','attack2','jump','cast','hit','death'],u=>{
  boss.traverse(o=>{let p=o;while(p&&p!==u.m)p=p.parent;if(o.isMesh&&!p)o.visible=false});
  if(u.sword)arm.visible=false;else{arm.children.forEach(o=>o.visible=o===sword);sword.traverse(o=>o.visible=true);sword.position.z=0}
});
const hitBase=bossAt;bossAt=p=>actor.knight&&p.distanceTo(head.getWorldPosition(hp3))<.6?'head':hitBase(p);
const bossBase=updateBoss;updateBoss=dt=>{bossBase(dt);if(actor.knight&&actor.knight.clips.death&&mode=='win')boss.rotation.x=0};
let t0=0,hx_=0,hz_=0,bx_=0,bz_=0,key_='',n_=0,ammo_=0;
const prevPost=window.post;
window.post=(s,c)=>{
  const dt=Math.max(0,clock-t0);t0=clock;const H=actor.archer,K=actor.knight;
  if(dt>0&&H){
    const v=Math.hypot(hero.position.x-hx_,hero.position.z-hz_)/dt;
    /* 構えたまま歩く：上半身は弓の構え、下半身は歩き（走り） */
    const legs=H.clips.walk||H.clips.run,aimC=H.clips.aim;
    const layer=mode=='play'&&P.roll<=0&&(charge>=0||aim)&&v>.3&&legs&&aimC;
    if(layer&&!H.lo){
      const low=t=>/(Hips|UpLeg|Leg|Foot|Toe)[^.]*\./.test(t.name);
      H.up=H.mix.clipAction(new THREE.AnimationClip('up',aimC.duration,aimC.tracks.filter(t=>!low(t))));
      H.lo=H.mix.clipAction(new THREE.AnimationClip('lo',legs.duration,legs.tracks.filter(low)));
      const hip=aimC.tracks.find(t=>/Hips\.quaternion$/.test(t.name));H.hipAim=hip&&hip.createInterpolant();
    }
    if(layer&&!H.layer){if(H.act)H.act.fadeOut(.15);H.up.reset().fadeIn(.15).play();H.lo.reset().fadeIn(.15).play()}
    if(!layer&&H.layer){H.up.fadeOut(.15);H.lo.fadeOut(.15);H.cur=''}
    H.layer=layer;
    if(arrows.length>ammo_)H.shot=.35;H.shot=(H.shot||0)-dt;
    const pose=(n,f)=>{play_(H,n,1,'m');if(H.act){H.act.timeScale=0;H.act.time=clamp(f,0,.999)*H.act.getClip().duration}};
    if(mode=='dead'){play_(H,'death');if(H.act)H.act.timeScale=1.4}
    else if(P.roll>0)pose('roll',.1+.85*(1-P.roll/.55));
    else if(layer){H.up.timeScale=0;H.up.time=.9*Math.max(0,charge)*aimC.duration}
    else if(H.shot>0)pose('shoot',1-H.shot/.35);
    else if(charge>=0||aim)pose('aim',.9*Math.max(0,charge));
    else{play_(H,v>.5?'run':'idle');if(H.act)H.act.timeScale=v>.5?clamp(v/5,.6,1.3):1}
    const hips=H.bone.Hips,spine=H.bone.Spine;
    if(H.saved){hips.quaternion.copy(H.saved[0]);spine.quaternion.copy(H.saved[1]);H.saved=null}
    let dir=0;
    if(layer){
      dir=Math.atan2(hero.position.x-hx_,hero.position.z-hz_)-hero.rotation.y;dir=Math.atan2(Math.sin(dir),Math.cos(dir));
      let back=1;if(Math.abs(dir)>1.75){back=-1;dir-=Math.sign(dir)*Math.PI}
      H.lo.timeScale=back*clamp(v/(H.clips.walk?2.2:5),.45,1.3);dir=clamp(dir,-1.2,1.2);
    }
    H.mix.update(dt);
    if(layer&&hips&&spine&&H.hipAim){
      H.saved=[hips.quaternion.clone(),spine.quaternion.clone()];hero.updateMatrixWorld(true);
      const pw=hips.parent.getWorldQuaternion(new THREE.Quaternion()),turn=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),dir);
      hips.quaternion.premultiply(pw.clone().invert().multiply(turn).multiply(pw));
      /* 腰が向きを変えても、上半身は狙いの向きのまま */
      const want=new THREE.Quaternion().fromArray(H.hipAim.evaluate(H.up.time));
      spine.quaternion.premultiply(hips.quaternion.clone().invert().multiply(want));
    }
    const hand=H.bone.LeftHand;if(hand){hero.updateMatrixWorld(true);bow.position.copy(body.worldToLocal(hand.getWorldPosition(V())))}
    bow.visible=P.roll<=0&&mode!='dead';
  }
  if(dt>0&&K){
    const v=Math.hypot(boss.position.x-bx_,boss.position.z-bz_)/dt,k=B.s+B.atk+B.step;if(k!=key_){key_=k;n_++}
    /* 剣の振り：解析した動き（振りかぶり0.45、命中0.55、振り終わり0.66）を当たり判定の時刻に合わせる */
    const pose=(n,f)=>{play_(K,n,1,'m');if(K.act){K.act.timeScale=0;K.act.time=clamp(f,0,.999)*K.act.getClip().duration}};
    const loop=(n,rate)=>{play_(K,n);if(K.act)K.act.timeScale=rate};
    if(mode=='win'||B.hp<=0){if(K.clips.death)play_(K,'death')}
    else if(B.s=='wind'&&B.atk=='dash'){K.last=null;loop('idle',1);boss.rotation.x=.35}
    else if(B.s=='wind'){
      const slam=B.atk=='wave'||B.step==2,jmp=slam&&!!K.clips.jump,n=jmp?'jump':slam?'attack2':'attack1',back=B.atk=='combo'&&B.step==1;
      let e=clamp((1-B.t/B.full)*1.08,0,1);e=e*e*(3-2*e);
      pose(n,jmp?.15+.27*e:back?.66+.06*Math.sin(e*Math.PI):.45*e);K.last={n,back,kind:jmp?'slam':'cut'};
    }else if(B.s=='strike'&&B.atk=='dash'){K.last=null;loop(K.clips.run?'run':'walk',K.clips.run?1.8:2);boss.rotation.x=.35}
    else if(B.s=='strike'&&K.last){
      const q=clamp(1-B.t/.22,0,1),l=K.last;
      pose(l.n,l.kind=='slam'?(q<.41?.42+.13*q/.41:.55+.05*(q-.41)/.59):l.back?.66-.26*clamp(q/.6,0,1):q<.41?.45+.1*q/.41:.55+.11*(q-.41)/.59);
    }else if(B.s=='leap'){
      const k=clamp(1-B.t/1.2,0,1),n=K.clips.jump?'jump':'attack2';K.last={n,back:false,kind:'leap'};
      pose(n,.15+.4*k);
    }else if(B.s=='rain'){
      const q=clamp(1-B.t/1.6,0,1);K.last={n:'cast',kind:'cast'};
      pose('cast',q<.55?.25*clamp(q*2.5,0,1):q<.69?.4+.12*(q-.55)/.14:.55);
    }else if(B.s=='stagger'){
      const q=clamp(1-B.t/2,0,1);K.last=null;
      if(K.clips.hit){pose('hit',q<.2?2*q:q<.7?.4+.1*(q-.2):.45+1.83*(q-.7));boss.rotation.x=0}else loop('idle',1);
    }else if(B.s=='recover'&&K.last){
      if(K.recKey!=n_){K.recKey=n_;K.rec=B.t}
      const r=clamp((K.rec-B.t)/K.rec,0,1),l=K.last;
      pose(l.n,l.kind=='cast'?.55+.45*r:l.kind=='slam'?.6+.04*r:l.kind=='leap'?.55+.07*r:l.back?.4*(1-r):.66+.34*r);
    }else{
      K.last=null;
      if(B.s=='idle'&&v>.3)loop('walk',clamp(v/2.68,.6,1.6));else loop('idle',1);
    }
    K.mix.update(dt);boss.updateMatrixWorld(true);
    const heat=B.s=='wind'?1-B.t/B.full:0;K.mats.forEach(m=>m.emissive&&m.emissive.setRGB(heat*.45,heat*.05,0));
    const hd=K.bone.Head;if(hd){head.position.copy(boss.worldToLocal(hd.getWorldPosition(V())));head.position.y+=.25}
    const rh=K.bone.RightHand;
    if(rh&&!K.sword){
      const at=n=>K.bone[n]&&boss.worldToLocal(K.bone[n].getWorldPosition(V()));
      const hand=at('RightHand'),index=at('RightHandIndex1'),pinky=at('RightHandPinky1'),fore=at('RightForeArm');
      arm.position.copy(hand);
      const lh=at('LeftHand');
      if(index&&pinky&&fore){
        /* 握りの向き＝小指の付け根から人差し指の付け根。刃はその先に伸びる */
        /* 両手で握っている間は、左手から右手へ向かう線が刃の向き */
        const z=lh&&lh.distanceTo(hand)<1?hand.clone().sub(lh).normalize():index.clone().sub(pinky).normalize(),x=hand.clone().sub(fore);
        x.addScaledVector(z,-x.dot(z)).normalize();
        arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));
        arm.position.lerp(index.clone().add(pinky).multiplyScalar(.5),.8);
      }
    }
  }
  ammo_=arrows.length;hx_=hero.position.x;hz_=hero.position.z;bx_=boss.position.x;bz_=boss.position.z;
  (prevPost||raw)(s,c);
};
