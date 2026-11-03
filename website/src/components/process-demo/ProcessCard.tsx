import {
  BookOpen,
  Code2,
  FileText,
  Folder,
  Play,
  RotateCw,
  Server,
  Square,
  Workflow,
} from 'lucide-react';
import type { Dispatch } from 'react';
import { formatUptime, type Action, type DemoProcess } from '../../lib/demo-machine';
const icons = { api: Server, web: Code2, worker: Workflow, docs: BookOpen };
export function ProcessCard({
  process: p,
  now,
  selected,
  dispatch,
  onLogs,
}: {
  process: DemoProcess;
  now: number;
  selected: boolean;
  dispatch: Dispatch<Action>;
  onLogs: () => void;
}) {
  const Icon = icons[p.id];
  const running = p.status === 'running';
  const pending = p.status === 'stopping' || p.status === 'restarting';
  const countdown =
    p.status === 'restarting' && p.dueAt !== null
      ? `${Math.max(0, Math.ceil((p.dueAt - now) / 1000))}s`
      : '';
  return (
    <article
      className={`process-card status-${p.status} ${selected ? 'process-selected' : ''}`}
      aria-label={p.name}
      data-testid={`process-${p.id}`}
    >
      <div className="process-card-top">
        <span className={`process-icon icon-${p.id}`}>
          <Icon size={18} strokeWidth={1.6} />
        </span>
        <div className="process-identity">
          <h3>{p.name}</h3>
          <span className={`status-chip chip-${p.status}`}>
            <span className="status-dot" />
            {p.status}
            {countdown && ` · ${countdown}`}
          </span>
        </div>
        <span className="process-index">0{['api', 'web', 'worker', 'docs'].indexOf(p.id) + 1}</span>
      </div>
      <div className="process-command">
        <span>❯</span>
        <code>{p.command}</code>
      </div>
      <div className="process-directory">
        <Folder size={12} />
        <span>{p.directory}</span>
      </div>
      <div className="process-details">
        <span className="uptime">
          Uptime <span>{formatUptime(p.uptimeMs)}</span>
        </span>
        <label className="auto-restart-control">
          <span>Auto-restart</span>
          <input
            type="checkbox"
            role="switch"
            aria-label={`Auto-restart ${p.name}`}
            checked={p.autoRestart}
            onChange={() => dispatch({ type: 'toggle-auto', id: p.id })}
          />
          <span className="switch-track" aria-hidden="true" />
        </label>
      </div>
      <div className="process-actions">
        <button
          className="process-start"
          aria-label={`Start ${p.name}`}
          disabled={running || pending}
          onClick={() => dispatch({ type: 'start', id: p.id })}
        >
          <Play size={12} />
          Start
        </button>
        <button
          aria-label={`Stop ${p.name}`}
          disabled={p.status === 'stopped'}
          onClick={() => dispatch({ type: 'stop', id: p.id })}
        >
          <Square size={11} />
          Stop
        </button>
        <button
          aria-label={`Restart ${p.name}`}
          disabled={!running}
          onClick={() => dispatch({ type: 'restart', id: p.id })}
        >
          <RotateCw size={12} />
          Restart
        </button>
        <button className="view-logs" aria-label={`View logs for ${p.name}`} onClick={onLogs}>
          <FileText size={12} />
          <span>Logs</span>
        </button>
      </div>
    </article>
  );
}
