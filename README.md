# CAIN — Central Archive v1.4.2

Terminal estático de campaña. Interfaz fija, ratón y comandos, sin ventanas flotantes. Archivo de campaña en español. Las fichas explican mecánicas con redacción resumida y enlazan sus fuentes; no es una edición oficial.

## 1. Probar en tu ordenador (Windows)

Descomprime el ZIP. Abre PowerShell dentro de la carpeta `CAIN` (la que contiene `index.html`). Con Python 3 instalado:

```powershell
python tools/indexar.py
python -m http.server 8000
```

Si Windows utiliza el lanzador `py`, sustituye `python` por `py`. Abre `http://localhost:8000` en el navegador. No abras index.html mediante doble clic: el navegador suele bloquear la lectura de los archivos locales por seguridad. Para detener el servidor, Ctrl+C. En macOS/Linux puedes usar `python3`.

IDs activos: `X971` y `X481`. No hay contraseñas ni autenticación real.

## 2. Publicar en GitHub Pages

1. Haz una copia o crea una rama del repositorio anterior. Recomendación: prueba esta versión en un repositorio nuevo antes de reemplazar nada.
2. Sube el **contenido** de la carpeta CAIN a la raíz del repositorio, incluyendo `.github/workflows/pages.yml`. No subas el ZIP sin extraer ni metas todo en una carpeta adicional. Si usas la interfaz web de GitHub, comprueba que la carpeta oculta `.github` se ha subido; si no, crea manualmente el archivo con ese nombre y ruta. Con Git desde tu ordenador puedes subir todo de una vez.
3. Usa la rama `main`. Si tiene otro nombre, cambia la rama del workflow.
4. En Settings > Pages, en Build and deployment, selecciona **GitHub Actions**. El workflow suministrado genera el índice, empaqueta la web y publica el resultado.
5. En Actions, ejecuta `Publish CAIN archive` mediante Run workflow si no se ha disparado al subir los archivos. Consulta el estado de la ejecución y después el enlace en Settings > Pages.

Esta versión no se ha desplegado en tu repositorio real. La URL dependerá de tu cuenta y del nombre del repositorio. La web no necesita Node.js, npm, una base de datos ni tokens durante su ejecución. Las imágenes promocionales enlazadas externamente dependen de su alojamiento. El flujo de publicación usa Actions y Python.

## 3. Añadir información tras cada misión

Todo el contenido de campaña está en `archivo/`. Crea carpetas y sube archivos allí. Por ejemplo:

```
archivo/sins/nuevo_sin/
  expediente.md
  origen.txt
  evidencia.png
  llamada.mp3
  vigilancia.mp4
```

En GitHub, cada commit a `main` inicia una nueva publicación e indexa automáticamente los archivos. Cuando la publicación termina, recarga la página o usa `[ RELOAD ]` para volver a leer el catálogo (si el navegador retiene una versión anterior, usa una recarga completa). El archivo `datos/indice.json` incluido es una copia inicial para uso local; Actions lo regenera antes de publicar. No hace falta editarlo a mano. Si pruebas localmente, ejecuta de nuevo `python tools/indexar.py` tras cada cambio.

Git no conserva carpetas vacías; añade algún archivo para que aparezcan. Evita caracteres problemáticos en rutas; los espacios y acentos se admiten. La web utiliza enlaces relativos y funciona también en un sitio de proyecto `/nombre-repositorio/`.

### Crear otro exorcista

Crea `archivo/exorcistas/EX-0100/profile.md` y añade una entrada a `datos/exorcistas.json`. Conserva las comas y la sintaxis JSON. Ejemplo de registro:

```json
{"id":"EX-0100","name":"ALIAS","profile":"archivo/exorcistas/EX-0100"}
```

El botón PERSONAL FILE lleva al directorio del exorcista identificado. EXORCIST ARCHIVE permite visitar los demás expedientes. Editar el registro de IDs es la única configuración manual necesaria al incorporar personajes. El indexador verifica que sus carpetas existen.

