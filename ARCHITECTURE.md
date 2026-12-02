# Arquitectura del sistema

El PC sirve las vistas HTML por HTTP a los dispositivos de la red local. El navegador usa el adaptador de tickets y los recursos del servidor. Node.js serializa los cambios y guarda los datos del salón en disco.

## Estructura de archivos

Una instalación futura en Windows separaría los archivos del programa de los datos y respaldos. Hoy `SALON_DATA_DIR` permite configurar la carpeta de datos. El arranque normal del servidor sigue colocando los respaldos automáticos junto al código, así que el empaquetado requeriría configurar esa ruta por separado. Consulta la propuesta en [PLANS.md](PLANS.md).

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `server.mjs` | Servidor HTTP, rutas, validación, estado compartido, persistencia y eventos del tablero y tickets. |
| `ticket-storage.js` | Adaptador de almacenamiento de tickets y ajustes. Presenta una interfaz similar a `localStorage`, pero lee y escribe `/ticket-state`. |
| `htmls/main.html` | Vista principal. |
| `htmls/auxiliar.html` | Vista auxiliar. |
| `htmls/manicuristas.html` | Vista especializada de manicuristas. |
| `htmls/estilistas.html` | Vista especializada de estilistas. |
| `htmls/juan-pablo-2.0.html` | Vista de teléfono de Juan Pablo, vinculada al ID `e69d26e7-d3d7-440e-9117-c71e264a1d70`. |
| `htmls/william.html` | Vista de teléfono de William, vinculada al ID `63421b4b-e733-4199-b45e-b7f0e24a3dbc`. |
| `htmls/josepp-watermark.png` | Versión ligera del logo usada como marca de agua detrás de los nombres de empleados. |
| `salon-mysql.mjs` | Persistencia MySQL con InnoDB, importación transaccional y respaldo consistente. |
| `salon-database.mjs` | Modo SQLite explícito y lector de bases para migración. |
| `data/salon.sqlite` | Base anterior que se conserva al migrar, o base activa en modo SQLite. |
| `data/tablero.json` y `data/tickets.json` | Archivos de la instalación previa que se conservan al migrar. |
| `backups/` | Copias automáticas del tablero, tickets, ajustes y código del proyecto. **Datos de producción; no se sube a Git.** |
| `initial-team.json` | Semilla del equipo, usada en instalaciones nuevas sin datos previos del tablero. |
| `runtime/node.exe` | Node.js portátil incluido para Windows. |
| `INICIAR SERVIDOR.bat` | Busca Node.js, inicia el servidor y abre `/main`. |
| `CONFIGURAR FIREWALL (UNA VEZ).bat`, `configurar-firewall.ps1` | Regla de entrada TCP 8080 para perfil privado y subred local. |
| `INSTALAR INICIO AUTOMATICO.bat`, `instalar-inicio-automatico.ps1`, `QUITAR INICIO AUTOMATICO.bat` | Acceso directo de inicio automático de Windows. |
| `test/server.test.mjs` | Pruebas de rutas, sincronización, persistencia y reglas principales de Tickets. |

Los HTML contienen una aplicación compilada y minificada, además de un bloque grande de CSS y JavaScript para Tickets. Son archivos de alrededor de 2 MB. Buena parte del código de Tickets está **duplicada en las vistas generales y las dos vistas personales**; un cambio funcional común debe aplicarse y verificarse en todas las vistas afectadas.

## Arquitectura de datos y sincronización

### Tablero y equipo

`server.mjs` usa MySQL por defecto. La importación inicial toma el tablero y los tickets de SQLite o del formato anterior en JSON. Una instalación nueva usa `initial-team.json` para el tablero. El estado contiene `format`, `schema`, `version` y `workers`. Cada trabajador tiene identificador, nombre, especialidad (`MANICURISTA`, `ESTILISTA` o `AUXILIAR`), indicador `active` y, opcionalmente, horario y deshabilitación por el día. Un auxiliar siempre se guarda con `active: false` para que no entre en la fila del Tablero.

