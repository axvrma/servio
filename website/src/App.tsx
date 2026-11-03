import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { Header } from './components/layout/Header';
import { Hero } from './components/hero/Hero';
import { Dashboard } from './components/process-demo/Dashboard';
import { Features } from './components/features/Features';
import { Recovery } from './components/features/Recovery';
import { HowItWorks } from './components/features/HowItWorks';
import { DesktopShowcase } from './components/features/DesktopShowcase';
import { UseCases } from './components/features/UseCases';
import { Architecture } from './components/features/Architecture';
import { Download, FinalCTA, Footer } from './components/features/Download';
import { useDemo } from './hooks/use-demo';
const header = <Header />;
const hero = <Hero />;
const features = <Features />;
const details = (
  <>
    <HowItWorks />
    <DesktopShowcase />
    <UseCases />
    <Architecture />
    <Download />
    <FinalCTA />
  </>
);
const footer = <Footer />;
// Reuse the static section elements so only the demo and recovery story update on ticks.
export default function App() {
  const { state, dispatch } = useDemo();
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {header}
        <main id="main">
          {hero}
          <Dashboard state={state} dispatch={dispatch} />
          <div className="product-manifesto container">
            <span className="manifesto-label">FOCUS ON WHAT YOU’RE BUILDING.</span>
            <p>We’ll keep an eye on what’s running.</p>
            <div>
              <span>LOCAL PROCESSES</span>
              <i />
              <span>ONE WORKSPACE</span>
              <i />
              <span>LESS CONTEXT SWITCHING</span>
            </div>
          </div>
          {features}
          <Recovery state={state} dispatch={dispatch} />
          {details}
        </main>
        {footer}
      </LazyMotion>
    </MotionConfig>
  );
}
