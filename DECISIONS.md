# Decisiones técnicas

| Decisión implementada | Razón respaldada por el diseño y el código |
| --- | --- |
| PC Windows con servidor HTTP Node.js en la red local | Centraliza los turnos y tickets de las pantallas del salón y permite operar en la LAN sin internet. |
| MySQL con InnoDB como motor predeterminado y SQLite como modo local explícito | MySQL permite usar el servicio de base de datos del proveedor. La importación mantiene tickets, consecutivo y ajustes, y SQLite sigue disponible para instalaciones que aún no se migren. |
| Rutas distintas por vista y adaptador de tickets inyectado al servir los HTML | Mantiene las interfaces por dispositivo y concentra el acceso a los tickets compartidos en un adaptador compatible con el código existente. |
| SSE y consultas de respaldo para tickets | Las pantallas reciben avisos y pueden recuperar el estado al volver al primer plano o cuando se pierde un aviso. |
| Versiones del tablero, revisiones de tickets y operaciones identificadas | Detectan ediciones simultáneas y permiten reintentar sin duplicar los cambios ya aplicados. |
| Identidad por ID de empleado en las vistas personales | Mantiene el vínculo del teléfono con el empleado aunque cambie su nombre visible. El filtro organiza la interfaz y el acceso depende de la red local. |
| Responsables múltiples por grupo, con lectura del formato anterior | Permite compartir un ticket abierto entre varias personas y conservar la lectura de registros con un solo responsable. |
| Modo local de prueba en los teléfonos | Permite validar la interfaz sin arrancar el servidor. La sincronización real se valida por HTTP. |

Fuentes [servidor](server.mjs), [adaptador](ticket-storage.js), [pruebas](test/server.test.mjs) e [historial de cambios](CHANGELOG.md). El motivo original de mantener seis HTML independientes y cualquier plan para sustituirlos por una interfaz común siguen por confirmar.
