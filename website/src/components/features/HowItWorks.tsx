import { Check, ChevronRight, Folder, Play, TerminalSquare } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="how-section section-space container"
      aria-labelledby="how-heading"
    >
      <Reveal className="section-heading">
        <span className="eyebrow section-eyebrow">A SMALL SETUP. A BETTER EVERYDAY.</span>
        <h2 id="how-heading">
          Three steps to
          <br />
          <span>a cleaner workspace.</span>
        </h2>
      </Reveal>
      <div className="steps-grid">
        <Reveal className="step">
          <div className="step-number">
            01
            <span />
            <ChevronRight size={14} />
          </div>
          <h3>Configure.</h3>
          <p>Give it a name, a directory, and the command you already know.</p>
          <div className="step-ui config-ui">
            <div>
              <span>Alias</span>
              <strong>API Server</strong>
            </div>
            <div>
              <span>
                <Folder size={11} />
                Working directory
              </span>
              <code>~/projects/my-api</code>
            </div>
            <div>
              <span>Start command</span>
              <code>
                <em>❯</em> npm run dev
              </code>
            </div>
          </div>
        </Reveal>
        <Reveal className="step" delay={0.05}>
          <div className="step-number">
            02
            <span />
            <ChevronRight size={14} />
          </div>
          <h3>Run.</h3>
          <p>One click starts your process. Status and uptime keep you oriented.</p>
          <div className="step-ui run-ui">
            <div>
              <TerminalSquare size={18} />
              <strong>API Server</strong>
              <span className="status-dot" />
            </div>
            <div className="run-status">
              <span>Running</span>
              <code>04:24</code>
            </div>
            <a className="button run-demo-link" href="#demo">
              <Play size={12} />
              Try the controls
            </a>
          </div>
        </Reveal>
        <Reveal className="step" delay={0.1}>
          <div className="step-number">
            03
            <span />
            <Check size={14} />
          </div>
          <h3>Monitor.</h3>
          <p>Read output, manage the lifecycle, and choose automatic recovery.</p>
          <div className="step-ui monitor-ui">
            <div>
              <span>Auto-restart</span>
              <span className="fake-switch" />
            </div>
            <code>
              <span>✓</span> Process started
              <br />
              <span>✓</span> Listening on :3000
              <br />
              <span>✓</span> Ready for your next idea
            </code>
            <a href="#demo">
              Open the live demo <ChevronRight size={12} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
