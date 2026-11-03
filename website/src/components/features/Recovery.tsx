import {
  ArrowDown,
  ArrowRight,
  Bell,
  Check,
  CircleCheck,
  CircleX,
  Play,
  RotateCcw,
  Timer,
  Zap,
} from 'lucide-react';
import type { Dispatch } from 'react';
import type { Action, DemoState } from '../../lib/demo-machine';
import { Reveal } from '../ui/Reveal';
export function Recovery({ state, dispatch }: { state: DemoState; dispatch: Dispatch<Action> }) {
  const stage = state.scenario;
  const api = state.processes[0];
  const active = stage === 'failure' || stage === 'scheduled';
  const steps = [
    {
      icon: CircleCheck,
      label: 'Running',
      detail: 'All systems go',
      reached: true,
    },
    {
      icon: CircleX,
      label: 'Failure',
      detail: 'Unexpected exit',
      reached: stage !== 'idle',
    },
    {
      icon: Bell,
      label: 'Notification',
      detail: 'You’re in the loop',
      reached: stage !== 'idle',
    },
    {
      icon: Timer,
      label: 'Restart scheduled',
      detail: stage === 'manual' ? 'Waiting for you' : `${state.delaySeconds}s demo delay`,
      reached: stage === 'scheduled' || stage === 'recovered',
    },
    {
      icon: Check,
      label: 'Running',
      detail: 'Back to your flow',
      reached: stage === 'recovered',
    },
  ];
  return (
    <section
      id="recovery"
      className="recovery-section section-space"
      aria-labelledby="recovery-heading"
    >
      <div className="container">
        <Reveal className="recovery-heading">
          <div>
            <span className="eyebrow section-eyebrow">
              <Zap size={13} /> BUILT FOR THE UNEXPECTED
            </span>
            <h2 id="recovery-heading">
              Processes crash.
              <br />
              <span>Your workflow doesn’t have to.</span>
            </h2>
          </div>
          <p>
            Servio can detect unexpected process exits, notify you, and attempt recovery based on
            your configuration. A little resilience goes a long way.
          </p>
        </Reveal>
        <div className={`recovery-timeline scenario-${stage}`}>
          {steps.map((step, i) => (
            <div
              key={i}
              className={`timeline-step ${step.reached ? 'reached' : ''} ${i === 1 && stage !== 'idle' ? 'failure-reached' : ''}`}
            >
              <div className="timeline-track">
                <span className="timeline-node">
                  <step.icon size={20} />
                </span>
                {i < 4 && (
                  <span className="timeline-connector">
                    <ArrowRight size={13} />
                  </span>
                )}
              </div>
              <h3>{step.label}</h3>
              <p>{step.detail}</p>
            </div>
          ))}
        </div>
        <div className="recovery-bottom">
          <div className="scenario-controls">
            <button
              className="button button-secondary"
              disabled={active}
              onClick={() => dispatch({ type: 'scenario', autoRestart: true })}
            >
              <RotateCcw size={14} />
              Replay Scenario
            </button>
            <button
              className="text-button"
              disabled={active}
              onClick={() => dispatch({ type: 'scenario', autoRestart: false })}
            >
              Try without auto-restart <ArrowRight size={13} />
            </button>
          </div>
          <p>
            Recovery follows your settings.
            <br />
            The app caps automatic attempts at five within its reset window.
          </p>
        </div>
        <div className="scenario-message" role="status">
          {stage === 'idle' ? (
            <>
              <span className="status-dot" />
              Ready when you are. Replay the story or crash the API Server above.
            </>
          ) : stage === 'manual' ? (
            <>
              <span className="status-dot dot-error" />
              Recovery is paused. Start API Server manually.
              {(api.status === 'error' || api.status === 'stopped') && (
                <button onClick={() => dispatch({ type: 'start', id: 'api' })}>
                  <Play size={12} />
                  Start API Server
                </button>
              )}
            </>
          ) : stage === 'recovered' ? (
            <>
              <CircleCheck size={14} />
              API Server is running again. That’s one less thing on your mind.
            </>
          ) : (
            <>
              <span className="status-dot dot-warning" />
              {stage === 'failure'
                ? 'Failure detected. A demo notification is shown in the workspace.'
                : `Restarting in ${Math.max(0, Math.ceil(((api.dueAt ?? state.now) - state.now) / 1000))}s. You can still cancel with Stop.`}
            </>
          )}
        </div>
        <a href="#demo" className="recovery-back-link">
          See the corresponding process and logs in the demo <ArrowDown size={12} />
        </a>
      </div>
    </section>
  );
}
