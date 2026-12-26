import { useEffect, useState } from 'react';
import { hit } from './analytics';

// Counts a visit once, only after the visitor stayed for 3 seconds.
export function useVisit(key: string): number | null {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      void hit(key).then((value) => {
        if (alive && value !== null) setCount(value);
      });
    }, 3000);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [key]);
  return count;
}