### Escribir documentos

Usa `.txt` para texto plano y `.md` para informes. El visor Markdown integrado soporta encabezados, negrita, cursiva, tachado, listas, citas, tablas sencillas, bloques de código, enlaces e imágenes locales. No es un motor Markdown completo: no interpreta HTML, scripts ni extensiones avanzadas. Ejemplo:

```markdown
# SIN-003 // INFORME

**ESTADO:** Confirmado.

![Fotografía recuperada](evidencia.png)

- [Escuchar grabación](llamada.mp3)
- [Ver vídeo](vigilancia.mp4)
- [Operación relacionada](../../operaciones/operation_001.md)
```

Las rutas de los enlaces son relativas al propio documento. Los archivos enlazados dentro del archivo central se abren en el visor. No hace falta HTML. Para cambiar el contenido, edita el propio archivo y guarda.

### Formatos

TXT, MD (texto; JSON y CSV internos no se indexan); PNG, JPG/JPEG, WEBP, GIF (imagen); MP3, WAV, OGG (audio); MP4, WEBM (vídeo); PDF (páginas prerenderizadas, con enlace alternativo si faltan). Los formatos desconocidos ofrecen un enlace al original. El navegador debe admitir el códec; se recomienda MP4 H.264/AAC y MP3. Si no existen páginas prerenderizadas, el PDF puede abrirse fuera del visor. La reproducción automática puede requerir pulsar Play. Imágenes centradas sin borde; transparencia preservada. El audio sigue al navegar, excepto si se abre un vídeo (se pausa para no mezclar pistas) o se cierra sesión. Los controles de audio y vídeo son los nativos del navegador.

GitHub tiene límites de tamaño y almacenamiento. Comprime archivos grandes y no publiques vídeos pesados innecesarios. No hay soporte de streaming privado.

## 4. Comandos

| Comando | Acción |
| --- | --- |
| `help` | Ayuda |
| `ls` | Listar carpeta actual |
| `ls /archivo/sins` | Listar carpeta concreta |
| `cd minotaur` | Entrar en carpeta |
| `cd ..` | Subir de directorio |
| `cat origen.txt` | Leer archivo de texto |
| `open evidence01.png` | Abrir archivo |
| `audio recording01.mp3` | Reproducir audio |
| `play incident01.mp4` | Reproducir vídeo |
| `stop` | Detener medios |
| `back` | Cerrar visor o subir carpeta |
| `home` | Directorio raíz |
| `profile` | Expediente del usuario |
| `search minotaur` | Buscar por nombre o ruta |
| `pwd` | Ruta actual |
| `clear` | Limpiar registro de comandos |
| `reload` | Actualizar índice |
| `logout` | Cerrar sesión |

Los clics ejecutan los mismos comandos. Las rutas absolutas comienzan por `/archivo/`; también se admiten rutas relativas y nombres con espacios, opcionalmente entre comillas. Flechas arriba/abajo recuperan el historial de comandos. TAB autocompleta nombres cuando hay una coincidencia única; si hay varias las lista. No hay shell real ni ejecución de comandos del sistema.

## 5. Seguridad y alcance

El ID es únicamente un elemento de ambientación. Todos los archivos publicados, incluso los expedientes de otros personajes, pueden consultarse desde el navegador o mediante su URL. No publiques datos personales reales, secretos, contraseñas ni información de campaña que debas mantener oculta. Si quieres preparar archivos sin revelarlos, guárdalos fuera de lo que se publica hasta que los jugadores deban verlos. No hay bloqueo real de expedientes por ID.

## 6. Mantenimiento

