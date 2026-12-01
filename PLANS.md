# Planes de implementación

No hay un plan de implementación futuro aprobado en la información disponible. Los planes siguientes están preparados para revisión.

## Empaquetar JOSEPP para Windows

**Estado.** El instalador y su asistente quedan en pausa. El arranque automático del servidor puede prepararse por separado.

**Objetivo.** Entregar un instalador `JOSEPP-Setup.exe` para el PC del salón que incluya el servidor Node.js, su runtime y las vistas actuales. El acceso directo abre el panel web local. Tablets y teléfonos siguen usando la dirección del PC y las rutas existentes.

1. Confirmar la versión y arquitectura de Windows, el acceso de administrador y si el servidor debe estar disponible antes de que alguien inicie sesión. La instalación actual usa un acceso directo de inicio de sesión. Para arrancar al encender el PC, usar un servicio con un mecanismo compatible con Windows y una cuenta con permisos sobre datos y registros.
2. Preparar un instalador versionado con [Inno Setup](https://jrsoftware.org/inno-setup/faq). Instalar el programa en `Program Files` y guardar tableros, tickets, ajustes y respaldos en una carpeta persistente como `%ProgramData%\JOSEPP`. Configurar ambas rutas de almacenamiento y sus permisos. Crear un acceso directo al panel y conservar la regla de firewall para TCP 8080 en la subred privada.
3. Migrar primero en un equipo de prueba. Con el servidor anterior detenido, conservar la base `salon.sqlite`, los respaldos existentes y los JSON originales si la instalación todavía usa ese formato. Copiar y verificar esos datos antes de arrancar la nueva instalación. Comprobar que actualizaciones y desinstalación conservan los archivos del salón y que solo una instancia usa el puerto.
4. Probar instalación limpia, migración, actualización, desinstalación y reinstalación. Reiniciar Windows y comprobar el arranque elegido. Confirmar desde el PC y otro dispositivo de la red que abren las rutas y comparten cambios. Conservar una vía para volver al arranque anterior usando una copia compatible de los datos.

**Criterio de salida.** El instalador funciona en el Windows objetivo, el panel se abre desde el menú Inicio y los equipos, tickets, ajustes y respaldos sobreviven a una actualización. Quedan por definir la versión objetivo, el arranque y la fecha de prueba.

### Asistente de instalación y configuración

La referencia visual indicada por el usuario es la instalación de Hermes. El asistente tendrá identidad propia cuando se defina la marca de la empresa. Flujo propuesto:

1. **Bienvenida e instalación.** Identificar si es una instalación nueva o si se migrará un salón existente. Confirmar la ubicación de los datos y la opción de arranque.
2. **Datos del salón.** Registrar el nombre del salón o sede. Cada instalación atiende a un salón con sus propios datos y respaldos. La administración central de varias sedes queda pendiente de definición.
3. **Pantallas.** Pedir cinco cantidades enteras: Principal, Manicuristas, Estilistas, Auxiliar y Teléfonos. Permitir cero en categorías que el salón no utilice. Mostrar el total y permitir revisar las cantidades antes de continuar.
4. **Instalar y conectar.** Mostrar una lista por dispositivo, con nombres como «Manicuristas 1» y «Manicuristas 2» y el enlace, o un código QR, para conectarlo desde la red local. Las pantallas de una misma categoría pueden compartir la vista. Para un teléfono personal, vincularlo al registro de su empleado cuando esté disponible.

Propuesta inicial: guardar las cantidades como configuración del salón, permitir cambiarlas desde el panel y conservarlas al actualizar el programa. El alcance de las licencias, el registro individual de dispositivos y el acceso centralizado entre salones requieren decisiones propias.

## Ensayo de recuperación de una copia

**Objetivo.** Comprobar que un respaldo coherente recupera equipo, orden, tickets y ajustes.

1. Seleccionar un respaldo fechado con `manifest.json` y las dos exportaciones JSON, o con `salon.sqlite` para SQLite. Verificar la fecha y los conteos.
2. Copiar los archivos a una carpeta temporal. Para MySQL, arrancar la instancia de prueba contra una base nueva con `SALON_MYSQL_IMPORT=1`. Para SQLite, usar `SALON_DB_ENGINE=sqlite`. En ambos casos apuntar `SALON_DATA_DIR` a la carpeta temporal y usar un puerto libre en `127.0.0.1`.
3. Consultar `/health`, `/board` y `/ticket-state`. Contrastar los conteos y revisar tickets abiertos, finalizados, responsables, precios y consecutivo.
4. Abrir dos vistas, comprobar que comparten los datos y verificar que un cambio de prueba persiste tras reiniciar. Registrar resultado y fecha.

**Criterio de salida.** El respaldo abre sin errores y el tablero y los tickets corresponden a la misma copia. Una restauración real requiere coordinar la parada del servidor y preservar el estado actual. Ver el procedimiento en [ARCHITECTURE.md](ARCHITECTURE.md).

## Cambios complejos de tickets o datos

1. Definir la regla con ejemplos y enumerar rutas, formatos antiguos y flujos afectados.
2. Trazar el recorrido desde el HTML hasta el adaptador y el servidor. Especificar qué estado se conserva ante un error, un reintento o una edición simultánea.
3. Implementar y verificar el contrato de datos antes de extender el cambio a todas las vistas afectadas. Usar datos temporales y añadir una prueba si el caso no está cubierto.
4. Validar dos clientes conectados, reinicio, navegación móvil y regresiones de edición. Documentar si la actualización requiere reiniciar el servidor y cómo volver a la versión anterior sin perder los datos creados después.

Un plan aprobado debe indicar alcance, responsable, casos de aceptación y estrategia de recuperación antes del despliegue.
