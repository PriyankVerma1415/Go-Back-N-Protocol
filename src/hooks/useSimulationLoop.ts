import { useEffect, useRef } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';

export const useSimulationLoop = () => {
  const tick = useSimulationStore(state => state.tick);
  const isRunning = useSimulationStore(state => state.isRunning);
  
  const requestRef = useRef<number>(0);
  const lastTickRef = useRef<number>(Date.now());

  const animate = () => {
    const now = Date.now();
    if (now - lastTickRef.current > 100) { // Tick roughly every 100ms
        tick(now);
        lastTickRef.current = now;
    }
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (isRunning) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isRunning, tick]);
};
