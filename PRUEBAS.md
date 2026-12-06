# Verificación de la versión 1.0.0

Realizada durante la creación del paquete:
- Sintaxis JavaScript de todos los módulos: comprobada con Node.js.
- Índice: regenerado; 24 archivos de contenido registrados.
- Prueba de interfaz en Chromium: aprobados ID inválido y ambos ID de ejemplo, navegación por ratón, enlaces Markdown, imagen cargada, comandos, audio activo al cambiar de documento, carga y dimensiones de vídeo, creación del visor PDF, búsqueda, historial, autocompletado, cierre de sesión y ausencia de desbordamiento horizontal en vista móvil de 390 px. Sin excepciones JavaScript en esta prueba.
- PDF de ejemplo: renderizado y revisado visualmente.

Limitaciones: el navegador de este entorno bloqueó la navegación HTTP, por lo que la prueba de interfaz se realizó cargando los mismos módulos en una sola sesión de navegador y sirviendo sus datos mediante URLs de datos, no desde GitHub Pages. No se verificó un despliegue real, la ejecución del workflow, la carga HTTP de módulos separados, ni el renderizado PDF nativo dentro del navegador. Se recomienda probar el paquete en un repositorio de prueba antes de sustituir el original.

## Verificación 1.1.0
Chromium, mediante la misma técnica de módulos y datos incorporados: arranque, fallo real de índice, ID inválido, ambos ID válidos, bienvenida, navegación, documento, imagen, audio persistente, vídeo, búsqueda, persistencia de controles, móvil de 390 px y movimiento reducido: aprobados sin excepciones JavaScript. No se verificó el sonido mediante escucha humana ni el despliegue en GitHub Pages.
