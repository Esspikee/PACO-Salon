---
name: salon-ticket-workflow
description: Modificar y verificar flujos de tickets, ajustes o sincronización en las vistas de JOSEPP.
---

# Cambiar un flujo de tickets

1. Determina si el cambio afecta las cuatro vistas generales, Juan Pablo 2.0 o William. Revisa las rutas en [server.mjs](server.mjs) y los requisitos en [PRD.md](PRD.md).
2. Localiza la lógica por función o selector, por ejemplo `renderTickets`, `openTickets` o `data-pending-supply`. Las vistas comparten lógica duplicada y cada teléfono tiene su propia navegación y selección de servicios.
3. Si cambia lo que se guarda, revisa [ticket-storage.js](ticket-storage.js) y el manejo de `POST /ticket-state`. Conserva el marcador de inyección, las revisiones de grupos, las claves de ajustes y la lectura de tickets con un solo responsable.
4. Ejecuta `npm test` o `node --test test/server.test.mjs`. Usa los directorios temporales de la suite. Para pruebas manuales con HTTP, inicia una instancia en un puerto libre con `SALON_DATA_DIR` temporal y revisa dos sesiones independientes. El archivo BAT de prueba abre Juan Pablo en modo local.
5. Recorre la acción modificada, sus errores y su reintento. Para cambios de diseño, verifica un teléfono y una tablet. Si cambias Producto, comprueba nombre, precio, total y alineación. Si cambias insumos, comprueba los botones, la escritura directa, los límites 0–999 y la persistencia.
6. Resume vistas y casos verificados. Actualiza la documentación de la regla o del contrato cuando cambie su comportamiento.

Consulta [ARCHITECTURE.md](ARCHITECTURE.md) para la persistencia y [AGENTS.md](AGENTS.md) para las pautas generales del repositorio.
