/** A browser-only simulation. No commands, files, IPC, or system APIs are used. */
export type Status = 'running' | 'stopped' | 'stopping' | 'restarting' | 'error';
export type ProcessId = 'api' | 'web' | 'worker' | 'docs';
export type Level = 'info' | 'success' | 'error' | 'warn';
export interface DemoProcess {
  id: ProcessId;
  name: string;
  command: string;
  directory: string;
  status: Status;
  autoRestart: boolean;
  uptimeMs: number;
  dueAt: number | null;
  origin: 'auto' | 'manual' | null;
  attempts: number;
  attemptWindow: number;
}
export interface LogEntry {
  id: number;
  process: ProcessId;
  at: number;
  level: Level;
  message: string;
}
export interface Notice {
  message: string;
  level: Level;
  at: number;
}
export interface DemoState {
  now: number;
  processes: DemoProcess[];
  logs: LogEntry[];
  nextLogId: number;
  delaySeconds: number;
  selected: ProcessId | 'all';
  notice: Notice | null;
  scenario: 'idle' | 'failure' | 'scheduled' | 'recovered' | 'manual';
}
export type Action =
  | { type: 'tick'; now: number }
  | { type: 'start' | 'stop' | 'restart' | 'toggle-auto'; id: ProcessId }
  | {
      type: 'start-all' | 'stop-all' | 'restart-all' | 'clear' | 'reset' | 'crash';
    }
  | { type: 'select'; id: ProcessId | 'all' }
  | { type: 'delay'; value: number }
  | { type: 'scenario'; autoRestart: boolean };
