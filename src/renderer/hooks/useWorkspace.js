import { useCallback, useEffect, useRef, useState } from 'react';
const api = window.electronAPI;
export function useWorkspace() {
  const [processes, setProcesses] = useState([]);
  const [states, setStates] = useState({});
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [pending, setPending] = useState({});
  const [focusedAlias, setFocusedAlias] = useState(null);
  const [settingsRequested, setSettingsRequested] = useState(0);
  const [version, setVersion] = useState('');
  const locks = useRef(new Set());
  const mounted = useRef(true);
  const notify = useCallback((message, severity = 'info') => setNotice({ message, severity }), []);
  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [configs, metadata] = await Promise.all([api.getConfigs(), api.getProcessStates()]);
      if (mounted.current) {
        setProcesses(configs);
        setStates(metadata);
      }
    } catch {
      if (mounted.current)
        setLoadError('Your workspace couldn’t be loaded. Try again to reconnect.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    const patch = (alias, value) =>
      setStates((prev) => ({ ...prev, [alias]: { ...prev[alias], ...value } }));
    const subscriptions = [
      api.onLoadConfig(setProcesses),
      api.onLoadProcessStates(setStates),
      api.onFocusProcess(setFocusedAlias),
      api.onOpenSettings(() => setSettingsRequested((value) => value + 1)),
      api.onProcessStarted((alias, metadata) =>
        patch(alias, {
          ...metadata,
          status: 'running',
          running: true,
          stopping: false,
          restartAt: null,
        }),
      ),
      api.onProcessStopping((alias, metadata) =>
        patch(alias, { ...metadata, status: 'stopping', stopping: true, restartAt: null }),
      ),
      api.onProcessRestarting((alias, details) =>
        patch(alias, {
          status: 'restarting',
          running: false,
          stopping: false,
          restartAt: Date.now() + (details?.delay ?? 0),
        }),
      ),
      api.onProcessStopped((alias, metadata) => {
        patch(alias, {
          running: false,
          stopping: false,
          status: metadata?.willRestart ? 'restarting' : metadata?.wasError ? 'error' : 'stopped',
          restartAt: null,
        });
        if (metadata?.wasError && !metadata?.wasManualStop)
          notify(
            `${alias} exited unexpectedly.${metadata.willRestart ? ' Recovery is scheduled.' : ' Open its output to inspect the failure.'}`,
            'error',
          );
      }),
    ];
    load();
    api
      .getAppInfo()
      .then((info) => {
        if (mounted.current) setVersion(info.version);
      })
      .catch(() => {});
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      mounted.current = false;
      clearInterval(clock);
      subscriptions.forEach((unsubscribe) => unsubscribe());
    };
  }, [load, notify]);
  const perform = useCallback(
    async (key, operation, successMessage) => {
      if (locks.current.has(key)) return null;
      locks.current.add(key);
      setPending((prev) => ({ ...prev, [key]: true }));
      try {
        const result = await operation();
        if (!mounted.current) return result;
        if (!result?.success) {
          notify(result?.message || 'This action could not be completed.', 'error');
          return result || { success: false };
        }
        if (result.configs) setProcesses(result.configs);
        if (successMessage) notify(successMessage, 'success');
        return result;
      } catch {
        if (mounted.current) notify('The action couldn’t be completed. Please try again.', 'error');
        return { success: false };
      } finally {
        locks.current.delete(key);
        if (mounted.current)
          setPending((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
      }
    },
    [notify],
  );
  const control = useCallback(
    (process, operation) =>
      perform(process.alias, () => {
        if (operation === 'start')
          return api.startProcess(process.alias, process.folder, process.command);
        if (operation === 'restart') return api.restartProcess(process.alias);
        return api.stopProcess(process.alias);
      }),
    [perform],
  );
  const bulk = async (operation) => {
    const targets = processes.filter((p) => {
      const state = states[p.alias]?.status || 'stopped';
      if (pending[p.alias]) return false;
      return operation === 'start'
        ? ['stopped', 'error'].includes(state)
        : operation === 'restart'
          ? state === 'running'
          : ['running', 'stopping', 'restarting'].includes(state);
    });
    const results = await Promise.all(targets.map((p) => control(p, operation)));
    const failed = results.filter((r) => r && !r.success).length;
    if (!failed && results.length)
      notify(
        `${operation === 'start' ? 'Start' : operation === 'stop' ? 'Stop' : 'Restart'} requested for ${results.length} ${results.length === 1 ? 'process' : 'processes'}.`,
      );
  };
  return {
    processes,
    states,
    now,
    loading,
    loadError,
    pending,
    focusedAlias,
    setFocusedAlias,
    settingsRequested,
    version,
    notice,
    setNotice,
    notify,
    perform,
    control,
    bulk,
    reload: load,
    setProcesses,
  };
}
export function statusOf(state) {
  return state?.stopping ? 'stopping' : state?.status || (state?.running ? 'running' : 'stopped');
}
export function uptimeOf(state, now) {
  if (statusOf(state) !== 'running' || !state?.startTime) return '—';
  const seconds = Math.max(0, Math.floor((now - state.startTime) / 1000));
  const hours = Math.floor(seconds / 3600),
    minutes = Math.floor((seconds % 3600) / 60);
  return `${hours ? `${String(hours).padStart(2, '0')}:` : ''}${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
