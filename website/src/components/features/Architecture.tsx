import {
  ArrowDown,
  ArrowUpRight,
  Braces,
  Cable,
  Cpu,
  FileText,
  TerminalSquare,
} from 'lucide-react';
import { REPO } from '../../data/product';
import { Reveal } from '../ui/Reveal';
export function Architecture() {
  return (
    <section
      className="architecture-section section-space container"
      aria-labelledby="architecture-heading"
    >
      <Reveal className="architecture-copy">
        <span className="eyebrow section-eyebrow">UNDER THE HOOD</span>
        <h2 id="architecture-heading">
          Simple architecture.
          <br />
          <span>Real control.</span>
        </h2>
        <p>
          Electron brings the desktop integration. React and Material UI bring the interface. A
          direct IPC bridge connects your actions to the main process.
        </p>
        <p>
          The main process manages local child processes, captures stdout and stderr, and sends
          lifecycle events back to the UI. Process configuration and settings are saved locally as
          JSON.
        </p>
        <a
          className="text-link"
          href={`${REPO}/blob/main/src/main/main.js`}
          target="_blank"
          rel="noreferrer"
        >
          Read the implementation <ArrowUpRight size={14} />
        </a>
      </Reveal>
      <Reveal className="architecture-diagram">
        <div className="architecture-desktop-label">
          <Cpu size={13} />
          SERVIO DESKTOP
        </div>
        <div className="architecture-node">
          <Braces size={17} />
          <span>
            React + Material UI<small>Renderer interface</small>
          </span>
        </div>
        <div className="architecture-connection">
          <span />
          <Cable size={12} />
          Electron IPC
          <span />
        </div>
        <div className="architecture-node main-node">
          <Cpu size={17} />
          <span>
            Electron main process
            <small>Desktop integration & local configuration</small>
          </span>
        </div>
        <div className="architecture-branches">
          <div>
            <TerminalSquare size={15} />
            <span>Process control</span>
          </div>
          <div>
            <FileText size={15} />
            <span>Events & captured output</span>
          </div>
        </div>
        <ArrowDown className="architecture-arrow" size={19} />
        <div className="architecture-local">
          <span className="status-dot" />
          Local child processes<code>on your machine</code>
        </div>
      </Reveal>
    </section>
  );
}
