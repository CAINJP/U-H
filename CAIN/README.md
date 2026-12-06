# CAIN Central Archive · 1.5.0

## Inicio
Extrae todo el ZIP en una carpeta nueva. Abre index.html con un navegador moderno. Conserva juntas las carpetas archivo, sistema y datos. Puedes acceder con X971 o X481. Los servidores HTTP usan módulos y la apertura directa utiliza la copia portátil generada a partir de los mismos documentos.

Si el navegador del teléfono impide acceder a carpetas vecinas, inicia en un ordenador desde la carpeta CAIN con Python 3 mediante python -m http.server 8000 --bind 127.0.0.1 y abre http://127.0.0.1:8000 en ese ordenador.

## Consulta
Usa el menú lateral o escribe search Moongazer, search Bloodhound o search Chastity. Pulsa la imagen para ampliarla. En las fichas con varias hojas, pulsa el identificador de cada hoja, usa + para ampliar y desplázate dentro del visor. Los textos españoles se complementan con reproducciones en inglés. La transcripción automática puede mezclar columnas o perder texto gráfico. En esos casos conserva la lectura visual de la hoja.

En MANUALS abre 00_catalogo.md o la carpeta originales. Los ocho volúmenes completos se han recomprimido para esta distribución local. Si no aparece el visor PDF incrustado usa Abrir PDF completo en otra pestaña. Algunos dispositivos abren su propia aplicación PDF.

## Afinidad
VIRTUES > 01_afinidad.md muestra los umbrales. Elige una Virtue, inicia el vínculo y registra tus cambios. Confirma el ascenso cuando se cumpla la condición en mesa. Se guarda por ID, Virtue, navegador y origen local. Cambiar de dispositivo, navegador, ruta o dominio puede cambiar el almacenamiento. Deshacer solo afecta a la vista abierta. El sistema no sincroniza partidas.

## Administración
Crea carpetas y documentos Markdown o copia imágenes, audio o vídeo dentro de archivo. En Markdown puedes usar ![Nombre](imagen.webp). Ejecuta python tools/indexar.py desde CAIN después de cambiar contenido para renovar el índice y la copia portátil. Los complementos de cada ficha se vinculan por ruta en datos/lecturas.json. No renombres sus archivos sin actualizar el vínculo.

## Uso privado
Los ID y las etiquetas de autorización de esta interfaz son narrativos. No ofrecen protección de servidor. El paquete contiene manuales íntegros, ilustraciones e información para Admin. No se ha publicado y no debe subirse a un repositorio público. Los permisos de acceso real han de gestionarse en el alojamiento privado. La carpeta de distribución incluye el material necesario para abrirla sin Git.
