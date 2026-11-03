import { ArrowDown, ArrowUpRight, CirclePlay } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />
      <m.div
        className="container hero-content"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
      >
        <a className="eyebrow hero-badge" href="#demo">
          <span className="status-dot" /> INTRODUCING SERVIO <span className="badge-divider" />{' '}
          DESKTOP PROCESS MANAGER <ArrowUpRight size={12} />
        </a>
        <h1 id="hero-heading">
          Every process.
          <br />
          <span>Under control.</span>
        </h1>
        <p className="hero-description">
          Launch, monitor, and manage your local servers without juggling terminal windows. Servio
          keeps your development processes organized and helps them recover when things go wrong.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#features">
            Explore Servio <ArrowUpRight size={16} />
          </a>
          <a className="button button-secondary" href="#demo">
            <CirclePlay size={17} /> Try Interactive Demo
          </a>
        </div>
        <div className="hero-meta">
          <span>Open source</span>
          <i />
          <span>Desktop app</span>
          <i />
          <span>Built with Electron</span>
        </div>
      </m.div>
      <div className="hero-margin-note" aria-hidden="true">
        <span>YOUR LOCAL WORKSPACE, SORTED.</span>
        <ArrowDown size={14} />
      </div>
    </section>
  );
}