- `index.html`: estructura fija del terminal.
- `style.css`: aspecto CRT, colores, distribución adaptable a móvil.
- `app.js`: sesiones de ambientación, navegación y coordinación.
- `sistema/archivo.js`: rutas, catálogo y formatos.
- `sistema/terminal.js`: entrada, historial y autocompletado.
- `sistema/visor.js`: visor de archivos.
- `sistema/markdown.js`: formato de documentos sin HTML ejecutable.
- `sistema/media.js`: reproductor de audio independiente.
- `tools/indexar.py`: generador del catálogo.
- `.github/workflows/pages.yml`: publicación automática.
- `archivo/`: contenido editable.
- `datos/exorcistas.json`: IDs y expedientes.

Para futuras modificaciones: conservar estética, comandos y formatos aprobados; limitar cada cambio al módulo afectado; actualizar CHANGELOG; ejecutar pruebas de regresión; no reemplazar archivos de campaña al actualizar el sistema. Guarda una copia de la versión anterior o usa Git para restaurarla.

## Novedades 1.1.0
La capa estética reside en `sistema/estetica.css` y `sistema/estetica.js`. Los controles CRT y SFX de la cabecera se guardan en el navegador. Los sonidos son sintetizados mediante Web Audio y requieren una interacción inicial por las políticas de reproducción del navegador. La marca CAIN es tipográfica, no un logotipo oficial importado. Las animaciones respetan la preferencia del sistema de movimiento reducido. Para actualizar desde 1.0.0, sustituye `index.html` y `app.js`, añade los dos archivos de estética y conserva tu carpeta `archivo/` y tus datos personalizados. No hace falta modificar el workflow.

## Actualización 1.2.0 desde 1.1.0

Haz una copia de tu repositorio. Si solo contiene la versión de demostración, elimina la carpeta `archivo` anterior y copia todos los archivos de esta versión a la raíz del repositorio (incluida `.github`). No borres `.git`. Si ya añadiste contenido propio, guárdalo y migra únicamente esos documentos. Un simple sobrescrito no elimina los archivos ficticios.

Los expedientes personales contienen solo los IDs confirmados. Los resúmenes de SIN no incluyen capacidades de combate ni presuponen encuentros del grupo. Las referencias a la edición 1.3 no se han cotejado íntegramente con la 1.4.5. El material visual del manual no está incluido; se enlaza material promocional público. El emblema SVG es provisional y puede sustituirse por uno autorizado con el mismo nombre.

JSON/CSV dentro de archivo no se indexan. El registro de IDs sigue en `datos/exorcistas.json`. Los PDF propios se prerenderizan en el workflow con Poppler y se muestran como páginas sin barra nativa; si no hay previsualización, se ofrece un enlace.

La bienvenida dura 2.45 segundos; el sonido original de inicio y las pulsaciones del teclado respetan SFX. No hay sonido automático antes de una interacción válida del navegador.

## Archivo confidencial (1.2.1)
Los ocho expedientes de `archivo/confidencial/` son ficción ambiental original, no canon ni misiones de campaña. Los cuatro archivos normales contienen bloques ███ escritos directamente: no existe texto oculto debajo. Los cuatro restringidos contienen únicamente un aviso inocuo.

Para crear otro expediente con denegación simulada, guarda un Markdown con nombre `nombre.restricted-4.md` (o `nombre.restricted-5.md`, niveles 1–9). El indexador asigna la marca SEC y el nivel; ambos IDs ven el mismo aviso al abrir por clic, `open` o `cat`. Para publicarlo sin la pantalla ficticia, renombra el archivo a `nombre.md` y escribe su contenido autorizado. Después publica los cambios; la indexación es automática.

**No es seguridad real:** GitHub Pages publica archivos estáticos. No guardes información realmente secreta ni texto que no quieras compartir en archivos restringidos, censurados o en sus versiones de Git.


## Novedades 1.4.2
Las fichas incluyen ilustraciones locales en las 51 agendas, 59 Sins y 41 blasphemies, con un marco verde de archivo y filtro cromático integrado en el visor. Se ampliaron varias habilidades y poderes para mostrar sus efectos y condiciones directamente en cada ficha. El paquete visual está preparado para consulta local; verifica permisos antes de redistribuir arte.
