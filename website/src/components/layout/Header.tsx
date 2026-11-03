import { ArrowUpRight, Github, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { REPO } from '../../data/product';
import { Brand } from '../ui/Brand';
const links = [
  ['Features', '#features'],
  ['Live Demo', '#demo'],
  ['How It Works', '#how-it-works'],
  ['Download', '#download'],
];
export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return (
    <header className="site-header">
      <div className="container nav-shell">
        <a className="brand-link" href="#" aria-label="Servio home">
          <Brand />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <a className="github-nav" href={REPO} target="_blank" rel="noreferrer">
            <Github size={17} />
            <span>GitHub</span>
          </a>
          <a className="button nav-cta" href={REPO} target="_blank" rel="noreferrer">
            Get Servio <ArrowUpRight size={15} />
          </a>
        </div>
        <button
          ref={toggle}
          className="mobile-menu-button"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        {open && (
          <nav
            ref={menu}
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>
                {label}
                <ArrowUpRight size={15} />
              </a>
            ))}
            <a href={REPO} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
              GitHub <Github size={16} />
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
