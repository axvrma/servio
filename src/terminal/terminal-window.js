(function () {
  const api = window.electronAPI;
  const alias = new URLSearchParams(window.location.search).get('alias') || '';
  const output = [];
  const terminal = document.getElementById('terminal');
  const autoScroll = document.getElementById('autoScroll');
  const feedback = document.getElementById('feedback');
  const copy = document.getElementById('copy');
  let errorsOnly = false;
  let search = '';
  let frame = null;
  let active = true;
  let generation = 0;
  let initial = true;
  let queued = [];
  const tell = (message, isError = false) => {
    feedback.textContent = message;
    feedback.classList.toggle('error', isError);
  };
  document.getElementById('alias').textContent = alias || 'Process output';
  document.title = `${alias || 'Process'} Output — Servio`;
  const status = (value) => {
    const element = document.getElementById('process-status');
    element.textContent = value;
    element.className = `output-process-status ${value}`;
  };
  const render = () => {
    frame = null;
    if (!active) return;
    const scrollPosition = terminal.scrollTop;
    const lines = output.filter(
      (line) =>
        (!errorsOnly || line.isError) && (!search || line.text.toLowerCase().includes(search)),
    );
    const fragment = document.createDocumentFragment();
    if (!lines.length) {
      const empty = document.createElement('div');
      empty.className = 'terminal-empty';
      empty.textContent = output.length
        ? 'No lines match this filter.'
        : 'No output yet. Start the process to see captured stdout and stderr.';
      fragment.appendChild(empty);
    }
    lines.forEach((line) => {
      const row = document.createElement('div');
      row.className = `output-line${line.isError ? ' error' : ''}`;
      const time = document.createElement('span');
      time.className = 'output-timestamp';
      time.textContent = line.timestamp || '';
      const text = document.createElement('span');
      text.className = 'output-text';
      text.textContent = line.text || ' ';
      row.append(time, text);
      fragment.appendChild(row);
    });
    terminal.replaceChildren(fragment);
    document.getElementById('meta').textContent =
      `${lines.length}${lines.length !== output.length ? ` / ${output.length}` : ''} lines`;
    terminal.scrollTop = autoScroll.checked ? terminal.scrollHeight : scrollPosition;
  };
  const scheduleRender = () => {
    if (frame === null && active) frame = requestAnimationFrame(render);
  };
  const unsubscribe = [
    api.onProcessOutput((name, line) => {
      if (name !== alias) return;
      if (initial) queued.push(line);
      else {
        output.push(line);
        if (output.length > 1000) output.splice(0, output.length - 1000);
        scheduleRender();
      }
    }),
    api.onProcessOutputCleared((name) => {
      if (name !== alias) return;
      generation++;
      initial = false;
      queued = [];
      output.length = 0;
      scheduleRender();
    }),
    api.onProcessStarted((name) => {
      if (name === alias) status('running');
    }),
    api.onProcessStopping((name) => {
      if (name === alias) status('stopping');
    }),
    api.onProcessRestarting((name) => {
      if (name === alias) status('restarting');
    }),
    api.onProcessStopped((name, metadata) => {
      if (name === alias)
        status(metadata?.willRestart ? 'restarting' : metadata?.wasError ? 'error' : 'stopped');
    }),
  ];
  async function load() {
    if (!alias) {
      initial = false;
      status('stopped');
      render();
      return;
    }
    const request = ++generation;
    try {
      const [lines, metadata] = await Promise.all([
        api.getProcessOutput(alias),
        api.getProcessMetadata(alias),
      ]);
      if (!active || request !== generation) return;
      const ids = new Set(lines.map((line) => line.id));
      output.push(...[...lines, ...queued.filter((line) => !ids.has(line.id))].slice(-1000));
      status(
        metadata.stopping
          ? 'stopping'
          : metadata.status || (metadata.running ? 'running' : 'stopped'),
      );
      render();
    } catch {
      if (active) {
        status('unavailable');
        tell('Output couldn’t be loaded. Close and reopen this window to try again.', true);
      }
    } finally {
      initial = false;
      queued = [];
    }
  }
  autoScroll.addEventListener('change', scheduleRender);
  document.getElementById('search').addEventListener('input', (event) => {
    search = event.target.value.toLowerCase();
    scheduleRender();
  });
  for (const [id, enabled] of [
    ['all-output', false],
    ['errors-only', true],
  ])
    document.getElementById(id).addEventListener('click', () => {
      errorsOnly = enabled;
      document.getElementById('all-output').setAttribute('aria-pressed', String(!enabled));
      document.getElementById('errors-only').setAttribute('aria-pressed', String(enabled));
      scheduleRender();
    });
  document.getElementById('clear').addEventListener('click', async () => {
    if (!alias) return;
    try {
      const result = await api.clearProcessOutput(alias);
      if (!result.success) throw new Error();
      tell('Captured output cleared.');
    } catch {
      tell('Could not clear output. Please try again.', true);
    }
  });
  copy.addEventListener('click', async () => {
    try {
      const lines = output.filter(
        (line) =>
          (!errorsOnly || line.isError) && (!search || line.text.toLowerCase().includes(search)),
      );
      await navigator.clipboard.writeText(
        lines.map((line) => `${line.timestamp || ''}  ${line.text}`).join('\n'),
      );
      tell('Visible output copied to clipboard.');
    } catch {
      tell('Could not copy output. Select and copy the lines directly.', true);
    }
  });
  window.addEventListener('beforeunload', () => {
    active = false;
    if (frame !== null) cancelAnimationFrame(frame);
    unsubscribe.forEach((off) => off());
  });
  load();
})();
