import {
  Bell,
  Check,
  ChevronRight,
  Circle,
  Command,
  FileText,
  Play,
  RotateCw,
  Settings2,
  Square,
  TerminalSquare,
} from 'lucide-react';
import { Reveal } from '../ui/Reveal';
export function Features() {
  return (
    <section
      id="features"
      className="features-section section-space container"
      aria-labelledby="features-heading"
    >
      <Reveal className="section-heading">
        <span className="eyebrow section-eyebrow">LESS FRICTION. MORE FOCUS.</span>
        <h2 id="features-heading">
          Everything running.
          <br />
          <span>Nothing lost in tabs.</span>
        </h2>
        <p>
          Your projects have enough moving parts.
          <br />
          Managing them shouldn’t be another one.
        </p>
      </Reveal>
      <div className="feature-grid">
        <Reveal className="feature feature-control">
          <div className="feature-copy">
            <span className="feature-number">01 / YOUR ENTIRE WORKSPACE</span>
            <h3>
              One control center.
              <br />A calmer state of mind.
            </h3>
            <p>
              Frontend, API, worker. Manage your configured local processes in one place, with the
              right controls always within reach.
            </p>
          </div>
          <div className="mini-process-list" aria-hidden="true">
            {[
              ['API Server', 'npm run dev'],
              ['Web Client', 'npm run start'],
              ['Background Worker', 'node worker.js'],
            ].map(([name, cmd], i) => (
              <div key={name}>
                <span className="mini-process-icon">
                  {i === 0 ? (
                    <TerminalSquare size={17} />
                  ) : i === 1 ? (
                    <Command size={17} />
                  ) : (
                    <Settings2 size={17} />
                  )}
                </span>
                <span>
                  <b>{name}</b>
                  <code>{cmd}</code>
                </span>
                <span className="mini-running">
                  <i className="status-dot" />
                  Running
                </span>
                <span className="mini-process-action">
                  <Square size={10} />
                  <RotateCw size={12} />
                </span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal className="feature feature-recovery" delay={0.06}>
          <div className="feature-copy">
            <span className="feature-number">02 / KEEP YOUR MOMENTUM</span>
            <h3>
              A setback.
              <br />
              Then, a comeback.
            </h3>
            <p>
              Enable automatic restart after unexpected exits. Let Servio attempt recovery while you
              stay in your flow.
            </p>
          </div>
          <div className="mini-lifecycle" aria-label="Running to error to restarting to running">
            <span>
              <i className="status-dot" />
              Running
            </span>
            <ChevronRight size={13} />
            <span className="lifecycle-error">
              <i className="status-dot" />
              Error
            </span>
            <ChevronRight size={13} />
            <span className="lifecycle-restart">
              <RotateCw size={13} />
              Restart
            </span>
            <ChevronRight size={13} />
            <span>
              <Check size={13} />
              Running
            </span>
          </div>
          <a className="text-link" href="#recovery">
            See recovery in action <ChevronRight size={14} />
          </a>
        </Reveal>
        <Reveal className="feature feature-logs">
          <div className="feature-copy">
            <span className="feature-number">03 / EVERY LINE, IN VIEW</span>
            <h3>Follow the output.</h3>
            <p>
              Captured stdout and stderr, right where you need them. Open a dedicated log window to
              take a closer look.
            </p>
          </div>
          <div className="mini-terminal" aria-hidden="true">
            <div>
              <TerminalSquare size={12} /> api — output
            </div>
            <code>
              <span>16:41:02</span> Starting development server
              <br />
              <span>16:41:03</span> <em>Listening on localhost:3000</em>
              <br />
              <span>16:41:04</span> <em>GET /health 200</em>
              <br />
              <span className="mini-prompt">❯ ▍</span>
            </code>
          </div>
        </Reveal>
        <Reveal className="feature feature-tray">
          <div className="feature-copy">
            <span className="feature-number">04 / ALWAYS CLOSE BY</span>
            <h3>
              Small presence.
              <br />
              Real control.
            </h3>
            <p>
              Start, stop, restart, or open logs from the system tray. Keep your desktop focused on
              the work.
            </p>
          </div>
          <div className="mini-tray" aria-hidden="true">
            <div className="tray-menubar">
              <span>⌘</span>
              <span>⌁</span>
              <TerminalSquare size={14} />
              <span>9:41</span>
            </div>
            <div className="tray-menu">
              <span>
                API Server <i className="status-dot" />
              </span>
              <span>
                <Play size={12} />
                Start all
              </span>
              <span>
                <RotateCw size={12} />
                Restart all
              </span>
              <span>
                <FileText size={12} />
                Open logs <ChevronRight size={12} />
              </span>
            </div>
          </div>
        </Reveal>
        <Reveal className="feature feature-timing">
          <div className="feature-copy">
            <span className="feature-number">05 / ON YOUR TERMS</span>
            <h3>Recovery, at your pace.</h3>
            <p>
              Choose the pause before a restart. From 0 to 3600 seconds, with one setting for manual
              and automatic recovery.
            </p>
          </div>
          <div className="mini-timing" aria-hidden="true">
            <div>
              <Settings2 size={14} />
              <span>Restart delay</span>
              <b>
                5 <small>sec</small>
              </b>
            </div>
            <div className="timing-track">
              <i />
            </div>
            <div className="timing-range">
              <span>0 seconds</span>
              <span>3600 seconds</span>
            </div>
          </div>
        </Reveal>
        <Reveal className="feature feature-notifications">
          <div className="feature-copy">
            <span className="feature-number">06 / STAY IN THE KNOW</span>
            <h3>A heads-up, when it matters.</h3>
            <p>
              Desktop notifications bring process events to your attention. Click through to get
              back to your workspace.
            </p>
          </div>
          <div className="mini-notification" aria-hidden="true">
            <span>
              <Bell size={16} />
            </span>
            <div>
              <b>
                SERVIO <small>now</small>
              </b>
              <strong>API Server stopped</strong>
              <p>Unexpected exit. Attempting restart…</p>
            </div>
          </div>
        </Reveal>
      </div>
      <div className="feature-bottom-line">
        <Circle size={12} />
        <span>Built around real process management. Right on your desktop.</span>
      </div>
    </section>
  );
}