- `GET /board` entrega el estado y la disponibilidad de **Deshacer**.
- `POST /actions` aplica cambios de equipo y fila: `save`, `delete`, `disable`, `enable`, `reorder`, `rotate`, `undo` e `import`.
- Las acciones envían la `version` leída; una versión obsoleta devuelve HTTP **409**. `operation_id` permite deduplicar una acción repetida.
- `GET /events` mantiene una conexión SSE para anunciar cambios del tablero. El servidor envía un ping cada 20 segundos. El mismo canal anuncia cambios de tickets y actividad de guardado abierto o finalizado.
- `GET /backup` exporta **solo el tablero/equipo**, no los tickets.
- El historial de Deshacer está en memoria: reiniciar el servidor conserva los datos guardados, pero vacía ese historial.

El servidor procesa las mutaciones en secuencia y confirma los cambios después de guardarlos en el motor configurado. El tablero y los metadatos de tickets tienen sus propias tablas. Las líneas se guardan por ID en una tercera tabla y sus campos se conservan como JSON para mantener la compatibilidad. El consecutivo y los cambios de líneas se escriben en la misma transacción. Ejecuta una sola instancia de JOSEPP por base y asigna una base distinta a cada instalación. El motor por sí solo no implementa autenticación ni permisos entre salones.

### Respaldos automáticos

Al iniciar, el servidor crea una copia inmediata. Mientras siga abierto, crea otra cada **30 minutos** en `backups/<fecha UTC>-<identificador>/`. Cada carpeta contiene un `manifest.json`, exportaciones `tablero.json` y `tickets.json` de la misma instantánea, y `source.tar.gz` (HTML, servidor, scripts y documentación). MySQL toma una instantánea de solo lectura en InnoDB. En modo SQLite se incluye también `salon.sqlite`. Con `SALON_DATA_DIR`, los respaldos quedan en su subcarpeta `backups`. El archivo de código excluye credenciales en `.env`, datos, copias, dependencias y registros. Las copias se conservan hasta que se retiren manualmente.

Al migrar desde JSON, el servidor intenta la copia `.bak` si el archivo anterior falta o falla. La importación de tablero y tickets se confirma junta. El archivo `sqlite-initialized` evita que una base desaparecida o vacía reactive los JSON antiguos.

**Restauración en MySQL.** Conserva la base actual. Copia `tablero.json` y `tickets.json` del mismo respaldo fechado a una carpeta temporal sin base SQLite. Apunta una instancia de prueba a esa carpeta y a una base MySQL nueva con `SALON_MYSQL_IMPORT=1`. Verifica equipo, tickets, consecutivo y ajustes antes de cambiar el destino de producción. También se pueden usar las copias nativas del proveedor si el plan contratado las incluye.

**Restauración en SQLite.** Detén el servidor y conserva aparte la base actual y sus archivos asociados. Copia `salon.sqlite` de un respaldo fechado a la carpeta de datos y verifica el estado al arrancar.

El PC puede conservar la copia principal y enviar una segunda copia de cada carpeta fechada completa a un destino separado. Google Drive puede recibirla desde el PC. Una unidad externa o una tablet también pueden guardar una copia si alguien verifica la transferencia periódicamente. En una tablet, conservar los archivos en su gestor de archivos. El almacenamiento del navegador contiene datos de sesión o de prueba y queda fuera del procedimiento de respaldo. Los respaldos contienen datos de clientes, así que el destino debe tener acceso restringido al personal autorizado. El destino y la frecuencia de la segunda copia siguen pendientes.

### Tickets y ajustes

La API sigue presentando `tickets` (líneas), `nextTicketNumber` y `settings`. Las líneas del mismo ticket comparten `ticketGroupId` y `ticketNumber`. El servidor asigna el consecutivo del grupo y conserva campos adicionales como `productName`, `supplies`, `paymentMethod`, `enteredAt` y `ticketStatus`. El valor `amount` debe ser un entero entre 0 y 10.000.000 COP.

