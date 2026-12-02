# Requisitos del producto

## Propósito y usuarios

JOSEPP permite gestionar la fila de atención, registrar servicios e insumos y pasar tickets entre empleados desde el PC, las tablets y los teléfonos del salón. Las cuatro vistas generales comparten el historial. Las vistas de Juan Pablo y William muestran los tickets donde la persona trabajó o a los que está asignada. El tablero de las tablets especializadas destaca la fila y la disponibilidad de su especialidad.

## Criterios operativos

- Una escritura confirmada aparece en otra pantalla conectada y persiste tras reiniciar el servidor.
- Una escritura rechazada conserva el formulario para reintentar. Los cambios de estado y los responsables coinciden en todas las líneas del grupo.
- El formulario requiere cliente y los datos necesarios de cada servicio. Los importes se registran en pesos colombianos y el usuario puede verificar el total antes de guardar.
- El equipo puede localizar y retomar tickets abiertos, consultar los finalizados y gestionar ingreso, pago y reapertura según el flujo.
- Las tablets horizontales mantienen legibles los nombres y las vistas de teléfono permiten completar tickets sin usar Tablero.

## Reglas funcionales de Tickets

- En `main` y `auxiliar`, el botón «Historial de ticket» aparece entre las dos tarjetas de disponibles y abre directamente el historial. En `manicuristas` y `estilistas`, el botón «ticket» queda debajo del nombre disponible y abre Tickets. Desde otras secciones, cada botón conserva su destino y flota al centro de la parte inferior; se oculta mientras hay un menú lateral o una confirmación modal abierta.
- En Main, Manicuristas y Estilistas, una vista distinta de Tablero vuelve a Tablero después de **30 segundos** sin interacción por defecto. En Menú → Apariencia se puede elegir 15, 30, 45, 60, 120 o 300 segundos. Cada tablet guarda su propio tiempo en el navegador. Auxiliar y las vistas personales no tienen este temporizador.

### Equipo, servicios y precios

- En **Servicios y precios**, los botones **Organizar estilistas** y **Organizar manicuristas** abren el organizador a pantalla completa. Mantener un servicio presionado y arrastrarlo guarda su nueva posición.

