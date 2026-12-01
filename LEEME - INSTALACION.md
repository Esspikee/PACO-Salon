# JOSEPP — servidor local de turnos

Esta carpeta contiene el servidor y cuatro vistas generales y dos vistas personales para teléfonos. El PC guarda el estado y las tablets lo comparten por la red Wi‑Fi del salón. No necesita internet después de la instalación. Consulta [README.md](README.md) para las rutas y [ARCHITECTURE.md](ARCHITECTURE.md) para restaurar respaldos.

## Primera instalación en el PC servidor

1. Mantén esta carpeta en un lugar fijo del PC. No ejecutes solamente los HTML: ahora deben abrirse a través del servidor.
2. Ejecuta **CONFIGURAR FIREWALL (UNA VEZ).bat**. Windows pedirá permiso de administrador. La regla permite el puerto 8080 únicamente desde la red privada local.
3. Comprueba que Windows identifica el Wi‑Fi del salón como una red **Privada**, no Pública.
4. Instala las dependencias con `npm ci --omit=dev` y configura la conexión MySQL según la [guía de migración](README.md#migrar-a-mysql). Luego ejecuta **INICIAR SERVIDOR.bat**. La ventana del servidor muestra las direcciones para las tablets.
5. Mantén abierta la ventana del servidor durante la jornada. El PC no debe entrar en suspensión.

La carpeta incluye un runtime portátil de Node.js en `runtime/node.exe`, por lo que no depende de la instalación ni del `PATH` de Windows. Si el PC también tiene una instalación normal de Node.js, el archivo de inicio puede utilizarla automáticamente.

## Direcciones

En el PC:

- Panel principal: `http://localhost:8080/main`

En las tablets utiliza la dirección IP que aparece en la ventana del servidor, por ejemplo:

- Manicuristas: `http://192.168.1.50:8080/manicuristas`
- Estilistas: `http://192.168.1.50:8080/estilistas`
- Principal: `http://192.168.1.50:8080/main`
- Auxiliar: `http://192.168.1.50:8080/auxiliar`
- Juan Pablo: `http://192.168.1.50:8080/juan-pablo-2.0`
- William: `http://192.168.1.50:8080/william`

Guarda cada dirección como favorito o acceso directo en la tablet. El PC y los dispositivos deben permanecer conectados al mismo Wi‑Fi. Conviene reservar la dirección IP del PC en el router para que los favoritos no cambien; la opción suele llamarse **reserva DHCP** o **dirección fija**.

## Inicio automático

Ejecuta **INSTALAR INICIO AUTOMATICO.bat** si quieres que el servidor se abra al iniciar sesión en Windows. **QUITAR INICIO AUTOMATICO.bat** elimina ese comportamiento.

## Pasar los datos de la versión anterior

Los datos almacenados por el HTML anterior no se copian solos al servidor:

1. Abre el HTML anterior en el mismo navegador donde se utilizaba.
2. En **Equipo y ajustes**, pulsa **Exportar copia**.
3. Inicia este servidor y abre `http://localhost:8080/main`.
4. En **Equipo y ajustes**, pulsa **Importar copia** y selecciona `salon-copia.json`.

Haz esta importación una sola vez. Desde ese momento los cambios se guardan centralmente.

## Datos y copias de seguridad

El servidor usa MySQL de forma predeterminada. Conserva la carpeta de datos anterior para migrar desde SQLite o JSON siguiendo el README. **Exportar copia** desde Equipo y ajustes cubre el tablero. Para una copia completa conserva el respaldo fechado con tablero, tickets y manifiesto. Consulta el [procedimiento de recuperación](ARCHITECTURE.md#respaldos-automáticos).

En las filas, un toque corto sobre una tarjeta envía a la persona al final. Para colocarla en una posición específica, mantén presionada la tarjeta y arrástrala dentro de su columna.

La función **Deshacer** revierte la última acción compartida mientras el servidor permanezca abierto. Reiniciar el servidor conserva el equipo y el orden, pero vacía la lista temporal de acciones para deshacer.

## Diagnóstico rápido

- Si el PC abre el panel pero las tablets no: revisa el firewall, que la red sea Privada y que todos estén en el mismo Wi‑Fi.
- Si ninguna pantalla abre: comprueba que **INICIAR SERVIDOR.bat** siga abierto y que el puerto 8080 no esté ocupado.
- Si la dirección de las tablets dejó de funcionar después de reiniciar el router: revisa la nueva IP impresa por el servidor y configura una reserva DHCP.
- Estado técnico: `http://localhost:8080/health` debe mostrar `"ok": true`.

## Archivos principales

- `server.mjs`: servidor HTTP, sincronización y persistencia.
- `htmls/main.html`: panel general.
- `htmls/auxiliar.html`: vista auxiliar.
- `htmls/manicuristas.html`: vista de manicuristas.
- `htmls/estilistas.html`: vista de estilistas.
- `ticket-storage.js`: sincronización de tickets y ajustes con el servidor.
- `initial-team.json`: equipo inicial para una instalación sin tablero previo.
