import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Alert,
  Button,
  CircularProgress,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Snackbar,
  Switch,
  TextField,
  ThemeProvider,
  Tooltip,
} from '@mui/material';
import {
  Add,
  ArrowOutward,
  Close,
  CodeOutlined,
  FolderOpenOutlined,
  GridViewOutlined,
  InfoOutlined,
  KeyboardReturn,
  PlayArrowOutlined,
  RestartAlt,
  Search,
  SettingsOutlined,
  StopOutlined,
  TerminalOutlined,
  TuneOutlined,
  WarningAmberOutlined,
} from '@mui/icons-material';
import posthog from 'posthog-js';
import { version as appVersion } from '../../package.json';
import { theme } from './theme';
import { Brand } from './components/Brand';
import { ProcessCard } from './components/ProcessCard';
import { TerminalViewer } from './components/TerminalViewer';
import { statusOf, useWorkspace } from './hooks/useWorkspace';
// Preserve the existing application's telemetry behavior; no tracking is added.
posthog.init('phc_xNrMGr9sZ36QAhi7tcWoDoLYASkc7mRcWmMAa0NWES2', {
  api_host: 'https://us.i.posthog.com',
  autocapture: true,
  capture_pageview: true,
});
posthog.capture('app_initialized', { app_name: 'Servio', version: appVersion });
const api = window.electronAPI;
const blank = () => ({ alias: '', folder: '', command: '', autoRestart: false });
function App() {
  const workspace = useWorkspace();
  const {
    processes,
    states,
    now,
    loading,
    loadError,
    pending,
    notice,
    setNotice,
    notify,
    perform,
    control,
    bulk,
    version,
  } = workspace;
  const [view, setView] = useState('processes');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState({});
  const [selectedOutput, setSelectedOutput] = useState('');
  const [editor, setEditor] = useState(null);
  const [originalAlias, setOriginalAlias] = useState(null);
  const [editorError, setEditorError] = useState('');
  const [remove, setRemove] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [delay, setDelay] = useState('5');
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [aboutOpen, setAboutOpen] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const search = useRef(null);
  const dragSession = useRef(null);
  const validDelay =
    delay !== '' && Number.isInteger(Number(delay)) && Number(delay) >= 0 && Number(delay) <= 3600;
  const busy = Object.keys(pending).length > 0;
  const addProcess = () => {
    setOriginalAlias(null);
    setEditor(blank());
    setEditorError('');
  };
  const editProcess = (process) => {
    setOriginalAlias(process.alias);
    setEditor({ ...process });
    setEditorError('');
  };
  useEffect(() => {
    const keydown = (event) => {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        editor ||
        settingsOpen ||
        aboutOpen ||
        remove
      )
        return;
      if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        addProcess();
      }
      if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        setView('processes');
        requestAnimationFrame(() => search.current?.focus());
      }
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [editor, settingsOpen, aboutOpen, remove]);
  useEffect(() => {
    if (workspace.settingsRequested) setSettingsOpen(true);
  }, [workspace.settingsRequested]);
  useEffect(() => {
    const alias = workspace.focusedAlias;
    if (!alias) return;
    setView('output');
    setSelectedOutput(alias);
    workspace.setFocusedAlias(null);
  }, [workspace.focusedAlias]);
  useEffect(() => {
    if (!processes.some((p) => p.alias === selectedOutput))
      setSelectedOutput(processes[0]?.alias || '');
  }, [processes, selectedOutput]);
  useEffect(() => {
    if (!settingsOpen) return;
    let active = true;
    setSettingsLoading(true);
    setSettingsError('');
    api
      .getAppSettings()
      .then((settings) => {
        if (active) setDelay(String(settings.restartDelaySeconds));
      })
      .catch(() => {
        if (active)
          setSettingsError(
            'Settings couldn’t be loaded. Close and reopen this panel to try again.',
          );
      })
      .finally(() => {
        if (active) setSettingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [settingsOpen]);
  const saveProcess = async (event) => {
    event.preventDefault();
    setEditorError('');
    const result = await perform('__config', () =>
      api.saveProcessConfig({ ...editor, originalAlias }),
    );
    if (result?.success) {
      setEditor(null);
      notify(
        originalAlias ? 'Process configuration updated.' : 'Process added to your workspace.',
        'success',
      );
    } else setEditorError(result?.message || 'Could not save this process. Please try again.');
  };
  const selectFolder = async () => {
    try {
      const folder = await api.openFolderDialog();
      if (folder) setEditor((previous) => (previous ? { ...previous, folder } : previous));
    } catch {
      setEditorError('The folder picker couldn’t be opened. Enter the path directly instead.');
    }
  };
  const openOutput = (process) =>
    perform(`__window:${process.alias}`, () => api.openTerminalWindow(process.alias));
  const toggleRecovery = (process, enabled) =>
    perform(
      process.alias,
      () => api.setProcessAutoRestart(process.alias, enabled),
      `Auto-restart ${enabled ? 'enabled' : 'disabled'} for future failures of ${process.alias}.`,
    );
  const reorder = async (alias, destination) => {
    const source = processes.findIndex((process) => process.alias === alias);
    if (
      source < 0 ||
      destination < 0 ||
      destination >= processes.length ||
      source === destination ||
      busy ||
      query ||
      filter !== 'all'
    )
      return;
    const before = processes;
    const ordered = [...before];
    ordered.splice(destination, 0, ...ordered.splice(source, 1));
    workspace.setProcesses(ordered);
    const saved = await perform('__order', () => api.reorderConfigs(ordered));
    if (!saved?.success) workspace.setProcesses(before);
    requestAnimationFrame(() => {
      for (const handle of document.querySelectorAll('.drag-handle'))
        if (handle.getAttribute('data-alias') === alias) handle.focus();
    });
  };
  const counts = { all: processes.length, running: 0, stopped: 0, error: 0, pending: 0 };
  processes.forEach((p) => {
    const status = statusOf(states[p.alias]);
    counts[['stopping', 'restarting'].includes(status) ? 'pending' : status]++;
  });
  const visible = processes.filter((p) => {
    const status = statusOf(states[p.alias]);
    return (
      (filter === 'all' ||
        (filter === 'pending' ? ['stopping', 'restarting'].includes(status) : status === filter)) &&
      `${p.alias} ${p.command} ${p.folder}`.toLowerCase().includes(query.toLowerCase())
    );
  });
  const noProcesses = !loading && !loadError && processes.length === 0;
  const canStart = processes.some((p) => ['stopped', 'error'].includes(statusOf(states[p.alias])));
  const canStop = processes.some((p) =>
    ['running', 'restarting', 'stopping'].includes(statusOf(states[p.alias])),
  );
  const canRestart = processes.some((p) => statusOf(states[p.alias]) === 'running');
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="workspace-shell">
        <a className="skip-link" href="#workspace-main">
          Skip to workspace
        </a>
        <aside className="sidebar">
          <div className="sidebar-brand">
            <Brand />
            <span>LOCAL PROCESS MANAGER</span>
          </div>
          <span className="sidebar-eyebrow">WORKSPACE</span>
          <nav aria-label="Workspace navigation">
            <button
              className={`nav-item ${view === 'processes' ? 'active' : ''}`}
              aria-current={view === 'processes' ? 'page' : undefined}
              onClick={() => setView('processes')}
            >
              <GridViewOutlined />
              <span>Processes</span>
              <b>{processes.length}</b>
            </button>
            <button
              className={`nav-item ${view === 'output' ? 'active' : ''}`}
              aria-current={view === 'output' ? 'page' : undefined}
              onClick={() => setView('output')}
            >
              <TerminalOutlined />
              <span>Output</span>
            </button>
            <button className="nav-item" onClick={() => setSettingsOpen(true)}>
              <SettingsOutlined />
              <span>Settings</span>
            </button>
          </nav>
          <div className="sidebar-note">
            <span className="sidebar-note-symbol">⌁</span>
            <p>
              Run it. Watch it.
              <br />
              <span>Keep it alive.</span>
            </p>
          </div>
          <div className="sidebar-bottom">
            <div className="sidebar-local">
              <span className="status-dot" />
              ON YOUR MACHINE
            </div>
            <button className="nav-item" onClick={() => setAboutOpen(true)}>
              <InfoOutlined />
              <span>About Servio</span>
              <span className="sidebar-version">{version ? `v${version}` : ''}</span>
            </button>
          </div>
        </aside>
        <div className="workspace-column">
          <header className="workspace-topbar">
            <span>
              Workspace <span>/</span>
              <strong>{view === 'processes' ? 'Processes' : 'Output'}</strong>
            </span>
            <div>
              <span className="connection-badge">
                <i className="status-dot" />
                LOCAL WORKSPACE
              </span>
              <Tooltip title="Recovery settings">
                <button
                  className="icon-button"
                  aria-label="Open recovery settings"
                  onClick={() => setSettingsOpen(true)}
                >
                  <TuneOutlined />
                </button>
              </Tooltip>
            </div>
          </header>
          <main id="workspace-main" className="workspace-main">
            <div className="workspace-heading">
              <div>
                <span className="eyebrow">YOUR LOCAL WORKSPACE, SORTED.</span>
                <h1>
                  {view === 'processes' ? (
                    <>
                      Your processes<span>.</span>
                    </>
                  ) : (
                    <>
                      Every line, in view<span>.</span>
                    </>
                  )}
                </h1>
                <p>
                  {view === 'processes'
                    ? 'A clear view of everything you have running.'
                    : 'Captured output. Less searching. More understanding.'}
                </p>
              </div>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={addProcess}
                disabled={loading || !!loadError}
              >
                Add process
              </Button>
            </div>
            {loadError && (
              <Alert
                severity="error"
                action={
                  <Button color="inherit" size="small" onClick={workspace.reload}>
                    Try again
                  </Button>
                }
              >
                {loadError}
              </Alert>
            )}
            {loading && (
              <div className="loading-workspace" role="status">
                <CircularProgress size={22} />
                <span>Opening your workspace…</span>
              </div>
            )}
            {noProcesses && (
              <div className="empty-workspace">
                <div className="empty-grid" aria-hidden="true" />
                <span className="empty-brand">
                  <Brand />
                </span>
                <span className="eyebrow">A LITTLE LESS CHAOS STARTS HERE.</span>
                <h2>
                  Give your processes
                  <br />
                  <span>a place to call home.</span>
                </h2>
                <p>
                  Add the commands behind your projects.
                  <br />
                  Start, monitor, and manage them from one calm workspace.
                </p>
                <Button variant="contained" startIcon={<Add />} onClick={addProcess}>
                  Add your first process
                </Button>
                <div className="empty-steps">
                  <span>
                    <b>01</b>Name it
                  </span>
                  <span>
                    <b>02</b>Pick a directory
                  </span>
                  <span>
                    <b>03</b>Run your command
                  </span>
                </div>
                <span className="empty-shortcut">
                  <kbd>{navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'}</kbd>
                  <kbd>N</kbd> to add a process
                </span>
              </div>
            )}
            {!loading && !loadError && processes.length > 0 && view === 'processes' && (
              <>
                <div className="workspace-controls">
                  <div className="workspace-counts">
                    <span>
                      <i className="status-dot" />
                      <b>{counts.running}</b>running
                    </span>
                    <span>
                      <i className="status-dot stopped" />
                      <b>{counts.stopped}</b>stopped
                    </span>
                    {counts.pending > 0 && (
                      <span>
                        <i className="status-dot restarting" />
                        <b>{counts.pending}</b>pending
                      </span>
                    )}
                    {counts.error > 0 && (
                      <span>
                        <i className="status-dot error" />
                        <b>{counts.error}</b>error
                      </span>
                    )}
                  </div>
                  <div className="bulk-controls">
                    <button
                      className="action-button start-action"
                      disabled={!canStart || busy}
                      onClick={() => bulk('start')}
                    >
                      <PlayArrowOutlined />
                      Start all
                    </button>
                    <button
                      className="action-button"
                      disabled={!canRestart || busy}
                      onClick={() => bulk('restart')}
                    >
                      <RestartAlt />
                      Restart all
                    </button>
                    <button
                      className="action-button"
                      disabled={!canStop || busy}
                      onClick={() => bulk('stop')}
                    >
                      <StopOutlined />
                      Stop all
                    </button>
                  </div>
                </div>
                <div className="workspace-filters">
                  <div className="filter-tabs" role="group" aria-label="Filter processes">
                    {Object.entries(counts)
                      .filter(
                        ([name, value]) =>
                          !['error', 'pending'].includes(name) || value > 0 || filter === name,
                      )
                      .map(([name, value]) => (
                        <button
                          key={name}
                          aria-pressed={filter === name}
                          className={filter === name ? 'active' : ''}
                          onClick={() => setFilter(name)}
                        >
                          {name === 'all' ? 'All processes' : name}
                          <span>{value}</span>
                        </button>
                      ))}
                  </div>
                  <div className="process-search">
                    <Search />
                    <input
                      ref={search}
                      type="search"
                      aria-label="Search processes"
                      placeholder="Find a process…"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    {query ? (
                      <button
                        className="icon-button"
                        aria-label="Clear process search"
                        onClick={() => {
                          setQuery('');
                          search.current?.focus();
                        }}
                      >
                        <Close />
                      </button>
                    ) : (
                      <kbd>{navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} F</kbd>
                    )}
                  </div>
                </div>
                {visible.length ? (
                  <div className="process-grid">
                    {visible.map((process) => {
                      const index = processes.findIndex((item) => item.alias === process.alias);
                      const reorderDisabled = busy || !!query || filter !== 'all';
                      return (
                        <div
                          key={process.alias}
                          className={`process-slot ${dragOver === process.alias ? 'drop-target' : ''} ${dragging === process.alias ? 'dragging' : ''}`}
                          onDragOver={(event) => {
                            if (!dragging || reorderDisabled) return;
                            event.preventDefault();
                            event.dataTransfer.dropEffect = 'move';
                            setDragOver(process.alias);
                          }}
                          onDrop={(event) => {
                            if (!dragging || reorderDisabled) return;
                            event.preventDefault();
                            const alias = event.dataTransfer.getData('text/servio-process');
                            if (alias === dragging) reorder(alias, index);
                            setDragging(null);
                            setDragOver(null);
                          }}
                        >
                          <ProcessCard
                            process={process}
                            state={states[process.alias]}
                            now={now}
                            index={index}
                            pending={!!pending[process.alias]}
                            expanded={!!expanded[process.alias]}
                            onExpand={() =>
                              setExpanded((previous) => ({
                                ...previous,
                                [process.alias]: !previous[process.alias],
                              }))
                            }
                            onControl={(operation) => control(process, operation)}
                            onEdit={() => editProcess(process)}
                            onDelete={() => setRemove(process)}
                            onAutoRestart={(enabled) => toggleRecovery(process, enabled)}
                            onOpenWindow={() => openOutput(process)}
                            notify={notify}
                            dragHandleProps={{
                              disabled: reorderDisabled,
                              draggable: false,
                              'data-alias': process.alias,
                              'aria-describedby': 'reorder-hint',
                              onPointerDown: (event) => {
                                if (event.button !== 0 || reorderDisabled) return;
                                dragSession.current = {
                                  alias: process.alias,
                                  x: event.clientX,
                                  y: event.clientY,
                                  target: null,
                                };
                                event.currentTarget.setPointerCapture(event.pointerId);
                              },
                              onPointerMove: (event) => {
                                const session = dragSession.current;
                                if (
                                  !session ||
                                  reorderDisabled ||
                                  Math.hypot(event.clientX - session.x, event.clientY - session.y) <
                                    6
                                )
                                  return;
                                setDragging(session.alias);
                                const target = document
                                  .elementFromPoint(event.clientX, event.clientY)
                                  ?.closest('.process-slot')
                                  ?.querySelector('.process-card')
                                  ?.getAttribute('data-process');
                                session.target = target || null;
                                setDragOver(target || null);
                                if (event.clientY > window.innerHeight - 45) window.scrollBy(0, 12);
                                else if (event.clientY < 45) window.scrollBy(0, -12);
                              },
                              onPointerUp: (event) => {
                                const session = dragSession.current;
                                dragSession.current = null;
                                if (event.currentTarget.hasPointerCapture(event.pointerId))
                                  event.currentTarget.releasePointerCapture(event.pointerId);
                                if (session?.target)
                                  reorder(
                                    session.alias,
                                    processes.findIndex((p) => p.alias === session.target),
                                  );
                                setDragging(null);
                                setDragOver(null);
                              },
                              onPointerCancel: () => {
                                dragSession.current = null;
                                setDragging(null);
                                setDragOver(null);
                              },
                              onKeyDown: (event) => {
                                if (
                                  !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
                                    event.key,
                                  ) ||
                                  reorderDisabled
                                )
                                  return;
                                event.preventDefault();
                                reorder(
                                  process.alias,
                                  index + (['ArrowUp', 'ArrowLeft'].includes(event.key) ? -1 : 1),
                                );
                              },
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-search">
                    <Search />
                    <h2>No processes found.</h2>
                    <p>Try a different name, command, or status.</p>
                    <Button
                      variant="outlined"
                      onClick={() => {
                        setQuery('');
                        setFilter('all');
                      }}
                    >
                      Clear filters
                    </Button>
                  </div>
                )}
                <div className="workspace-hint">
                  <span>
                    <KeyboardReturn />
                    Your commands. Your machine. One workspace.
                  </span>
                  <span id="reorder-hint">
                    {query || filter !== 'all'
                      ? 'Clear filters to reorder processes.'
                      : 'Drag a handle to reorder, or focus it and use arrow keys.'}
                  </span>
                </div>
              </>
            )}
            {!loading && !loadError && processes.length > 0 && view === 'output' && (
              <div className="output-workspace">
                <div className="output-selector" role="group" aria-label="Choose process output">
                  {processes.map((process) => (
                    <button
                      key={process.alias}
                      className={selectedOutput === process.alias ? 'active' : ''}
                      aria-pressed={selectedOutput === process.alias}
                      onClick={() => setSelectedOutput(process.alias)}
                    >
                      <span className={`status-dot ${statusOf(states[process.alias])}`} />
                      <span>{process.alias}</span>
                      <TerminalOutlined />
                    </button>
                  ))}
                </div>
                {selectedOutput && (
                  <TerminalViewer
                    key={selectedOutput}
                    alias={selectedOutput}
                    notify={notify}
                    onOpenWindow={() => openOutput({ alias: selectedOutput })}
                  />
                )}
              </div>
            )}
          </main>
          <footer className="workspace-footer">
            <span>
              <i className="status-dot" />
              {loading ? 'CONNECTING' : loadError ? 'WORKSPACE UNAVAILABLE' : 'LOCAL WORKSPACE'}
              <span className="footer-separator">/</span>Powered by Electron
            </span>
            <span>
              {processes.length} {processes.length === 1 ? 'process' : 'processes'} configured
            </span>
          </footer>
        </div>
        <Dialog
          open={!!editor}
          onClose={() => {
            if (!pending.__config) setEditor(null);
          }}
          maxWidth="sm"
          fullWidth
          aria-labelledby="process-dialog-title"
        >
          <form onSubmit={saveProcess}>
            <DialogTitle id="process-dialog-title">
              <span className="dialog-eyebrow">MAKE ROOM FOR YOUR NEXT IDEA</span>
              {originalAlias ? 'Edit process.' : 'A new process. A little more control.'}
            </DialogTitle>
            <DialogContent>
              <p className="dialog-description">
                Give your command a name and a home. Servio will take it from here.
              </p>
              {editorError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {editorError}
                </Alert>
              )}
              {editor && (
                <div className="editor-fields">
                  <TextField
                    autoFocus
                    required
                    fullWidth
                    label="Process name"
                    placeholder="e.g. API Server"
                    value={editor.alias}
                    onChange={(event) => setEditor({ ...editor, alias: event.target.value })}
                    inputProps={{ maxLength: 120 }}
                    helperText="A recognizable name for your workspace."
                  />
                  <TextField
                    required
                    fullWidth
                    label="Start command"
                    placeholder="npm run dev"
                    value={editor.command}
                    onChange={(event) => setEditor({ ...editor, command: event.target.value })}
                    InputProps={{ sx: { fontFamily: '"JetBrains Mono", monospace', fontSize: 12 } }}
                    helperText="The same command you would run in a terminal."
                  />
                  <div className="folder-field">
                    <TextField
                      required
                      fullWidth
                      label="Working directory"
                      placeholder="/path/to/your/project"
                      value={editor.folder}
                      onChange={(event) => setEditor({ ...editor, folder: event.target.value })}
                      InputProps={{
                        sx: { fontFamily: '"JetBrains Mono", monospace', fontSize: 12 },
                      }}
                    />
                    <Tooltip title="Choose a folder">
                      <button
                        type="button"
                        className="folder-picker"
                        aria-label="Choose working directory"
                        onClick={selectFolder}
                      >
                        <FolderOpenOutlined />
                      </button>
                    </Tooltip>
                  </div>
                  <div className="editor-recovery">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={editor.autoRestart}
                          onChange={(event) =>
                            setEditor({ ...editor, autoRestart: event.target.checked })
                          }
                        />
                      }
                      label={
                        <span>
                          <strong>Automatic recovery</strong>
                          <small>
                            Attempt a restart after unexpected exits, up to five times within the
                            retry window.
                          </small>
                        </span>
                      }
                    />
                  </div>
                </div>
              )}
            </DialogContent>
            <DialogActions>
              <Button type="button" disabled={!!pending.__config} onClick={() => setEditor(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={
                  !!pending.__config ||
                  !editor?.alias.trim() ||
                  !editor?.command.trim() ||
                  !editor?.folder.trim()
                }
              >
                {pending.__config ? 'Saving…' : originalAlias ? 'Save changes' : 'Add process'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
        <Dialog
          open={!!remove}
          onClose={() => {
            if (!pending.__delete) setRemove(null);
          }}
          maxWidth="xs"
          fullWidth
          aria-labelledby="remove-dialog-title"
        >
          <DialogTitle id="remove-dialog-title">Remove this process?</DialogTitle>
          <DialogContent>
            <div className="remove-process">
              <WarningAmberOutlined />
              <span>{remove?.alias}</span>
            </div>
            <p className="dialog-description">
              This removes the saved configuration from Servio. Your project files are kept in
              place.
            </p>
          </DialogContent>
          <DialogActions>
            <Button disabled={!!pending.__delete} onClick={() => setRemove(null)}>
              Keep process
            </Button>
            <Button
              color="error"
              variant="outlined"
              disabled={!!pending.__delete}
              onClick={async () => {
                const result = await perform('__delete', () => api.deleteConfig(remove.alias));
                if (result?.success) {
                  workspace.setProcesses(processes.filter((p) => p.alias !== remove.alias));
                  setRemove(null);
                  notify('Process removed from your workspace.');
                }
              }}
            >
              Remove process
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={settingsOpen}
          onClose={() => {
            if (!pending.__settings) setSettingsOpen(false);
          }}
          maxWidth="sm"
          fullWidth
          aria-labelledby="settings-dialog-title"
        >
          <DialogTitle id="settings-dialog-title">
            <span className="dialog-eyebrow">RECOVERY, ON YOUR TERMS</span>A moment to restart.
          </DialogTitle>
          <DialogContent>
            <p className="dialog-description">
              Choose the pause after a process stops, before Servio starts it again.
            </p>
            {settingsError && <Alert severity="error">{settingsError}</Alert>}
            {settingsLoading ? (
              <div className="settings-loading" role="status">
                <CircularProgress size={20} />
                Loading settings…
              </div>
            ) : (
              <>
                <TextField
                  fullWidth
                  type="number"
                  autoFocus
                  label="Restart delay (seconds)"
                  value={delay}
                  onChange={(event) => setDelay(event.target.value)}
                  inputProps={{ min: 0, max: 3600, step: 1 }}
                  error={!validDelay}
                  disabled={!!settingsError}
                  helperText={
                    validDelay
                      ? 'Whole seconds, from 0 to 3600. Applies to manual and automatic restarts.'
                      : 'Enter a whole number from 0 to 3600.'
                  }
                  sx={{ mt: 2 }}
                />
                <div className="settings-explanation">
                  <RestartAlt />
                  <div>
                    <strong>A little room to recover.</strong>
                    <p>
                      Automatic recovery is enabled per process and limited to five attempts in its
                      retry window. Stop cancels a pending restart. Changing the delay applies to
                      future scheduled restarts.
                    </p>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button disabled={!!pending.__settings} onClick={() => setSettingsOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              disabled={!validDelay || settingsLoading || !!settingsError || !!pending.__settings}
              onClick={async () => {
                const result = await perform('__settings', () =>
                  api.saveAppSettings({ restartDelaySeconds: Number(delay) }),
                );
                if (result?.success) {
                  setSettingsOpen(false);
                  notify('Recovery settings saved.', 'success');
                }
              }}
            >
              Save settings
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={aboutOpen}
          onClose={() => setAboutOpen(false)}
          maxWidth="xs"
          fullWidth
          aria-labelledby="about-dialog-title"
        >
          <DialogTitle id="about-dialog-title" className="about-brand">
            <Brand />
          </DialogTitle>
          <DialogContent>
            <div className="about-content">
              <span className="about-version">
                {version ? `VERSION ${version}` : 'DESKTOP PROCESS MANAGER'}
              </span>
              <h2>
                Run it. Watch it.
                <br />
                <span>Keep it alive.</span>
              </h2>
              <p>
                A desktop workspace for your local processes.
                <br />
                Built for a little less chaos and a lot more flow.
              </p>
              <div className="about-stack">
                {['Electron', 'React', 'Material UI', 'Node.js'].map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
              <span className="about-author">Created by Abhishek Verma · axvrma</span>
              <Button
                variant="outlined"
                startIcon={<CodeOutlined />}
                endIcon={<ArrowOutward />}
                onClick={() =>
                  perform('__external', () => api.openExternal('https://github.com/axvrma/servio'))
                }
              >
                Explore the source
              </Button>
            </div>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAboutOpen(false)}>Back to workspace</Button>
          </DialogActions>
        </Dialog>
        <Snackbar
          open={!!notice}
          autoHideDuration={5000}
          onClose={(event, reason) => {
            if (reason !== 'clickaway') setNotice(null);
          }}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            severity={notice?.severity || 'info'}
            onClose={() => setNotice(null)}
            variant="outlined"
          >
            {notice?.message || ''}
          </Alert>
        </Snackbar>
        <span className="sr-only" role="status" aria-live="polite">
          {counts.running} processes running. {counts.error} errors.
        </span>
      </div>
    </ThemeProvider>
  );
}
createRoot(document.getElementById('root')).render(<App />);
