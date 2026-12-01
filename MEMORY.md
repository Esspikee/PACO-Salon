# Memoria del proyecto

- El proyecto JOSEPP del salón se mantiene en el repositorio PACO-Salon. Las copias de trabajo o instalación antiguas pueden tener HTML con nombres parecidos. Orientarse con [README.md](README.md) y las rutas de [server.mjs](server.mjs).
- El historial y la jornada operativa corresponden al salón en Colombia. La interfaz usa español y los importes se muestran en pesos colombianos.
- Las vistas actuales se usan y se prueban a diario en el salón. El usuario informa que por ahora requieren pocos cambios.
- El auxiliar registra en el sistema del salón los tickets que el equipo deja listos al pulsar **Finalizar**.
- Las tablets de estilistas y manicuristas están pensadas para usarse en horizontal. Los nombres en las columnas y en disponibilidad deben seguir siendo legibles a distancia.
- En las vistas de teléfono interesa reducir el desplazamiento al añadir servicios. Juan Pablo usa un selector con búsqueda y dos columnas, acciones de guardado fijas y navegación inferior.
- En las confirmaciones de tickets se prefiere el diálogo de la aplicación. Al operar sobre el historial, conserva la vista y comprueba los gestos táctiles para evitar acciones por accidente.
- Los tickets y ajustes deben probarse con dos clientes HTTP para comprobar sincronización. El modo de prueba de un HTML abierto como archivo sirve para revisar su interfaz y su persistencia local.
- La lista de responsables de un ticket abierto y el empleado de cada servicio representan cosas distintas. Un ticket antiguo puede guardar solo un responsable.
- La selección de paleta y modo claro u oscuro se guarda en el navegador del dispositivo. Los ajustes operativos de servicios se sincronizan con el servidor.
- Restaurar MySQL importando las dos exportaciones de la misma copia fechada en una base nueva. En SQLite, usar el archivo `salon.sqlite` de la copia. La exportación manual de equipo cubre el tablero.
