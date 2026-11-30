# JOSEPP · Turnos y tickets del salón

## Qué hace el sistema

Un PC Windows ejecuta un servidor HTTP local en el puerto **8080**. Las vistas HTML usan ese servidor y comparten el tablero de turnos, el equipo, los tickets y la configuración:

| Ruta | Uso |
| --- | --- |
| `/main` | Vista principal; permite trabajar con ambas especialidades. |
| `/auxiliar` | Vista auxiliar; permite trabajar con ambas especialidades. |
| `/manicuristas` | Vista de manicuristas; al **crear** servicios de un ticket muestra los de esa especialidad y `PRODUCTO`. |
| `/estilistas` | Vista de estilistas; al **crear** servicios de un ticket muestra los de esa especialidad y `PRODUCTO`. |
| `/juan-pablo-2.0` y `/juan-pablo` | Vista personal de teléfono para Juan Pablo. Muestra Tickets e Historial con navegación inferior y vincula el trabajo a su registro de empleado. Al dejar un ticket abierto, permite elegir a uno o varios responsables. |
| `/william` | Vista personal de teléfono para William, vinculada a su registro de Auxiliar. |

**El historial de tickets, tanto abiertos como finalizados, se ve en las cuatro vistas generales.** El filtro por especialidad afecta a la selección de trabajador y servicios al registrar un ticket, no a su historial. Las vistas personales muestran los tickets en los que el empleado trabajó o quedó asignado. Las URL personalizan la interfaz y el acceso depende de la red local.

El sistema está pensado para la red local del salón. Las tablets y el PC deben estar en la misma red. El servicio escucha en `0.0.0.0` por defecto; la regla de firewall suministrada limita el acceso al puerto 8080 a la subred privada local. **No hay autenticación ni HTTPS:** no publicar el puerto en Internet.

## Instalación y ejecución

1. Conservar toda la carpeta junta. Abrir las vistas por HTTP para compartir los datos. Para revisar Juan Pablo 2.0 en modo local, ejecutar `PROBAR JUAN PABLO SIN SERVIDOR.bat`.
2. En Windows, ejecutar una vez `CONFIGURAR FIREWALL (UNA VEZ).bat` con autorización de administrador y comprobar que el Wi-Fi esté marcado como red **Privada**.
3. Ejecutar `INICIAR SERVIDOR.bat`. El BAT busca `node.exe` en `PATH`, ubicaciones comunes de Windows y `runtime/node.exe`.
4. Dejar abierta la ventana de comandos del servidor. Para detenerlo, usar `Ctrl+C` en esa ventana.

También se puede iniciar desde PowerShell en esta carpeta:

```powershell
.\runtime\node.exe server.mjs
```

`package.json` requiere Node.js **18 o superior** y ofrece `npm start` y `npm test`. No hay dependencias de npm declaradas.

Variables opcionales: `HOST` (por defecto `0.0.0.0`), `PORT` (por defecto `8080`) y `SALON_DATA_DIR` (por defecto `data` dentro del proyecto). El BAT y la regla de firewall están preparados para el puerto 8080; si se cambia, hay que adaptar esas piezas.

### Direcciones

En el PC: `http://localhost:8080/main`.

En las tablets, reemplazar `<IP_DEL_PC>` por la IPv4 que imprime el servidor:

```text
http://<IP_DEL_PC>:8080/main
http://<IP_DEL_PC>:8080/auxiliar
http://<IP_DEL_PC>:8080/manicuristas
http://<IP_DEL_PC>:8080/estilistas
http://<IP_DEL_PC>:8080/juan-pablo-2.0
http://<IP_DEL_PC>:8080/william
```

Una **reserva DHCP** para el PC en el router evita que estos favoritos cambien cuando el router se reinicia. `GET /health` permite comprobar que el servidor responde.

## Verificación y mantenimiento

Ejecuta `npm test` o `node --test test/server.test.mjs` desde esta carpeta. Para resolver problemas en el PC o las tablets consulta la [guía de instalación](LEEME%20-%20INSTALACION.md). La persistencia y la recuperación de datos se describen en [ARCHITECTURE.md](ARCHITECTURE.md).

## Documentación del proyecto

| Documento | Contenido |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Pautas de trabajo para asistentes. |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Componentes, datos, sincronización y respaldos. |
| [PRD.md](PRD.md) | Requisitos y reglas de operación. |
| [ROADMAP.md](ROADMAP.md) | Posibles próximos pasos y decisiones pendientes. |
| [TASKS.md](TASKS.md) | Trabajo completado y pendiente. |
| [PLANS.md](PLANS.md) | Planes de implementación y ensayo de recuperación. |
| [MEMORY.md](MEMORY.md) | Contexto y aprendizajes duraderos. |
| [DECISIONS.md](DECISIONS.md) | Decisiones técnicas y sus motivos. |
| [CHANGELOG.md](CHANGELOG.md) | Cambios organizados por commit. |
| [SKILL.md](SKILL.md) | Procedimiento para modificar y verificar tickets. |
