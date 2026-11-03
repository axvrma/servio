import {
  Apple,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Download as DownloadIcon,
  Github,
  GitFork,
  Scale,
  TerminalSquare,
} from 'lucide-react';
import { INSTALL, RELEASE, REPO } from '../../data/product';
import { Brand } from '../ui/Brand';
import { CopyButton } from '../ui/CopyButton';
import { Reveal } from '../ui/Reveal';
export function Download() {
  return (
    <section
      id="download"
      className="download-section section-space"
      aria-labelledby="download-heading"
    >
      <div className="container">
        <Reveal className="download-heading">
          <div>
            <span className="eyebrow section-eyebrow">YOURS TO RUN. YOURS TO EXPLORE.</span>
            <h2 id="download-heading">
              Built in the open.
              <br />
              <span>Made for developers.</span>
            </h2>
          </div>
          <p>
            Good tools get out of your way.
            <br />
            Great ones let you look under the hood.
          </p>
        </Reveal>
        <div className="download-grid">
          <Reveal className="repo-card">
            <div className="repo-card-top">
              <Github size={26} />
              <span>
                <Scale size={12} />
                MIT · per project README
              </span>
            </div>
            <a className="repo-name" href={REPO} target="_blank" rel="noreferrer">
              <span>axvrma /</span> servio <ArrowUpRight size={19} />
            </a>
            <p>
              A desktop control center for the processes
              <br />
              behind your next big thing.
            </p>
            <div className="stack-chips">
              {['Electron', 'React', 'Material UI', 'Node.js', 'Electron Forge'].map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <div className="repo-actions">
              <a className="button button-secondary" href={REPO} target="_blank" rel="noreferrer">
                <Code2 size={14} />
                View Source <ArrowUpRight size={13} />
              </a>
              <a href={`${REPO}/issues`} target="_blank" rel="noreferrer">
                Report an Issue <ArrowUpRight size={12} />
              </a>
            </div>
          </Reveal>
          <Reveal className="installation-card">
            <div className="install-title">
              <span>
                <TerminalSquare size={15} />
                Install from source
              </span>
              <CopyButton text={INSTALL} />
            </div>
            <pre>
              <code>
                {INSTALL.split('\n').map((line, i) => (
                  <span key={line}>
                    <i>{String(i + 1).padStart(2, '0')}</i>
                    <span>{line}</span>
                    {'\n'}
                  </span>
                ))}
              </code>
            </pre>
            <div className="build-commands">
              <div>
                <span>Package locally</span>
                <code>npm run package</code>
                <CopyButton compact label="Copy package command" text="npm run package" />
              </div>
              <div>
                <span>Create distribution</span>
                <code>npm run make</code>
                <CopyButton compact label="Copy distribution command" text="npm run make" />
              </div>
            </div>
            <p className="install-requirements">
              Use a supported Node.js version and npm. Build on your target OS with its native
              toolchain. Linux packages require the matching Debian or RPM tools; macOS DMGs require
              macOS. Native canvas dependencies may need system libraries.
            </p>
          </Reveal>
        </div>
        <div className="download-available">
          <div>
            <span className="download-available-icon">
              <Apple size={21} />
            </span>
            <div>
              <h3>Ready for your desktop.</h3>
              <p>Verified release: v{RELEASE.version} · macOS · Apple Silicon</p>
            </div>
          </div>
          <div>
            <a className="button button-primary" href={RELEASE.macArm}>
              <DownloadIcon size={15} />
              Download for macOS <ArrowUpRight size={14} />
            </a>
            <a className="text-link" href={`${REPO}/releases`} target="_blank" rel="noreferrer">
              All Releases <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
        <p className="release-note">
          <Check size={12} />
          Release artifact checked November 3, 2026. Windows, Linux, and Intel Mac users can explore
          source builds; prebuilt downloads are not confirmed.
        </p>
      </div>
    </section>
  );
}
export function FinalCTA() {
  return (
    <section className="final-cta container">
      <div className="cta-grid" aria-hidden="true" />
      <Reveal>
        <div className="cta-brand">
          <Brand small />
        </div>
        <span className="eyebrow section-eyebrow">A LITTLE LESS CHAOS STARTS HERE.</span>
        <h2>
          Less terminal chaos.
          <br />
          <span>More control.</span>
        </h2>
        <p>Bring your development processes together with Servio.</p>
        <div className="hero-actions">
          <a className="button button-primary" href={REPO} target="_blank" rel="noreferrer">
            Get Started with Servio <ArrowUpRight size={15} />
          </a>
          <a className="button button-secondary" href={REPO} target="_blank" rel="noreferrer">
            <Github size={16} />
            Explore the Source
          </a>
        </div>
        <span className="cta-footnote">
          <GitFork size={12} />
          Open source. Built for the way you work.
        </span>
      </Reveal>
    </section>
  );
}
export function Footer() {
  return (
    <footer className="site-footer container">
      <div>
        <a href="#" aria-label="Servio home">
          <Brand small />
        </a>
        <p>Run it. Watch it. Keep it alive.</p>
      </div>
      <div className="footer-links">
        <a href="#features">Features</a>
        <a href="#demo">Live demo</a>
        <a href="#download">Download</a>
        <a href={REPO} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={11} />
        </a>
      </div>
      <div className="footer-credit">
        <span>
          Made by{' '}
          <a href="https://github.com/axvrma" target="_blank" rel="noreferrer">
            axvrma <ArrowUpRight size={11} />
          </a>
        </span>
        <span>
          Built in the open. <span className="status-dot" />
        </span>
      </div>
      <a href="#" className="back-to-top">
        Back to top <ArrowRight size={12} />
      </a>
    </footer>
  );
}
