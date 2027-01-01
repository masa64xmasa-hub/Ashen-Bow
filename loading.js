/* ===== ロード画面：モデルがそろうまで始めさせない ===== */
(()=>{
  const box_=$('load'),bar=$('loadBar'),txt=$('loadTxt'),skip=$('loadSkip');
  let last='',changed=Date.now(),quiet=0;
  const close=()=>{clearInterval(timer);box_.remove()};
  skip.onclick=close;
  const timer=setInterval(()=>{
    const all=Object.entries(status_),wait=all.filter(([,v])=>v=='読込中'),done=all.length-wait.length;
    bar.style.width=(all.length?done/all.length*100:0)+'%';
    txt.textContent=wait.length?`読み込み中 ${done}/${all.length}　${wait[0][0]}`:'準備しています…';
    const key=done+'/'+all.length;if(key!=last){last=key;changed=Date.now()}
    /* 待ちがなくなって少し落ち着いたら開始できる */
    quiet=wait.length?0:quiet+1;if(quiet>=6)close();
    /* 通信が止まった時だけ、抜け道を出す */
    if(Date.now()-changed>90000)skip.style.display='block';
  },300);
})();
