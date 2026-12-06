# CAIN 1.4.0 — instalación

Copia los archivos sobre tu repositorio tras hacer una copia de seguridad. No borres `.git`, tus misiones ni los documentos personales. El parche no elimina archivos por sí solo: borra manualmente SOLO los registros antiguos indicados abajo si todavía existen. Se han corregido nombres y procedencia basados en los PDF recibidos.

## Registros antiguos a retirar
- `archivo/agendas/core/salamander.md`
- `archivo/agendas/core/magician.md`
- `archivo/agendas/meo/hunter.md`
- `archivo/agendas/harpo/queen.md`

- `archivo/agendas/glory/dirty_rat.md`

## Biblioteca local
Descomprime la versión completa en una carpeta fuera de GitHub. Coloca los ocho PDF originales en una carpeta con los nombres indicados en `tools/manuales_locales.json`. Desde la raíz de la copia local ejecuta `python tools/biblioteca_local.py "C:\ruta\a\los\pdf"`, luego `python -m http.server 8000`. Los manuales pesados se abren mediante el enlace del visor; no se pre-renderizan cientos de páginas. No publiques los PDF originales ni las ilustraciones privadas sin permiso. Los bloqueos de CAIN son narrativos.

## Despliegue
Commit to main y Push origin. La acción regenera el índice; si detecta la biblioteca privada aborta. Verifica los dos ID y el logo antes de compartir el sitio.
