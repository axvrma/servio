import { ArrowUpRight, LayoutGrid, Monitor, Settings2 } from 'lucide-react';
import { useState } from 'react';
import { REPO } from '../../data/product';
import { Reveal } from '../ui/Reveal';
export function DesktopShowcase() {
  const [view, setView] = useState<'processes' | 'settings'>('processes');
  return (
    <section className="desktop-section section-space container" aria-labelledby="desktop-heading">
      <Reveal className="desktop-showcase-copy">
        <span className="eyebrow section-eyebrow">AT HOME ON YOUR DESKTOP</span>
        <h2 id="desktop-heading">
          A desktop app
          <br />
          <span>built for daily use.</span>
        </h2>
        <p>
          Keep commands, working directories, and captured output together. Reorder processes to
          suit your day. Leave Servio in the system tray when you need the space.
        </p>
        <div className="desktop-detail">
          <Monitor size={19} />
          <div>
            <h3>Your workspace, within reach.</h3>
            <p>The tray menu puts process controls and log windows a click away.</p>
          </div>
        </div>
        <a
          className="text-link"
          href={`${REPO}/tree/main/src/renderer`}
          target="_blank"
          rel="noreferrer"
        >
          Explore the interface source <ArrowUpRight size={14} />
        </a>
      </Reveal>
      <Reveal className="actual-app-wrap">
        <div className="actual-app-label">
          THE SERVIO DESKTOP APP <span>Actual application · example local workspace</span>
        </div>
        <div className="desktop-screenshot-frame">
          <div
            className="screenshot-switcher"
            role="group"
            aria-label="Desktop application screenshots"
          >
            <button
              aria-pressed={view === 'processes'}
              aria-label="Show desktop workspace screenshot"
              onClick={() => setView('processes')}
            >
              <LayoutGrid size={13} />
              Workspace
            </button>
            <button
              aria-pressed={view === 'settings'}
              aria-label="Show recovery settings screenshot"
              onClick={() => setView('settings')}
            >
              <Settings2 size={13} />
              Recovery settings
            </button>
          </div>
          <img
            key={view}
            className="desktop-app-screenshot"
            src={view === 'processes' ? '/desktop-workspace.jpg' : '/desktop-settings.jpg'}
            alt={
              view === 'processes'
                ? 'Actual Servio desktop app showing process cards, commands, statuses, uptime, and controls in its dark sage workspace.'
                : 'Actual Servio recovery settings dialog with a configurable restart delay from 0 to 3600 seconds.'
            }
            width="1280"
            height="968"
            loading="lazy"
          />
        </div>
        <p className="showcase-caption">
          Captured from the redesigned Electron app with example processes. The interactive demo
          above runs independently in your browser.
        </p>
      </Reveal>
    </section>
  );
}
