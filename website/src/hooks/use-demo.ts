import { useEffect, useReducer } from 'react';
import { demoReducer, initialState } from '../lib/demo-machine';
export function useDemo() {
  const [state, dispatch] = useReducer(demoReducer, undefined, () => initialState());
  useEffect(() => {
    const timer = window.setInterval(() => dispatch({ type: 'tick', now: Date.now() }), 250);
    return () => window.clearInterval(timer);
  }, []);
  return { state, dispatch };
}
