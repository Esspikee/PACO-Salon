# Guía de trabajo para agentes

- Lee [README.md](README.md) para ubicar el proyecto y [PRD.md](PRD.md) para conocer el comportamiento esperado. Para cambios de datos o sincronización, revisa [ARCHITECTURE.md](ARCHITECTURE.md) y [DECISIONS.md](DECISIONS.md).
- Trabaja en este repositorio y comprueba el estado de Git antes de editar. Conserva los cambios locales y limita la intervención a la solicitud. El historial de Git es la referencia para cambios publicados.
- Para cambios en tickets sigue [SKILL.md](SKILL.md). Busca funciones y selectores con límites de salida: los HTML contienen un bloque compilado grande y lógica de tickets duplicada. Comprueba cada vista afectada, incluidos los teléfonos cuando compartan el flujo.
- Conserva las rutas, los IDs de las vistas personales, el marcador de inyección y la compatibilidad con tickets y ajustes anteriores. Valida con datos temporales. Mantén fuera de Git los datos del salón, respaldos y registros locales.
- Ejecuta la suite descrita en el README. En cambios de interfaz verifica también las acciones del usuario con tamaños representativos de teléfono y tablet. Indica qué se probó y qué queda por validar.
- Usa español para la interfaz. Registra cambios relevantes en [CHANGELOG.md](CHANGELOG.md), decisiones aceptadas en [DECISIONS.md](DECISIONS.md) y trabajo abierto en [TASKS.md](TASKS.md). Identifica las propuestas como tales.
