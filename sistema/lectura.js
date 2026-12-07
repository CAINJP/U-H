import {urlFor} from './archivo.js'
const el=(tag,txt='',cls='')=>{const x=document.createElement(tag);x.textContent=txt;x.className=cls;return x}
const button=(s,fn)=>{const b=el('button',s);b.type='button';b.onclick=fn;return b}
const source=key=>urlFor('datos/lectura/'+key+'.webp')
const roman=['0','I','II','III']
function tracker(v,id) {
 const panel=el('section','','bond'), key='cain-v2:'+id+':'+v.name
 let state={rank:-1,score:0,best:-1,scar:false,broken:false},history=[]
 try{const record=JSON.parse(localStorage.getItem(key));if(record)state=record}catch{}
 function change(fn){
   const prev={...state};const changeRecord={prev};history.push(changeRecord);fn()
   if(state.score<=-5){state.broken=true;state.scar=true}
   state.best=Math.max(state.best,state.rank)
   const detail={v,prev,s:state};window.dispatchEvent(new CustomEvent('cain-affinity',{detail}));changeRecord.revert=detail.revert
   save()
 }
 function save(){
   draw()
   try{localStorage.setItem(key,JSON.stringify(state))}catch{panel.append(el('p','Guardado local no disponible.','error'))}
 }
 function draw(){
   panel.replaceChildren()
   const {rank,score,scar,broken,best}=state, limits=v.thresholds.map(n=>n+(scar?3:0))
   panel.append(el('strong',v.name.toUpperCase()+'  //  '+id+'  ·  '+(broken?'VÍNCULO ROTO':rank<0?'SIN VÍNCULO':'RANGO '+roman[rank])))
   const row=el('div','','bond-row'),g=el('progress');g.max=limits[2]+5;g.value=Math.max(0,score+5);g.setAttribute('aria-label','Afinidad '+score)
   const info=el('p','Afinidad '+score+'   ·   '+limits.map((n,i)=>roman[i+1]+' ≥ '+n).join('   /   '));info.setAttribute('aria-live','polite');panel.append(info,g,row)
   if(broken||rank<0) row.append(button(broken?'Reiniciar tras misión':'Iniciar vínculo',()=>change(()=>{if(state.broken)state.score=0;state.broken=false;state.rank=0})))
   else{
     for(const delta of [-3,-2,-1,1,2,3])row.append(button((delta>0?'+':'')+delta,()=>change(()=>state.score+=delta)))
     const num=el('input');num.type='number';num.step='1';num.placeholder='Valor';num.setAttribute('aria-label','Valor de afinidad')
     row.append(num,button('Fijar',()=>{if(Number.isSafeInteger(num.valueAsNumber))change(()=>state.score=num.valueAsNumber)}))
     if(rank<3){const b=button('Confirmar ascenso a '+roman[rank+1],()=>{const round=JSON.parse(localStorage.getItem('cain-desk:'+id)||'{}').round||1;if(state.lastRound===round&&!confirm('Ya has ascendido en este periodo. ¿Aplicar una excepción de la mesa?'))return;change(()=>{state.rank++;state.lastRound=round})});b.disabled=score<limits[rank];row.append(b)
       panel.append(el('p',b.disabled?'Faltan '+(limits[rank]-score)+' puntos para el siguiente umbral.':'Mínimo alcanzado. Confirma solo al cerrar la misión o aplicar una excepción.'))}
   }
   if(history.length)row.append(button('Deshacer',()=>{const prev=state,record=history.pop();state=record.prev;window.dispatchEvent(new CustomEvent('cain-affinity',{detail:{v,prev,s:state,undo:true,revert:record.revert}}));save()}))
   if(scar)panel.append(el('p','Ruptura previa · mínimos +3. Conservas los beneficios hasta rango '+roman[best]+'.'))
   panel.append(el('small','Guardado en este navegador por ID. Registra los cambios de la mesa, incluidos los Quirks.'))
 }
 draw();return panel
}
function sheet(key,label){
 const box=el('section','','sheet'),ctrl=el('div','','sheet-controls'),window=el('div','','sheet-window')
 const image=el('img');image.alt=label;image.loading='eager';image.src=source(key);image.decoding='async'
 let zoom=1
 function set(n){zoom=Math.min(5,Math.max(1,n));image.style.width=(100*zoom)+'%';if(zoom===1)window.scrollLeft=0}
 ctrl.append(el('strong',label),button('−',()=>set(zoom-.5)),button('+',()=>set(zoom+.5)),button('Ajustar',()=>set(1)))
 image.onclick=()=>set(zoom===1?2:1)
 window.append(image);box.append(ctrl,window)
 if(!key.startsWith('track')&&!["glory-34", "core-82", "gff4-32", "harpo-58", "core-83", "core-28", "core-85", "core-100", "gff3-38", "core-81", "glory-27", "core-79", "core-80"].includes(key)){
 const d=el('details'),t=el('div','','transcript');d.append(el('summary','Texto seleccionable · EN'),t)
 d.ontoggle=async()=>{if(!d.open||t.childElementCount)return
 const r=await fetch(urlFor('datos/lectura/'+key+'.txt'));if(!r.ok)return
 for(const p of (await r.text()).split('\n\n'))t.append(el('p',p))}
 box.append(d)}
 return box
}
export function decorate(content,record,id,path){
 for(const img of content.querySelectorAll('img')){
  img.loading='eager';img.classList.add('portrait');img.tabIndex=0;img.title='Ampliar o reducir';img.onclick=()=>img.classList.toggle('expanded');img.onkeydown=e=>{if(e.key==='Enter')img.click()}
 }
 if(!record)return
 const h=content.querySelector('h2')
 if(record.virtue){
  const v=record.virtue, [p,side]=v.tracker;if(h)h.after(tracker(v,id));else content.prepend(tracker(v,id))
  content.append(sheet('track'+((p-68)*2+side),'CARDINAL VIRTUOSO · '+v.name))
 }
 if(!record.pages?.length)return
 const section=el('section','','readings')
 const title=path.includes('/agendas/')?'Objetivos y habilidades':path.includes('/blasphemies/')?'Poderes y efectos':path.includes('/virtues/')?'Vínculo y beneficios':'Reglas y documentación'
 section.append(el('h3',title+' · original en inglés'))
 const pages=record.pages,nav=el('div','','bond-row')
 if(pages.length>1)section.append(nav)
 const holder=el('div');section.append(holder)
 function select(i){
  const key=pages[i];holder.replaceChildren(sheet(key,key.toUpperCase().replace('-',' / ')))
  Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
 }
 pages.forEach((key,i)=>nav.append(button(key.replace('gff4-','Quirks · ').toUpperCase(),()=>select(i))))
 select(0);content.append(section)
 if(h){
   const jumps=el('div','','article-index');
   jumps.setAttribute('aria-label','Secciones de la ficha');
   const headings=Array.from(content.querySelectorAll('h3,h4')).filter(x=>!x.closest('.readings'));
   if(headings.length>=3){
     const select=el('select');select.setAttribute('aria-label','Ir a una sección');
     select.append(el('option','Ir a una sección…'));
     for(const heading of headings)select.append(el('option',heading.textContent));
     select.onchange=()=>{
       const dest=headings[select.selectedIndex-1];if(!dest)return;
       select.selectedIndex=0;dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});
     };
     jumps.append(select);
   }
   jumps.append(button('Original en inglés ↓',()=>section.scrollIntoView({block:'start'})));
   h.after(jumps);
 }
}
