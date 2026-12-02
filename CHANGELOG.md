# Historial de cambios

## Cambios sin publicar

- Rediseña Historial en Main y Auxiliar con recibos para Hoy y Ayer y una tabla filtrable para Histórico.

## Cambios sin publicar

- Separa los tickets ingresados de días anteriores en **Tickets pasados**, con filtro de fecha y recibos compactos en todas las vistas. Los tickets no ingresados siguen visibles hasta que se registren.

- Guarda el tiempo de regreso a Tablero por tablet y desactiva ese regreso en Auxiliar y las vistas personales.

- Usa MySQL como motor predeterminado. Añade importación explícita desde SQLite o JSON y conserva respaldos completos restaurables.

- Añade **Crear respaldo** en Apariencia y un indicador discreto del estado de conexión en el menú.

- Guarda el tablero y los tickets en SQLite. El primer inicio importa los JSON existentes y los respaldos automáticos incluyen una base SQLite restaurable.

- Amplía los recibos de Historial y los distribuye en dos columnas en pantallas de tablet o escritorio. En pantallas estrechas, muestra una columna.

Las entradas corresponden a commits del repositorio y no implican una fecha de instalación en el salón. El historial disponible no tiene etiquetas de versión.

## 28/11/2026 · `cff2142`

- Añade organizadores de servicios a pantalla completa por especialidad.

## 26/11/2026 · `79f6df9`

- Permite ajustar el consecutivo de tickets para que coincida con el talonario físico.
- Mejora los diálogos de tickets abiertos y ordena los recibos abiertos del más reciente al más antiguo.

## 24/11/2026 · `c65acc5`

- Añade varios responsables a los tickets abiertos y conserva la compatibilidad con el formato anterior.
- Actualiza Juan Pablo 2.0, enlaza la ruta anterior con esa vista e incorpora la vista personal de William como auxiliar.
- Añade respaldos automáticos del tablero, tickets, ajustes y código, además de recuperación con copias anteriores y mejoras del arranque de Windows.

## 20/11/2026 · `340886b`

- Incorpora Juan Pablo 2.0, la prueba sin servidor y un selector de servicios adaptado al teléfono.
- Agrega controles de cantidad de insumos y alinea los campos y el botón de eliminar de Producto.

## 20/11/2026 · `c234521`

- Corrige flujos de tickets compartidos y recuperación de la cola de pagos.

## 20/11/2026 · `bfdf351`

- Incorpora el servidor local y las aplicaciones de tablet a Git.

## Documentación del proyecto

- Organiza la documentación del proyecto en once archivos y actualiza las referencias de instalación.
