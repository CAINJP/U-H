#!/usr/bin/env python3
"""Importa los PDF que ya posees. Ejecutar SOLO en una copia local sin Git."""
from pathlib import Path
import argparse, json, shutil, subprocess, sys
root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('origen',type=Path);args=p.parse_args()
if any((x/'.git').exists() for x in [root,*root.parents]):sys.exit('ERROR: utiliza una copia fuera de cualquier repositorio Git.')
manifest=json.loads((root/'tools/manuales_locales.json').read_text(encoding='utf-8'))
folder=root/'archivo/manuales/originales';folder.mkdir(exist_ok=True)
for key,item in manifest.items():
 src=args.origen/item['file']
 if not src.is_file(): print('FALTA:',src.name);continue
 shutil.copy2(src,folder/(key+'.pdf'));print('IMPORTADO:',key)
subprocess.run([sys.executable,str(root/'tools/indexar.py')],check=True)
