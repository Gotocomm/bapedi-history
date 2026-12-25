(() => {
  const durations = window.audioDurations, names = series.titles;
  const css = document.createElement('style');
  css.textContent = '.listenRow{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px;align-items:center}.listenRow .cta{margin:0}.listenRow .readNow{background:#241a1280;color:#fff;box-shadow:inset 0 0 0 1px #ffffff80}.track{position:relative;min-width:0;scroll-margin-top:20px}.track .card{width:100%}.listen,.listen:hover,article .listen{background:#231b13ed;color:#fff6df;border:1px solid #ffffff60;border-radius:24px;padding:11px 16px;font:600 14px Arial;cursor:pointer;display:inline-flex;align-items:center;gap:8px}.track .listen{position:absolute;left:12px;top:12px;z-index:2}.listen:hover,.listen.active,article .listen:hover{background:#edaf60;color:#20190f}.podbar{position:fixed;bottom:0;left:0;right:0;background:#241c15;color:#fff6e6;box-shadow:0 -4px 28px #261e1626;z-index:1000;padding:14px 5% calc(14px + env(safe-area-inset-bottom));font:15px Arial}.podbar:not([hidden]){display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}.podbar .now{flex:1 1 230px;max-width:460px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:20px Georgia}.podbar small{display:block;font:600 12px Arial;letter-spacing:1px;color:#edaf60;margin-bottom:4px}.podbar audio{width:min(460px,100%);flex:1 1 310px;height:42px}.podbar button,.podbar a{color:#fff6df;padding:8px;min-height:40px;font:600 14px Arial;text-decoration:none}.podbar button:disabled{opacity:.35}.podbar .skip{display:flex;align-items:center;gap:4px}.podbar button:hover,.podbar a:hover{color:#edaf60}.hasPod{padding-bottom:160px}.hero .podhint{font:14px Arial;color:#ffefd4;margin:14px 0 0}.hero .podhint a{color:inherit;text-decoration:underline}.listenRow [hidden]{display:none}@media(max-width:850px){.podbar:not([hidden]){gap:6px}.podbar .now{max-width:none;flex-basis:100%;font-size:17px}.podbar audio{flex-basis:100%;max-width:100%}.hasPod{padding-bottom:195px}.track .listen{top:7px;left:7px;padding:9px 12px;font-size:13px}.listenRow .cta{padding:13px 15px;font-size:14px}}';
  document.head.append(css);
  const read = document.querySelector('.hero .cta');
  read.classList.add('readNow');
  const row = document.createElement('div');
  row.className = 'listenRow';
  read.before(row);
  row.innerHTML = '<button class="cta">▶ Play all 12 episodes</button><button hidden class="cta readNow"></button>';
  const [all,resume] = row.children;
  row.append(read);
  row.insertAdjacentHTML('afterend','<p class="podhint">South African English · AI narration &nbsp; · &nbsp; <a href="feed.xml">Podcast RSS</a></p>');
  const bar = document.createElement('section');
  bar.className = 'podbar'; bar.hidden = true; bar.setAttribute('aria-label','Podcast player');
  bar.innerHTML = '<div class="now" aria-live="polite"><small></small><span></span></div><audio controls preload="metadata"></audio><div class="skip"><button aria-label="Previous episode">◀ Prev</button><button aria-label="Next episode">Next ▶</button><a download>MP3 ↓</a><button aria-label="Close player">✕</button></div>';
  document.body.append(bar);
  const audio = bar.querySelector('audio'), [prev,next,close] = bar.querySelectorAll('button');
  const info = bar.querySelector('small'), download = bar.querySelector('a');
  const key = 'bapedi-listening-v1';
  let current = -1, lastSave = -1;
  const clock = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  function refresh(){
    document.querySelectorAll('.listen').forEach(b=>{
      const i = +b.dataset.track, active = i===current && !audio.paused;
      b.classList.toggle('active',active);
      b.textContent = (active?'Ⅱ Pause':'▶ Play')+' · '+clock(durations[i]);
      b.setAttribute('aria-label',(active?'Pause ':'Play ')+number(i));
    });
  }
  function bookmark(i,t){
    resume.hidden = !(i>=0 && i<names.length && (i>0 || t>5) && t<durations[i]);
    if(!resume.hidden){resume.textContent='Resume '+number(i)+' · '+clock(t);resume.onclick=()=>start(i,t)}
  }
  function save(){
    if(current<0 || !audio.currentTime || audio.ended) return;
    const t=Math.floor(audio.currentTime);
    bookmark(current,t);
    try{localStorage.setItem(key,JSON.stringify([current,t]))}catch{}
  }
  try{const [i,t]=JSON.parse(localStorage.getItem(key));if(Number.isInteger(i)&&Number.isFinite(t))bookmark(i,t)}catch{}
  function label(){info.textContent=number(current)+' of '+names.length+' · AI narration'}
  function start(i,t=0){
    if(i<0 || i>=names.length)return;
    current=i; lastSave=-1;
    bar.hidden=false;document.body.classList.add('hasPod');
    label();bar.querySelector('span').textContent=names[i];
    prev.disabled=i===0;next.disabled=i===names.length-1;
    const src='audio/'+String(i+1).padStart(2,'0')+'.mp3';
    download.href=src;download.download='Bapedi-'+(i+1)+'.mp3';
    audio.defaultPlaybackRate=audio.playbackRate;
    audio.src=src;
    if(t)audio.currentTime=t;
    audio.play().catch(err=>{if(i===current && err.name!=='AbortError')info.textContent=number(i)+' · Press play to continue'});
    if('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({title:names[i],artist:'The Bapedi',album:number(i),artwork:[{src:'cover.jpg',sizes:'1400x1400',type:'image/jpeg'}]});
  }
  all.onclick=()=>start(0);
  prev.onclick=()=>start(current-1);next.onclick=()=>start(current+1);
  close.onclick=()=>{audio.pause();save();bar.hidden=true;document.body.classList.remove('hasPod')};
  audio.onplay=()=>{label();refresh()};audio.onpause=refresh;
  audio.onerror=()=>{info.textContent='Audio unavailable · Try again';refresh()};
  audio.ontimeupdate=()=>{const n=Math.floor(audio.currentTime/5);if(n!==lastSave){lastSave=n;save()}};
  window.addEventListener('pagehide',save);
  audio.onended=()=>{
    if(current+1<names.length)start(current+1);
    else{info.textContent='Series complete';resume.hidden=true;try{localStorage.removeItem(key)}catch{}refresh()}
  };
  function button(i){
    const b=document.createElement('button');b.className='listen';b.dataset.track=i;
    b.onclick=()=>{if(i!==current || audio.ended || audio.error)start(i);else if(!audio.paused)audio.pause();else{bar.hidden=false;document.body.classList.add('hasPod');audio.play().catch(()=>start(i))}};
    return b;
  }
  grid.querySelectorAll('.card').forEach((card,i)=>{
    const wrap=document.createElement('div');wrap.className='track';wrap.id='episode-'+(i+1);
    card.before(wrap);wrap.append(card,button(i));
  });
  const openReader=episode;
  episode=function(i){openReader(i);article.querySelector('#heading').after(button(i));refresh()};
  const originalAbout=about;
  about=function(){originalAbout();const p=article.querySelectorAll('p')[2];if(p)p.textContent='All twelve episodes have AI narration in South African English. Select Play all to listen in order. The artwork is AI-generated. Historical details and pronunciations are subject to review.'};
  refresh();
  if('mediaSession' in navigator){try{navigator.mediaSession.setActionHandler('previoustrack',prev.onclick);navigator.mediaSession.setActionHandler('nexttrack',next.onclick)}catch{}}
})();
