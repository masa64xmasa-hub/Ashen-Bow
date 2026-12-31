/* ===== 弓の持ち方（下げて持つ／構える） ===== */
function holdBow(){
  const H=actor.archer;if(!H||!H.bone.LeftHand)return;
  const drawing=mode=='play'&&(charge>=0||aim||H.shot>0);
  nocked.visible=mode=='play'&&P.roll<=0&&(charge>=0||aim)&&P.ammo[P.type]>0;
  hero.updateMatrixWorld(true);
  const w=n=>H.bone[n]&&H.bone[n].getWorldPosition(V()),hand=w('LeftHand'),mid=w('LeftHandMiddle1'),i1=w('LeftHandIndex1'),p1=w('LeftHandPinky1');
  if(mid)hand.lerp(mid,.7);
  let up,fwd;
  if(drawing){fwd=look();up=V(0,1,0)}
  else{up=i1&&p1?i1.sub(p1).normalize():V(0,1,0);up.y+=.5;up.normalize();fwd=V(Math.sin(hero.rotation.y),0,Math.cos(hero.rotation.y))}
  fwd.addScaledVector(up,-fwd.dot(up)).normalize();if(drawing){up.addScaledVector(fwd,-up.dot(fwd)).normalize()}
  const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(fwd),up,fwd));
  bow.quaternion.copy(body.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
  bow.position.copy(body.worldToLocal(hand.sub(V(0,0,.06).applyQuaternion(q))));bow.updateMatrixWorld(true);
}
/* ===== 敵とボスは自由に移動（建物と木にはぶつかる） ===== */
const bossC=updateBoss;updateBoss=dt=>{bossC(dt);if(fight&&B.s!='leap')collide(boss.position,1)};
/* ===== タッチ操作 ===== */
const stk={on:false,x:0,y:0,dash:false};let sens=1;
try{sens=+localStorage.getItem('ashenbow_sens')||1}catch(e){}
const moveK=moveDir;moveDir=()=>stk.on?V(-Math.sin(yaw)*-stk.y+Math.cos(yaw)*stk.x,0,-Math.cos(yaw)*-stk.y-Math.sin(yaw)*stk.x).normalize():moveK();
const playerC=updatePlayer;updatePlayer=dt=>{
  playerC(dt);if(mode!='play'||!mobile)return;
  if(stk.on&&stk.dash&&P.roll<=0&&charge<0&&!aim&&P.drink<=0&&P.st>1){hero.position.addScaledVector(moveDir(),3.2*dt);collide(hero.position,.5);P.st=Math.max(0,P.st-9*dt);P.delay=.25}
  if(charge>=0){ /* 照準の補助 */
    const list=foes.filter(f=>f.s!='dead'&&f.g.visible).map(f=>f.g.position.clone().setY(1.4));
    if(fight&&B.hp>0)list.push(head.getWorldPosition(V()));
    let best=null,a=.13;list.forEach(t=>{t.sub(camera.position);const g=t.angleTo(look());if(g<a){a=g;best=t}});
    if(best){const k=Math.min(1,dt*2.5),d=Math.atan2(-best.x,-best.z)-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k;pitch=lerp(pitch,Math.atan2(best.y,Math.hypot(best.x,best.z)),k)}
  }
};
let ui=null,fingers={};
if(mobile){
  pad.remove();
  ui=document.createElement('div');ui.id='ui';
  ui.innerHTML=`<style>#ui{position:fixed;inset:0;touch-action:none;display:none;-webkit-user-select:none;user-select:none}
  #ui b{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;background:#0d0b0f99;border:1.5px solid #c9a45a99;color:#eadbb0;font-weight:400;font-size:17px;line-height:1.1}
  #ui b.p{background:#6a4a1acc;transform:scale(.93)}#ui small{font-size:11px;pointer-events:none}#ui i{font-style:normal;pointer-events:none}
  #js,#kn{pointer-events:none}#kn{width:54px;height:54px;background:#c9a45a66!important}</style>
  <b id="js" style="width:124px;height:124px"></b><b id="kn"></b>
  <b data-k="shot" style="right:28px;bottom:44px;width:112px;height:112px;font-size:34px">射</b>
  <b data-k="roll" style="right:158px;bottom:22px;width:84px;height:84px">回避</b>
  <b data-k="flask" style="right:176px;bottom:118px;width:58px;height:58px">瓶<small id="nF"></small></b>
  <b data-k="next" style="right:112px;bottom:160px;width:60px;height:60px"><i id="nI"></i><small id="nA"></small></b>
  <b data-k="lock" style="right:32px;bottom:178px;width:58px;height:58px">固定</b>
  <b data-k="ult" id="ub" style="right:256px;bottom:42px;width:62px;height:62px">奥義</b>
  <b data-k="cancel" id="cx" style="right:54px;bottom:262px;width:62px;height:62px;display:none;border-color:#c0504a">中止</b>
  <b data-k="pause" style="left:50%;margin-left:-20px;top:56px;width:40px;height:40px">Ⅱ</b>`;
  document.body.insertBefore(ui,$('menu'));
  const place=(x,y,kx,ky)=>{$('js').style.left=x-62+'px';$('js').style.top=y-62+'px';$('kn').style.left=kx-27+'px';$('kn').style.top=ky-27+'px'};
  ui.addEventListener('pointerdown',e=>{
    e.preventDefault();const b=e.target.closest('b[data-k]'),k=b&&b.dataset.k,f={k,x:e.clientX,y:e.clientY,b};
    if(!k&&e.clientX<innerWidth*.45&&!stk.on){f.k='move';stk.on=true;stk.x=stk.y=0;place(f.x,f.y,f.x,f.y)}
    fingers[e.pointerId]=f;try{ui.setPointerCapture(e.pointerId)}catch(_){}
    if(b)b.classList.add('p');
    if(k=='shot'&&P.roll<=0&&P.drink<=0&&P.st>5&&P.ammo[P.type]>0){charge=0;creakT=0;aim=true;$('cx').style.display='flex'}
    else if(k=='roll')tap('Space');else if(k=='flask')tap('KeyR');else if(k=='lock')useLock();else if(k=='ult')useUlt();
    else if(k=='next'){charge=-1;aim=false;setType((P.type+1)%3)}else if(k=='pause')pause();
  });
  ui.addEventListener('pointermove',e=>{
    const f=fingers[e.pointerId];if(!f)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;
    if(f.k=='move'){const l=Math.hypot(dx,dy),s=l>55?55/l:1;stk.x=l<9?0:dx*s/55;stk.y=l<9?0:dy*s/55;stk.dash=l>95;place(f.x,f.y,f.x+dx*s,f.y+dy*s);return}
    if(f.k&&f.k!='shot')return;
    const g=(aim?.0028:.0056)*sens;yaw-=dx*g;pitch=clamp(pitch-dy*g,-.8,.8);f.x=e.clientX;f.y=e.clientY;
  });
  const end=e=>{
    const f=fingers[e.pointerId];if(!f)return;delete fingers[e.pointerId];if(f.b)f.b.classList.remove('p');
    if(f.k=='move'){stk.on=stk.dash=false}
    if(f.k=='shot'){const r=$('cx').getBoundingClientRect(),off=e.type!='pointerup'||Math.hypot(e.clientX-r.x-31,e.clientY-r.y-31)<48;
      if(charge>=0)off?charge=-1:shoot();aim=false;$('cx').style.display='none'}
  };
  ui.addEventListener('pointerup',end);ui.addEventListener('pointercancel',end);
  const l=document.createElement('label');l.innerHTML=`<br>視点の速さ <input type="range" min="0.5" max="2" step="0.1" value="${sens}">`;
  l.querySelector('input').oninput=e=>{sens=+e.target.value;try{localStorage.setItem('ashenbow_sens',sens)}catch(_){}};$('menu').append(l);
  $('menu').children[1].innerHTML='左半分のどこでも指を置いて移動（大きく倒すとダッシュ）<br>右半分をなぞって視点<br>射：押して構え、なぞって狙い、離して射る（「中止」で離すと取消）';
}
scene.onBeforeRender=()=>{
  holdBow();if(!ui)return;
  const show=!paused&&mode=='play';
  if(!show&&ui.style.display=='block'){fingers={};stk.on=stk.dash=false;$('cx').style.display='none';ui.querySelectorAll('.p').forEach(b=>b.classList.remove('p'))}
  ui.style.display=show?'block':'none';
  if(!stk.on){$('js').style.left='44px';$('js').style.top=innerHeight-168+'px';$('kn').style.left='79px';$('kn').style.top=innerHeight-133+'px'}
  $('js').style.opacity=$('kn').style.opacity=stk.on?1:.35;
  $('nF').textContent=P.flask;$('nI').textContent=TYPES[P.type].i;$('nA').textContent=P.type?P.ammo[P.type]:'∞';
  $('ub').style.background=`conic-gradient(#b8902fcc ${focus*3.6}deg,#0d0b0f99 0)`;
};
/* ホーム画面版の下の黒い帯をなくす */
function fit(){let h=innerHeight;if(navigator.standalone)h=Math.max(h,innerWidth>innerHeight?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height));renderer.setSize(innerWidth,h);camera.aspect=innerWidth/h;camera.updateProjectionMatrix()}
addEventListener('resize',fit);fit();setTimeout(fit,600);