- `GET /ticket-state` entrega tickets, consecutivo y ajustes.
- `POST /ticket-state` acepta cambios (`"changes"`), migración (`"migrate"`) y configuración del próximo número (`"set-next-number"`, con `nextTicketNumber`). Las operaciones se serializan.
- El adaptador envía las revisiones esperadas por grupo y ajuste. El servidor responde con HTTP **409** ante una revisión obsoleta y conserva las ediciones de otros grupos. El identificador de operación evita repetir una escritura ya aceptada durante un reintento. Para cada grupo modificado, el servidor propaga el estado y la asignación a todas sus líneas. La lista `openAssignedWorkers` es compatible con los campos anteriores de un solo responsable.
- `GET /ticket-storage.js` entrega el adaptador sin caché.
- Al servir una vista HTML, `server.mjs` **inyecta** `ticket-storage.js` en el marcador exacto `/* Tickets locales compartidos por las cuatro pantallas HTML. */`. Las vistas personales conservan el mismo marcador. **No eliminar ni cambiar ese marcador sin adaptar el servidor.**
- `ticket-storage.js` importa una vez los datos antiguos del navegador, calcula cambios de tickets por ID y envía solo altas, modificaciones y eliminaciones. El servidor avisa por SSE cuando cambia un ticket; cada tablet consulta `/ticket-state` al recibir el aviso y al volver a primer plano. También consulta cada **2 segundos** como respaldo y emite `salon-tickets-updated`.

El JavaScript de Tickets usa la variable llamada `localStorage`, pero en esa sección se asigna a `window.salonTicketStorage`. Por eso los tickets y ajustes aceptados por el adaptador terminan en el **servidor**, no quedan como fuente principal en el almacenamiento del navegador. El navegador sí mantiene una marca de migración y puede contener datos históricos previos.

Las claves de ajustes sincronizadas incluyen:

| Clave | Contenido |
| --- | --- |
| `salon-service-prices-v1` | Precios base de servicios. |
| `salon-custom-services-v1` | Servicios añadidos por el usuario. |
| `salon-deleted-services-v1` | Servicios base ocultados. `PRODUCTO` se conserva siempre. |
| `salon-color-supplies-v1` | Catálogo de insumos. |
| `salon-service-specialties-v1` | Roles habilitados para cada servicio y metadatos descritos abajo. Cada servicio guarda una lista de roles (`MANICURISTA`, `ESTILISTA`, `AUXILIAR`); los valores antiguos de una especialidad siguen siendo compatibles. |

Dentro de `salon-service-specialties-v1` también se guardan `__requiresSupplies` (si cada servicio pide insumos), `__serviceOrder` (orden de servicios) y `__workerOrder` (orden de empleados dentro de Tickets). `__boardIdleSeconds` puede permanecer en datos anteriores, pero ya no controla la navegación. Main, Manicuristas y Estilistas guardan el tiempo de regreso a Tablero por dispositivo en `window.localStorage` con la clave `paco-board-idle-seconds-v1`; Auxiliar y las vistas personales no tienen ese temporizador. El adaptador expone además `salon-service-requires-supplies-v1` como alias respaldado por `__requiresSupplies`. **Preservar estas propiedades** al editar los ajustes; no reemplazar todo el objeto con un mapa que solo contenga especialidades.

**Copia de seguridad completa:** conserva la carpeta fechada con ambos JSON y el manifiesto. En modo SQLite conserva también `salon.sqlite`. La exportación de equipo y `GET /backup` solo incluyen el tablero.

## API resumida

| Método y ruta | Uso |
| --- | --- |
| `GET /health` | Salud del servidor, versión del tablero y número de conexiones SSE. |
| `GET /board` | Equipo y orden del tablero. |
| `POST /actions` | Acciones del tablero con control de versión. |
| `GET /events` | Eventos SSE del tablero. |
| `GET /backup` | Copia del tablero/equipo. |
| `POST /backup` | Crea un respaldo completo bajo demanda desde **Apariencia → Crear respaldo**. La copia se guarda en el PC servidor. |
| `GET /ticket-state` | Tickets y ajustes compartidos. |
| `POST /ticket-state` | Cambios, migración y configuración del próximo número de ticket. |
| `GET /ticket-storage.js` | Adaptador de sincronización del navegador. |
| `GET /josepp-watermark.png` | Logo ligero para las marcas de agua. |
| `GET /`, `/main`, `/auxiliar`, `/manicuristas`, `/estilistas`, `/juan-pablo-2.0`, `/juan-pablo`, `/william` | Vistas HTML. |

El servidor lee los HTML y `ticket-storage.js` del disco en cada solicitud y envía encabezados sin caché. Por eso una edición de esos archivos se ve tras **recargar** la tablet. Un cambio en `server.mjs` requiere **reiniciar el proceso Node**.
