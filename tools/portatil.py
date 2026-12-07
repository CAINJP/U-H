"""Bundle the local reader so file:// needs no module fetch or local server."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
paths=[root/'datos'/name for name in ('indice.json','lecturas.json','exorcistas.json')]
paths+=list((root/'datos/lectura').glob('*.txt'))
paths+=[p for p in (root/'archivo').rglob('*') if p.suffix.lower() in ('.md','.txt','.csv','.json')]
db={p.relative_to(root).as_posix():p.read_text(encoding='utf8') for p in paths}
bundle=['(()=>{"use strict";const store='+json.dumps(db,ensure_ascii=False)+''';
const fetch=async url=>{
const key=decodeURIComponent(String(url).slice(new URL('./',document.baseURI).href.length));
if(!(key in store))return {ok:false,status:404};
return {ok:true,text:async()=>store[key],json:async()=>JSON.parse(store[key])};
};
const modules={};''']
for key in ['archivo','estetica','media','markdown','lectura','visor','terminal','gestion','centro','app']:
 p=(root if key=='app' else root/'sistema')/(key+'.js')
 s=p.read_text()
 names=re.findall(r'^export (?:async )?(?:const|function) (\w+)',s,re.M)
 s=re.sub(r"^import (\{[^}]+\}) from '[^']*/(\w+)\.js';?",r'const \1=modules.\2;',s,flags=re.M)
 s=re.sub('^export ','',s,flags=re.M)
 bundle.append('modules.'+key+'=(()=>{\n'+s+'\nreturn {'+','.join(names)+'};})();')
bundle.append('})();')
(root/'sistema/portatil.js').write_text('\n'.join(bundle),encoding='utf8')
