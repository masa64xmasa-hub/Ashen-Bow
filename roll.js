/* ===== 敵の回避を、主人公と同じローリングにする ===== */
const rollCache={};
function rollFor(key,bones){
  if(rollCache[key])return rollCache[key];
  const src=actor.archer&&actor.archer.clips.roll;if(!src||!bones||!bones.Hips)return null;
  const tracks=[],k=.55/src.duration;
  src.tracks.forEach(t=>{const dot=t.name.lastIndexOf('.'),name=t.name.slice(0,dot).replace(/^mixamorig\d*:?/i,''),prop=t.name.slice(dot+1),b=bones[name];if(!b)return;
    const n=t.clone();n.name=b.name+'.'+prop;for(let i=0;i<n.times.length;i++)n.times[i]*=k;
    if(prop=='position'){const r=n.values[1]?b.position.y/n.values[1]:1;for(let i=0;i<n.values.length;i+=3){n.values[i]=b.position.x;n.values[i+1]*=r;n.values[i+2]=b.position.z}}
    tracks.push(n)});
  return tracks.length?rollCache[key]=new THREE.AnimationClip('roll',.55,tracks):null;
}
const face_=(o,s)=>o.rotation.y=Math.atan2(s.x,s.z);
/* 雑魚敵と新しいボス */
const animateR=animate;animate=(m,dt)=>{
  const o=m.u.model,wolf_=m.k=='wolf'||m.k=='beast',on=m.dodge>0&&m.s!='dead';
  if(on!=!!o.rolling){o.rolling=on;o.cur=''}
  const roll=on&&!wolf_?rollFor(m.k,o.bone):null,keep=o.clips;
  if(roll)o.clips=Object.assign({},keep,{idle:roll,walk:roll,run:roll});
  animateR(m,dt);o.clips=keep;
  /* 狼は人の骨と違うので、体ごと一回転 */
  if(wolf_&&m.s!='dead')o.body.rotation.z=on?(1-m.dodge/.55)*6.283:0;
};
/* オーク */
const foesR=updateFoes;updateFoes=dt=>{foesR(dt);foes.forEach(f=>{
  if(f.s=='dodge'){face_(f.g,f.side);
    if(f.m){f.clips=f.clips||Object.assign({},actor.knight&&actor.knight.clips);const c=rollFor(actor.orc?'orc':'foe',f.bone);if(c){f.clips.roll=c;act(f,'roll',.55)}}
    else if(f.plain)f.plain.rotation.x=(1-f.t/.55)*6.283}
  else if(f.plain&&f.s!='dead')f.plain.rotation.x=0})};
/* ヴァルガス */
let rollN=0,wasRoll=false;
const playR=play_;play_=(u,name,len,id)=>{
  if(u===actor.knight&&vDodge>0){const c=u.clips.roll||(u.clips.roll=rollFor('vargas',u.bone));if(c)return playR(u,'roll',.55,'d'+rollN)}
  return playR(u,name,len,id);
};
const bossR=updateBoss;updateBoss=dt=>{bossR(dt);const on=vDodge>0&&B.hp>0;if(on){if(!wasRoll)rollN++;face_(boss,vSide)}wasRoll=on};
