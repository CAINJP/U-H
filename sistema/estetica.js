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
  function unlock(){if(!sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;context??=new Audio();if(context.state==='suspended')context.resume().catch(()=>{})}catch{}}
  function tone(kind='click'){
    if(!sound||!context||context.state!=='running')return;
    const patterns={click:[[620,.035,0]],key:[[450,.028,0]],access:[[520,.055,0],[780,.07,.07],[1040,.09,.16]],error:[[160,.1,0],[120,.12,.12]]};
    try{for(const [hz,duration,offset] of patterns[kind]||patterns.click){const t=context.currentTime+offset;const osc=context.createOscillator(),gain=context.createGain();osc.type='triangle';osc.frequency.setValueAtTime(hz,t);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.035,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(gain);gain.connect(context.destination);osc.start(t);osc.stop(t+duration+.01)}}catch{}
  }
  document.addEventListener('pointerdown',unlock,{passive:true});
  document.addEventListener('keydown',e=>{if(!e.repeat){unlock();if(e.key==='Enter'&&e.target.matches('input'))tone('key')} });
  document.addEventListener('click',e=>{const target=e.target.closest('button:not(:disabled), a[href]');if(target&&!target.closest('#sfx-toggle,#crt-toggle'))tone()});
  $('#sfx-toggle').addEventListener('click',()=>{sound=!sound;save('sfx',sound?'on':'off');sync();if(sound){unlock();if(context?.state==='running')tone();else context?.resume().then(()=>tone()).catch(()=>{})}});
  $('#crt-toggle').addEventListener('click',()=>{crt=!crt;save('crt',crt?'on':'off');sync();tone()});
  sync();
  function progress(value,label){bar.value=value;percent.textContent=String(value).padStart(3,'0')+'%';stage.textContent=label;}
  function reset(){welcome.hidden=true;form.hidden=false;form.inert=false;form.querySelectorAll('input,button').forEach(el=>el.disabled=false);}
  return {
    tone,
    async startup(load){
      form.hidden=true;boot.hidden=false;progress(8,'INITIALIZING TERMINAL');
      try{await wait(320);progress(25,'ESTABLISHING ARCHIVE LINK');
        await load((value,label)=>{if(!boot.classList.contains('failed'))progress(value,label)});
        progress(90,'VALIDATING SYSTEM');await wait(380);progress(100,'SYSTEM READY');await wait(360);boot.hidden=true;reset();$('#exorcist').focus();
      }catch(e){progress(bar.value,'INITIALIZATION FAILED');boot.classList.add('failed');throw e}
    },
    async welcome(id){
      form.hidden=true;welcome.hidden=false;$('#welcome-id').textContent=`BIENVENIDO, ${id}`;tone('access');await wait(1450);welcome.hidden=true;form.hidden=false;
    },
    reset
  };
}
