# Verificación de la versión 1.0.0

Realizada durante la creación del paquete:
- Sintaxis JavaScript de todos los módulos: comprobada con Node.js.
- Índice: regenerado; 24 archivos de contenido registrados.
- Prueba de interfaz en Chromium: aprobados ID inválido y ambos ID de ejemplo, navegación por ratón, enlaces Markdown, imagen cargada, comandos, audio activo al cambiar de documento, carga y dimensiones de vídeo, creación del visor PDF, búsqueda, historial, autocompletado, cierre de sesión y ausencia de desbordamiento horizontal en vista móvil de 390 px. Sin excepciones JavaScript en esta prueba.
- PDF de ejemplo: renderizado y revisado visualmente.

Limitaciones: el navegador de este entorno bloqueó la navegación HTTP, por lo que la prueba de interfaz se realizó cargando los mismos módulos en una sola sesión de navegador y sirviendo sus datos mediante URLs de datos, no desde GitHub Pages. No se verificó un despliegue real, la ejecución del workflow, la carga HTTP de módulos separados, ni el renderizado PDF nativo dentro del navegador. Se recomienda probar el paquete en un repositorio de prueba antes de sustituir el original.

## Verificación 1.1.0
Chromium, mediante la misma técnica de módulos y datos incorporados: arranque, fallo real de índice, ID inválido, ambos ID válidos, bienvenida, navegación, documento, imagen, audio persistente, vídeo, búsqueda, persistencia de controles, móvil de 390 px y movimiento reducido: aprobados sin excepciones JavaScript. No se verificó el sonido mediante escucha humana ni el despliegue en GitHub Pages.

## Verificación 1.2.0
- Indexador ejecutado: 67 documentos visibles. Sintaxis de todos los módulos JavaScript validada con Node.js.
- Chromium con la técnica de módulos y datos incorporados: rechazo de ID antiguo, acceso X971 y X481, espera de bienvenida de al menos 2.4 s, generación de seis osciladores de la melodía, escritura con SFX activo y desactivado, selección única del expediente personal, apertura de expediente personal, navegación a Minotaur y Blasphemies, inexistencia del JSON ficticio y cierre de sesión. Sin excepciones JS.
- El despliegue HTTP real, las imágenes externas y el resultado audible del sonido no se han verificado en este entorno. El nuevo visor PDF está implementado pero no se ha probado con un PDF de campaña.

## 1.2.1 — Confidencial
- Indexador ejecutado: 75 archivos, 4 metadatos de restricción ficticia. Los archivos de campaña anteriores coinciden byte a byte.
- Chromium: ambos IDs, navegación por clic, documento censurado, denegación mediante clic/cat/open/búsqueda y regreso al perfil sin excepciones JS. Se usaron módulos y archivos locales mediante URL de datos porque el entorno bloquea navegación HTTP; publicación real pendiente.

## 1.3.0
- Indexador ejecutado, enlaces internos Markdown comprobados y sintaxis JS comprobada con Node. Comparación de documentos anteriores sin modificaciones. No se ha probado el despliegue ni la navegación de esta versión en navegador.
