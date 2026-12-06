#!/usr/bin/env python3
"""Build a static catalog of every published file under archivo/. No API or token."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
archive=ROOT/'archivo'
entries=[{'path':'archivo','type':'dir'}]
for p in sorted(archive.rglob('*')):
    if any(part.startswith('.') for part in p.relative_to(archive).parts) or p.is_symlink():
        continue
    if p.is_dir():
        entries.append({'path':p.relative_to(ROOT).as_posix(),'type':'dir'})
    elif p.is_file():
        entries.append({'path':p.relative_to(ROOT).as_posix(),'type':'file','size':p.stat().st_size})
for account in json.loads((ROOT/'datos/exorcistas.json').read_text(encoding='utf-8')):
    if not any(e['path']==account['profile'] and e['type']=='dir' for e in entries):
        raise SystemExit(f"Missing profile directory: {account['profile']}")
(ROOT/'datos/indice.json').write_text(json.dumps({'version':1,'entries':entries},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Indexed {sum(e["type"]=="file" for e in entries)} files.')
