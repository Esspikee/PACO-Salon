(() => {
  const labels = {
    connected: 'Conectado',
    reconnecting: 'Reconectando',
    offline: 'Sin conexión'
  };

  window.mountSalonMenuTools = (drawer, settings) => {
    const status = document.createElement('p');
    status.className = 'salon-connection';
    status.setAttribute('role', 'status');
    drawer.querySelector('.pt-drawer-head').after(status);

    const controls = document.createElement('div');
    controls.className = 'salon-backup-controls';
    controls.innerHTML = '<button type="button">Crear respaldo</button><output aria-live="polite"></output><small></small>';
    settings.append(controls);
    const button = controls.querySelector('button');
    const feedback = controls.querySelector('output');
    const lastBackup = controls.querySelector('small');
    const formatter = new Intl.DateTimeFormat('es-CO', {dateStyle: 'short', timeStyle: 'short'});
    const showBackupDate = value => {
      const timestamp = Date.parse(value);
      if (Number.isFinite(timestamp)) lastBackup.textContent = 'Último respaldo · ' + formatter.format(timestamp);
    };

    const style = document.createElement('style');
    style.textContent = `
      .salon-connection{display:flex;align-items:center;gap:6px;margin:8px 0 0;color:var(--muted);font-size:12px}
      .salon-connection::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
      .salon-connection[data-state="connected"]::before{background:var(--accent)}
      .salon-backup-controls{display:grid;gap:5px;font-size:12px;color:var(--muted)}
      .salon-backup-controls button{width:100%;min-height:44px}
      .salon-backup-controls output:empty,.salon-backup-controls small:empty{display:none}
    `;
    document.head.append(style);

    let connection;
    let failures = 0;
    let checking = false;
    let saving = false;
    const showConnection = state => {
      if (state !== connection) {
        connection = state;
        status.dataset.state = state;
        status.textContent = labels[state];
      }
      button.disabled = saving || connection !== 'connected';
    };

    async function checkConnection() {
      if (navigator.onLine === false) {
        showConnection('offline');
        return;
      }
      if (checking) return;
      checking = true;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      try {
        const response = await fetch('/health', {cache: 'no-store', signal: controller.signal});
        if (!response.ok) throw new Error('Servidor no disponible');
        const health = await response.json();
        if (health.ok !== true) throw new Error('Respuesta de salud inválida');
        failures = 0;
        showConnection(navigator.onLine === false ? 'offline' : 'connected');
        showBackupDate(health.lastBackupAt);
      } catch {
        failures++;
        showConnection(navigator.onLine === false || failures >= 2 ? 'offline' : 'reconnecting');
      } finally {
        clearTimeout(timeout);
        checking = false;
      }
    }

    button.addEventListener('click', async () => {
      saving = true;
      showConnection(connection);
      feedback.textContent = 'Creando respaldo…';
      try {
        const response = await fetch('/backup', {
          method: 'POST',
          headers: {'content-type': 'application/json'},
          body: '{}'
        });
        if (!response.ok) throw new Error('No se pudo guardar el respaldo');
        const result = await response.json();
        if (result.ok !== true) throw new Error('Respuesta de respaldo inválida');
        showBackupDate(result.lastBackupAt);
        feedback.textContent = 'Respaldo guardado en el PC.';
      } catch {
        feedback.textContent = 'No se pudo confirmar el respaldo. Reintenta cuando haya conexión.';
        void checkConnection();
      } finally {
        saving = false;
        showConnection(connection);
      }
    });

    showConnection('reconnecting');
    void checkConnection();
    setInterval(checkConnection, 5000);
    window.addEventListener('offline', () => showConnection('offline'));
    window.addEventListener('online', () => {
      failures = 0;
      showConnection('reconnecting');
      void checkConnection();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void checkConnection();
    });
  };
})();