- Los trabajadores visibles en “Quién atendió” provienen de `/board`. `main` y `auxiliar` muestran las tres especialidades; `estilistas` muestra estilistas y auxiliares, y `manicuristas` muestra manicuristas. Los auxiliares aparecen en Tickets aunque no figuren en el Tablero.
- En “Servicios y precios”, cada servicio tiene casillas para **Manicuristas**, **Estilistas** y **Auxiliar**. Se puede marcar más de una, pero al menos una es obligatoria. Al crear un ticket se muestran los servicios asignados al rol del trabajador seleccionado. Para conservar la configuración previa, los servicios guardados como Estilistas también se muestran a Auxiliar hasta que se editen sus casillas. Las cuatro tablets pueden consultar **todos** los tickets ya creados.
- Mantener presionado y arrastrar un servicio cambia su orden en Tickets. Lo mismo funciona con empleados en “Quién atendió”, dentro de la especialidad. Ambos órdenes se sincronizan mediante los ajustes del servidor. El orden de empleados de Tickets es **independiente** de la fila del Tablero.
- En el Tablero, mantener presionada cualquier parte de la tarjeta durante 350 ms inicia el arrastre. Deslizarla hasta otra posición de la misma columna y soltar guarda el nuevo orden; la tarjeta de destino muestra una línea de inserción. Un toque corto envía a la persona al final. Ya no hay icono de seis puntos ni aviso de deshabilitación por pulsación larga. Si el tablero cambió en otra tablet justo antes de guardar, se reintenta una vez.
- El logo JOSEPP aparece con baja opacidad detrás de las tarjetas de disponibles, la fila, los nombres en «Quién atendió», el selector de responsable y las filas de «Equipo y ajustes». La imagen se sirve desde `/josepp-watermark.png`; los cuatro HTML permiten imágenes del propio servidor en su CSP.
- En “Equipo y ajustes”, manicuristas y estilistas tienen una casilla **En tablero**. Desmarcarla los oculta únicamente del Tablero; siguen disponibles en “Quién atendió” y al asignar tickets abiertos. Marcarla los vuelve a incluir en el Tablero según su horario y quita una deshabilitación anterior por el día. Los auxiliares tienen una sección propia, aparecen solo en Tickets y no necesitan horario ni casilla de Tablero. Los cambios se guardan en el servidor y se sincronizan en las tablets.
- El toque corto sobre un servicio lo **añade inmediatamente** como línea pendiente del ticket. Si tiene precio fijo, se usa ese valor y la línea conserva “Editar” y “Eliminar”. Si no tiene precio fijo, aparece directamente una caja numérica de **Precio** junto a “Eliminar”; se debe introducir el precio antes de guardar el ticket. En Juan Pablo 2.0 y William se pueden seleccionar varios servicios con el catálogo a pantalla completa y confirmar juntos.
- Los campos monetarios de Tickets y Servicios y precios muestran puntos de miles mientras se escribe (por ejemplo, `50000` se ve como `50.000`). Al guardar, se quitan los puntos y se conserva un número entero; los totales y los datos del servidor siguen siendo numéricos.
- Los servicios pueden marcarse como “Requiere insumos”. Al seleccionarlos se añade la línea al ticket y, en **Valor**, aparece cada insumo con una caja numérica con botones **−** y **+** para indicar la cantidad usada (0–999). `COLOR` requiere insumos por defecto, salvo configuración explícita. Las cantidades quedan guardadas en la línea del ticket; al editar una línea ya guardada sigue disponible el selector de insumos.
- `PRODUCTO` es un servicio **permanente**, disponible con los tres roles, sin precio base ni opción de borrarlo desde “Servicios y precios”. En “Valor” se escriben el nombre y el precio directamente. El nombre, el precio y el icono de eliminar se alinean en la misma fila. El total cambia al introducir el precio. Antes de guardar se exige nombre y precio escritos. En el historial sigue existiendo la edición del servicio.

### Ciclo de vida e historial

