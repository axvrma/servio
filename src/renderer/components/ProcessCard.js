import React from 'react';
import {
  AccountTreeOutlined,
  CodeOutlined,
  DescriptionOutlined,
  DnsOutlined,
  DragIndicator,
  EditOutlined,
  FolderOutlined,
  OpenInNew,
  PlayArrowOutlined,
  RestartAlt,
  StopOutlined,
  TerminalOutlined,
  DeleteOutline,
  ExpandLess,
} from '@mui/icons-material';
import { Switch, Tooltip } from '@mui/material';
import { statusOf, uptimeOf } from '../hooks/useWorkspace';
import { TerminalViewer } from './TerminalViewer';
export function ProcessCard({
  process,
  state,
  now,
  index,
  pending,
  expanded,
  onExpand,
  onControl,
  onEdit,
  onDelete,
  onAutoRestart,
  onOpenWindow,
  dragHandleProps,
  notify,
}) {
  const status = statusOf(state);
  const parts = process.folder.split(/[\\/]/).filter(Boolean);
  const directory = parts.length > 4 ? `…/${parts.slice(-3).join('/')}` : process.folder;
  const busy = ['running', 'stopping', 'restarting'].includes(status);
  const Icon = /web|front|client/i.test(process.alias)
    ? CodeOutlined
    : /worker|queue|job/i.test(process.alias)
      ? AccountTreeOutlined
      : /doc/i.test(process.alias)
        ? DescriptionOutlined
        : DnsOutlined;
  const countdown =
    status === 'restarting' && state?.restartAt
      ? Math.max(0, Math.ceil((state.restartAt - now) / 1000))
      : null;
  return (
    <article
      className={`process-card process-${status}`}
      aria-label={process.alias}
      data-process={process.alias}
    >
      <div className="process-card-content">
        <div className="process-header">
          <span className="process-symbol">
            <Icon />
          </span>
          <div className="process-identity">
            <h2>{process.alias}</h2>
            <span className={`process-status ${status}`}>
              <i className={`status-dot ${status}`} />
              {status}
              {countdown !== null && ` · ${countdown}s`}
            </span>
          </div>
          <span className="process-number">{String(index + 1).padStart(2, '0')}</span>
          <button
            {...dragHandleProps}
            className="drag-handle"
            aria-label={`Reorder ${process.alias}`}
            title="Drag to reorder, or focus and use arrow keys"
          >
            <DragIndicator />
          </button>
        </div>
        <div className="process-command">
          <span aria-hidden="true">❯</span>
          <code title={process.command}>{process.command}</code>
        </div>
        <div className="process-directory">
          <FolderOutlined />
          <span title={process.folder}>{directory}</span>
        </div>
        <div className="process-metadata">
          <span className="process-uptime">
            Uptime <code>{uptimeOf(state, now)}</code>
          </span>
          <label className="recovery-toggle">
            <span>Auto-restart</span>
            <Switch
              size="small"
              checked={!!process.autoRestart}
              disabled={pending}
              onChange={(event) => onAutoRestart(event.target.checked)}
              inputProps={{ role: 'switch', 'aria-label': `Auto-restart ${process.alias}` }}
            />
          </label>
        </div>
        <div className="process-actions">
          <button
            className="action-button start-action"
            aria-label={`Start ${process.alias}`}
            disabled={busy || pending}
            onClick={() => onControl('start')}
          >
            <PlayArrowOutlined />
            Start
          </button>
          <button
            className="action-button"
            aria-label={`${status === 'restarting' ? 'Cancel restart for' : 'Stop'} ${process.alias}`}
            disabled={!busy || pending}
            onClick={() => onControl('stop')}
          >
            <StopOutlined />
            {status === 'restarting' ? 'Cancel' : 'Stop'}
          </button>
          <button
            className="action-button"
            aria-label={`Restart ${process.alias}`}
            disabled={status !== 'running' || pending}
            onClick={() => onControl('restart')}
          >
            <RestartAlt />
            Restart
          </button>
          <Tooltip title={expanded ? 'Hide captured output' : 'View captured output'}>
            <button
              className={`action-button logs-action ${expanded ? 'active' : ''}`}
              aria-label={`${expanded ? 'Hide' : 'View'} output for ${process.alias}`}
              aria-expanded={expanded}
              onClick={onExpand}
            >
              {expanded ? <ExpandLess /> : <TerminalOutlined />}Output
            </button>
          </Tooltip>
        </div>
        <div className="process-utilities">
          <span>
            {pending
              ? 'Updating…'
              : status === 'restarting'
                ? 'Stop cancels this scheduled restart.'
                : status === 'error'
                  ? 'Open output to inspect the failure.'
                  : 'Local process'}
          </span>
          <div>
            <Tooltip title="Open output in a separate window">
              <button
                className="icon-button"
                aria-label={`Open output window for ${process.alias}`}
                onClick={onOpenWindow}
              >
                <OpenInNew />
              </button>
            </Tooltip>
            <Tooltip title={busy ? 'Stop the process before editing' : 'Edit process'}>
              <span>
                <button
                  className="icon-button"
                  aria-label={`Edit ${process.alias}`}
                  disabled={busy || pending}
                  onClick={onEdit}
                >
                  <EditOutlined />
                </button>
              </span>
            </Tooltip>
            <Tooltip title={busy ? 'Stop the process before removing' : 'Remove process'}>
              <span>
                <button
                  className="icon-button delete-action"
                  aria-label={`Remove ${process.alias}`}
                  disabled={busy || pending}
                  onClick={onDelete}
                >
                  <DeleteOutline />
                </button>
              </span>
            </Tooltip>
          </div>
        </div>
      </div>
      {expanded && (
        <div className="inline-terminal">
          <TerminalViewer alias={process.alias} onOpenWindow={onOpenWindow} notify={notify} />
        </div>
      )}
    </article>
  );
}
