// Presentation only. No campaign data, navigation or media-player state lives here.
const $ = s => document.querySelector(s);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => pause(reduced() ? Math.min(ms, 60) : ms);
const read = (key, fallback) => {try{return localStorage.getItem('cain.'+key)??fallback}catch{return fallback}};
const save = (key, val) => {try{localStorage.setItem('cain.'+key,val)}catch{}};
export function createPresentation(){
  let sound = read('sfx','on')==='on', crt=read('crt','on')==='on', context;
  const boot=$('#startup'), bar=$('#boot-progress'), percent=$('#boot-percent'), stage=$('#boot-stage'), form=$('#login-form'), welcome=$('#welcome');
  const sync=()=>{document.body.classList.toggle('crt-off',!crt);$('#crt-toggle').textContent=`[ CRT: ${crt?'ON':'OFF'} ]`;$('#sfx-toggle').textContent=`[ SFX: ${sound?'ON':'OFF'} ]`;$('#crt-toggle').setAttribute('aria-pressed',String(crt));$('#sfx-toggle').setAttribute('aria-pressed',String(sound))};
  const samples=window.CAIN_SAMPLES||{}, buffers=new Map(), active=new Set();
  const levels={open:.24,return:.16,hover:.24,boot:.44,access:.41,click:.79,typing:.22,delete:.24,key:.34,error:.48};
  let bootPending=sound, lastKey=-Infinity, epoch=0;
  function decode(name){
    if(!buffers.has(name)){
      const raw=Uint8Array.from(atob(samples[name]),c=>c.charCodeAt(0));
      buffers.set(name,context.decodeAudioData(raw.buffer));
    }
    return buffers.get(name);
  }
  async function play(name){
    if(!sound||!context)return;
    const version=epoch;
    try{
      const audio=await decode(({open:'key',return:'error',hover:'click'})[name]||name);
      if(version!==epoch||!sound||context.state!=='running'||document.hidden)return;
      const src=context.createBufferSource(), amp=context.createGain();
      src.buffer=audio;
      if(name==='hover')src.playbackRate.value=1.38;
      if(name==='return')src.playbackRate.value=.82; amp.gain.value=levels[name]*Number(read("volume","70"))/70;
      if(name==='typing')src.playbackRate.value=.98+Math.random()*.04;
      src.connect(amp);amp.connect(context.destination);
      src.onended=()=>{active.delete(src);src.disconnect();amp.disconnect()};
      active.add(src);src.start();
    }catch{/* A missing audio device must not block access. */}
  }
  function ready(){
    if(sound&&bootPending&&!document.hidden&&context?.state==='running'){
      bootPending=false;void play('boot');
    }
  }
  function prime(){
    if(!sound||context)return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      context=new Audio();context.onstatechange=ready;ready();
    }catch{}
  }
  function unlock(){
    if(!sound)return;
    prime();
    if(context&&context.state!=='running')context.resume().then(ready).catch(()=>{});
    else ready();
  }
  function tone(kind='click'){
    if(!sound)return;
    if(kind==='typing'||kind==='delete'){
      const now=performance.now();if(now-lastKey<42)return;lastKey=now;
    }
    unlock();
    if(!context)return;
    if(context.state==='running')void play(kind);
    else {
      const current=epoch;
      context.resume().then(()=>{if(current===epoch)void play(kind)}).catch(()=>{});
    }
  }
  document.addEventListener('visibilitychange',ready);
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sfx-toggle'))unlock()},{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.isComposing||e.target.closest('#sfx-toggle'))return;
    unlock();if(e.key==='Enter'&&e.target.matches('input'))tone('key');
  });
  document.addEventListener('input',e=>{
    if(!e.isComposing&&e.target.matches('textarea,input:not([type=file]):not([type=range]):not([type=checkbox]):not([type=radio]),[contenteditable=true]'))
      tone(e.inputType?.startsWith('delete')?'delete':'typing');
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('#prev,#next,#back,#home,.file-row,#directories button,#dock button'))return;
    if(e.target.closest('button:not(:disabled),a[href],summary,.portrait,.sheet-window img,[role=button]')&&!e.target.closest('#sfx-toggle'))tone();
  },true);
  $('#sfx-toggle').addEventListener('click',()=>{
    sound=!sound;save('sfx',sound?'on':'off');sync();
    if(sound)tone();
    else{epoch++;bootPending=false;for(const src of active)try{src.stop()}catch{}}
  });
  $('#crt-toggle').addEventListener('click',()=>{crt=!crt;save('crt',crt?'on':'off');sync()});
  let hover=0;
  document.addEventListener('mouseover',e=>{
    if(!sound||context?.state!=='running'||performance.now()-hover<115||read('hover','on')==='off')return;
    const target=e.target.closest('#dock button,#directories button,.file-row');
    if(target&&!target.contains(e.relatedTarget)){hover=performance.now();tone('hover')}
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('#prev,#back,#home'))tone('return');
    else if(e.target.closest('#next,.file-row,#directories button,#dock button'))tone('open');
  },true);
  sync();
  const ghost=$('#ghost-toggle'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=read('ghost','on')==='on',prev=null,cursor=0;
  const trail=Array.from({length:9},()=>{
    const node=document.createElement('i');node.className='phosphor';node.setAttribute('aria-hidden','true');
    document.body.append(node);return node;
  });
  function clearTrail(){prev=null;for(const dot of trail)dot.style.opacity='0'}
  function updateGhost(){
    clearTrail();ghost.disabled=motion.matches;
    ghost.textContent='[ GHOST: '+(enabled&&!motion.matches?'ON':'OFF')+' ]';
    ghost.setAttribute('aria-pressed',String(enabled&&!motion.matches));
    ghost.title=motion.matches?'Desactivado por la preferencia de movimiento reducido':'Estela del cursor';
  }
  ghost.onclick=()=>{enabled=!enabled;save('ghost',enabled?'on':'off');updateGhost()};
  motion.addListener(updateGhost);updateGhost();
  document.addEventListener('pointermove',e=>{
    if(!enabled||motion.matches||e.pointerType!=='mouse')return;
    const now=performance.now(),x=e.clientX,y=e.clientY;
    if(prev&&now-prev.t<85){
      const distance=Math.hypot(x-prev.x,y-prev.y);
      if(distance<4||now-prev.t<12)return;
      if(distance<180){
        const dot=trail[cursor++%trail.length];
        dot.style.transform='translate3d('+prev.x+'px,'+prev.y+'px,0)';
        dot.style.transition='none';dot.style.opacity=String(Number(read('afterglow','46'))/100);
        requestAnimationFrame(()=>{dot.style.transition='opacity 155ms ease-out';dot.style.opacity='0'});
      }
    }
    prev={x,y,t:now};
  },{passive:true});
  window.addEventListener('blur',clearTrail);
  document.documentElement.addEventListener('pointerleave',clearTrail);
  function progress(value,label){bar.value=value;percent.textContent=String(value).padStart(3,'0')+'%';stage.textContent=label;}
  function reset(){welcome.hidden=true;form.hidden=false;form.inert=false;form.querySelectorAll('input,button').forEach(el=>el.disabled=false);}
  return {
    tone,
    async startup(load){
      prime();form.hidden=true;boot.hidden=false;progress(8,'INITIALIZING TERMINAL');
      try{await wait(320);progress(25,'ESTABLISHING ARCHIVE LINK');
        await load((value,label)=>{if(!boot.classList.contains('failed'))progress(value,label)});
        progress(90,'VALIDATING SYSTEM');await wait(380);progress(100,'SYSTEM READY');await wait(360);boot.hidden=true;reset();$('#exorcist').focus();
      }catch(e){progress(bar.value,'INITIALIZATION FAILED');boot.classList.add('failed');throw e}
    },
    async welcome(id){
      form.hidden=true;form.inert=true;welcome.hidden=false;$('#welcome-id').textContent=`BIENVENIDO, ${id}`;$('#welcome-stage').textContent='ACCESS GRANTED // ESTABLISHING SESSION';tone('access');await pause(1700);$('#welcome-stage').textContent='SESSION READY // OPENING ARCHIVE';await pause(750);welcome.hidden=true;form.hidden=false;form.inert=false;
    },
    reset
  };
}
