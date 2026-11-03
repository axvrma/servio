import { ArrowDownToLine, TerminalSquare, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Action, DemoState, ProcessId } from '../../lib/demo-machine';
import type { Dispatch } from 'react';
import { CopyButton } from '../ui/CopyButton';
const tabs: [ProcessId | 'all', string][] = [
  ['all', 'All output'],
  ['api', 'API'],
  ['web', 'Web'],
  ['worker', 'Worker'],
  ['docs', 'Docs'],
];
export function Terminal({ state, dispatch }: { state: DemoState; dispatch: Dispatch<Action> }) {
  const [autoScroll, setAutoScroll] = useState(true);
  const output = useRef<HTMLDivElement>(null);
  const logs = state.logs.filter((l) => state.selected === 'all' || l.process === state.selected);
  const lastId = logs.at(-1)?.id;
  useEffect(() => {
    if (autoScroll && output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [lastId, autoScroll, state.selected]);
  const time = (at: number) => new Date(at).toLocaleTimeString('en-GB', { hour12: false });
  return (
    <section className="terminal" aria-label="Simulated process terminal">
      <div className="terminal-toolbar">
        <div className="terminal-label">
          <TerminalSquare size={14} />
          <span>Output</span>
          <span className="terminal-line-count">{logs.length} lines</span>
        </div>
        <div className="terminal-tools">
          <label className="auto-scroll">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
            />
            <ArrowDownToLine size={12} />
            <span>Auto-scroll</span>
          </label>
          <CopyButton
            compact
            label="Copy terminal output"
            text={logs.map((l) => `${time(l.at)} [${l.process}] ${l.message}`).join('\n')}
          />
          <button
            className="icon-button"
            aria-label="Clear demo logs"
            title="Clear selected output"
            onClick={() => dispatch({ type: 'clear' })}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="terminal-tabs" role="group" aria-label="Filter terminal output">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={state.selected === id}
            className={state.selected === id ? 'active' : ''}
            onClick={() => dispatch({ type: 'select', id })}
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={output} className="terminal-output" tabIndex={0} aria-label="Terminal log output">
        {logs.length ? (
          logs.map((l) => (
            <div key={l.id} className={`log-line log-${l.level}`}>
              <time dateTime={new Date(l.at).toISOString()}>{time(l.at)}</time>
              <span className="log-source">[{l.process}]</span>
              <span>{l.message}</span>
            </div>
          ))
        ) : (
          <p className="terminal-empty">Output cleared. Start a process to see its next event.</p>
        )}
        <div className="terminal-cursor" aria-hidden="true">
          ❯ <span />
        </div>
      </div>
    </section>
  );
}
