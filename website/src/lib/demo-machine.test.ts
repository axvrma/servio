import { describe, expect, it } from 'vitest';
import {
  demoReducer as reduce,
  initialState,
  formatUptime,
  type Action,
  type DemoState,
} from './demo-machine';
const NOW = 1804221000000;
const init = () => initialState(NOW);
const tick = (s: DemoState, ms: number) => reduce(s, { type: 'tick', now: s.now + ms });
const api = (s: DemoState) => s.processes[0];
describe('deterministic process lifecycle', () => {
  it('initializes three running processes and a stopped documentation process', () => {
    const s = init();
    expect(s.processes.map((p) => p.status)).toEqual(['running', 'running', 'running', 'stopped']);
    expect(s.delaySeconds).toBe(3);
  });
  it('starts stopped processes, stops running ones, and resets uptime on start', () => {
    let s = reduce(init(), { type: 'start', id: 'docs' });
    expect(s.processes[3].status).toBe('running');
    s = tick(s, 2000);
    expect(s.processes[3].uptimeMs).toBe(2000);
    s = reduce(s, { type: 'stop', id: 'docs' });
    expect(tick(s, 5000).processes[3].uptimeMs).toBe(2000);
    expect(reduce(s, { type: 'start', id: 'docs' }).processes[3].uptimeMs).toBe(0);
  });
  it('waits for stopping and the configured delay before restarting', () => {
    let s = reduce(init(), { type: 'restart', id: 'api' });
    expect(api(s).status).toBe('stopping');
    s = tick(s, 500);
    expect(api(s).status).toBe('restarting');
    s = tick(s, 2999);
    expect(api(s).status).toBe('restarting');
    s = tick(s, 1);
    expect(api(s).status).toBe('running');
    expect(api(s).uptimeMs).toBe(0);
  });
  it('logs failure, schedules bounded recovery, and announces recovery', () => {
    let s = reduce(init(), { type: 'crash' });
    expect(api(s).status).toBe('error');
    expect(s.notice?.level).toBe('error');
    expect(s.logs.at(-1)?.message).toContain('code 1');
    s = tick(s, 750);
    expect(api(s).status).toBe('restarting');
    expect(api(s).attempts).toBe(1);
    expect(s.logs.at(-1)?.message).toContain('3s');
    s = tick(s, 3000);
    expect(api(s).status).toBe('running');
    expect(s.notice?.level).toBe('success');
    expect(s.scenario).toBe('recovered');
  });
  it('keeps a failure in Error with automatic restart disabled', () => {
    let s = reduce(init(), { type: 'toggle-auto', id: 'api' });
    s = reduce(s, { type: 'crash' });
    const uptime = api(s).uptimeMs;
    s = tick(s, 30000);
    expect(api(s).status).toBe('error');
    expect(api(s).dueAt).toBeNull();
    expect(api(s).uptimeMs).toBe(uptime);
    expect(reduce(s, { type: 'start', id: 'api' }).processes[0].status).toBe('running');
  });
  it.each([0, 500, 750, 1500])('Stop cancels all future work at +%ims', (ms) => {
    let s = tick(reduce(init(), { type: 'crash' }), ms);
    s = reduce(s, { type: 'stop', id: 'api' });
    const count = s.logs.length;
    s = tick(s, 20000);
    expect(api(s).status).toBe('stopped');
    expect(api(s).dueAt).toBeNull();
    expect(s.logs).toHaveLength(count);
  });
  it('disabling auto-restart cancels an automatic pending restart', () => {
    let s = tick(reduce(init(), { type: 'crash' }), 1000);
    s = reduce(s, { type: 'toggle-auto', id: 'api' });
    s = tick(s, 10000);
    expect(api(s).status).toBe('error');
    expect(api(s).dueAt).toBeNull();
  });
  it('disabling auto-restart leaves an explicitly requested manual restart intact', () => {
    let s = reduce(init(), { type: 'restart', id: 'api' });
    s = reduce(s, { type: 'toggle-auto', id: 'api' });
    expect(api(tick(s, 4000)).status).toBe('running');
  });
  it('Stop cancels restart during the stopping phase', () => {
    let s = reduce(init(), { type: 'restart', id: 'api' });
    s = reduce(s, { type: 'stop', id: 'api' });
    expect(api(tick(s, 50000)).status).toBe('stopped');
  });
  it('bulk controls keep counters consistent and cancel all scheduled phases', () => {
    let s = reduce(init(), { type: 'start-all' });
    expect(s.processes.every((p) => p.status === 'running')).toBe(true);
    s = reduce(s, { type: 'restart-all' });
    expect(s.processes.every((p) => p.status === 'stopping')).toBe(true);
    s = reduce(s, { type: 'stop-all' });
    s = tick(s, 10000);
    expect(s.processes.every((p) => p.status === 'stopped' && p.dueAt === null)).toBe(true);
  });
  it('ignores duplicate or contradictory start/restart/crash commands', () => {
    let s = reduce(init(), { type: 'restart', id: 'api' });
    const count = s.logs.length;
    s = reduce(s, { type: 'restart', id: 'api' });
    s = reduce(s, { type: 'start', id: 'api' });
    s = reduce(s, { type: 'crash' });
    expect(s.logs).toHaveLength(count);
    expect(api(s).status).toBe('stopping');
  });
  it('resets pending work and original settings without later ghost transitions', () => {
    let s = reduce(init(), { type: 'crash' });
    s = reduce(s, { type: 'delay', value: 15 });
    s = reduce(s, { type: 'reset' });
    expect(s).toEqual(init());
    s = tick(s, 30000);
    expect(s.logs).toHaveLength(5);
    expect(s.scenario).toBe('idle');
  });
  it('catches up to deadlines after an inactive tab and accounts for elapsed uptime', () => {
    const s = tick(reduce(init(), { type: 'crash' }), 10000);
    expect(api(s).status).toBe('running');
    expect(api(s).uptimeMs).toBe(6250);
    expect(s.logs.at(-1)?.at).toBe(NOW + 3750);
  });
  it('supports zero delay and rejects invalid delay settings', () => {
    let s = reduce(init(), { type: 'delay', value: 0 });
    for (const value of [-1, 1.1, 3601, NaN]) s = reduce(s, { type: 'delay', value });
    expect(s.delaySeconds).toBe(0);
    s = tick(reduce(s, { type: 'crash' }), 750);
    expect(api(s).status).toBe('running');
  });
  it('caps automatic retries at five, then allows explicit manual recovery', () => {
    let s = reduce(init(), { type: 'delay', value: 0 });
    for (let i = 0; i < 5; i++) s = tick(reduce(s, { type: 'crash' }), 750);
    expect(api(s).attempts).toBe(5);
    s = tick(reduce(s, { type: 'crash' }), 750);
    expect(api(s).status).toBe('error');
    expect(api(s).dueAt).toBeNull();
    s = reduce(s, { type: 'start', id: 'api' });
    expect(api(s).status).toBe('running');
    expect(api(s).attempts).toBe(0);
  });
  it('resets the retry window after 60 seconds', () => {
    let s = reduce(init(), { type: 'delay', value: 0 });
    for (let i = 0; i < 5; i++) s = tick(reduce(s, { type: 'crash' }), 750);
    s = tick(s, 60000);
    s = tick(reduce(s, { type: 'crash' }), 750);
    expect(api(s).status).toBe('running');
    expect(api(s).attempts).toBe(1);
  });
  it('bounds the log buffer and clears only selected output', () => {
    let s = init();
    for (let i = 0; i < 100; i++) {
      s = reduce(s, { type: 'stop', id: 'api' });
      s = reduce(s, { type: 'start', id: 'api' });
    }
    expect(s.logs).toHaveLength(180);
    const web = reduce(s, { type: 'stop', id: 'web' });
    s = reduce(reduce(web, { type: 'select', id: 'api' }), { type: 'clear' });
    expect(s.logs.every((l) => l.process !== 'api')).toBe(true);
    expect(s.logs.some((l) => l.process === 'web')).toBe(true);
    expect(reduce(reduce(s, { type: 'select', id: 'all' }), { type: 'clear' }).logs).toHaveLength(
      0,
    );
  });
  it('never mutates its input', () => {
    const original = init();
    const snapshot = structuredClone(original);
    reduce(original, { type: 'crash' });
    expect(original).toEqual(snapshot);
  });
  it('preserves lifecycle invariants over a seeded sequence of 2000 actions', () => {
    let s = init();
    let seed = 521;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed;
    };
    for (let i = 0; i < 2000; i++) {
      const id = s.processes[random() % 4].id;
      const actions: Action[] = [
        { type: 'start', id },
        { type: 'stop', id },
        { type: 'restart', id },
        { type: 'toggle-auto', id },
        { type: 'crash' },
        { type: 'tick', now: s.now + (random() % 5000) },
        { type: 'stop-all' },
        { type: 'reset' },
      ];
      s = reduce(s, actions[random() % actions.length]);
      for (const p of s.processes) {
        expect(p.uptimeMs).toBeGreaterThanOrEqual(0);
        if (p.status === 'running' || p.status === 'stopped') expect(p.dueAt).toBeNull();
        if (p.status === 'restarting' || p.status === 'stopping') expect(p.dueAt).not.toBeNull();
        expect(p.attempts).toBeLessThanOrEqual(5);
      }
      expect(s.logs.length).toBeLessThanOrEqual(180);
    }
  });
  it('formats uptime including hours', () => {
    expect(formatUptime(264000)).toBe('04:24');
    expect(formatUptime(3661000)).toBe('01:01:01');
  });
});
