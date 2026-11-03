import React, { useEffect, useRef, useState } from 'react';
import {
  ContentCopyOutlined,
  DeleteOutline,
  OpenInNew,
  TerminalOutlined,
  Check,
} from '@mui/icons-material';
import { Tooltip } from '@mui/material';
export function TerminalViewer({ alias, onOpenWindow, notify }) {
  const [output, setOutput] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const terminal = useRef(null);
  const generation = useRef(0);
  useEffect(() => {
    let active = true;
    let initial = true;
    let queued = [];
    setLoading(true);
    setError('');
    setOutput([]);
    setCopied(false);
    const unsubscribe = window.electronAPI.onProcessOutput((name, line) => {
      if (name !== alias) return;
      if (initial) queued.push(line);
      else setOutput((prev) => [...prev, line].slice(-1000));
    });
    const clear = window.electronAPI.onProcessOutputCleared((name) => {
      if (name !== alias) return;
      generation.current++;
      queued = [];
      initial = false;
      setLoading(false);
      setOutput([]);
    });
    const request = ++generation.current;
    window.electronAPI
      .getProcessOutput(alias)
      .then((lines) => {
        if (!active || request !== generation.current) return;
        const snapshot = lines.slice(-1000);
        const capturedIds = new Set(snapshot.map((line) => line.id));
        setOutput(
          [...snapshot, ...queued.filter((line) => !capturedIds.has(line.id))].slice(-1000),
        );
      })
      .catch(() => {
        if (active && request === generation.current)
          setError('Output could not be loaded. Reopen the viewer to try again.');
      })
      .finally(() => {
        if (active) {
          initial = false;
          queued = [];
          setLoading(false);
        }
      });
    return () => {
      active = false;
      generation.current++;
      unsubscribe();
      clear();
    };
  }, [alias]);
  useEffect(() => {
    if (autoScroll && terminal.current) terminal.current.scrollTop = terminal.current.scrollHeight;
  }, [output, autoScroll]);
  const clear = async () => {
    try {
      const result = await window.electronAPI.clearProcessOutput(alias);
      if (!result.success) throw new Error();
      setOutput([]);
    } catch {
      notify('Could not clear output. Please try again.', 'error');
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        output.map((line) => `${line.timestamp || ''}  ${line.text}`).join('\n'),
      );
      setCopied(true);
    } catch {
      notify('Output could not be copied. You can select and copy lines directly.', 'error');
    }
  };
  return (
    <section className="terminal-shell" aria-label={`Output for ${alias}`}>
      <div className="terminal-toolbar">
        <div className="terminal-title">
          <TerminalOutlined />
          <strong>{alias}</strong>
          <span className="line-count">{output.length} lines</span>
        </div>
        <div className="terminal-controls">
          <label className="autoscroll">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(event) => setAutoScroll(event.target.checked)}
            />
            Auto-scroll
          </label>
          <Tooltip title={copied ? 'Copied' : 'Copy output'}>
            <button
              className="icon-button"
              aria-label={copied ? 'Output copied' : `Copy output for ${alias}`}
              onClick={copy}
            >
              {copied ? <Check /> : <ContentCopyOutlined />}
            </button>
          </Tooltip>
          <Tooltip title="Clear output">
            <button
              className="icon-button"
              aria-label={`Clear output for ${alias}`}
              onClick={clear}
            >
              <DeleteOutline />
            </button>
          </Tooltip>
          {onOpenWindow && (
            <Tooltip title="Open in separate window">
              <button
                className="icon-button"
                aria-label={`Open output window for ${alias}`}
                onClick={onOpenWindow}
              >
                <OpenInNew />
              </button>
            </Tooltip>
          )}
        </div>
      </div>
      <div
        className="terminal-output"
        ref={terminal}
        tabIndex={0}
        aria-label={`${alias} terminal output`}
      >
        {loading ? (
          <div className="terminal-empty">Loading captured output…</div>
        ) : error ? (
          <div className="terminal-empty" role="alert">
            {error}
          </div>
        ) : output.length ? (
          output.map((line, index) => (
            <div className={`output-line ${line.isError ? 'error' : ''}`} key={index}>
              <span className="output-timestamp">{line.timestamp}</span>
              <span className="output-text">{line.text || ' '}</span>
            </div>
          ))
        ) : (
          <div className="terminal-empty">
            <TerminalOutlined />
            <strong>A clear view of what’s happening.</strong>
            <span>Start {alias} to see captured stdout and stderr here.</span>
          </div>
        )}
      </div>
      <div className="terminal-footer">
        <span>
          <i className="status-dot" />
          CAPTURED OUTPUT
        </span>
        <span>
          Last 1,000 lines{' '}
          <span className="sr-only" role="status">
            {copied ? 'Output copied to clipboard' : ''}
          </span>
        </span>
      </div>
    </section>
  );
}
