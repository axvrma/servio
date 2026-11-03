import { ArrowUpRight, Blocks, Code2, Layers3, Workflow } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '../ui/Reveal';
const cases = [
  {
    name: 'Full-stack development',
    icon: Layers3,
    text: 'Your frontend and backend, finally in the same place. Start the whole local stack and get back to building.',
    processes: [
      ['frontend', 'npm run dev', 'localhost:5173'],
      ['api', 'npm run server', 'localhost:3000'],
    ],
  },
  {
    name: 'Background workers',
    icon: Workflow,
    text: 'Keep long-running local workers within reach. Inspect output and choose automatic recovery for unexpected exits.',
    processes: [
      ['queue-worker', 'node worker.js', 'Waiting for jobs'],
      ['scheduler', 'npm run scheduler', 'Scheduler ready'],
    ],
  },
  {
    name: 'Local tools',
    icon: Code2,
    text: 'Give your local utilities a home. Keep commands organized without dedicating another terminal tab to each one.',
    processes: [
      ['file-watcher', 'npm run watch', 'Watching for changes'],
      ['docs', 'npm run docs', 'localhost:8080'],
    ],
  },
  {
    name: 'Development environments',
    icon: Blocks,
    text: 'Keep process configurations for different projects together. Start the commands you need for the work at hand.',
    processes: [
      ['project-atlas', 'npm run dev', '~/projects/atlas'],
      ['project-orbit', 'npm run start', '~/projects/orbit'],
    ],
  },
];
export function UseCases() {
  const [selected, setSelected] = useState(0);
  const current = cases[selected];
  return (
    <section
      className="usecases-section section-space container"
      aria-labelledby="usecases-heading"
    >
      <Reveal className="section-heading">
        <span className="eyebrow section-eyebrow">WHATEVER YOU’RE BUILDING</span>
        <h2 id="usecases-heading">
          Made for the processes
          <br />
          <span>behind your projects.</span>
        </h2>
      </Reveal>
      <div className="usecases-layout">
        <div
          className="usecase-tabs"
          role="tablist"
          aria-label="Developer use cases"
          aria-orientation="vertical"
        >
          {cases.map((c, i) => (
            <button
              key={c.name}
              id={`usecase-tab-${i}`}
              role="tab"
              aria-selected={selected === i}
              aria-controls="usecase-panel"
              tabIndex={selected === i ? 0 : -1}
              className={selected === i ? 'selected' : ''}
              onClick={() => setSelected(i)}
              onKeyDown={(event) => {
                if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
                  event.preventDefault();
                  const next =
                    event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? cases.length - 1
                        : (i + (event.key === 'ArrowDown' ? 1 : -1) + cases.length) % cases.length;
                  setSelected(next);
                  document.getElementById(`usecase-tab-${next}`)?.focus();
                }
              }}
            >
              <c.icon size={18} />
              <span>{c.name}</span>
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
        <div
          id="usecase-panel"
          role="tabpanel"
          aria-labelledby={`usecase-tab-${selected}`}
          className="usecase-panel"
        >
          <div className="usecase-example-label">
            <span className="status-dot" />
            EXAMPLE LOCAL WORKSPACE
          </div>
          <h3>{current.name}</h3>
          <p>{current.text}</p>
          <div className="usecase-processes">
            {current.processes.map(([name, cmd, detail]) => (
              <div key={name}>
                <span className="status-dot" />
                <div>
                  <strong>{name}</strong>
                  <code>{cmd}</code>
                </div>
                <span>{detail}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
