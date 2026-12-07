#!/usr/bin/env python3
"""Index player-facing archive. Render optional PDF pages for the fixed viewer."""
from pathlib import Path
import json, hashlib, subprocess, shutil, re
ROOT=Path(__file__).resolve().parents[1]
archive=ROOT/'archivo'
entries=[{'path':'archivo','type':'dir'}]
rendered=ROOT/'datos'/'pdf'
if rendered.exists(): shutil.rmtree(rendered)
for p in sorted(archive.rglob('*')):
    if any(part.startswith('.') for part in p.relative_to(archive).parts) or p.is_symlink(): continue
    if p.is_dir(): entries.append({'path':p.relative_to(ROOT).as_posix(),'type':'dir'})
    elif p.is_file():
        # JSON and CSV are internal data, not player documents.
        if p.suffix.lower() in {'.json','.csv'}: continue
        e={'path':p.relative_to(ROOT).as_posix(),'type':'file','size':p.stat().st_size}
        # Naming convention for fictional clearance screens, never real access control.
        restricted=re.search(r'\.restricted-([1-9])\.md$',p.name,re.I)
        if not restricted and p.suffix.lower() in ('.md','.txt'):
            e['body']=p.read_text(encoding='utf8')
        if restricted:
            e['access']={'simulated':True,'level':int(restricted.group(1)),'code':'E-403'}
        if p.suffix.lower()=='.pdf' and p.stat().st_size <= 12*1024*1024 and 'originales' not in p.relative_to(archive).parts and shutil.which('pdftoppm'):
            out=rendered/hashlib.sha256(e['path'].encode()).hexdigest()[:20]
            out.mkdir(parents=True,exist_ok=True)
            result=subprocess.run(['pdftoppm','-scale-to','1600','-png',str(p),str(out/'page')],capture_output=True,timeout=180)
            if result.returncode==0:
                e['pages']=[q.relative_to(ROOT).as_posix() for q in sorted(out.glob('page-*.png'),key=lambda q:int(q.stem.split('-')[-1]))]
            else: print(f'PDF preview unavailable: {e["path"]}')
        entries.append(e)
for account in json.loads((ROOT/'datos/exorcistas.json').read_text(encoding='utf-8')):
    if not any(e['path']==account['profile'] and e['type']=='dir' for e in entries):
        raise SystemExit(f"Missing profile directory: {account['profile']}")
(ROOT/'datos/indice.json').write_text(json.dumps({'version':2,'entries':entries},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Indexed {sum(e["type"]=="file" for e in entries)} files.')
import runpy
runpy.run_path(str(ROOT/'tools/portatil.py'))
