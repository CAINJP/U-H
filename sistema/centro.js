import {basename,parent,urlFor} from './archivo.js';
const $=s=>document.querySelector(s);
const el=(tag,t='',cl='')=>{const n=document.createElement(tag);n.textContent=t;n.className=cl;return n};
const btn=(t,f,cl='')=>{const n=el('button',t,cl);n.type='button';n.onclick=f;return n};
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[_-]/g,' ');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{alert('Espacio insuficiente. Exporta una copia antes de salir.')}};
const label=p=>basename(p).replace(/^\d+_/,'').replace(/\.(md|txt)$/,'').replace(/_/g,' ');
const icons={profile:'M5 21v-3a7 6 0 0 1 14 0v3 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',sins:'M12 3 2 12l10 9 10-9z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',virtues:'M12 21 3 12C-1 5 7 1 12 7c5-6 13-2 9 5Z',blasphemies:'M14 2 4 14h7l-1 8 10-12h-7z',equipment:'M3 8h18v13H3z M8 8V4h8v4 M3 13h18 M12 11v4',manuales:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14',search:'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M15 15l6 6',saved:'M5 3h14v18l-7-5-7 5z',agendas:'M4 5h3m3 0h10M4 12h3m3 0h10M4 19h3m3 0h10',manage:'M3 7h18M3 17h18M8 3v8M16 13v8',sheet:'M4 3h16v18H4z M8 8h8M8 12h8M8 16h4',home:'M3 13V3h7v10z M14 3h7v6h-7z M3 17h7v4H3z M14 13h7v8h-7z',folder:'M2 6h8l2 2h10v12H2z'};
function icon(k){const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',icons[basename(k)]||icons.folder);s.append(p);return s}
function field(host,name,val,fn,type='text'){
 const wrap=el('label',name),i=el(type==='area'?'textarea':'input');if(type!=='area')i.type=type;if(type==='checkbox')wrap.className='check';i.value=val??'';i.oninput=()=>fn(i.value);wrap.append(i);host.append(wrap);return i
}
function choice(host,name,items,val,fn){
 const l=el('label',name),s=el('select');for(const [id,t] of items){const o=el('option',t);o.value=id;s.append(o)}s.value=val;s.onchange=()=>fn(s.value);l.append(s);host.append(l);return s
}
function section(host,title,cl='card'){const x=el('section','',cl);if(title)x.append(el('h3',title));host.append(x);return x}
function popup(title){
 const old=$('.overlay');if(old)old.closeView();
 const before=document.activeElement,wrap=el('div','','overlay'),body=el('div','','window'),bar=el('div','','windowbar'),content=el('div','','inside');
 const close=()=>{wrap.remove();document.removeEventListener('keydown',key);if(before?.isConnected)before.focus({preventScroll:true})};
 function key(e){if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const list=[...body.querySelectorAll('button:not(:disabled),input,select,textarea,a[href]')],first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}
 wrap.closeView=close;wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label',title);
 bar.append(el('strong',title),btn('×  Cerrar',close));body.append(bar,content);wrap.append(body);document.body.append(wrap);wrap.onclick=e=>{if(e.target===wrap)close()};document.addEventListener('keydown',key);bar.lastChild.focus();return {content,body,bar,close,wrap}
}
function lightbox(img){
 const {content,bar,body}=popup(img.alt||'Visor óptico');body.classList.add('full');const copy=el('img');copy.src=img.src;copy.alt=img.alt;copy.draggable=false;content.className='lens';content.append(copy);
 let scale=1,x=0,y=0,drag=null;const paint=()=>{copy.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';counter.textContent=Math.round(scale*100)+'%'},counter=el('span');
 const zoom=v=>{scale=Math.max(1,Math.min(8,scale*v));if(scale===1)x=y=0;paint()};
 bar.insertBefore(counter,bar.lastChild);for(const [t,f] of [['−',()=>zoom(.8)],['+',()=>zoom(1.25)],['Ajustar',()=>zoom(.01)]])bar.insertBefore(btn(t,f),bar.lastChild);
 content.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.8:1.25)};content.ondblclick=()=>zoom(scale>1?.01:2);
 content.onpointerdown=e=>{content.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y]};
 content.onpointermove=e=>{if(drag&&scale>1){x=e.clientX-drag[0];y=e.clientY-drag[1];paint()}};content.onpointerup=content.onpointercancel=()=>drag=null;paint()
}
export function createCenter({get,go,run,log,viewer,management,fx}){
 const view=$('#view'),dock=$('#dock');let trail=[],pos=-1,restoring=false,here='',data={},key='',virtues=[],catalog=[],scope='';
 const save=()=>write(key,data),state=v=>read('cain-v2:'+get().user.id+':'+v.name,{rank:-1,best:-1,score:0}),ranks=['0','I','II','III'];
 const card=(host,t)=>section(host,t),list=(host,t)=>section(host,t,'cards'),line=host=>section(host,'','inline');
 const launch=(host,k,t,f)=>{const b=btn(t,f);b.prepend(icon(k));host.append(b);return b};
 const names={sheet:'Mi ficha',bonds:'Vínculos',saved:'Biblioteca',manage:'Gestión',search:'Buscar',awards:'Logros'};
 function start(){
  key='cain-desk:'+get().user.id;data=read(key,{});for(const k of ['saved','recent','missions','events','awards','inventory','links','powers','skills'])if(!Array.isArray(data[k]))data[k]=[];
  data.round=data.round||1;virtues=Object.entries(get().records).filter(([,v])=>v.virtue).map(([path,v])=>({...v.virtue,path}));
  catalog=[...get().index.values()].filter(i=>i.body&&!/^\d/.test(basename(i.path)));
  dock.replaceChildren();launch(dock,'home','Inicio',()=>go('archivo'));for(const k of ['sheet','bonds','saved','search','manage'])launch(dock,k==='bonds'?'virtues':k,names[k],()=>k==='search'?search(''):panel(k));
  $('#mode').textContent=management.mode()+'   /   '+get().user.id;
 }
 function location(p){
   here=p;
   if(!restoring&&trail[pos]!==p){trail.splice(pos+1);trail.push(p);if(trail.length>75)trail.shift();pos=trail.length-1}
   $('#prev').disabled=pos<=0;$('#next').disabled=pos>=trail.length-1;
   const entry=get().index.get(p),star=$('#star');star.hidden=!entry||p==='archivo';star.textContent=data.saved.includes(p)?'★':'☆';star.title=star.textContent==='★'?'Quitar favorito':'Guardar favorito';
   if(entry?.type==='file'&&!entry.access){data.recent=[p,...data.recent.filter(x=>x!==p)].slice(0,30);save()}
   const bar=$('#path');bar.replaceChildren();const parts=p.split('/');
   parts.forEach((part,i)=>{if(i)bar.append(' / ');bar.append(i===parts.length-1?el('span',names[p.slice(1)]||label(part)):btn(label(part),()=>go(parts.slice(0,i+1).join('/'))))});
   $('#back').disabled=p==='archivo';$('#mode').textContent=management.mode()+'   /   '+get().user.id;view.classList.remove('reveal');void view.offsetWidth;view.classList.add('reveal');
   [...dock.children].forEach((b,i)=>b.classList.toggle('on',p===['archivo','@sheet','@bonds','@saved','@search','@manage'][i]));
   if(p==='archivo')home();
   if(p===get().user.profile||p==='archivo/virtues')view.prepend(btn(p===get().user.profile?'↗  Abrir ficha de juego':'↗  Todos los medidores',()=>panel(p===get().user.profile?'sheet':'bonds'),'primary'));
 }
 function travel(d){const p=trail[pos+d];if(!p)return;pos+=d;restoring=true;try{if(p.startsWith('@'))panel(p.slice(1));else go(get().index.has(p)?p:'archivo')}finally{restoring=false}}
 $('#prev').onclick=()=>travel(-1);$('#next').onclick=()=>travel(1);
 $('#star').onclick=()=>{data.saved=data.saved.includes(here)?data.saved.filter(p=>p!==here):[here,...data.saved];save();$('#star').textContent=data.saved.includes(here)?'★':'☆';$('#star').title=data.saved.includes(here)?'Quitar favorito':'Guardar favorito'};
 function home(){
  const top=el('section','','hub');view.prepend(top);const person=get().index.get(get().user.profile+'/00_perfil_personal.md')?.dynamic?.payload;
  const block=section(top,'','intro');block.append(el('small','ARCHIVO CENTRAL    /    '+get().user.id),el('h2',person?.callsign||person?.name||'Centro de operaciones'),el('p','Misión '+data.round+'   ·   CAT '+(data.CAT??1)+'   ·   '+(data.Scrip||0)+' Scrip'));
  const grid=list(top,'');for(const [k,t,l] of [['sheet','Ficha personal','Recursos y equipo'],['bonds','Cardinal Virtuoso',virtues.filter(v=>state(v).rank>=0&&!state(v).broken).length+' de 9 vínculos activos'],['saved','Biblioteca',data.saved.length+' favoritos']]){
   const b=launch(grid,k==='bonds'?'virtues':k,t,()=>panel(k));b.append(el('small',l))
  }
  if(data.recent.length){const box=card(top,'Continuar leyendo');links(box,data.recent.slice(0,3))}
  top.append(el('h3','Directorios del archivo'))
 }
 function links(host,arr){
  for(const p of arr){const it=get().index.get(p);if(!it)continue;const b=btn(it.label||it.body?.split('\n')[0].replace(/^#+ */,'')||label(p),()=>go(p),'result');b.append(el('small',parent(p).replace('archivo/','').replace(/\//g,'  /  ')));host.append(b)}
  if(!arr.length)host.append(el('p','Sin registros todavía.','dim'))
 }
 function panel(k){
  if(!get().user)return;
  if(k==='search')return search(scope);
  viewer.reset();location('@'+k);
  if(k==='manage'){management.manager();return}
  const host=section(view,'','hub');host.append(el('small',get().user.id+'    /    ARCHIVO PERSONAL'),el('h2',names[k]));
  if(k==='sheet')sheet(host);
  if(k==='bonds')bonds(host);
  if(k==='awards')awards(host);
  if(k==='saved'){links(card(host,'Favoritos'),data.saved);links(card(host,'Recientes'),data.recent)}
 }
 function search(q=''){
  if(!get().user)return;viewer.reset();location('@search');const host=section(view,'','hub'),bar=card(host,'Buscar en el archivo');
  const input=field(bar,'Texto, nombre o habilidad',q,v=>{scope=v;draw()},'search');input.placeholder='Ej. That Terrible Weight, dátiles…';const results=section(host,'','results');
  const files=[...get().index.values()].filter(i=>i.type==='file'&&!i.access&&!i.path.startsWith('archivo/arte/')).map(i=>{
    const t=i.dynamic?.payload||{},s=norm(i.path+' '+(i.label||'')+' '+(get().records[i.path]?.terms||[]).join(' ')),body=norm(i.editedText??i.body??[t.name,t.callsign,t.description,t.classification].join(' '));return [i.path,s,body]});
  const filter=choice(bar,'Sección',[['','Todo el archivo'],...[...new Set(files.map(([p])=>p.split('/')[1]))].sort().map(x=>[x,label(x)])],'',()=>draw());
  function draw(){const words=norm(input.value).trim().split(/\s+/);let hits=files.filter(([p,t,b])=>(!filter.value||p.split('/')[1]===filter.value)&&words.every(w=>t.includes(w)||b.includes(w))).sort((a,b)=>Number(b[1].includes(words[0]))-Number(a[1].includes(words[0])));results.replaceChildren(el('h3',hits.length+' resultados'));links(results,hits.map(h=>h[0]))}
  scope=q;draw();input.focus()
 }
 document.addEventListener('keydown',e=>{if(!get().user||$('.overlay'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search('')}});
 view.addEventListener('click',e=>{if(e.target.matches('img')&&!e.target.closest('.sheet-window')){e.preventDefault();e.stopPropagation();lightbox(e.target)}},true);
 $('#tune').onclick=()=>{const {content}=popup('Preferencias de terminal');for(const [id,t,v] of [['volume','Volumen de la interfaz',70],['afterglow','Intensidad de la estela',46]]){
  let n=Number(localStorage.getItem('cain.'+id)??v);const i=field(content,t,n,v=>{localStorage.setItem('cain.'+id,v);out.value=v+' %'},'range'),out=el('output',n+' %');i.min=0;i.max=100;i.after(out);i.onchange=()=>fx.tone('click')
 }for(const [id,t] of [['hover','Sonido al recorrer menús'],['pointer','Cursor de fósforo'],['motion','Transiciones']]){const i=field(content,t,'',()=>{localStorage.setItem('cain.'+id,i.checked?'on':'off');prefs()},'checkbox');i.checked=localStorage.getItem('cain.'+id)!=='off'}};
 function prefs(){for(const id of ['pointer','motion'])document.body.classList.toggle(id+'-off',localStorage.getItem('cain.'+id)==='off')}
 prefs();
 function sheet(host){
  const who=get().index.get(get().user.profile+'/00_perfil_personal.md')?.dynamic?.payload||{};
  const head=section(host,'','identity');if(who.image){const img=el('img');img.src=who.image;img.alt='Retrato';head.append(img)}
  const title=section(head,'','');title.append(el('strong',who.callsign||get().user.id),el('p',who.name||'Identificación pendiente'),btn('Editar identidad',()=>management.profileForm(get().user.id)));
  const meters=section(host,'','meters');
  for(const [k,def,max] of [['CAT',1,7],['Estrés',0,6],['Sin',0,10],['Bursts',3,3],['XP',0,4],['Scrip',0,0],['KP',0,0],['Lesiones',0,3]]){
   const box=card(meters,k),row=line(box),bar=el('progress');
   function change(v){data[k]=Math.min(k==='CAT'?7:99999,Math.max(0,Math.trunc(+v)||0));i.value=data[k];bar.value=data[k];save();if(k==='CAT')statnote.textContent='PSYCHE · '+Math.ceil(data.CAT/2)+'D  /  La CAT se redondea hacia arriba.';if(k==='Scrip'){shop.firstChild.textContent='Economato · '+data.Scrip+' Scrip';pick.onchange()}}
   row.append(btn('−',()=>change(+i.value-1)));const i=el('input');i.type='number';i.min=0;i.value=data[k]??def;i.setAttribute('aria-label',k);i.onchange=()=>change(i.value);
   row.append(i,btn('+',()=>change(+i.value+1)));if(max){bar.max=data['max'+k]||max;bar.value=+i.value;box.append(bar)}
  }
  const settings=el('details');settings.append(el('summary','Ajustar límites de los medidores'));host.append(settings);
  for(const [k,n] of Object.entries({'Estrés':6,Sin:10,Bursts:3,XP:4,Lesiones:3})){
   const inp=field(settings,k,data['max'+k]||n,v=>{data['max'+k]=Math.max(1,+v||n);save()},'number');inp.min=1;inp.onchange=()=>panel('sheet')
  }
    const exp=card(host,'Competencias');
  data.stats=data.stats||{};const stats=section(exp,'','stats');
  for(const name of ['Force','Conditioning','Coordination','Covert','Interfacing','Surveillance','Investigation','Negotiation','Authority','Connection']){
    const input=field(stats,name,data.stats[name]??1,v=>{data.stats[name]=Math.min(4,Math.max(0,Math.floor(+v||0)));save()},'number');input.min=0;input.max=4;input.onchange=()=>input.value=data.stats[name]
  }
  const statnote=el('p','PSYCHE · '+Math.ceil((data.CAT??1)/2)+'D  /  La CAT se redondea hacia arriba.','dim');exp.append(statnote,btn('↗ Habilidades y ejemplos',()=>go('archivo/mecanicas/core/skills/00_guia.md')));
  const shop=card(host,'Economato · '+(data.Scrip||0)+' Scrip');
  const table=get().index.get('archivo/equipment/00_catalog.md').body;
  const offers=table.split('\n').filter(t=>t.startsWith('|')).map(t=>t.split('|').map(x=>x.trim())).filter(r=>/^\d+\s*S\b/.test(r[2])||/^\d+$/.test(r[2])).map(r=>[r[1],parseInt(r[2]),r[3]]);
  const pick=choice(shop,'Compra del catálogo',[['','Elige un artículo…'],...offers.map(([t,n],i)=>[String(i),t+' · '+n+' Scrip'])],'',()=>{const item=offers[pick.value];effect.textContent=item?.[2]||'';buy.disabled=!item||item[1]>(data.Scrip||0);buy.textContent=buy.disabled&&item?'Saldo insuficiente':'Comprar y añadir'});
  const effect=el('p','','dim'),buy=btn('Comprar y añadir',()=>{const [t,n]=offers[pick.value];if(n>(data.Scrip||0)||!confirm('¿Añadir '+t+' por '+n+' Scrip?'))return;data.Scrip=(data.Scrip||0)-n;data.inventory.push(t+' · '+n+' Scrip');save();panel('sheet')});buy.disabled=true;shop.append(effect,buy);
  const peers=card(host,'Talismanes compartidos');data.peers=data.peers||{};
  choice(peers,'Compañero',[['','Elegir exorcista…'],...get().users.filter(u=>u.id!==get().user.id).map(u=>[u.id,u.id+'  '+(u.name||'')])],'',id=>{if(!id)return;data.peers[id]=data.peers[id]||{rank:0,progress:0};save();panel('sheet')});
  for(const [id,b] of Object.entries(data.peers)){
    const group=card(peers,id),row=line(group);choice(row,'Rango',['En formación','B','A','S'].map((v,i)=>[String(i),v]),String(b.rank),v=>{b.rank=+v;save()});
    choice(row,'Marcas',[0,1,2,3].map(i=>[String(i),'◆'.repeat(i)+'◇'.repeat(3-i)]),String(b.progress),v=>{b.progress=+v;save()});
    field(group,'Qué cree cada uno del otro',b.belief,v=>{b.belief=v;save()},'area');group.append(btn('Retirar vínculo',()=>{if(confirm('¿Retirar el vínculo con '+id+' de tu ficha?')){delete data.peers[id];save();panel('sheet')}}))
  }
  peers.append(btn('↗ Progresión, beneficios y ruptura',()=>go('archivo/mecanicas/glory/exorcist_bonds/00_guia.md')));
  const options=card(host,'Formación');const items=prefix=>catalog.filter(i=>i.path.startsWith('archivo/'+prefix+'/')).map(i=>[i.path,label(i.path)+'  /  '+label(parent(i.path))]).sort((a,b)=>a[1].localeCompare(b[1]));
  choice(options,'Agenda activa',[['','Elegir Agenda'],...items('agendas')],data.agenda||'',v=>{data.agenda=v;save();panel('sheet')});
  if(data.agenda)links(options,[data.agenda]);
  choice(options,'Blasphemies',[['','Añadir disciplina…'],...items('blasphemies')],'',v=>{if(v&&!data.powers.includes(v))data.powers.push(v);save();panel('sheet')});
  for(const p of data.powers){const row=line(options);row.append(btn('↗ '+label(p),()=>go(p)),btn('Quitar',()=>{data.powers=data.powers.filter(x=>x!==p);save();panel('sheet')}))}
  for(const p of [data.agenda,...data.powers].filter(Boolean)){
    const it=get().index.get(p);if(!it)continue;
    const choices=[...(it.editedText??it.body).matchAll(/^(?:#{2,3} +(.+)|- \*\*([^*]+?):\*\*)/gm)].map(m=>m[1]||m[2]).filter(t=>!/^Normal|^Destacado|^Resaltado|^No resaltado/.test(t)).filter(x=>!/^Agenda Item|^Habilidades$|^Poderes y efectos|^Quirks ·/.test(x));
    const d=el('details');d.append(el('summary',label(p)+' · Habilidades aprendidas'));options.append(d);
    for(const t of choices){const ref=p+'#'+t;const c=field(d,t,'',()=>{data.skills=c.checked?[...data.skills,ref]:data.skills.filter(x=>x!==ref);save()},'checkbox');c.checked=data.skills.includes(ref)}
  }
  for(const [k,t,hint] of [['inventory','Inventario','Objeto, cantidad y coste'],['links','Otras relaciones','Nombre, rango y progreso del vínculo']]){
   const box=card(host,t);if(k==='inventory')box.append(btn('↗ Catálogo',()=>go('archivo/equipment/00_catalog.md')));
   const row=line(box),i=field(row,hint,'',()=>{});const add=()=>{if(i.value.trim()){data[k].push(i.value.trim());save();panel('sheet')}};
   row.append(btn('+ Añadir',add));i.onkeydown=e=>{if(e.key==='Enter')add()};
   data[k].forEach((value,j)=>{const r=line(box);field(r,'Registro '+(j+1),value,v=>{data[k][j]=v;save()});r.append(btn('Quitar',()=>{data[k].splice(j,1);save();panel('sheet')}))})
  }
  const notes=card(host,'Seguimiento');for(const k of ['Lesiones y secuelas','Sin Marks','Notas de campaña'])field(notes,k,data[k],v=>{data[k]=v;save()},'area');
  notes.append(btn('↗ Tabla de Sin Marks',()=>go('archivo/mecanicas/core/sin_marks/00_guia.md')));
  const m=card(host,'Misiones · '+data.round);field(m,'Informe en curso',data.draft,v=>{data.draft=v;save()},'area');
  m.append(btn('Cerrar misión y renovar encuentros',()=>{if(!confirm('¿Guardar el informe y abrir el siguiente periodo de vínculos?'))return;
   data.missions.unshift({round:data.round,date:new Date().toLocaleDateString('es-ES'),text:data.draft||'Sin informe',cat:data.CAT??1});data.draft='';data.round++;save();panel('sheet')},'primary'));
  for(const r of data.missions)m.append(el('h4','Misión '+r.round+'  ·  '+r.date+'  /  CAT '+r.cat),el('p',r.text));
  const cloud=card(host,'Datos de campaña');cloud.append(el('p','Guardado local automático por ID. La sincronización compartida requiere una cuenta asociada.','dim'),btn('Exportar copia',()=>management.backup()));
  if(management.mode()==='COMPARTIDO')for(const [t,push] of [['Subir ficha y vínculos',true],['Recuperar del servidor',false]])cloud.append(btn(t,async()=>{const id=get().user.id;try{if(!confirm(push?'¿Sustituir la copia remota de '+id+'?':'¿Sustituir la ficha y afinidades locales de '+id+'?'))return;const info={data,bonds:Object.fromEntries(virtues.map(v=>[v.name,state(v)]))};const payload=await management.cloud(id,push?info:null);if(get().user?.id!==id)return;if(!push){if(!payload?.data||!payload?.bonds)throw Error('No hay una copia remota.');write(key,payload.data);for(const v of virtues)if(payload.bonds[v.name])write('cain-v2:'+id+':'+v.name,payload.bonds[v.name]);start();panel('sheet')}log('Sincronización completada')}catch(e){log(e.message,true);alert(e.message)}}))
 }
 function journal(v,prev,s,why,kind='ajuste'){
  data.events.unshift({name:v.name,round:data.round,why,kind,delta:s.score-prev.score,score:s.score,when:new Date().toLocaleString('es-ES')});
  if(s.rank>prev.rank&&!s.broken){
   for(const other of virtues){
    if(other.name===v.name)continue;const a=state(other);if(a.rank<0||a.broken)continue;
    const rule=get().index.get(other.path).body.split('\n').find(x=>x.includes('iniciar o subir vínculo con')&&(x.includes(v.name)||x.includes('cualquier otra Virtue')));
    if(rule)apply(other,parseInt(rule.slice(2)),rule.slice(2),'cruce')
   }
  }
  save()
 }
 function apply(v,delta,why,kind){
  const prev=state(v),s={...prev,score:prev.score+delta};if(s.score<=-5)s.scar=s.broken=true;
  write('cain-v2:'+get().user.id+':'+v.name,s);journal(v,prev,s,why,kind)
 }
 window.addEventListener('cain-affinity',e=>{if(!get().user)return;const {v,prev,s,undo}=e.detail;
   if(undo&&e.detail.revert){for(const [k,val] of Object.entries(e.detail.revert.others))write('cain-v2:'+get().user.id+':'+k,val);data.events=data.events.slice(e.detail.revert.count);save();return}
   const n=data.events.length,others=Object.fromEntries(virtues.filter(x=>x.name!==v.name).map(x=>[x.name,state(x)]));
   journal(v,prev,s,undo?'Deshacer':s.broken?'Ruptura':s.rank!==prev.rank?'Rango '+ranks[s.rank]:'Ajuste de ficha');
   e.detail.revert={others,count:data.events.length-n};save()
 });
 function bonds(host){
  const tools=line(host);tools.append(btn('✧ Logros del equipo',()=>panel('awards')),btn('Reglas y preferencias',()=>go('archivo/virtues/01_afinidad.md')));
  const short=field(host,'Campaña breve · 3 regalos y 2 encuentros','',()=>{data.short=short.checked;save();panel('bonds')},'checkbox');short.checked=!!data.short;
  host.append(el('p','Misión '+data.round+'  /  Los cupos se renuevan al cerrar la misión en Mi ficha.','dim'));
  const grid=list(host,'');
  for(const v of virtues){
   const s=state(v),it=get().index.get(v.path),text=it.editedText??it.body,art=it.body.match(/!\[.*?\]\((.*?)\)/)?.[1],box=card(grid,''),title=section(box,'','identity');
   if(art){const im=el('img');im.src=urlFor(art.replace(/^\//,''));im.alt=v.name;title.append(im)}
   const col=section(title,'','');col.append(el('strong',v.name),el('small',s.broken?'Roto':s.rank<0?'Sin vínculo':'Rango '+ranks[s.rank]+'  ·  '+s.score+' pts'));
   const lim=v.thresholds.map(n=>n+(s.scar?3:0)),g=el('progress');g.max=lim[2]+5;g.value=s.score+5;box.append(g,el('small',lim.map((n,i)=>ranks[i+1]+' ≥ '+n).join('   /   ')),btn(s.rank<0?'Iniciar en ficha ↗':'Ficha y ascenso ↗',()=>go(v.path)));
   if(s.rank>=0&&!s.broken)box.append(btn('Registrar interacción',()=>interaction(v,text),'primary'));
   else if(s.rank<0)box.append(btn('Reservar regalo',()=>interaction(v,text,true)));
   const details=el('details');details.append(el('summary','Beneficios y afinidad'));box.append(details);
   for(const m of text.matchAll(/^- \*\*Rank (0|I+):\*\* (.*)/gm)){const on=ranks.indexOf(m[1])<=Math.max(s.best??-1,s.rank);details.append(el('p',(on?'✓ ':'○ ')+m[1]+' · '+m[2],on?'unlocked':'dim'))}
   for(const e of data.events.filter(e=>e.name===v.name))details.append(el('p','M'+e.round+' · '+e.when+' · '+e.why+' ('+(e.delta>0?'+':'')+e.delta+' → '+e.score+')','audit'))
  }
 }
 function interaction(v,text,onlyGift=false){
  const {content:c,close}=popup(v.name+'  /  Misión '+data.round),events=data.events.filter(e=>e.name===v.name&&e.round===data.round);
  for(const x of text.split('\n').filter(x=>/^\*\*(Le gusta|Le disgusta|Comida favorita)/.test(x)))c.append(el('p',x.replace(/\*\*/g,'')));
  const note=field(c,'Objeto o tema del encuentro','',()=>{});const commit=(d,t,k)=>{data.undo=null;apply(v,d,t+(note.value?' · '+note.value:''),k);close();panel('bonds')};
  const gifts=(data.short?3:2)-events.filter(e=>e.kind==='regalo').length,visits=(data.short?2:1)-events.filter(e=>e.kind==='encuentro').length;
  const gift=card(c,'Regalos restantes · '+gifts);
  if(gifts>0){const food=text.match(/\*\*Comida favorita\*\* · ([^\n]+)/)?.[1];if(food)gift.append(btn('♥ Comida favorita · '+food,()=>commit(v.name==='Fortitude'?4:3,food,'regalo'),'result'))}
  if(gifts>0)for(const [name,n] of [['Favorito',3],['Neutro',v.name==='Fortitude'?0:1],['Desagrado',-3]])gift.append(btn(name+' '+(n>0?'+':'')+n,()=>{let bonus=v.name==='Fortitude'&&n===3&&norm(note.value).includes('perrito caliente')||v.name==='Absolution'&&norm(note.value).includes('guillotine');commit(n+Number(!!bonus),name,'regalo')}));
  if(onlyGift){c.append(el('p','Antes del vínculo, registra solo un objeto que tu exorcista haya disfrutado pensando en esta Virtue. El ajuste se conservará al iniciar la relación.'));return}
  const meet=card(c,'Encuentros restantes · '+visits);
  if(visits>0){
   const mode=choice(meet,'Tipo',[['a','Conversación'],['b','Reflexión']],'a',()=>draw());const form=section(meet,'','');
   function draw(){form.replaceChildren();const chat=mode.value==='a',opts=chat?['Tema de su gusto','Conversación satisfactoria','Éxito en Connection','Tema que le disgusta']:['Compartimos objetivos y moral','Compensa el coste del ideal','Es el único vínculo que deseo'];
    const inputs=opts.map(t=>field(form,t,'',()=>update(),'checkbox')),b=btn('',()=>commit(score(),chat?'Conversación':'Reflexión','encuentro'),'primary');
    const score=()=>inputs.reduce((n,i,j)=>n+(chat?(i.checked?[2,2,2,-2][j]:0):i.checked?[2,2,1][j]:[-1,-2,0][j]),0);function update(){b.textContent='Registrar · '+score()+' pts'}update();form.append(b)
   }draw()
  }
  const other=card(c,'Eventos especiales');
  for(const m of text.matchAll(/^- ([+-]\d+) (.+)$/gm)){
   if(/iniciar o subir vínculo|regalo neutro|regalar un perrito|regalar algo para Guillotine/.test(m[2]))continue;
   const b=btn(m[1]+' · '+m[2],()=>commit(+m[1],m[2],'evento'),'result');
   b.disabled=events.filter(e=>e.why.startsWith(m[2])).length>=(/una vez por misión/.test(m[2])?1:/máximo dos/.test(m[2])?2:Infinity);other.append(b)
  }
 }
 function awards(host){
  const path='archivo/mecanicas/harpo/special_achievements/00_guia.md',body=get().index.get(path).body,items=[...body.matchAll(/^\|(\w+)\|([^|]+)\|$/gm)].filter(m=>m[1]!=='Virtue').map(m=>[m[2],'Rango III con '+m[1]]);
  for(const m of body.matchAll(/^- \*\*(.*?)\*\* (.+)/gm))if(!m[1].includes('puntos'))items.push([m[1],m[2]]);
  const done=new Set(data.awards);const high=virtues.filter(v=>state(v).best===3||state(v).rank===3).map(v=>v.name);
  for(const [t,d] of items)if(high.some(n=>d==='Rango III con '+n))done.add(t);
  if(['Sobriety','Prudence'].every(n=>high.includes(n))||['Chastity','Faith'].every(n=>high.includes(n)))done.add('Beso de Tres');
  if(virtues.filter(v=>state(v).scar).length>=4)done.add('Heart Breaker');
  const losses={};for(const e of data.events){const k=e.name+':'+e.round;losses[k]=(losses[k]||0)+Math.min(0,e.delta)}
  if(Object.values(losses).some(n=>n<=-15))done.add('The Fumbler');
  if(data.events.some(e=>e.why.includes('celebrar Navidad')&&/pase/i.test(e.why)))done.add('Last Christmas');
  if(data.events.some(e=>e.why.includes('vencer a Faith')))done.add('Pro Gamer');
  if(data.round>5&&!data.events.some(e=>e.round<6)&&virtues.every(v=>state(v).rank<0))done.add('Nothing Loves the Hunter');
  for(const t of done)if(!data.awards.includes(t))data.awards.push(t);save();
  const all=new Set(done);
  for(const u of get().users){if(u.id!==get().user.id)for(const t of read('cain-desk:'+u.id,{}).awards||[])all.add(t)}for(const t of read('cain-party-achievements',[]))all.add(t);
  host.append(el('h3',all.size+' puntos · '+items.length+' logros'),el('p','Los hitos detectados se marcan automáticamente. Confirma los narrativos o de otros jugadores para el equipo en este navegador.','dim'));
  for(const m of body.matchAll(/^- \*\*(\d+) puntos.*?\*\* (.+)/gm))host.append(el('p',(all.size>=+m[1]?'✓ ':'○ ')+m[1]+' '+m[2],all.size>=+m[1]?'unlocked':'dim'));
  const box=card(host,'Registro del equipo');
  for(const [t,d] of items){const i=field(box,t+' · '+d,'',()=>{const manual=new Set(read('cain-party-achievements',[]));if(i.checked)manual.add(t);else manual.delete(t);write('cain-party-achievements',[...manual]);panel('awards')},'checkbox');i.checked=all.has(t);i.disabled=done.has(t)}
  host.append(btn('Volver a vínculos',()=>panel('bonds')))
 }
 window.addEventListener('cain-book',e=>{
  const path=e.detail,{content,body}=popup('Manual · '+basename(path));body.classList.add('full');
  const info=el('p','Selecciona tu copia de '+basename(path)+'. Quedará en este navegador y podrás sustituirla.');content.append(info);
  const input=el('input');input.type='file';input.accept='application/pdf,.pdf';content.append(input);
  const display=section(content,'','');let url;const watcher=new MutationObserver(()=>{if(!body.isConnected){if(url)URL.revokeObjectURL(url);watcher.disconnect()}});watcher.observe(document.body,{childList:true});
  const show=file=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);const frame=el('iframe');frame.src=url;frame.className='pdf-frame';const link=el('a','Abrir PDF en otra pestaña');link.href=url;link.target='_blank';link.rel='noopener';display.replaceChildren(link,frame)};
  const req=indexedDB.open('cain-private-books',1);req.onupgradeneeded=()=>req.result.createObjectStore('books');
  req.onsuccess=()=>{const db=req.result,q=db.transaction('books').objectStore('books').get(path);q.onsuccess=()=>{if(q.result&&!input.files.length)show(q.result)};
   input.onchange=async()=>{const f=input.files[0];if(!f)return;if(await f.slice(0,5).text()!=='%PDF-'){info.textContent='El archivo no es un PDF válido.';return}show(f);const tx=db.transaction('books','readwrite');tx.objectStore('books').put(f,path);tx.oncomplete=()=>info.textContent='Vinculado en este dispositivo · '+f.name;tx.onabort=()=>info.textContent='Solo lectura. No se pudo guardar el PDF.'}
  }
 });
 return {special:()=>here.startsWith("@"),location,panel,search,start,icon,end(){trail=[];pos=-1;scope='';data={};key='';dock.replaceChildren();$('.overlay')?.closeView()}}
}
