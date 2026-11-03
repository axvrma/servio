import {
  Activity,
  ArrowDownRight,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Code2,
  GitBranch,
  LayoutGrid,
  Play,
  RotateCcw,
  RotateCw,
  Settings2,
  Square,
  TerminalSquare,
  X,
  Zap,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import type { Dispatch } from 'react';
import type { Action, DemoState } from '../../lib/demo-machine';
import { Brand } from '../ui/Brand';
import { ProcessCard } from './ProcessCard';
import { Terminal } from '../terminal/Terminal';
export function Dashboard({ state, dispatch }: { state: DemoState; dispatch: Dispatch<Action> }) {
  const reduce = useReducedMotion();
  const [panel, setPanel] = useState<'settings' | 'about' | null>(null);
  const logsRef = useRef<HTMLDivElement>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const running = state.processes.filter((p) => p.status === 'running').length;
  const stopped = state.processes.filter((p) => p.status === 'stopped').length;
  const errors = state.processes.filter((p) => p.status === 'error').length;
  const pending = state.processes.length - running - stopped - errors;
  return (
    <m.section
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.25 }}
      id="demo"
      className="demo-section container"
      aria-labelledby="demo-heading"
    >
      <div className="demo-caption">
        <h2 id="demo-heading">
          <span className="status-dot" />
          Interactive Demo <span>· Simulated Processes</span>
        </h2>
        <span className="demo-caption-right">
          Go ahead. You’re in control. <ArrowDownRight size={14} />
        </span>
      </div>
      <div className="desktop-window">
        <div className="window-titlebar">
          <span className="traffic-lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            <Activity size={12} /> servio — local workspace
          </span>
          <span className="window-platform">DESKTOP PREVIEW</span>
        </div>
        <div className="app-layout">
          <aside className="app-sidebar" aria-label="Demo workspace">
            <Brand small />
            <div className="workspace-label">WORKSPACE</div>
            <a className="sidebar-item sidebar-active" href="#demo">
              <LayoutGrid size={15} />
              <span>Processes</span>
              <b>4</b>
            </a>
            <button
              className="sidebar-item"
              onClick={() => {
                dispatch({ type: 'select', id: 'all' });
                logsRef.current?.scrollIntoView({
                  behavior: 'instant',
                  block: 'nearest',
                });
                logsRef.current
                  ?.querySelector<HTMLElement>('.terminal-output')
                  ?.focus({ preventScroll: true });
              }}
            >
              <TerminalSquare size={15} />
              <span>Output</span>
            </button>
            <button
              ref={settingsButton}
              className={`sidebar-item ${panel === 'settings' ? 'sidebar-active' : ''}`}
              aria-expanded={panel === 'settings'}
              onClick={() => setPanel(panel === 'settings' ? null : 'settings')}
            >
              <Settings2 size={15} />
              <span>Settings</span>
            </button>
            <div className="sidebar-bottom">
              <div className="local-indicator">
                <span className="status-dot" />
                LOCAL WORKSPACE
              </div>
              <button
                className="sidebar-item"
                aria-expanded={panel === 'about'}
                onClick={() => setPanel(panel === 'about' ? null : 'about')}
              >
                <CircleHelp size={15} />
                <span>About this demo</span>
              </button>
            </div>
          </aside>
          <div className="app-main">
            <div className="app-heading">
              <div>
                <div className="app-breadcrumb">
                  Workspace <span>/</span> Processes
                </div>
                <h3>
                  Your processes<span>.</span>
                </h3>
                <p>A clear view of everything you have running.</p>
              </div>
              <span className="workspace-badge">
                <Code2 size={13} />
                Development <ChevronDown size={12} aria-hidden="true" />
              </span>
            </div>
            {panel && (
              <div
                className="demo-info-panel"
                aria-label={panel === 'settings' ? 'Demo settings' : 'About this demo'}
              >
                <div>
                  <strong>
                    {panel === 'settings' ? 'Recovery settings' : 'A safe space to experiment'}
                  </strong>
                  <p>
                    {panel === 'settings'
                      ? 'The demo starts with a quick 3-second delay. The desktop app supports 0–3600 seconds and defaults to 5 seconds. Changes apply to the next scheduled restart.'
                      : 'Every process and log is simulated in memory. This preview never executes commands, accesses files, or connects to your machine.'}
                  </p>
                  {panel === 'settings' && (
                    <label className="delay-setting">
                      Restart delay{' '}
                      <input
                        aria-label="Restart delay in seconds"
                        type="number"
                        min="0"
                        max="3600"
                        step="1"
                        value={state.delaySeconds}
                        onChange={(e) =>
                          dispatch({
                            type: 'delay',
                            value: Number(e.target.value),
                          })
                        }
                      />{' '}
                      seconds (illustrative)
                    </label>
                  )}
                </div>
                <button
                  className="icon-button"
                  aria-label="Close demo panel"
                  onClick={() => {
                    setPanel(null);
                    settingsButton.current?.focus();
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="app-controls">
              <div className="process-counts" aria-label="Process counts">
                <span>
                  <i className="status-dot" />
                  <b>{running}</b> running
                </span>
                <span>
                  <i className="status-dot dot-neutral" />
                  <b>{stopped}</b> stopped
                </span>
                {errors > 0 && (
                  <span className="count-error">
                    <i className="status-dot dot-error" />
                    <b>{errors}</b> error
                  </span>
                )}
                {pending > 0 && (
                  <span className="count-warning">
                    <b>{pending}</b> pending
                  </span>
                )}
              </div>
              <div className="bulk-actions">
                <button
                  aria-label="Start All"
                  disabled={state.processes.every(
                    (p) => p.status !== 'stopped' && p.status !== 'error',
                  )}
                  onClick={() => dispatch({ type: 'start-all' })}
                >
                  <Play size={12} />
                  Start all
                </button>
                <button
                  aria-label="Restart All"
                  disabled={!running}
                  onClick={() => dispatch({ type: 'restart-all' })}
                >
                  <RotateCw size={12} />
                  <span>Restart all</span>
                </button>
                <button
                  aria-label="Stop All"
                  disabled={stopped === 4}
                  onClick={() => dispatch({ type: 'stop-all' })}
                >
                  <Square size={11} />
                  <span>Stop all</span>
                </button>
              </div>
            </div>
            <div className="process-grid">
              {state.processes.map((p) => (
                <ProcessCard
                  key={p.id}
                  process={p}
                  now={state.now}
                  selected={state.selected === p.id}
                  dispatch={dispatch}
                  onLogs={() => {
                    dispatch({ type: 'select', id: p.id });
                    logsRef.current
                      ?.querySelector<HTMLElement>('.terminal-output')
                      ?.focus({ preventScroll: true });
                  }}
                />
              ))}
            </div>
            <div ref={logsRef}>
              <Terminal state={state} dispatch={dispatch} />
            </div>
            <div className="app-statusbar">
              <span>
                <span className="status-dot" /> Simulation only{' '}
                <span className="statusbar-divider">/</span> No connection to your machine
              </span>
              <span>
                <GitBranch size={11} /> local
              </span>
            </div>
          </div>
        </div>
        {state.notice && state.now - state.notice.at < 6000 && (
          <div className={`demo-notice notice-${state.notice.level}`} role="status">
            {state.notice.level === 'success' ? <Check size={17} /> : <Bell size={17} />}
            <div>
              <strong>Demo notification</strong>
              <p>{state.notice.message}</p>
            </div>
          </div>
        )}
      </div>
      <div className="demo-playground">
        <div>
          <span className="playground-icon">
            <Zap size={17} />
          </span>
          <p>
            <strong>A process crashed. Now what?</strong>
            <span>Break something. Watch Servio bring it back.</span>
          </p>
        </div>
        <div className="playground-actions">
          <label className="quick-delay">
            Restart in{' '}
            <select
              aria-label="Quick demo restart delay"
              value={[0, 1, 3, 5, 10].includes(state.delaySeconds) ? state.delaySeconds : 'custom'}
              onChange={(e) => dispatch({ type: 'delay', value: Number(e.target.value) })}
            >
              {[0, 1, 3, 5, 10].map((s) => (
                <option key={s} value={s}>
                  {s}s
                </option>
              ))}
              {![0, 1, 3, 5, 10].includes(state.delaySeconds) && (
                <option value="custom">{state.delaySeconds}s</option>
              )}
            </select>
          </label>
          <button
            className="button crash-button"
            disabled={state.processes[0].status !== 'running'}
            onClick={() => dispatch({ type: 'crash' })}
          >
            <Zap size={14} />
            Simulate a Crash
          </button>
          <button
            className="reset-demo icon-button"
            aria-label="Reset demo"
            title="Reset demo"
            onClick={() => dispatch({ type: 'reset' })}
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
      <p className="demo-footnote">
        An interactive interpretation of Servio. All processes, uptime, and output are illustrative.
      </p>
      <span className="sr-only" role="status" aria-live="polite">
        API Server is {state.processes[0].status}. {running} processes running.
      </span>
    </m.section>
  );
}