const MAX_LOGS = 180;
export function initialState(now = Date.now()): DemoState {
  const configs: [ProcessId, string, string, string, boolean, number][] = [
    ['api', 'API Server', 'npm run dev', '~/projects/atlas/api', true, 264000],
    ['web', 'Web Client', 'npm run start', '~/projects/atlas/web', true, 258000],
    ['worker', 'Background Worker', 'node worker.js', '~/projects/atlas/worker', true, 249000],
    ['docs', 'Documentation', 'npm run docs', '~/projects/atlas/docs', false, 0],
  ];
  return {
    now,
    processes: configs.map(([id, name, command, directory, running, uptimeMs]) => ({
      id,
      name,
      command,
      directory,
      status: running ? 'running' : 'stopped',
      autoRestart: id === 'api' || id === 'worker',
      uptimeMs,
      dueAt: null,
      origin: null,
      attempts: 0,
      attemptWindow: now,
    })),
    logs: [
      {
        id: 0,
        process: 'api',
        at: now - 4000,
        level: 'info',
        message: 'Starting development server',
      },
      {
        id: 1,
        process: 'api',
        at: now - 3000,
        level: 'success',
        message: 'Listening on localhost:3000',
      },
      {
        id: 2,
        process: 'web',
        at: now - 2000,
        level: 'success',
        message: 'Client ready at localhost:5173',
      },
      {
        id: 3,
        process: 'worker',
        at: now - 1000,
        level: 'info',
        message: 'Worker ready. Waiting for jobs.',
      },
      {
        id: 4,
        process: 'api',
        at: now,
        level: 'success',
        message: 'GET /health 200 · 4ms',
      },
    ],
    nextLogId: 5,
    delaySeconds: 3,
    selected: 'all',
    notice: null,
    scenario: 'idle',
  };
}
function log(
  state: DemoState,
  process: ProcessId,
  message: string,
  level: Level = 'info',
  at = state.now,
) {
  state.logs.push({ id: state.nextLogId++, process, at, level, message });
  state.logs = state.logs.slice(-MAX_LOGS);
}
function notice(state: DemoState, message: string, level: Level, at = state.now) {
  state.notice = { message, level, at };
}
function operate(
  state: DemoState,
  id: ProcessId,
  operation: 'start' | 'stop' | 'restart' | 'toggle-auto',
) {
  const p = state.processes.find((p) => p.id === id)!;
  if (operation === 'start' && (p.status === 'stopped' || p.status === 'error')) {
    Object.assign(p, {
      status: 'running',
      uptimeMs: 0,
      dueAt: null,
      origin: null,
      attempts: 0,
      attemptWindow: state.now,
    });
    log(state, id, `Starting process: ${p.command}`);
    log(
      state,
      id,
      id === 'api' ? 'Listening on localhost:3000' : `${p.name} is running`,
      'success',
    );
    if (id === 'api' && state.scenario === 'manual') state.scenario = 'recovered';
  }
  if (operation === 'stop' && p.status !== 'stopped') {
    Object.assign(p, { status: 'stopped', dueAt: null, origin: null });
    log(state, id, 'Process stopped. Pending restarts cancelled.');
    if (id === 'api' && state.scenario !== 'idle') state.scenario = 'manual';
  }
  if (operation === 'restart' && p.status === 'running') {
    Object.assign(p, {
      status: 'stopping',
      dueAt: state.now + 500,
      origin: 'manual',
      attempts: 0,
    });
    log(state, id, 'Stopping process before restart…', 'warn');
  }
  if (operation === 'toggle-auto') {
    p.autoRestart = !p.autoRestart;
    log(state, id, `Automatic restart ${p.autoRestart ? 'enabled' : 'disabled'}`);
    if (!p.autoRestart && p.origin === 'auto' && p.dueAt !== null) {
      Object.assign(p, { status: 'error', dueAt: null, origin: null });
      log(state, id, 'Automatic recovery cancelled. Start the process manually.', 'warn');
      if (id === 'api') state.scenario = 'manual';
    }
  }
}
function crash(state: DemoState) {
  const p = state.processes[0];
  if (p.status !== 'running') return;
  if (state.now - p.attemptWindow >= 60000) {
    p.attempts = 0;
    p.attemptWindow = state.now;
  }
  const willRestart = p.autoRestart && p.attempts < 5;
  Object.assign(p, {
    status: 'error',
    dueAt: willRestart ? state.now + 750 : null,
    origin: willRestart ? 'auto' : null,
  });
  log(state, 'api', 'ERROR: Process exited (code 1) · simulated failure', 'error');
  notice(
    state,
    `API Server exited unexpectedly. ${willRestart ? 'Recovery is on its way.' : 'Start it manually to recover.'}`,
    'error',
  );
  state.selected = 'api';
  state.scenario = willRestart ? 'failure' : 'manual';
  if (!willRestart)
    log(
      state,
      'api',
      p.autoRestart
        ? 'Retry limit reached (5). Start manually to reset.'
        : 'Auto-restart is disabled. Waiting for manual start.',
      'warn',
    );
}
export function demoReducer(previous: DemoState, action: Action): DemoState {
  if (action.type === 'reset') return initialState(previous.now);
  const state: DemoState = {
    ...previous,
    processes: previous.processes.map((p) => ({ ...p })),
    logs: [...previous.logs],
  };
  switch (action.type) {
    case 'tick': {
      if (action.now <= state.now) return previous;
      const elapsed = action.now - state.now;
      state.now = action.now;
      for (const p of state.processes) {
        if (p.status === 'running') p.uptimeMs += elapsed;
        // Scheduled phases are data, handled by one shared clock. No per-process timers.
        while (p.dueAt !== null && p.dueAt <= state.now) {
          const at = p.dueAt;
          if (p.status === 'error' || p.status === 'stopping') {
            if (p.origin === 'auto') p.attempts++;
            p.status = 'restarting';
            p.dueAt = at + state.delaySeconds * 1000;
            log(
              state,
              p.id,
              `Restart scheduled in ${state.delaySeconds}s${p.origin === 'auto' ? ` · attempt ${p.attempts}/5` : ''}`,
              'warn',
              at,
            );
            if (p.id === 'api' && p.origin === 'auto') state.scenario = 'scheduled';
          } else if (p.status === 'restarting') {
            const recovered = p.origin === 'auto';
            Object.assign(p, {
              status: 'running',
              dueAt: null,
              origin: null,
              uptimeMs: state.now - at,
            });
            log(state, p.id, 'Starting process', 'info', at);
            log(
              state,
              p.id,
              p.id === 'api'
                ? 'Listening on localhost:3000 · process recovered'
                : `${p.name} restarted successfully`,
              'success',
              at,
            );
            if (recovered) {
              notice(state, `${p.name} recovered. Back to your flow.`, 'success', at);
              if (p.id === 'api') state.scenario = 'recovered';
            }
          } else p.dueAt = null;
        }
      }
      break;
    }
    case 'start':
    case 'stop':
    case 'restart':
    case 'toggle-auto':
      operate(state, action.id, action.type);
      break;
    case 'start-all':
    case 'stop-all':
    case 'restart-all': {
      const operation =
        action.type === 'start-all' ? 'start' : action.type === 'stop-all' ? 'stop' : 'restart';
      state.processes.forEach((p) => operate(state, p.id, operation));
      break;
    }
    case 'crash':
      crash(state);
      break;
    case 'scenario': {
      const api = state.processes[0];
      Object.assign(api, {
        status: 'running',
        dueAt: null,
        origin: null,
        autoRestart: action.autoRestart,
        attempts: 0,
        attemptWindow: state.now,
      });
      log(
        state,
        'api',
        `Replaying recovery scenario · auto-restart ${action.autoRestart ? 'on' : 'off'}`,
      );
      crash(state);
      break;
    }
    case 'select':
      state.selected = action.id;
      break;
    case 'clear':
      state.logs =
        state.selected === 'all' ? [] : state.logs.filter((l) => l.process !== state.selected);
      break;
    case 'delay':
      if (Number.isInteger(action.value) && action.value >= 0 && action.value <= 3600)
        state.delaySeconds = action.value;
      break;
  }
  return state;
}
export function formatUptime(ms: number) {
  const seconds = Math.floor(ms / 1000);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h ? `${String(h).padStart(2, '0')}:` : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