- El usuario introduce cliente, trabajador y servicios. Puede **dejar el ticket abierto** o **finalizarlo**. Al retomar un ticket desde “Tickets abiertos”, la vista sube al formulario y preselecciona al trabajador responsable si pertenece a la tablet; si no, usa al último trabajador del ticket disponible en esa vista. Esto evita que Servicios quede vacío cuando un auxiliar entrega el ticket a una manicurista. Allí se pueden añadir más servicios y volver a guardarlo abierto o finalizarlo.
- Al pulsar **Nuevo ticket**, un diálogo pide el nombre del cliente. Si alguien intenta añadir el primer servicio sin nombre, aparece el mismo diálogo y el servicio se añade después de confirmar. Cancelar no guarda ni añade el servicio. El flujo de solicitud de nombre se usa en las vistas generales. El editor móvil permite escribir el nombre directamente en su formulario.
- Al pulsar **Dejar ticket abierto**, la tablet espera la confirmación del servidor. Tras guardarlo, el ticket aparece en la lista compartida de abiertos y el formulario vuelve a un ticket nuevo: se limpian cliente, líneas de servicio y valores, pero se conserva el trabajador seleccionado para que el catálogo de servicios permanezca visible. Si falla el guardado, se conserva el formulario para reintentar y se muestra el error. Esto también ocurre al volver a guardar un ticket abierto que se retomó para añadir servicios.
- Antes de dejarlo abierto aparece un diálogo para elegir **a quién queda asignado**. Agrupa a los empleados por especialidad y permite seleccionar a uno o varios. Los responsables se muestran en el recibo abierto y se guardan en el servidor junto con cada línea; al volver a guardar el ticket se puede cambiar la asignación **sin añadir otro servicio**. Los tickets abiertos creados antes de esta función muestran «Sin asignar» hasta que se guarden de nuevo.
- En Historial, los recibos se muestran en filas de dos, con texto ampliado y una sola columna en pantallas estrechas. En el editor de Tickets, los abiertos se mantienen en una lista horizontal compacta. Los abiertos se ordenan del más reciente al más antiguo. Cada recibo muestra cliente, número, servicios, total y fecha corta **DD/MM**.
- En Main y Auxiliar, **Hoy** y **Ayer** muestran los recibos de la fecha indicada en tres secciones: abiertos, no ingresados e ingresados. Se usa la fecha de cierre para los finalizados y la de creación para los abiertos, según la hora del salón.
- En Main y Auxiliar, **Histórico** muestra una fila por ticket, 30 por página. Los filtros incluyen empleado que prestó el servicio, especialidad, servicio, rango de fechas y rango del total en COP. Los filtros de empleado, especialidad y servicio deben coincidir en una misma línea. El número de ticket abre el recibo para consultar sus servicios y conservar las acciones disponibles.
- En Manicuristas, Estilistas, Juan Pablo y William, los no ingresados se mantienen visibles aunque sean de días anteriores. Los ingresados de fechas anteriores se pueden consultar por día.
- Las secciones de Historial se pueden expandir o contraer. Los tickets abiertos también siguen visibles en la vista de Tickets.
- Tocar un ticket finalizado abre una confirmación para **reabrirlo**. Una pulsación larga sobre un ticket permite confirmar su eliminación; el gesto se cancela si se está desplazando.
- Pulsar **Finalizar** indica al auxiliar que el ticket está listo para que lo registre en el sistema del salón. El auxiliar se encarga de ese registro. **Ingresado** distingue los tickets que ya pasaron por ese paso.
- “Ingresado” se marca en tickets finalizados mediante su confirmación. La forma de pago se selecciona en cada recibo del historial: **💵 efectivo, 💳 tarjeta de crédito, 🏦 transferencia**; las opciones conservan etiquetas accesibles.
- El nombre del cliente y los importes aceptan Enter para perder el foco y ocultar el teclado en las tablets. Los importes muestran teclado numérico. Las entradas enfocadas no se desmontan por una actualización de fondo, para evitar que el teclado desaparezca.
- Deslizar sobre la lista de servicios usa scroll táctil nativo. Un movimiento corto cancela la pulsación larga y evita añadir el servicio por accidente; mantener presionado sigue permitiendo reordenarlo.

### Navegación y actividad

- En **Menú → Apariencia → Próximo número de ticket**, el usuario puede guardar el número impreso en el siguiente papel. El servidor lo asigna al siguiente ticket nuevo y continúa consecutivamente. Los tickets anteriores conservan sus números y pueden coincidir con los de una nueva serie.

- Las vistas generales ofrecen **Tablero**, **Tickets** e **Historial**. Las vistas personales ofrecen navegación inferior para **Tickets**, **Historial de tickets** y **Menú**.
- **Deshacer** ejecuta la acción del tablero y aparece deshabilitado cuando no hay una acción reversible. En Juan Pablo 2.0 está en el menú junto con las opciones de apariencia.
- En **Tickets**, la zona que antes mostraba el historial contiene únicamente **Tickets abiertos**. Cada ticket abierto puede retomarse desde allí; “Dejar ticket abierto” permanece junto a “Finalizar”.
- Al pasar de Servicios y precios a Tickets, la vista de precios permanece visible hasta que Tickets ya está preparado. En el sentido contrario se cierra Tickets antes de abrir Precios, para evitar mostrar la tarjeta del cliente sobre la nueva vista.
- En Main, Manicuristas y Estilistas, Tickets, Historial, Servicios y precios y Equipo y ajustes regresan automáticamente a Tablero tras el tiempo elegido en esa tablet (**30 segundos** por defecto). Tocar, escribir o desplazarse reinicia el tiempo. Auxiliar no regresa automáticamente a Tablero.

Las prioridades sin confirmar se registran en [ROADMAP.md](ROADMAP.md).
